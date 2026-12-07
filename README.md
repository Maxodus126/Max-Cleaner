# Max Clean

**Max Clean** — Pembersih & perawatan Windows gratis. Port dari [djie-clean (macOS)](https://github.com/masadjie/djie-clean) dibangun dengan **Tauri v2 + Rust** untuk Windows 10/11.

Semua pemindaian berjalan di komputer kamu — tanpa akun, tanpa server, tanpa telemetry.

<div align="center">

[![GitHub release](https://img.shields.io/github/v/release/Maxodus126/Max-Cleaner?include_prereleases)](https://github.com/Maxodus126/Max-Cleaner/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Windows 10/11](https://img.shields.io/badge/Windows-10%2F11-0078D6?logo=windows)](https://github.com/Maxodus126/Max-Cleaner/releases)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24C767?logo=tauri)](https://tauri.app)

</div>

---

## 📦 Download

| Artefak | Ukuran | Link |
|---------|--------|------|
| **Installer** (disarankan) | 7.3 MB | [maxcleaner setup.exe](https://github.com/Maxodus126/Max-Cleaner/releases/latest/download/maxcleaner%20setup.exe) |
| **Portabel** (tanpa install) | 26 MB | [max-clean.exe](https://github.com/Maxodus126/Max-Cleaner/releases/latest/download/max-clean.exe) |

> Sistem yang dianjurkan: Windows 10 atau Windows 11 (64-bit). WebView2 Runtime akan tersedia otomatis melalui Windows Update.

---

## ✨ Fitur

| Kategori | Fitur |
|----------|-------|
| **Smart Scan** | Semua pemeriksaan dalam satu klik |
| **Sampah Sistem** | Scan & hapus temp, cache browser, cache dev tools, log sistem |
| **Tempat Sampah** | Lihat ukuran & kosongkan Recycle Bin permanen |
| **Deep Clean** | Cache browser/Electron, installer lama, folder build basi (node_modules, target) |
| **Cloud** | Cache OneDrive, Google Drive, Dropbox |
| **Chat** | Lampiran WhatsApp, Telegram, Zoom, Skype |
| **File** | Peta Ruang, File Besar & Lama, File Duplikat, Foto Mirip |
| **Keamanan** | Audit Windows Defender + autostart mencurigakan |
| **Privasi** | Riwayat browser, cookie, riwayat formulir |
| **Aplikasi** | Uninstaller, Startup & Agen |
| **Optimasi** | Perawatan (temp + DNS cache) |
| **Jaringan** | Scan jaringan, Speedtest, Password Wi-Fi |

---

## 🚀 Cara Instalasi

1. Unduh **maxcleaner setup.exe** dari [halaman rilis](https://github.com/Maxodus126/Max-Cleaner/releases).
2. Jalankan installer → centang **Saya setuju dengan lisensi di atas**.
3. Pilih folder instalasi (default: `C:\Program Files\Max Clean`).
4. Buka **Start Menu → Max Clean** dan mulai membersihkan.

### Atau versi portabel

Unduh **max-clean.exe**, jalankan langsung tanpa perlu install.

---

## 📸 Tampilan

<details>
<summary>Klik untuk melihat tampilan aplikasi</summary>
</summary>

<img src="https://raw.githubusercontent.com/Maxodus126/Max-Cleaner/main/djie-clean-win/src-tauri/icons/icon.png" alt="Max Clean Logo" width="96" />

</details>

---

## 🛠️ Build Sendiri

```bash
# Clone repo
git clone https://github.com/Maxodus126/Max-Cleaner.git
cd Max-Cleaner/djie-clean-win

# Install dependencies
npm install

# Build frontend
npm run build

# Build aplikasi desktop (Windows)
npx tauri build
```

Hasil build ada di `src-tauri/target/release/bundle/nsis/`.

---

## 📄 Lisensi

[MIT License](LICENSE.md)

---

## 🙏 Terima Kasih

Dibuat oleh [Maxodus126](https://github.com/Maxodus126) — port dari [djie-clean (macOS)](https://github.com/masadjie/djie-clean) oleh [Adjie Kurniawan](https://github.com/masadjie).

---

**Max Clean** — Windows kamu, lega lagi. 🌿
