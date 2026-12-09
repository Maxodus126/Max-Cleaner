use serde::Serialize;
use std::path::Path;

#[derive(Serialize)]
pub struct ChatItem {
    pub app: String,
    pub path: String,
    pub size: u64,
    pub kind: String,
}

const MEDIA: &[&str] = &["jpg", "jpeg", "png", "gif", "webp", "heic", "mp4", "mov", "mkv", "webm", "opus", "ogg", "mp3", "m4a", "aac", "wav", "pdf", "doc", "docx", "zip", "rar"];

fn kinds(p: &Path) -> String {
    let ext = p.extension().and_then(|x| x.to_str()).unwrap_or("").to_lowercase();
    if ext == "jpg" || ext == "jpeg" || ext == "png" || ext == "gif" || ext == "webp" || ext == "heic" { "foto".into() }
    else if ext == "mp4" || ext == "mov" || ext == "mkv" || ext == "webm" { "video".into() }
    else if ext == "mp3" || ext == "m4a" || ext == "aac" || ext == "wav" || ext == "opus" || ext == "ogg" { "suara".into() }
    else if ext == "pdf" || ext == "doc" || ext == "docx" || ext == "zip" || ext == "rar" { "dokumen".into() }
    else { "lainnya".into() }
}

fn scan_media(root: &str, app: &str, out: &mut Vec<ChatItem>) {
    if !Path::new(root).exists() { return; }
    let mut seen = 0usize;
    let mut stack = vec![root.to_string()];
    while let Some(d) = stack.pop() {
        if seen >= 5000 { break; }
        let Ok(rd) = std::fs::read_dir(&d) else { continue };
        for e in rd.filter_map(|x| x.ok()) {
            let p = e.path();
            if p.is_dir() {
                stack.push(p.to_string_lossy().into_owned());
            } else if p.is_file() {
                let ext = p.extension().and_then(|x| x.to_str()).unwrap_or("").to_lowercase();
                if MEDIA.contains(&ext.as_str()) {
                    if let Ok(m) = std::fs::metadata(&p) {
                        if m.len() > 0 {
                            out.push(ChatItem { app: app.to_string(), path: p.to_string_lossy().into_owned(), size: m.len(), kind: kinds(&p) });
                            seen += 1;
                        }
                    }
                }
            }
        }
    }
}

#[tauri::command(async)]
pub async fn scan_chat() -> Vec<ChatItem> {
    let mut out = vec![];
    let apd = std::env::var_os("APPDATA").map(|x| x.to_string_lossy().to_string());
    let lad = std::env::var_os("LOCALAPPDATA").map(|x| x.to_string_lossy().to_string());
    let home = std::env::var_os("USERPROFILE").map(|x| x.to_string_lossy().to_string());

    // WhatsApp Desktop & Business
    if let Some(a) = &apd {
        scan_media(&format!("{}\\WhatsApp", a), "WhatsApp", &mut out);
        scan_media(&format!("{}\\WhatsApp Business", a), "WhatsApp Business", &mut out);
    }
    if let Some(l) = &lad {
        scan_media(&format!("{}\\WhatsApp", l), "WhatsApp", &mut out);
    }
    // Telegram Desktop
    if let Some(a) = &apd {
        scan_media(&format!("{}\\Telegram Desktop\\tdata\\user_data\\media", a), "Telegram", &mut out);
    }
    if let Some(h) = &home {
        scan_media(&format!("{}\\Downloads\\Telegram Desktop", h), "Telegram", &mut out);
    }
    // Rekaman Zoom
    if let Some(h) = &home {
        scan_media(&format!("{}\\Documents\\Zoom", h), "Zoom", &mut out);
    }
    // Skype
    if let Some(a) = &apd {
        scan_media(&format!("{}\\Microsoft\\Skype for Desktop", a), "Skype", &mut out);
    }
    out.sort_by(|a, b| b.size.cmp(&a.size));
    out
}

#[tauri::command(async)]
pub async fn clean_chat(items: Vec<String>) -> u64 {
    let mut freed = 0u64;
    for p in items {
        let path = Path::new(&p);
        if !path.is_file() { continue; }
        if !super::is_safe_delete_path(&p) { continue; }
        let before = std::fs::metadata(path).map(|m| m.len()).unwrap_or(0);
        let _ = std::fs::remove_file(path);
        let after = if path.exists() { std::fs::metadata(path).map(|m| m.len()).unwrap_or(0) } else { 0 };
        freed += before.saturating_sub(after);
    }
    freed
}
