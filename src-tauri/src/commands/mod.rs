pub mod apps;
pub mod chat;
pub mod cloud;
pub mod deep;
pub mod files;
pub mod junk;
pub mod malware;
pub mod network;
pub mod photos;
pub mod privacy;
pub mod system;
pub mod updater;

use std::process::Command;

/// Jalankan skrip PowerShell singkat, kembalikan stdout bersih.
/// Window PowerShell disembunyikan agar tidak muncul layar hitam saat pemindaian.
pub fn ps(script: &str) -> Result<String, String> {
    let mut cmd = Command::new("powershell");
    cmd.arg("-NoProfile")
        .arg("-NonInteractive")
        .arg("-WindowStyle")
        .arg("Hidden")
        .arg("-Command")
        .arg(script);

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x00000008); // CREATE_NO_WINDOW
    }

    let out = cmd
        .output()
        .map_err(|e| e.to_string())?;
    if !out.status.success() {
        let err = String::from_utf8_lossy(&out.stderr).trim().to_string();
        return Err(if err.is_empty() { "powershell gagal".into() } else { err });
    }
    Ok(String::from_utf8_lossy(&out.stdout).trim().to_string())
}

/// Format byte → string manusiawi (ID).
pub fn human(n: u64) -> String {
    const U: [&str; 5] = ["B", "KB", "MB", "GB", "TB"];
    let mut v = n as f64;
    let mut i = 0;
    while v >= 1024.0 && i < U.len() - 1 {
        v /= 1024.0;
        i += 1;
    }
    if i == 0 {
        format!("{} {}", n, U[0])
    } else {
        format!("{:.1} {}", v, U[i])
    }
}

/// Daftar folder "cache/sampah" yang lazim di Windows.
pub fn junk_dirs() -> Vec<String> {
    let mut out = vec![];
    if let Some(t) = std::env::var_os("TEMP") {
        out.push(t.to_string_lossy().to_string());
    }
    if let Some(l) = std::env::var_os("LOCALAPPDATA") {
        out.push(format!("{}\\Temp", l.to_string_lossy()));
        out.push(format!("{}\\Google\\Chrome\\User Data\\Default\\Cache", l.to_string_lossy()));
        out.push(format!("{}\\Google\\Chrome\\User Data\\Default\\Code Cache", l.to_string_lossy()));
        out.push(format!("{}\\Microsoft\\Edge\\User Data\\Default\\Cache", l.to_string_lossy()));
        out.push(format!("{}\\Microsoft\\Edge\\User Data\\Default\\Code Cache", l.to_string_lossy()));
        out.push(format!("{}\\Microsoft\\Windows\\INetCache", l.to_string_lossy()));
        out.push(format!("{}\\npm-cache", l.to_string_lossy()));
        out.push(format!("{}\\pip\\cache", l.to_string_lossy()));
    }
    if let Some(h) = std::env::var_os("USERPROFILE") {
        let home = h.to_string_lossy().to_string();
        out.push(format!("{}\\.cargo\\registry", home));
        out.push(format!("{}\\.nuget\\packages", home));
    }
    out.retain(|d| std::path::Path::new(d).exists());
    out
}

pub fn dir_size(p: &str) -> u64 {
    // Lewati symlink dan berkas tak terbaca. `metadata()` di sini memakai
    // cache walkdir, jauh lebih cepat daripada `std::fs::metadata` per file.
    walkdir::WalkDir::new(p)
        .follow_links(false)
        .into_iter()
        .filter_map(|x| x.ok())
        .filter(|x| x.file_type().is_file())
        .filter_map(|x| x.metadata().ok())
        .map(|m| m.len())
        .sum()
}
