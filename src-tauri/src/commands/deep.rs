use serde::Serialize;
use std::fs;
use std::path::Path;

#[derive(Serialize)]
pub struct DeepItem {
    pub name: String,
    pub path: String,
    pub size: u64,
    pub group: String,
    pub safe: bool,
}

fn dir_size(p: &str) -> u64 {
    super::dir_size(p)
}

#[tauri::command(async)]
pub async fn scan_deep() -> Vec<DeepItem> {
    let mut out: Vec<DeepItem> = vec![];
    let lad = std::env::var_os("LOCALAPPDATA").map(|x| x.to_string_lossy().to_string());
    let home = std::env::var_os("USERPROFILE").map(|x| x.to_string_lossy().to_string());

    // 1. Cache browser (Chromium): service worker + GPU caches per profil.
    if let Some(l) = &lad {
        for (bname, root) in [
            ("Chrome", "Google\\Chrome\\User Data"),
            ("Edge", "Microsoft\\Edge\\User Data"),
            ("Brave", "BraveSoftware\\Brave-Browser\\User Data"),
        ] {
            let base = format!("{}\\{}", l, root);
            if let Ok(rd) = fs::read_dir(&base) {
                for e in rd.filter_map(|x| x.ok()) {
                    let p = e.path();
                    if !p.is_dir() { continue; }
                    let prof = p.file_name().and_then(|n| n.to_str()).unwrap_or("");
                    if prof != "Default" && !prof.starts_with("Profile ") { continue; }
                    for sub in ["Service Worker\\CacheStorage", "Service Worker\\ScriptCache", "Code Cache", "GPUCache", "DawnCache"] {
                        let s = p.join(sub);
                        if s.exists() {
                            let sz = dir_size(&s.to_string_lossy());
                            if sz > 0 {
                                out.push(DeepItem {
                                    name: format!("{} · {} (cache web)", bname, prof),
                                    path: s.to_string_lossy().into_owned(),
                                    size: sz, group: "browser".into(), safe: true,
                                });
                            }
                        }
                    }
                }
            }
        }
    }

    // 2. Cache aplikasi Electron/web (Cache, Code Cache, GPUCache).
    if let Some(l) = &lad {
        let skip = ["Google", "Microsoft", "BraveSoftware", "WhatsApp", "Discord", "Slack"];
        if let Ok(rd) = fs::read_dir(l) {
            for e in rd.filter_map(|x| x.ok()) {
                let p = e.path();
                if !p.is_dir() { continue; }
                let name = p.file_name().and_then(|n| n.to_str()).unwrap_or("");
                if skip.contains(&name) { continue; }
                // Kumpulkan sub-folder cache yang ada; simpan path penuh tiap sub-folder
                // agar pembersihan hanya menghapus folder cache, bukan seluruh app.
                let mut subs: Vec<String> = vec![];
                let mut total = 0u64;
                for sub in ["Cache", "Code Cache", "GPUCache", "CachedData", "Service Worker\\CacheStorage"] {
                    let s = p.join(sub);
                    if s.exists() {
                        let sz = dir_size(&s.to_string_lossy());
                        if sz > 0 { total += sz; subs.push(s.to_string_lossy().into_owned()); }
                    }
                }
                if total >= 5_000_000 {
                    // Satu item per sub-folder agar path benar-benar dapat dihapus.
                    for s in subs {
                        let sz = dir_size(&s);
                        if sz > 0 {
                            out.push(DeepItem { name: format!("{} · {}", name, s.rsplit('\\').next().unwrap_or("cache")), path: s, size: sz, group: "electron".into(), safe: true });
                        }
                    }
                }
            }
        }
    }

    // 3. Installer lama di Downloads (>7 hari).
    if let Some(h) = &home {
        let dl = format!("{}\\Downloads", h);
        let cutoff = 7 * 86400;
        if let Ok(rd) = fs::read_dir(&dl) {
            for e in rd.filter_map(|x| x.ok()) {
                let p = e.path();
                let is_file = p.is_file();
                let ext = p.extension().and_then(|x| x.to_str()).unwrap_or("").to_lowercase();
                if is_file && (ext == "exe" || ext == "msi") {
                    if let Ok(m) = fs::metadata(&p) {
                        let age = m.modified().ok().and_then(|t| t.elapsed().ok()).map(|d| d.as_secs()).unwrap_or(0);
                        if age >= cutoff && m.len() >= 1_000_000 {
                            out.push(DeepItem {
                                name: p.file_name().and_then(|n| n.to_str()).unwrap_or("").to_string(),
                                path: p.to_string_lossy().into_owned(),
                                size: m.len(), group: "installers".into(), safe: false,
                            });
                        }
                    }
                }
            }
        }
    }

    // 4. Folder build basi: node_modules & Cargo target, tidak disentuh 30+ hari.
    if let Some(h) = &home {
        let cutoff = 30 * 86400;
        let mut stack = vec![h.clone()];
        let mut scanned = 0usize;
        while let Some(dir) = stack.pop() {
            if scanned >= 4000 { break; }
            scanned += 1;
            let Ok(rd) = fs::read_dir(&dir) else { continue };
            for e in rd.filter_map(|x| x.ok()) {
                let p = e.path();
                if !p.is_dir() { continue; }
                let name = p.file_name().and_then(|n| n.to_str()).unwrap_or("").to_string();
                if name == "node_modules" {
                    let manifest = p.parent().map(|pp| pp.join("package.json"));
                    let src = manifest.filter(|m| m.exists()).unwrap_or_else(|| p.clone());
                    if let Ok(m) = fs::metadata(&src) {
                        let age = m.modified().ok().and_then(|t| t.elapsed().ok()).map(|d| d.as_secs()).unwrap_or(0);
                        if age >= cutoff {
                            let sz = dir_size(&p.to_string_lossy());
                            if sz >= 20_000_000 {
                                out.push(DeepItem {
                                    name: format!("{} · node_modules", p.parent().and_then(|pp| pp.file_name()).and_then(|n| n.to_str()).unwrap_or("")),
                                    path: p.to_string_lossy().into_owned(),
                                    size: sz, group: "buildDirs".into(), safe: false,
                                });
                            }
                        }
                    }
                } else if name == "target" && p.parent().map(|pp| pp.join("Cargo.toml").exists()).unwrap_or(false) {
                    if let Ok(m) = fs::metadata(&p) {
                        let age = m.modified().ok().and_then(|t| t.elapsed().ok()).map(|d| d.as_secs()).unwrap_or(0);
                        if age >= cutoff {
                            let sz = dir_size(&p.to_string_lossy());
                            if sz >= 20_000_000 {
                                out.push(DeepItem {
                                    name: format!("{} · target", p.parent().and_then(|pp| pp.file_name()).and_then(|n| n.to_str()).unwrap_or("")),
                                    path: p.to_string_lossy().into_owned(),
                                    size: sz, group: "buildDirs".into(), safe: false,
                                });
                            }
                        }
                    }
                } else {
                    // jangan turun ke dalam node_modules / target
                    if name != "node_modules" && name != "target" && name != "$RECYCLE.BIN" {
                        stack.push(p.to_string_lossy().into_owned());
                    }
                }
            }
        }
    }

    out.sort_by(|a, b| b.size.cmp(&a.size));
    out
}

#[tauri::command(async)]
pub async fn clean_deep(items: Vec<String>) -> u64 {
    let mut freed = 0u64;
    for p in items {
        let path = Path::new(&p);
        if !path.exists() { continue; }
        if !super::is_safe_delete_path(&p) { continue; }
        let before = if path.is_dir() { super::dir_size(path.to_str().unwrap_or("")) } else { fs::metadata(path).map(|m| m.len()).unwrap_or(0) };
        if path.is_dir() { let _ = fs::remove_dir_all(path); }
        else { let _ = fs::remove_file(path); }
        // Hitung selisih nyata: hapus bisa gagal sebagian (file terkunci).
        let after = if path.exists() {
            if path.is_dir() { super::dir_size(path.to_str().unwrap_or("")) } else { fs::metadata(path).map(|m| m.len()).unwrap_or(0) }
        } else { 0 };
        freed += before.saturating_sub(after);
    }
    freed
}
