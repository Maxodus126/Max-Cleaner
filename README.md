# Max Cleaner

<div align="center">

# Max Cleaner

**Pembersih & perawatan Windows gratis, dibangun ulang oleh Tim Max Cleaner.**  
Dibangun dengan **Tauri v2 + Rust**. Semua pemindaian berjalan lokal — tanpa akun, tanpa server, tanpa telemetry.

[![GitHub release](https://img.shields.io/github/v/release/Maxodus126/Max-Cleaner?include_prereleases)](https://github.com/Maxodus126/Max-Cleaner/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Windows 10/11](https://img.shields.io/badge/Windows-10%2F11-0078D6?logo=windows)](https://github.com/Maxodus126/Max-Cleaner/releases)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24C767?logo=tauri)](https://tauri.app)

</div>

---

## 📦 Download

> Tombol unduh di [halaman GitHub.io](https://maxodus126.github.io/Max-Cleaner/) otomatis menunjuk rilis terbaru. App juga menampilkan banner pembaruan saat versi baru tersedia.

<table>
  <tr>
    <td><b>Artefak</b></td>
    <td><b>Unduh</b></td>
  </tr>
  <tr>
    <td><b>Installer</b> (disarankan)</td>
    <td><a href="https://github.com/Maxodus126/Max-Cleaner/releases/latest">⬇️ Lihat Rilis Terbaru →</a></td>
  </tr>
</table>

> **Syarat:** Windows 10 atau Windows 11 (64-bit). WebView2 Runtime tersedia otomatis melalui Windows Update.

---

## ✨ Fitur

| Modul | Fungsi |
|---|---|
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
| **Optimasi** | Perawatan (temp & DNS cache) |
| **Jaringan** | Scan jaringan, Speedtest, Password Wi-Fi |
| **Pembaruan** | Banner update mandiri — cek rilis terbaru dari dalam app |

---

## 🚀 Cara Instalasi

1. Unduh installer dari [halaman rilis](https://github.com/Maxodus126/Max-Cleaner/releases/latest).
2. Jalankan installer → centang **Saya setuju dengan lisensi di atas**.
3. Pilih folder instalasi.
4. Buka **Start Menu → Max Cleaner** dan mulai membersihkan.

---

## 🛠️ Build Sendiri

```bash
# Clone repo
git clone https://github.com/Maxodus126/Max-Cleaner.git
cd Max-Cleaner

# Install dependencies
npm install

# Build frontend
npm run build

# Build aplikasi desktop (Windows)
npx tauri build
```

Hasil build ada di `src-tauri/target/release/bundle/nsis/`.

---

## 🔑 Penandatanganan & Pembaruan

Untuk menandatangani pembaruan, proyek ini menyediakan keystore **Tauri signer**:

```bash
# Generate kunci baru (simpan aman, jangan di-commit)
npx tauri signer generate --ci --password "<PASSWORD>" -w .keys/maxcleaner.key
```

- Kunci privat & password disimpan di `.keys/` (di-gitignore).
- Kunci publik (`.pub`) digunakan untuk memverifikasi berkas pembaruan.
- Detail lengkap kesiapan rilis: [docs/STORE-README.md](docs/STORE-README.md).

---

## 📄 Lisensi

[MIT License](LICENSE.md)

---

## 🙏 Terima Kasih

Dibangun & dirawat oleh Tim Max Cleaner. Terima kasih atas semua laporan bug, saran fitur, dan dukungan.

---

**Max Cleaner** — Windows kamu, lega lagi. 🌿
