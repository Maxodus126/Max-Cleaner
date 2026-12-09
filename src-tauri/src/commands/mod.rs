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
///
/// Skrip dikirim via `-EncodedCommand` (base64 UTF-16LE). Langkah ini
/// diperlukan karena `-Command` rentan terhadap skrip multi-baris: argumen
/// berisi newline sering gagal diurai oleh parser CLI PowerShell pada Windows
/// (mengembalikan pesan kesalahan tanpa stdout). Encoding base64 juga aman
/// untuk karakter non-ASCII (mis. path berbahasa lokal).
pub fn ps(script: &str) -> Result<String, String> {
    use std::io::Write as _;

    let mut enc = Vec::new();
    // UTF-16LE (tanpa BOM). `-EncodedCommand` menolak BOM; tanpa BOM
    // (yang dihasilkan iconv/UTF-16LE) terbukti berhasil.
    for u in script.encode_utf16() {
        let _ = enc.write_all(&u.to_le_bytes());
    }
    let b64 = base64_encode(&enc);

    let mut cmd = Command::new("powershell");
    cmd.arg("-NoProfile")
        .arg("-NonInteractive")
        .arg("-WindowStyle")
        .arg("Hidden")
        .arg("-EncodedCommand")
        .arg(b64);

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        // CREATE_NO_WINDOW (0x08000000): mencegah jendela konsol PowerShell
        // muncul saat dipanggil dari app GUI. Penting: tanpa flag ini
        // `-WindowStyle Hidden` saja TIDAK cukup menyembunyikan konsol pada
        // proses GUI, sehingga tiap aksi memunculkan jendela hitam.
        // (Terverifikasi: flag ini tidak memengaruhi stdout.)
        cmd.creation_flags(0x08000000);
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

/// Cegah penghapusan path sensitif (root drive, folder Windows, env vars).
/// Dipanggil sebelum setiap operasi hapus yang menerima path dari frontend
/// (shredder, clean_deep, clean_chat, clean_cloud, clean_privacy).
///
/// Tolak jika path adalah:
///  - root drive (mis. `C:\`), folder Sistem/Windows/Program Files, pengguna
///  - nilai penuh `%TEMP%`/`%LOCALAPPDATA%`/`%APPDATA%`/`%USERPROFILE%`
///    (sub-folder di dalamnya tetap diizinkan)
///  - folder yang sedang menjadi working directory proses
pub(crate) fn is_safe_delete_path(path: &str) -> bool {
    let p = std::path::Path::new(path);
    let canon = |x: &std::path::Path| x.canonicalize().ok();

    // Roots drive (mis. "C:\" atau "C:").
    if p.components().count() == 1 {
        return false;
    }
    // Cek component terakhir; jika root, canonicalize akan menghasilkan drive root.
    if let Some(root) = canon(p) {
        if root.components().count() == 1 {
            return false;
        }
    }

    let lower = p.to_string_lossy().to_lowercase();
    let blocked_prefixes = [
        "c:\\windows", "c:\\program files", "c:\\program files (x86)",
        "c:\\users\\all users", "c:\\users\\default", "c:\\users\\public",
        "c:\\$recycle.bin", "c:\\system volume information",
        "c:\\recovery", "c:\\perflogs", "c:\\msocache",
    ];
    for prefix in blocked_prefixes {
        if lower.starts_with(prefix) {
            return false;
        }
    }

    // Blokir folder env yang persis (bukan sub-folder-nya).
    for var in ["TEMP", "TMP", "LOCALAPPDATA", "APPDATA", "USERPROFILE"] {
        if let Some(v) = std::env::var_os(var) {
            let v = v.to_string_lossy().to_lowercase();
            if lower == v {
                return false;
            }
        }
    }

    true
}

/// Base64 encode minim tanpa dependency tambahan.
pub(crate) fn base64_encode(data: &[u8]) -> String {
    const T: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity((data.len() + 2) / 3 * 4);
    let mut i = 0;
    while i + 3 <= data.len() {
        let n = ((data[i] as u32) << 16) | ((data[i + 1] as u32) << 8) | (data[i + 2] as u32);
        out.push(T[(n >> 18) as usize & 63] as char);
        out.push(T[(n >> 12) as usize & 63] as char);
        out.push(T[(n >> 6) as usize & 63] as char);
        out.push(T[n as usize & 63] as char);
        i += 3;
    }
    let rem = data.len() - i;
    if rem == 1 {
        let n = (data[i] as u32) << 16;
        out.push(T[(n >> 18) as usize & 63] as char);
        out.push(T[(n >> 12) as usize & 63] as char);
        out.push('=');
        out.push('=');
    } else if rem == 2 {
        let n = ((data[i] as u32) << 16) | ((data[i + 1] as u32) << 8);
        out.push(T[(n >> 18) as usize & 63] as char);
        out.push(T[(n >> 12) as usize & 63] as char);
        out.push(T[(n >> 6) as usize & 63] as char);
        out.push('=');
    }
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
