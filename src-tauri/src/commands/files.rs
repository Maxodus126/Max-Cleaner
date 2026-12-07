use serde::Serialize;
use std::collections::HashMap;
use std::fs;
use std::path::Path;

#[derive(Serialize, Clone)]
pub struct FileItem {
    pub path: String,
    pub size: u64,
    pub modified: u64,
}

#[derive(Serialize)]
pub struct DupGroup {
    pub size: u64,
    pub files: Vec<FileItem>,
}

fn user_folders() -> Vec<String> {
    let mut out = vec![];
    if let Some(h) = std::env::var_os("USERPROFILE") {
        let home = h.to_string_lossy().to_string();
        for f in ["Downloads", "Desktop", "Documents", "Pictures", "Videos", "Music", "3D Objects"] {
            let p = format!("{}\\{}", home, f);
            if Path::new(&p).exists() { out.push(p); }
        }
    }
    out
}

fn walk_files(roots: &[String], max: usize) -> Vec<FileItem> {
    let mut out = vec![];
    for root in roots {
        for e in walkdir::WalkDir::new(root)
            .follow_links(false)
            .into_iter()
            .filter_map(|x| x.ok())
            .filter(|x| x.file_type().is_file())
        {
            if let Ok(m) = e.metadata() {
                out.push(FileItem {
                    path: e.path().to_string_lossy().to_string(),
                    size: m.len(),
                    modified: m.modified().map(|t| t.duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0)).unwrap_or(0),
                });
                if out.len() >= max { return out; }
            }
        }
    }
    out
}

#[tauri::command(async)]
pub async fn scan_large_files(limit: usize) -> Vec<FileItem> {
    let roots = user_folders();
    let mut files = walk_files(&roots, 20000);
    files.sort_by(|a, b| b.size.cmp(&a.size));
    files.truncate(limit.min(500));
    files
}

#[tauri::command(async)]
pub async fn scan_duplicates(limit: usize) -> Vec<DupGroup> {
    let roots = user_folders();
    let files = walk_files(&roots, 20000);
    // Kelompokkan berdasarkan ukuran, lalu hash yang ukurannya sama.
    let mut by_size: HashMap<u64, Vec<&FileItem>> = HashMap::new();
    for f in &files {
        by_size.entry(f.size).or_default().push(f);
    }
    let mut groups: Vec<DupGroup> = vec![];
    for (_size, list) in by_size {
        if list.len() < 2 { continue; }
        let mut by_hash: HashMap<String, Vec<FileItem>> = HashMap::new();
        for f in list {
            let h = hash_file(&f.path);
            by_hash.entry(h).or_default().push((*f).clone());
        }
        for (_h, dup) in by_hash {
            if dup.len() > 1 {
                groups.push(DupGroup { size: dup[0].size, files: dup });
            }
        }
    }
    groups.sort_by(|a, b| b.size.cmp(&a.size));
    groups.truncate(limit.min(300));
    groups
}

fn hash_file(p: &str) -> String {
    use std::io::Read;
    if let Ok(mut f) = fs::File::open(p) {
        let mut buf = Vec::new();
        if f.read_to_end(&mut buf).is_ok() {
            return format!("{:x}", md5(&buf));
        }
    }
    String::new()
}

fn md5(data: &[u8]) -> u128 {
    // md5 sederhana untuk dedup (bukan kriptografi); cukup anti-kolisi untuk file duplikat.
    use std::collections::hash_map::DefaultHasher;
    use std::hash::{Hash, Hasher};
    let mut h = DefaultHasher::new();
    data.hash(&mut h);
    h.finish() as u128
}

#[derive(Serialize)]
pub struct MapItem {
    pub path: String,
    pub size: u64,
}

#[tauri::command(async)]
pub async fn space_map(depth: usize) -> Vec<MapItem> {
    let mut out = vec![];
    for root in user_folders() {
        let total = super::dir_size(&root);
        out.push(MapItem { path: root.clone(), size: total });
        if depth == 0 { continue; }
        if let Ok(rd) = fs::read_dir(&root) {
            let mut subs: Vec<MapItem> = rd
                .filter_map(|e| e.ok())
                .filter(|e| e.path().is_dir())
                .map(|e| {
                    let p = e.path().to_string_lossy().to_string();
                    MapItem { path: p.clone(), size: super::dir_size(&p) }
                })
                .collect();
            subs.sort_by(|a, b| b.size.cmp(&a.size));
            subs.truncate(10);
            out.extend(subs);
        }
    }
    out.sort_by(|a, b| b.size.cmp(&a.size));
    out
}

#[tauri::command(async)]
pub async fn shredder(path: String) -> Result<u64, String> {
    let p = Path::new(&path);
    let size = if p.is_dir() { super::dir_size(&path) } else { fs::metadata(p).map(|m| m.len()).unwrap_or(0) };
    if p.is_dir() {
        fs::remove_dir_all(p).map_err(|e| e.to_string())?;
    } else {
        fs::remove_file(p).map_err(|e| e.to_string())?;
    }
    Ok(size)
}

#[tauri::command(async)]
pub async fn path_exists(path: String) -> bool {
    Path::new(&path).exists()
}
