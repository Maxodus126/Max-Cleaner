# Max Clean

**Max Clean** is a free Windows cleaner & maintenance tool — a port of [djie-clean (macOS)](https://github.com/masadjie/djie-clean) rebuilt as a native desktop app using **Tauri v2 + Rust**.

**Perawatan Windows — gratis, tanpa akun, tanpa server.** Semua pemindaian berjalan di komputer kamu.

## 📦 Download

| Artefak | Link |
|---------|------|
| **Installer** | [maxcleaner setup.exe](https://github.com/Maxodus126/Max-Cleaner/releases/latest/download/maxcleaner%20setup.exe) (7.3 MB) |
| **Portabel** | [max-clean.exe](https://github.com/Maxodus126/Max-Cleaner/releases/latest/download/max-clean.exe) (26 MB) |

## ✨ Fitur

| Kategori | Fitur |
|----------|-------|
| **Smart Scan** | Semua pemeriksaan dalam sekali klik |
| **Sampah Sistem** | Scan & hapus temp, cache browser, cache dev tools, log |
| **Tempat Sampah** | Ukuran & kosongkan Recycle Bin permanen |
| **Deep Clean** | Cache browser/Electron, installer lama, folder build basi |
| **Cloud** | Cache OneDrive, Google Drive, Dropbox |
| **Chat** | Lampiran WhatsApp, Telegram, Zoom, Skype |
| **File** | Peta Ruang, File Besar & Lama, File Duplikat, Foto Mirip |
| **Keamanan** | Audit Windows Defender + autostart mencurigakan |
| **Privasi** | Riwayat browser, cookie, riwayat form |
| **Aplikasi** | Uninstaller, Startup & Agen |
| **Optimasi** | Perawatan (temp + DNS cache) |
| **Jaringan** | Scan jaringan, Speedtest, Password Wi-Fi |

## 🖥️ Persyaratan

- **OS:** Windows 10 / Windows 11 (64-bit)
- **WebView2 Runtime** (diinstal otomatis oleh Windows Update)

## 🛠️ Cara Instal

1. Unduh **maxcleaner setup.exe** dari [Releases](https://github.com/Maxodus126/Max-Cleaner/releases)
2. Jalankan installer → centang "Saya setuju dengan lisensi di atas"
3. Pilih folder instalasi (default: `C:\Program Files\Max Clean`)
4. Buka **Start Menu → Max Clean**

## 🧑‍💻 Build Sendiri

```bash
# Clone repo
git clone https://github.com/Maxodus126/Max-Cleaner.git
cd Max-Cleaner/djie-clean-win

# Install dependencies
npm install

# Build frontend
npm run build

# Build Tauri (Windows)
npx tauri build
```

Hasil ada di `src-tauri/target/release/bundle/nsis/`.

## 📄 Lisensi

[MIT License](LICENSE.md)

## 🙏 Terima Kasih

Dibuat oleh [Maxodus126](https://github.com/Maxodus126) — port dari [djie-clean (macOS)](https://github.com/masadjie/djie-clean) oleh [Adjie Kurniawan](https://github.com/masadjie).

---

**Max Clean** — Windows kamu, lega lagi. 🌿
