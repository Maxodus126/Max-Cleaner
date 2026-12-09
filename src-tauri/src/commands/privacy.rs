use serde::Serialize;
use std::path::Path;

#[tauri::command(async)]
pub async fn browsers_running() -> Vec<String> {
    let mut running = vec![];
    let names = ["chrome.exe", "msedge.exe", "firefox.exe", "brave.exe", "opera.exe"];
    if let Ok(out) = std::process::Command::new("tasklist")
        .args(["/FO", "CSV", "/NH"])
        .output()
    {
        let text = String::from_utf8_lossy(&out.stdout);
        for n in names {
            if text.to_lowercase().contains(n) {
                running.push(n.trim_end_matches(".exe").to_string());
            }
        }
    }
    running
}

#[derive(Serialize)]
pub struct PrivacyItem {
    pub owner: String,
    pub title: String,
    pub path: String,
    pub size: u64,
    pub safe: bool,
}

fn with_journals(p: String) -> Vec<String> {
    vec![p.clone(), format!("{}-journal", p), format!("{}-wal", p), format!("{}-shm", p)]
}

#[tauri::command(async)]
pub async fn scan_privacy() -> Vec<PrivacyItem> {
    let mut out = vec![];
    let lad = std::env::var_os("LOCALAPPDATA").map(|x| x.to_string_lossy().to_string());
    if let Some(l) = &lad {
        for (bname, root) in [("Chrome", "Google\\Chrome\\User Data"), ("Edge", "Microsoft\\Edge\\User Data")] {
            let base = format!("{}\\{}", l, root);
            if let Ok(rd) = std::fs::read_dir(&base) {
                for e in rd.filter_map(|x| x.ok()) {
                    let p = e.path();
                    if !p.is_dir() { continue; }
                    let prof = p.file_name().and_then(|n| n.to_str()).unwrap_or("");
                    if prof != "Default" && !prof.starts_with("Profile ") { continue; }
                    let owner = format!("{} · {}", bname, prof);
                    // Riwayat + unduhan
                    let hist = with_journals(p.join("History").to_string_lossy().into_owned());
                    for h in hist {
                        if Path::new(&h).exists() {
                            let sz = std::fs::metadata(&h).map(|m| m.len()).unwrap_or(0);
                            out.push(PrivacyItem { owner: owner.clone(), title: "Riwayat penelusuran".into(), path: h, size: sz, safe: true });
                        }
                    }
                    // Cookie
                    let ck = with_journals(p.join("Cookies").to_string_lossy().into_owned());
                    for c in ck {
                        if Path::new(&c).exists() {
                            let sz = std::fs::metadata(&c).map(|m| m.len()).unwrap_or(0);
                            out.push(PrivacyItem { owner: owner.clone(), title: "Cookie".into(), path: c, size: sz, safe: false });
                        }
                    }
                    // Sesi/tab terakhir
                    for f in ["Current Session", "Last Session", "Current Tabs", "Last Tabs", "Sessions"] {
                        let s = p.join(f);
                        if s.exists() {
                            let sz = std::fs::metadata(&s).map(|m| m.len()).unwrap_or(0);
                            out.push(PrivacyItem { owner: owner.clone(), title: "Sesi & tab".into(), path: s.to_string_lossy().into_owned(), size: sz, safe: false });
                        }
                    }
                }
            }
        }
    }
    // Firefox cookies & formhistory
    if let Some(a) = std::env::var_os("APPDATA").map(|x| x.to_string_lossy().to_string()) {
        let ff = format!("{}\\Mozilla\\Firefox\\Profiles", a);
        if let Ok(rd) = std::fs::read_dir(&ff) {
            for e in rd.filter_map(|x| x.ok()) {
                let p = e.path();
                if p.is_dir() {
                    let owner = format!("Firefox · {}", p.file_name().and_then(|n| n.to_str()).unwrap_or(""));
                    for f in ["cookies.sqlite", "formhistory.sqlite"] {
                        for s in with_journals(p.join(f).to_string_lossy().into_owned()) {
                            if Path::new(&s).exists() {
                                let sz = std::fs::metadata(&s).map(|m| m.len()).unwrap_or(0);
                                out.push(PrivacyItem { owner: owner.clone(), title: if f == "cookies.sqlite" { "Cookie".into() } else { "Isian formulir".into() }, path: s, size: sz, safe: f == "formhistory.sqlite" });
                            }
                        }
                    }
                }
            }
        }
    }
    out
}

/// Hapus literal (file atau direktori); kembalikan (done, failed).
#[tauri::command(async)]
pub async fn clean_privacy(paths: Vec<String>) -> (usize, Vec<String>) {
    let mut done = 0usize;
    let mut failed = vec![];
    for p in paths {
        let path = Path::new(&p);
        if !path.exists() {
            done += 1;
            continue;
        }
        if !super::is_safe_delete_path(&p) {
            failed.push(format!("{}: path dilindungi", p));
            continue;
        }
        if path.is_dir() {
            match std::fs::remove_dir_all(&p) {
                Ok(_) => done += 1,
                Err(e) => failed.push(format!("{}: {}", p, e)),
            }
        } else {
            match std::fs::remove_file(&p) {
                Ok(_) => done += 1,
                Err(e) => failed.push(format!("{}: {}", p, e)),
            }
        }
    }
    (done, failed)
}
