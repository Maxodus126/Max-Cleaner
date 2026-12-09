use serde::Serialize;
use std::fs;
use std::path::Path;

#[derive(Serialize)]
pub struct JunkItem {
    pub path: String,
    pub size: u64,
    pub note: String,
}

#[derive(Serialize)]
pub struct JunkResult {
    pub items: Vec<JunkItem>,
    pub total: u64,
}

fn item_size(p: &str) -> u64 {
    let path = Path::new(p);
    if path.is_file() {
        fs::metadata(path).map(|m| m.len()).unwrap_or(0)
    } else {
        super::dir_size(p)
    }
}

fn scan_dir(roots: Vec<String>, notes: &str, out: &mut Vec<JunkItem>, total: &mut u64) {
    for r in roots {
        // Hanya ambil path yang masih ada di disk.
        if !Path::new(&r).exists() { continue; }
        let s = item_size(&r);
        if s > 0 {
            *total += s;
            out.push(JunkItem { path: r, size: s, note: notes.to_string() });
        }
    }
}

#[tauri::command(async)]
pub async fn scan_junk() -> JunkResult {
    let mut out = vec![];
    let mut total = 0u64;

    // Folder temp user & sistem.
    let user_temp = std::env::var_os("TEMP").map(|x| x.to_string_lossy().to_string());
    let sys_temp = "C:\\Windows\\Temp".to_string();
    let mut roots = vec![];
    if let Some(t) = user_temp { roots.push(t); }
    roots.push(sys_temp);
    scan_dir(roots, "Temp", &mut out, &mut total);

    // Cache browser (Chromium).
    if let Some(l) = std::env::var_os("LOCALAPPDATA") {
        let l = l.to_string_lossy().to_string();
        scan_dir(vec![
            format!("{}\\Google\\Chrome\\User Data\\Default\\Cache", l),
            format!("{}\\Google\\Chrome\\User Data\\Default\\Code Cache", l),
            format!("{}\\Microsoft\\Edge\\User Data\\Default\\Cache", l),
            format!("{}\\Microsoft\\Edge\\User Data\\Default\\Code Cache", l),
            format!("{}\\Microsoft\\Windows\\INetCache", l),
        ], "Cache browser", &mut out, &mut total);
    }

    // Cache dev tools.
    if let Some(h) = std::env::var_os("USERPROFILE") {
        let home = h.to_string_lossy().to_string();
        scan_dir(vec![
            format!("{}\\.cargo\\registry", home),
            format!("{}\\.nuget\\packages", home),
        ], "Cache package manager", &mut out, &mut total);
    }

    // Log sistem.
    if let Some(l) = std::env::var_os("LOCALAPPDATA") {
        let l = l.to_string_lossy().to_string();
        scan_dir(vec![format!("{}\\Microsoft\\Windows\\WER", l)], "Laporan kesalahan", &mut out, &mut total);
    }

    JunkResult { items: out, total }
}

#[tauri::command(async)]
pub async fn clean_junk() -> u64 {
    let res = scan_junk().await;
    let mut freed = 0u64;
    for it in &res.items {
        let p = Path::new(&it.path);
        if !p.exists() { continue; }
        // CATATAN: tidak ada guard `is_safe_delete_path` di sini—item ini
        // berasal dari `scan_junk()` (jalur resmi yang memang diidentifikasi
        // sebagai sampah), bukan input bebas user seperti pada shredder.
        // Untuk folder (mis. %TEMP% root), hapus isinya saja, bukan root-nya.
        // Root TEMP sering dipakai proses aktif sehingga `remove_dir_all` gagal
        // sebagian dan "tering" nyaris nol. Menghapus entri di dalamnya jauh
        // lebih efektif dan tidak merusak folder yang sedang dipakai.
        if p.is_dir() {
            let before = super::dir_size(&it.path);
            if let Ok(rd) = fs::read_dir(p) {
                for e in rd.filter_map(|x| x.ok()) {
                    let cp = e.path();
                    if cp.is_dir() { let _ = fs::remove_dir_all(&cp); }
                    else { let _ = fs::remove_file(&cp); }
                }
            }
            let after = super::dir_size(&it.path);
            freed += before.saturating_sub(after);
        } else {
            let before = fs::metadata(p).map(|m| m.len()).unwrap_or(0);
            let _ = fs::remove_file(p);
            let after = if p.exists() { fs::metadata(p).map(|m| m.len()).unwrap_or(0) } else { 0 };
            freed += before.saturating_sub(after);
        }
    }
    freed
}

#[tauri::command(async)]
pub async fn trash_size() -> u64 {
    // Ukuran Recycle Bin via PowerShell CIM.
    let out = super::ps(
        "$s=0; Get-ChildItem 'C:\\$Recycle.Bin' -Recurse -Force -ErrorAction SilentlyContinue | Where-Object { -not $_.PSIsContainer } | ForEach-Object { $s += $_.Length }; $s",
    );
    out.and_then(|x| x.trim().parse::<u64>().map_err(|e| e.to_string())).unwrap_or(0)
}

#[tauri::command(async)]
pub async fn empty_trash() -> Result<u64, String> {
    let before = trash_size().await;
    super::ps("Clear-RecycleBin -Force -ErrorAction SilentlyContinue")?;
    Ok(before)
}
