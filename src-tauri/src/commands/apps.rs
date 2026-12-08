use serde::{Deserialize, Serialize};
use std::process::Command;

#[derive(Serialize, Deserialize, Debug)]
pub struct AppItem {
    #[serde(default)]
    pub name: Option<String>,
    #[serde(default)]
    pub uninstall: Option<String>,
    #[serde(default)]
    pub size_mb: Option<u64>,
    #[serde(default)]
    pub version: Option<String>,
}

#[derive(Serialize)]
pub struct StartupItem {
    pub name: String,
    pub command: String,
    pub location: String,
}

#[tauri::command(async)]
pub async fn list_apps() -> Vec<AppItem> {
    // Satu baris: `powershell -Command` menafsirkan script multi-baris secara
    // tidak konsisten jika mis. `$_.` di baris baru; baris tunggal terbukti stabil.
    let script = r#"$keys = 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'; Get-ItemProperty $keys -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName } | ForEach-Object { [PSCustomObject]@{ name=$_.DisplayName; uninstall=$_.UninstallString; size_mb=$_.EstimatedSize; version=$_.DisplayVersion } } | ConvertTo-Json -Compress"#;
    let out = super::ps(script).unwrap_or_else(|_| "[]".into());
    // PowerShell balikin array bila banyak item, tapi objek tunggal bila cuma 1 —
    // normalisasi keduanya ke Vec.
    match serde_json::from_str::<serde_json::Value>(&out) {
        Ok(serde_json::Value::Array(a)) => a.into_iter().filter_map(|v| serde_json::from_value(v).ok()).collect(),
        Ok(serde_json::Value::Object(_)) => serde_json::from_str::<Vec<AppItem>>(&format!("[{}]", out)).unwrap_or_default(),
        _ => vec![],
    }
}

#[tauri::command(async)]
pub async fn uninstall_app(uninstall: String) -> Result<(), String> {
    if uninstall.trim().is_empty() {
        return Err("Tidak ada perintah uninstall".into());
    }
    // UninstallString bisa berupa exe+args, atau msiexec. Jalankan via cmd.
    let _ = Command::new("cmd")
        .arg("/C")
        .arg("start")
        .arg("")
        .arg(uninstall)
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command(async)]
pub async fn list_startup() -> Vec<StartupItem> {
    let mut out = vec![];
    for (loc, hive) in [
        ("HKLM Run", "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run"),
        ("HKCU Run", "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run"),
        ("HKLM RunOnce", "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce"),
        ("HKCU RunOnce", "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce"),
    ] {
        let script = format!("Get-ItemProperty '{}' | Select-Object -Property * -ExcludeProperty PS* | ConvertTo-Json -Compress", hive);
        let s = super::ps(&script).unwrap_or_default();
        if let Ok(v) = serde_json::from_str::<serde_json::Value>(&s) {
            if let Some(obj) = v.as_object() {
                for (k, val) in obj {
                    out.push(StartupItem {
                        name: k.clone(),
                        command: val.as_str().unwrap_or("").to_string(),
                        location: loc.to_string(),
                    });
                }
            }
        }
    }
    out
}

#[tauri::command(async)]
pub async fn disable_startup(name: String, location: String) -> Result<(), String> {
    let hive = match location.as_str() {
        "HKLM Run" => "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
        "HKCU Run" => "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
        "HKLM RunOnce" => "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce",
        _ => "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce",
    };
    let script = format!("Remove-ItemProperty -Path '{}' -Name '{}' -ErrorAction Stop", hive, name);
    super::ps(&script).map(|_| ())
}

#[tauri::command(async)]
pub async fn enable_startup(name: String, command: String) -> Result<(), String> {
    let script = format!(
        "New-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run' -Name '{}' -Value '{}' -PropertyType String -Force | Out-Null",
        name,
        command.replace('\'', "''")
    );
    super::ps(&script).map(|_| ())
}
