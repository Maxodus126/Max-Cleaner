// i18n minimal — struktur meniru repo asli (ID + EN). Terjemahan diambil dari i18n/en.json.
export type Lang = "id" | "en";

const dict: Record<Lang, Record<string, string>> = {
  id: {
    "Max Cleaner": "Max Cleaner",
    "Perawatan Windows": "Perawatan Windows",
    "Dilegakan sesi ini": "Dilegakan sesi ini",
    "Izin lengkap": "Izin lengkap",
    "Izin belum lengkap": "Izin belum lengkap",
    "Pindai Cerdas": "Pindai Cerdas",
    "Mulai lagi": "Mulai lagi",
    "Pindai": "Pindai",
    "Jalankan": "Jalankan",
    "Memindai…": "Memindai…",
    "Beres! Windows kamu lebih lega.": "Beres! Windows kamu lebih lega.",
    "Tugas siap dijalankan": "Tugas siap dijalankan",
    "Beberapa pembersihan tidak dapat dijalankan otomatis.": "Beberapa pembersihan tidak dapat dijalankan otomatis.",
    "Mencari sampah…": "Mencari sampah…",
    "Memeriksa file besar…": "Memeriksa file besar…",
    "Memeriksa aplikasi…": "Memeriksa aplikasi…",
    "Mengukur Tempat Sampah…": "Mengukur Tempat Sampah…",
    "Pembersihan": "Pembersihan",
    "Keamanan": "Keamanan",
    "Tempat Sampah": "Tempat Sampah",
    "Aplikasi": "Aplikasi",
    "File Kamu": "File Kamu",
  },
  en: {
    // ——— shell / sidebar ———
    "Max Cleaner": "Max Cleaner",
    "Perawatan Windows": "Windows care",
    "Dilegakan sesi ini": "Freed this session",
    "Izin lengkap": "Full access",
    "Izin belum lengkap": "Access incomplete",
    "File Kamu": "Your files",

    // ——— label modul (key) ———
    "Pindai Cerdas": "Smart Scan",
    "Monitor": "Monitor",
    "Sampah Sistem": "System Junk",
    "Deep Clean": "Deep Clean",
    "Lampiran Chat": "Chat Attachments",
    "Pembersihan Cloud": "Cloud Cleanup",
    "Tempat Sampah": "Recycle Bin",
    "Peta Ruang": "Space Map",
    "File Besar & Lama": "Large & Old Files",
    "File Duplikat": "Duplicates",
    "Foto Mirip": "Similar Photos",
    "Penghapus Permanen": "Shredder",
    "Perlindungan Malware": "Malware Protection",
    "Privasi": "Privacy",
    "Pembaruan Aplikasi": "App Updates",
    "Uninstaller": "Uninstaller",
    "Startup & Agen": "Startup & Agents",
    "Perawatan": "Maintenance",
    "Scan Jaringan": "Network Scan",
    "Speedtest": "Speedtest",
    "Password Wi-Fi": "Wi-Fi Passwords",
    "Tentang": "About",
    "Donasi": "Donate",

    // ——— sub judul modul (sub) ———
    "Semua dalam sekali klik": "Everything in one click",
    "Disk, RAM, CPU, jaringan": "Disk, RAM, CPU, network",
    "Cache & log": "Caches & logs",
    "Browser, backup, build lama": "Browser, backups, stale builds",
    "WhatsApp, Telegram": "WhatsApp, Telegram",
    "Google Drive, OneDrive": "Google Drive, OneDrive",
    "Kosongkan permanen": "Empty permanently",
    "Folder paling makan tempat": "Folders using the most space",
    "Pemakan ruang terbesar": "Biggest space hogs",
    "Salinan sama persis": "Identical copies",
    "Jepretan beruntun": "Burst shots",
    "Hapus tanpa Recycle Bin": "Delete without Recycle Bin",
    "Defender & autostart": "Defender & autostart",
    "Riwayat, cookie, jejak": "History, cookies, traces",
    "Versi baru semua app": "New versions of all apps",
    "Hapus app sampai bersih": "Remove apps completely",
    "Program latar belakang": "Background programs",
    "DNS, RAM, disk, temp": "DNS, RAM, disk, temp",
    "Perangkat di Wi-Fi sama": "Devices on the same Wi-Fi",
    "Unduh & unggah": "Download & upload",
    "Lihat yang tersimpan": "View saved passwords",
    "Versi & pengaturan": "Version & settings",
    "Dukung pengembang": "Support the developer",

    // ——— section ———
    "Pembersihan": "Cleaning",
    "Keamanan": "Security",
    "Aplikasi": "Apps",
    "File": "Files",
    "Optimasi": "Optimization",
    "Jaringan": "Network",
    "Lainnya": "Other",

    // ——— dashboard ———
    "Aksi Cepat": "Quick Actions",
    "Jalankan Pembersihan": "Run Cleanup",
    "Siap dibersihkan": "Ready to clean",
    "Sampah sistem, cache browser, dan file temp akan dihapus permanen.": "System junk, browser caches and temp files will be deleted permanently.",
    "Bersihkan": "Clean",
    "dibersihkan": "cleaned",
    "Disk": "Disk",

    // ——— umum/langkah ———
    "Pindai": "Scan",
    "Pindai ulang": "Rescan",
    "Pindai folder": "Scan folders",
    "Pindai jaringan": "Scan network",
    "Memindai…": "Scanning…",
    "Muat daftar": "Load list",
    "Muat daftar aplikasi terinstall": "Load installed apps list",
    "Muat ulang": "Reload",
    "Memuat…": "Loading…",
    "Memeriksa…": "Checking…",
    "Mengaudit…": "Auditing…",
    "Menjalankan…": "Running…",
    "Periksa update": "Check for updates",
    "Periksa ulang": "Re-check",
    "Perbarui": "Update",
    "Memperbarui": "Updating",
    "Ulangi": "Retry",
    "Gagal": "Failed",
    "Gagal memeriksa (butuh winget?)": "Failed to check (winget required?)",
    "Tidak ada yang dipilih": "Nothing selected",
    "Tindakan ini tidak bisa dibatalkan.": "This action cannot be undone.",
    "Hapus": "Delete",
    "Hapus semua": "Delete all",
    "Hapus dipilih": "Delete selected",
    "Hapus permanen": "Delete permanently",
    "Kosongkan": "Empty",
    "Nonaktifkan": "Disable",

    // ——— junk ———
    "Tekan Pindai untuk mencari sampah": "Press Scan to find junk",
    "Tidak ada sampah ditemukan": "No junk found",
    "File temp dan cache akan dihapus permanen.": "Temporary files and caches will be deleted permanently.",
    "Hapus sampah sistem?": "Delete system junk?",
    "Sudah dibersihkan": "Cleaned",

    // ——— trash ———
    "Kosongkan Tempat Sampah?": "Empty Recycle Bin?",
    "Semua file di Recycle Bin akan dihapus permanen dan tidak bisa dikembalikan.": "All files in the Recycle Bin will be deleted permanently and cannot be restored.",

    // ——— deep ———
    "Cache browser, Electron, installer lama, folder build": "Browser, Electron, old installers, build folders",
    "Tidak ada yang bisa dibersihkan": "Nothing to clean",
    "Hapus item terpilih?": "Delete selected items?",
    "item akan dihapus permanen.": "items will be deleted permanently.",
    "Gagal membersihkan": "Failed to clean",

    // ——— cloud ———
    "Cache OneDrive, Google Drive, Dropbox": "OneDrive, Google Drive, Dropbox cache",
    "Tidak ada sinkronisasi cloud terdeteksi": "No cloud sync detected",
    "Hapus cache cloud?": "Delete cloud cache?",
    "Cache akan dibuat ulang otomatis saat sinkronisasi berikutnya.": "Cache will be recreated on the next sync.",

    // ——— chat ———
    "Media WhatsApp, Telegram, Zoom, Skype": "WhatsApp, Telegram, Zoom, Skype media",
    "Tidak ada lampiran chat ditemukan": "No chat attachments found",
    "Hapus lampiran chat?": "Delete chat attachments?",
    "Media dari WhatsApp/Telegram akan dihapus dari disk.": "Media from WhatsApp/Telegram will be deleted from disk.",

    // ——— files ———
    "Lihat folder yang paling makan tempat": "See which folders use the most space",
    "Tidak ada data": "No data",
    "Temukan file terbesar di folder kamu": "Find your largest files",
    "Tidak ada file besar": "No large files",
    "Cari file yang isinya sama persis": "Find files with identical content",
    "Tidak ada duplikat ditemukan": "No duplicates found",
    "Tempel path file/folder di sini": "Paste a file/folder path here",
    "File akan dihapus permanen, tidak lewat Recycle Bin.": "The file is deleted permanently, bypassing the Recycle Bin.",
    "Isi path dulu": "Enter a path first",
    "Hapus permanen?": "Delete permanently?",
    "Deteksi foto near-duplikat di Pictures": "Detect near-duplicate photos in Pictures",
    "Tidak ada foto mirip ditemukan": "No similar photos found",
    "Path file": "File path",

    // ——— malware/security ———
    "Audit keamanan": "Security audit",
    "Audit ulang": "Re-audit",
    "Periksa Windows Defender & autostart": "Check Windows Defender & autostart",
    "Versi signature": "Signature version",
    "Scan terakhir": "Last scan",
    "Autostart mencurigakan:": "Suspicious autostart:",
    "Gagal audit": "Audit failed",

    // ——— privacy ———
    "Riwayat browser, cookie, riwayat form": "Browser history, cookies, form history",
    "Tidak ada jejak ditemukan": "No traces found",
    "Hapus data privasi?": "Delete privacy data?",
    "Riwayat & cookie dihapus permanen. Cookie terhapus membuatmu keluar dari situs. Tutup browser dulu.": "History & cookies are deleted permanently. Deleting cookies signs you out of sites. Close browsers first.",
    "Tutup dulu": "Close first",
    "dihapus": "deleted",
    "gagal": "failed",
    "jejak dihapus": "traces deleted",

    // ——— uninstaller/startup/updater ———
    "Tidak ada aplikasi": "No apps",
    "Uninstall": "Uninstall",
    "Uninstall aplikasi?": "Uninstall app?",
    "Uninstaller bawaan aplikasi akan dibuka.": "The app's built-in uninstaller will open.",
    "Menjalankan uninstall": "Running uninstall",
    "Tidak ada program startup": "No startup programs",
    "nonaktif": "disabled",
    "Semua aplikasi sudah terbaru": "All apps are up to date",
    "Periksa pembaruan via winget": "Check updates via winget",

    // ——— maintenance ———
    "Bersihkan temp & cache DNS": "Clean temp & DNS cache",
    "Jalankan perawatan": "Run maintenance",
    "Jalankan lagi": "Run again",

    // ——— network ———
    "Perangkat yang terhubung di jaringan": "Devices connected to your network",
    "Tidak ada perangkat ditemukan": "No devices found",
    "Tampilkan SSID": "Show SSIDs",
    "Lihat password": "View password",
    "Lihat password Wi-Fi yang tersimpan": "View saved Wi-Fi passwords",
    "Tidak ada profil Wi-Fi tersimpan": "No saved Wi-Fi profiles",
    "Mulai speedtest": "Start speedtest",
    "mengukur…": "measuring…",

    // ——— tentang/donasi ———
    "Dukung pengembang asli lewat Saweria:": "Support the original developer via Saweria:",
  },
};

export let lang: Lang = "id";
export function setLang(l: Lang) { lang = l; }
export function L(key: string): string { return dict[lang][key] ?? key; }
export function fmt(bytes: number): string {
  const u = ["B", "KB", "MB", "GB", "TB"];
  let v = bytes, i = 0;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
  return i === 0 ? `${bytes} ${u[0]}` : `${v.toFixed(1)} ${u[i]}`;
}
