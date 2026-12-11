// Metadata modul. Ikon tidak memakai emoji (antislop-ui): nav bar ini
// hanya menampilkan label teks, sehingga tidak ada ikon dekoratif.
export interface ModuleMeta {
  id: string;
  key: string;          // i18n key judul
  sub: string;          // i18n key subtitle
  section: string;      // i18n key section
  g0: string; g1: string; glow: string; glow2: string;
}

const c = (r: number, g: number, b: number) => `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;

// Gradient per modul dipertahankan sebagai identitas aksen (R-01): hanya
// dipakai pada elemen kaca dashboard, bukan latar seluruh UI.
export const MODULES: ModuleMeta[] = [
  { id: "dashboard", key: "Pindai Cerdas", sub: "Semua dalam sekali klik", section: "", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "monitor", key: "Monitor", sub: "Disk, RAM, CPU, jaringan", section: "", g0: c(.23,.51,.96), g1: c(.15,.39,.80), glow: c(.45,.70,1), glow2: c(.35,.60,1) },

  { id: "junk", key: "Sampah Sistem", sub: "Cache & log", section: "Pembersihan", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "deep", key: "Deep Clean", sub: "Browser, backup, build lama", section: "Pembersihan", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "chatFiles", key: "Lampiran Chat", sub: "WhatsApp, Telegram", section: "Pembersihan", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "cloud", key: "Pembersihan Cloud", sub: "Google Drive, OneDrive", section: "Pembersihan", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "trash", key: "Tempat Sampah", sub: "Kosongkan permanen", section: "Pembersihan", g0: c(.94,.27,.27), g1: c(.80,.20,.20), glow: c(1,.50,.50), glow2: c(1,.40,.40) },

  { id: "spaceLens", key: "Peta Ruang", sub: "Folder paling makan tempat", section: "File", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "large", key: "File Besar & Lama", sub: "Pemakan ruang terbesar", section: "File", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "duplicates", key: "File Duplikat", sub: "Salinan sama persis", section: "File", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "similarPhotos", key: "Foto Mirip", sub: "Jepretan beruntun", section: "File", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "shredder", key: "Penghapus Permanen", sub: "Hapus tanpa Recycle Bin", section: "File", g0: c(.94,.27,.27), g1: c(.80,.20,.20), glow: c(1,.50,.50), glow2: c(1,.40,.40) },

  { id: "malware", key: "Perlindungan Malware", sub: "Defender & autostart", section: "Keamanan", g0: c(.23,.51,.96), g1: c(.15,.39,.80), glow: c(.45,.70,1), glow2: c(.35,.60,1) },
  { id: "privacy", key: "Privasi", sub: "Riwayat, cookie, jejak", section: "Keamanan", g0: c(.23,.51,.96), g1: c(.15,.39,.80), glow: c(.45,.70,1), glow2: c(.35,.60,1) },

  { id: "updater", key: "Pembaruan Aplikasi", sub: "Versi baru semua app", section: "Aplikasi", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "uninstaller", key: "Uninstaller", sub: "Hapus app sampai bersih", section: "Aplikasi", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },
  { id: "startup", key: "Startup & Agen", sub: "Program latar belakang", section: "Aplikasi", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },

  { id: "maintenance", key: "Perawatan", sub: "DNS, RAM, disk, temp", section: "Optimasi", g0: c(.13,.77,.50), g1: c(.09,.64,.41), glow: c(.34,.90,.60), glow2: c(.20,.83,.60) },

  { id: "network", key: "Scan Jaringan", sub: "Perangkat di Wi-Fi sama", section: "Jaringan", g0: c(.23,.51,.96), g1: c(.15,.39,.80), glow: c(.45,.70,1), glow2: c(.35,.60,1) },
  { id: "speedtest", key: "Speedtest", sub: "Unduh & unggah", section: "Jaringan", g0: c(.23,.51,.96), g1: c(.15,.39,.80), glow: c(.45,.70,1), glow2: c(.35,.60,1) },
  { id: "wifi", key: "Password Wi-Fi", sub: "Lihat yang tersimpan", section: "Jaringan", g0: c(.23,.51,.96), g1: c(.15,.39,.80), glow: c(.45,.70,1), glow2: c(.35,.60,1) },

  { id: "about", key: "Tentang", sub: "Versi & pengaturan", section: "Lainnya", g0: c(.40,.45,.52), g1: c(.30,.35,.42), glow: c(.60,.65,.72), glow2: c(.50,.55,.62) },
  { id: "donate", key: "Open Source", sub: "GitHub & rilis", section: "Lainnya", g0: c(.40,.45,.52), g1: c(.30,.35,.42), glow: c(.60,.65,.72), glow2: c(.50,.55,.62) },
];

export const mod = (id: string) => MODULES.find(m => m.id === id)!;
