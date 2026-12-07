// Port dari Theme.swift: Module enum + gradient/accent per modul.
// SF Symbols tidak tersedia di web → pakai glif unicode/emoji sederhana.

export interface ModuleMeta {
  id: string;
  key: string;          // i18n key untuk title
  sub: string;          // i18n key untuk subtitle
  icon: string;
  section: string;      // i18n key section
  g0: string; g1: string; glow: string; glow2: string;
}

const c = (r: number, g: number, b: number) => `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;

export const MODULES: ModuleMeta[] = [
  { id: "dashboard", key: "Pindai Cerdas", sub: "Semua dalam sekali klik", icon: "✨", section: "", g0: c(.24,.08,.50), g1: c(.58,.16,.70), glow: c(.98,.40,.86), glow2: c(.72,.95,.40) },
  { id: "monitor", key: "Monitor", sub: "Disk, RAM, CPU, jaringan", icon: "📊", section: "", g0: c(.05,.12,.32), g1: c(.12,.36,.70), glow: c(.45,.85,1), glow2: c(.35,.95,1) },

  { id: "junk", key: "Sampah Sistem", sub: "Cache & log", icon: "🧹", section: "Pembersihan", g0: c(.02,.30,.32), g1: c(.10,.60,.45), glow: c(.75,1,.45), glow2: c(.40,1,.85) },
  { id: "deep", key: "Deep Clean", sub: "Browser, backup, build lama", icon: "🧽", section: "Pembersihan", g0: c(.02,.18,.30), g1: c(.05,.50,.58), glow: c(.40,1,.85), glow2: c(.45,1,.55) },
  { id: "chatFiles", key: "Lampiran Chat", sub: "WhatsApp, Telegram", icon: "💬", section: "Pembersihan", g0: c(.02,.25,.20), g1: c(.07,.55,.38), glow: c(.45,1,.55), glow2: c(.55,.85,1) },
  { id: "cloud", key: "Pembersihan Cloud", sub: "Google Drive, OneDrive", icon: "☁️", section: "Pembersihan", g0: c(.06,.20,.45), g1: c(.20,.55,.90), glow: c(.55,.85,1), glow2: c(.35,1,.80) },
  { id: "trash", key: "Tempat Sampah", sub: "Kosongkan permanen", icon: "🗑️", section: "Pembersihan", g0: c(.40,.06,.16), g1: c(.86,.26,.36), glow: c(1,.62,.35), glow2: c(1,.48,.48) },

  { id: "spaceLens", key: "Peta Ruang", sub: "Folder paling makan tempat", icon: "🥧", section: "File", g0: c(.28,.06,.40), g1: c(.70,.20,.70), glow: c(1,.55,.95), glow2: c(.75,.65,1) },
  { id: "large", key: "File Besar & Lama", sub: "Pemakan ruang terbesar", icon: "📄", section: "File", g0: c(.06,.16,.45), g1: c(.16,.45,.85), glow: c(.35,.95,1), glow2: c(.40,1,.75) },
  { id: "duplicates", key: "File Duplikat", sub: "Salinan sama persis", icon: "📑", section: "File", g0: c(.16,.10,.42), g1: c(.40,.30,.80), glow: c(.75,.65,1), glow2: c(1,.55,.95) },
  { id: "similarPhotos", key: "Foto Mirip", sub: "Jepretan beruntun", icon: "🖼️", section: "File", g0: c(.36,.16,.08), g1: c(.85,.45,.25), glow: c(1,.75,.45), glow2: c(1,.50,.35) },
  { id: "shredder", key: "Penghapus Permanen", sub: "Hapus tanpa Recycle Bin", icon: "🔥", section: "File", g0: c(.36,.06,.06), g1: c(.80,.26,.18), glow: c(1,.50,.35), glow2: c(1,.48,.48) },

  { id: "malware", key: "Perlindungan Malware", sub: "Adware, malware", icon: "🛡️", section: "Keamanan", g0: c(.36,.05,.30), g1: c(.80,.18,.55), glow: c(1,.45,.75), glow2: c(.95,.55,1) },
  { id: "privacy", key: "Privasi", sub: "Riwayat, cookie, jejak", icon: "🙈", section: "Keamanan", g0: c(.26,.06,.40), g1: c(.62,.22,.80), glow: c(.95,.55,1), glow2: c(1,.45,.75) },

  { id: "updater", key: "Pembaruan Aplikasi", sub: "Versi baru semua app", icon: "⬇️", section: "Aplikasi", g0: c(.04,.16,.40), g1: c(.10,.48,.85), glow: c(.45,.85,1), glow2: c(1,.50,.85) },
  { id: "uninstaller", key: "Uninstaller", sub: "Hapus app sampai bersih", icon: "❌", section: "Aplikasi", g0: c(.14,.12,.48), g1: c(.42,.30,.85), glow: c(1,.50,.85), glow2: c(.75,.65,1) },
  { id: "startup", key: "Startup & Agen", sub: "Program latar belakang", icon: "⚡", section: "Aplikasi", g0: c(.42,.16,.06), g1: c(.88,.50,.14), glow: c(1,.90,.35), glow2: c(1,.75,.35) },

  { id: "maintenance", key: "Perawatan", sub: "DNS, RAM, disk, temp", icon: "🔧", section: "Optimasi", g0: c(.40,.20,.04), g1: c(.85,.55,.12), glow: c(1,.75,.35), glow2: c(1,.90,.35) },

  { id: "network", key: "Scan Jaringan", sub: "Perangkat di Wi-Fi sama", icon: "📡", section: "Jaringan", g0: c(.02,.22,.28), g1: c(.05,.55,.55), glow: c(.35,1,.80), glow2: c(.45,.75,1) },
  { id: "speedtest", key: "Speedtest", sub: "Unduh & unggah", icon: "🚀", section: "Jaringan", g0: c(.03,.18,.30), g1: c(.06,.48,.62), glow: c(.40,1,.75), glow2: c(.45,.85,1) },
  { id: "wifi", key: "Password Wi-Fi", sub: "Lihat yang tersimpan", icon: "📶", section: "Jaringan", g0: c(.05,.14,.40), g1: c(.15,.40,.85), glow: c(.45,.75,1), glow2: c(.55,.85,1) },

  { id: "about", key: "Tentang", sub: "Versi & pengaturan", icon: "ℹ️", section: "Lainnya", g0: c(.07,.09,.16), g1: c(.16,.24,.45), glow: c(.55,.80,1), glow2: c(.40,.60,1) },
  { id: "donate", key: "Donasi", sub: "Traktir kopi", icon: "❤️", section: "Lainnya", g0: c(.40,.12,.14), g1: c(.88,.42,.32), glow: c(1,.62,.45), glow2: c(1,.75,.45) },
];

export const mod = (id: string) => MODULES.find(m => m.id === id)!;
