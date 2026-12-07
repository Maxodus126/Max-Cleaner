// i18n minimal — struktur meniru repo asli (ID + EN). Terjemahan diambil dari i18n/en.json.
export type Lang = "id" | "en";

const dict: Record<Lang, Record<string, string>> = {
  id: {
    "Max Clean": "Max Clean",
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
    "Max Clean": "Max Clean",
    "Perawatan Windows": "Windows care",
    "Dilegakan sesi ini": "Freed this session",
    "Izin lengkap": "Full access",
    "Izin belum lengkap": "Access incomplete",
    "Pindai Cerdas": "Smart Scan",
    "Mulai lagi": "Start over",
    "Pindai": "Scan",
    "Jalankan": "Run",
    "Memindai…": "Scanning…",
    "Beres! Windows kamu lebih lega.": "Done! Your Windows breathes easier.",
    "Tugas siap dijalankan": "Tasks ready to run",
    "Beberapa pembersihan tidak dapat dijalankan otomatis.": "Some cleanups cannot run automatically.",
    "Mencari sampah…": "Finding junk…",
    "Memeriksa file besar…": "Checking large files…",
    "Memeriksa aplikasi…": "Checking apps…",
    "Mengukur Tempat Sampah…": "Measuring Recycle Bin…",
    "Pembersihan": "Cleaning",
    "Keamanan": "Security",
    "Tempat Sampah": "Recycle Bin",
    "Aplikasi": "Apps",
    "File Kamu": "Your files",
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
