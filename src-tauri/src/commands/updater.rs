use serde::Serialize;
use std::process::Command;

#[derive(Serialize)]
pub struct UpdateItem {
    pub name: String,
    pub id: String,
    pub cur: String,
    pub new: String,
}

fn winget(args: &[&str]) -> Result<String, String> {
    let out = Command::new("winget")
        .args(args)
        .output()
        .map_err(|e| format!("winget tidak tersedia: {}", e))?;
    if out.status.success() {
        Ok(String::from_utf8_lossy(&out.stdout).to_string())
    } else {
        Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
    }
}

/// winget (< v1.30) belum mendukung `--format json`; parse tabel kolom lebar tetap.
pub fn parse_table(text: &str) -> Vec<UpdateItem> {
    let text = text.trim_start_matches('\u{feff}'); // buang BOM UTF-8
    let lines: Vec<&str> = text.lines().collect();
    // Cari baris header yang memuat kelima kolom.
    let header = lines.iter().find(|l| {
        l.contains("Name") && l.contains("Id") && l.contains("Version") && l.contains("Available") && l.contains("Source")
    });
    let mut out = vec![];
    if let Some(hdr) = header {
        let h = *hdr;
        let name_s = h.find("Name").unwrap_or(0);
        let id_s = h.find("Id").unwrap_or(name_s);
        let ver_s = h.find("Version").unwrap_or(id_s);
        let av_s = h.find("Available").unwrap_or(ver_s);
        let src_s = h.find("Source").unwrap_or(av_s);
        let mut started = false;
        for l in &lines {
            if l.starts_with('-') || l.trim().is_empty() { continue; }
            if *l == h { continue; }
            if (*l).contains("Name") && l.contains("Id") { continue; }
            // data
            started = true;
            let g = |a: usize, b: usize| {
                if b > a && a < l.len() { l.get(a..b).map(|s| s.trim().to_string()).unwrap_or_default() } else { String::new() }
            };
            let name = g(name_s, id_s);
            let id = g(id_s, ver_s);
            let cur = g(ver_s, av_s);
            let new = g(av_s, src_s);
            if !id.is_empty() && !new.is_empty() {
                out.push(UpdateItem { name, id, cur, new });
            }
        }
    }
    // Fallback: split pada 2+b spasi (name bisa multi-kata).
    if out.is_empty() {
        for l in &lines {
            let t = l.trim();
            if t.is_empty() || t.starts_with('-') || t.starts_with("Name") { continue; }
            let cols: Vec<&str> = t.split_whitespace().collect();
            if cols.len() >= 4 {
                out.push(UpdateItem {
                    name: cols[..cols.len() - 3].join(" "),
                    id: cols[cols.len() - 3].to_string(),
                    cur: cols[cols.len() - 2].to_string(),
                    new: cols[cols.len() - 1].to_string(),
                });
            }
        }
    }
    out.sort_by(|a, b| a.name.cmp(&b.name));
    out
}

#[tauri::command(async)]
pub async fn list_updates() -> Result<Vec<UpdateItem>, String> {
    let text = winget(&["upgrade", "--accept-source-agreements", "--disable-interactivity", "--include-unknown"])?;
    Ok(parse_table(&text))
}

#[tauri::command(async)]
pub async fn upgrade_app(id: String) -> Result<(), String> {
    winget(&["upgrade", "--id", &id, "--silent", "--accept-package-agreements", "--accept-source-agreements"])?;
    Ok(())
}
