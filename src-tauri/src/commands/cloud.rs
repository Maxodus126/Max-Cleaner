use serde::Serialize;
use std::path::Path;

#[derive(Serialize)]
pub struct CloudItem {
    pub name: String,
    pub path: String,
    pub size: u64,
    pub safe: bool,
}

#[tauri::command(async)]
pub async fn scan_cloud() -> Vec<CloudItem> {
    let mut out = vec![];
    let lad = std::env::var_os("LOCALAPPDATA").map(|x| x.to_string_lossy().to_string());
    let apd = std::env::var_os("APPDATA").map(|x| x.to_string_lossy().to_string());
    let home = std::env::var_os("USERPROFILE").map(|x| x.to_string_lossy().to_string());

    // OneDrive cache "windows:" (folder virtual Files On-Demand)
    if let Some(l) = &lad {
        let od = format!("{}\\Microsoft\\OneDrive\\settings\\Personal", l);
        if let Ok(rd) = std::fs::read_dir(&od) {
            let _ = rd;
        }
    }
    // OneDrive placeholder cache di C:\Users\<u>\AppData\Local\Microsoft\OneDrive
    if let Some(l) = &lad {
        let base = format!("{}\\Microsoft\\OneDrive", l);
        for sub in ["cache", "logs", "setup\\logs"] {
            let p = format!("{}\\{}", base, sub);
            if Path::new(&p).exists() {
                let sz = super::dir_size(&p);
                if sz >= 1_000_000 {
                    out.push(CloudItem { name: format!("OneDrive · {}", sub), path: p, size: sz, safe: true });
                }
            }
        }
    }
    // Google Drive (streaming) cache
    if let Some(l) = &lad {
        let gd = format!("{}\\Google\\Drive", l);
        if Path::new(&gd).exists() {
            for sub in ["cache", "logs"] {
                let p = format!("{}\\{}", gd, sub);
                if Path::new(&p).exists() {
                    let sz = super::dir_size(&p);
                    if sz >= 1_000_000 {
                        out.push(CloudItem { name: format!("Google Drive · {}", sub), path: p, size: sz, safe: true });
                    }
                }
            }
        }
    }
    if let Some(a) = &apd {
        let gd = format!("{}\\Google\\Drive", a);
        if Path::new(&gd).exists() {
            let sz = super::dir_size(&gd);
            if sz >= 1_000_000 {
                out.push(CloudItem { name: "Google Drive".into(), path: gd, size: sz, safe: true });
            }
        }
    }
    // Dropbox cache
    if let Some(h) = &home {
        let p = format!("{}\\Dropbox\\.dropbox.cache", h);
        if Path::new(&p).exists() {
            let sz = super::dir_size(&p);
            if sz >= 1_000_000 {
                out.push(CloudItem { name: "Dropbox cache".into(), path: p, size: sz, safe: true });
            }
        }
    }
    out.sort_by(|a, b| b.size.cmp(&a.size));
    out
}

#[tauri::command(async)]
pub async fn clean_cloud(items: Vec<String>) -> u64 {
    let mut freed = 0u64;
    for p in items {
        let path = Path::new(&p);
        if path.is_dir() {
            freed += super::dir_size(&p);
            let _ = std::fs::remove_dir_all(path);
        }
    }
    freed
}
