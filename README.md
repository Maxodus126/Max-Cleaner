# Max Clean

<div align="center">

# Max Clean

**Pembersih & perawatan Windows gratis** — port dari [djie-clean (macOS)](https://github.com/masadjie/djie-clean) dibangun dengan **Tauri v2 + Rust**.

Semua pemindaian berjalan di komputer kamu — tanpa akun, tanpa server, tanpa telemetry.

[![GitHub release](https://img.shields.io/github/v/release/Maxodus126/Max-Cleaner?include_prereleases)](https://github.com/Maxodus126/Max-Cleaner/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Windows 10/11](https://img.shields.io/badge/Windows-10%2F11-0078D6?logo=windows)](https://github.com/Maxodus126/Max-Cleaner/releases)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24C767?logo=tauri)](https://tauri.app)

</div>

---

## 📦 Download

<table>
  <tr>
    <td><b>Artefak</b></td>
    <td><b>Ukuran</b></td>
    <td><b>Unduh</b></td>
  </tr>
  <tr>
    <td><b>Installer</b> (disarankan)</td>
    <td>7.3 MB</td>
    <td><a href="https://github.com/Maxodus126/Max-Cleaner/releases/latest/download/maxcleaner%20setup.exe">⬇️ maxcleaner setup.exe</a></td>
  </tr>
  <tr>
    <td><b>Portabel</b> (tanpa install)</td>
    <td>26 MB</td>
    <td><a href="https://github.com/Maxodus126/Max-Cleaner/releases/latest/download/max-clean.exe">⬇️ max-clean.exe</a></td>
  </tr>
</table>

> **Syarat:** Windows 10 atau Windows 11 (64-bit). WebView2 Runtime tersedia otomatis melalui Windows Update.

---

## ✨ Fitur

<table>
  <tr>
    <td width="25%"><b>Smart Scan</b></td>
    <td width="75%">Semua pemeriksaan dalam satu klik</td>
  </tr>
  <tr>
    <td><b>Sampah Sistem</b></td>
    <td>Scan & hapus temp, cache browser, cache dev tools, log sistem</td>
  </tr>
  <tr>
    <td><b>Tempat Sampah</b></td>
    <td>Lihat ukuran & kosongkan Recycle Bin permanen</td>
  </tr>
  <tr>
    <td><b>Deep Clean</b></td>
    <td>Cache browser/Electron, installer lama, folder build basi (node_modules, target)</td>
  </tr>
  <tr>
    <td><b>Cloud</b></td>
    <td>Cache OneDrive, Google Drive, Dropbox</td>
  </tr>
  <tr>
    <td><b>Chat</b></td>
    <td>Lampiran WhatsApp, Telegram, Zoom, Skype</td>
  </tr>
  <tr>
    <td><b>File</b></td>
    <td>Peta Ruang, File Besar & Lama, File Duplikat, Foto Mirip</td>
  </tr>
  <tr>
    <td><b>Keamanan</b></td>
    <td>Audit Windows Defender + autostart mencurigakan</td>
  </tr>
  <tr>
    <td><b>Privasi</b></td>
    <td>Riwayat browser, cookie, riwayat formulir</td>
  </tr>
  <tr>
    <td><b>Aplikasi</b></td>
    <td>Uninstaller, Startup & Agen</td>
  </tr>
  <tr>
    <td><b>Optimasi</b></td>
    <td>Perawatan (temp & DNS cache)</td>
  </tr>
  <tr>
    <td><b>Jaringan</b></td>
    <td>Scan jaringan, Speedtest, Password Wi-Fi</td>
  </tr>
</table>

---

## 🚀 Cara Instalasi

1. Unduh **maxcleaner setup.exe** dari [halaman rilis](https://github.com/Maxodus126/Max-Cleaner/releases/latest).
2. Jalankan installer → centang **Saya setuju dengan lisensi di atas**.
3. Pilih folder instalasi (default: `C:\Program Files\Max Clean`).
4. Buka **Start Menu → Max Clean** dan mulai membersihkan.

### Atau versi portabel

Unduh **max-clean.exe**, jalankan langsung tanpa perlu install.

---

## 📸 Tampilan Aplikasi

<table>
  <tr>
    <td><b>Dashboard — Smart Scan</b></td>
    <td><b>Monitor — CPU, RAM, Disk</b></td>
  </tr>
  <tr>
    <td>
      <img src="docs/screenshots/dashboard.png" alt="Dashboard — Smart Scan" width="100%" />
    </td>
    <td>
      <img src="docs/screenshots/monitor.png" alt="Monitor" width="100%" />
    </td>
  </tr>
  <tr>
    <td><b>Junk — Sampah Sistem</b></td>
    <td><b>Deep Clean</b></td>
  </tr>
  <tr>
    <td>
      <img src="docs/screenshots/junk.png" alt="Sampah Sistem" width="100%" />
    </td>
    <td>
      <img src="docs/screenshots/deep.png" alt="Deep Clean" width="100%" />
    </td>
  </tr>
</table>

*Tambahkan screenshot Anda sendiri di `docs/screenshots/` dan uncomment baris di atas.*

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
