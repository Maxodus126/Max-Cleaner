use serde::Serialize;
use std::collections::HashMap;
use std::fs::File;
use std::io::Read;

#[derive(Serialize)]
pub struct PhotoGroup {
    pub size: u64,
    pub files: Vec<String>,
}

#[derive(Serialize)]
pub struct PhotoItem {
    pub path: String,
    pub size: u64,
    pub dims: (u32, u32),
}

fn png_dims(b: &[u8]) -> Option<(u32, u32)> {
    if b.len() < 24 || &b[0..8] != b"\x89PNG\r\n\x1a\n" { return None; }
    Some(((b[16] as u32) << 24 | (b[17] as u32) << 16 | (b[18] as u32) << 8 | b[19] as u32,
          (b[20] as u32) << 24 | (b[21] as u32) << 16 | (b[22] as u32) << 8 | b[23] as u32))
}

fn jpeg_dims(b: &[u8]) -> Option<(u32, u32)> {
    if b.len() < 4 || b[0] != 0xFF || b[1] != 0xD8 { return None; }
    let mut i = 2usize;
    while i + 9 < b.len() {
        if b[i] != 0xFF { i += 1; continue; }
        let m = b[i + 1];
        if m == 0xC0 || m == 0xC2 || m == 0xC1 || m == 0xC3 {
            let h = (b[i + 5] as u32) << 8 | b[i + 6] as u32;
            let w = (b[i + 7] as u32) << 8 | b[i + 8] as u32;
            return Some((w, h));
        }
        if m >= 0xD0 && m <= 0xD7 { i += 2; continue; }
        let len = (b[i + 2] as usize) << 8 | b[i + 3] as usize;
        if len < 2 { break; }
        i += 2 + len;
    }
    None
}

fn image_dims(p: &str) -> Option<(u32, u32)> {
    let mut f = File::open(p).ok()?;
    let mut buf = [0u8; 256];
    let n = f.read(&mut buf).ok()?;
    let b = &buf[..n];
    if b.starts_with(b"\x89PNG") { png_dims(b) }
    else if b.starts_with(b"\xFF\xD8") { jpeg_dims(b) }
    else { None }
}

fn user_photo_dirs() -> Vec<String> {
    let mut out = vec![];
    if let Some(h) = std::env::var_os("USERPROFILE") {
        let home = h.to_string_lossy().to_string();
        for f in ["Pictures", "Desktop", "Downloads"] {
            let p = format!("{}\\{}", home, f);
            if std::path::Path::new(&p).exists() { out.push(p); }
        }
    }
    out
}

#[tauri::command(async)]
pub async fn similar_photos(limit: usize) -> Vec<PhotoGroup> {
    let ext = ["jpg", "jpeg", "png"];
    let mut items: Vec<PhotoItem> = vec![];
    for root in user_photo_dirs() {
        let mut stack = vec![root];
        while let Some(d) = stack.pop() {
            let Ok(rd) = std::fs::read_dir(&d) else { continue };
            for e in rd.filter_map(|x| x.ok()) {
                let p = e.path();
                if p.is_dir() {
                    stack.push(p.to_string_lossy().into_owned());
                } else if p.is_file() {
                    let e2 = p.extension().and_then(|x| x.to_str()).unwrap_or("").to_lowercase();
                    if ext.contains(&e2.as_str()) {
                        if let Ok(m) = std::fs::metadata(&p) {
                            if m.len() >= 20_000 {
                                if let Some(dims) = image_dims(&p.to_string_lossy()) {
                                    items.push(PhotoItem { path: p.to_string_lossy().into_owned(), size: m.len(), dims });
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    // Kelompokkan berdasar ukuran + dimensi (near-duplikat).
    let mut map: HashMap<(u64, u32, u32), Vec<String>> = HashMap::new();
    for it in items {
        map.entry((it.size, it.dims.0, it.dims.1)).or_default().push(it.path);
    }
    let mut groups: Vec<PhotoGroup> = map.into_iter()
        .filter(|(_, v)| v.len() > 1)
        .map(|((size, _, _), files)| PhotoGroup { size, files })
        .collect();
    groups.sort_by(|a, b| b.size.cmp(&a.size));
    groups.truncate(limit.min(200));
    groups
}
