# Max Clean — Readiness ris Microsoft Store & Rilis Publik

Dokumen ini mencatat status kesiapan Max Clean 1.2.0 untuk
**Microsoft Store** dan **penjualan publik**. Tujuannya: satu sumber
kebenaran bagi langkah-langkah yang tersisa sebelum pengiriman.

> Peringatan: Panduan berikut diambil dari praktik umum Microsoft Store /
> MSIX. Verifikasi persyaratan terbaru di [Partner Center] sebelum
> mengunggah. "Sertifikat" dan "pendaftaran" di sini menandakan langkah
> yang **harus dilakukan di luar repo** (memerlukan akun berbayar), bukan
> artifact yang bisa dibuat dari kode ini.

[Partner Center]: https://partner.microsoft.com/

---

## 1. Status saat ini (v1.2.0)

| Aspek | Status |
|---|---|
| Build Tauri | ✅ NSIS installer (`Max Clean_1.2.0_x64-setup.exe`) |
| Versi | ✅ 1.2.0 (tauri.conf.json, Cargo, package.json, UI) |
| Test otomatis | ✅ `cargo test` lolos (2/2) di Windows |
| CSP | ✅ Ketat (`default-src 'self'`) |
| Keamanan hapus | ✅ Guard path sensitif (shredder, clean_*) |
| i18n | ✅ ID + EN lengkap |
| Icon MSIX | ✅ `StoreLogo.png` + set Square* ada di `src-tauri/icons/` |
| Signing MSIX | ⚠️ **BELUM** — perlu sertifikat |
| Microsoft Store | ⚠️ **BELUM** — perlu akun Partner Center + submisi |

---

## 2. Langkah menuju Microsoft Store

### 2.1 Prasyarat akun
- **Microsoft Partner Center** (akun developer berbayar, ~$19 sekali).
- **Sertifikat penandatanganan** untuk MSIX (mis. dari CA yang dipercaya,
  atau self-signed untuk sideload lokal — *tidak* cukup untuk Store publik).

### 2.2 Bangun paket MSIX
Tauri v2 belum membuat MSIX secara native. Dua jalur:

**Jalur A — memakai MSIX build proyek (disarankan):**
1. Gunakan tooling MSIX (mis. `MakeAppx.exe` dari Windows SDK) untuk
   membungkus isi `src-tauri/target/release/max-clean.exe` + aset.
2. `manifest.xml` harus menyatakan identity (Publisher = subjek sertifikat),
   dan dependensi `Microsoft.VCLibs` bila perlu.
3. Sign dengan sertifikat (lihat 2.3).

**Jalur B — konversi installer NSIS→MSIX:**
- Tidak disarankan; jelek untuk Store. Prefer jalur A.

### 2.3 Penandatanganan
```pwsh
# Contoh (self-signed — hanya utk sideload/pengujian lokal):
New-SelfSignedCertificate -Type CodeSigningCert -Subject "CN=Max Clean" `
  -CertStoreLocation Cert:\CurrentUser\My
# lalu pakai signtool.exe untuk tanda tangan file MSIX.
```

Untuk **Store publik**, gunakanCodeertifikat dari CA yang dipercaya atau
sertifikat Microsoft Store.

### 2.4 Submisi
1. Buat app di Partner Center (nama, deskripsi, screenshot, ikon, kategori).
2. Upload `.msix` bertanda tangan.
3. Isi **kebijakan privasi** (wajib) — lihat bagian 4.
4. Umumkan (ada review oleh Microsoft).

---

## 3. Persyaratan MSIX/manifest yang perlu disiapkan

Berdasarkan kodifikasi dasar `src-tauri/tauri.conf.json` (identifier
`id.max.clean.win`, version `1.2.0`, category `Utility`):

| Field MSIX | Nilai yang disarankan |
|---|---|
| `Identity.Name` | `MaxClean` (apa saja konsisten) |
| `Identity.Publisher` | CN=Sertifikat (harus cocok pd tanda tangan) |
| `Identity.Version` | `1.2.0.0` |
| `Properties.DisplayName` | `Max Clean` |
| `Properties.PublisherDisplayName` | Nama publisher terdaftar |
| `Properties.Logo` | `StoreLogo.png` (atau asset 200x200) |
| `Capabilities` | `runFullTrust` (desktop app memakai perintah Windows) |
| Uap `windows` | versi target Windows 10/11 |

> Catatan: MSIX desktop (Win32) umumnya memakai `runFullTrust`; tidak butuh
> UWP container.

---

## 4. Kebijakan privasi (wajib Store)

Max Clean memproses **lokal**:
- Semua pemindaian & penghapusan terjadi di mesin pengguna.
- Tidak ada akun, telemetry, atau server (termasuk saat speedtest: hanya
  mengunduh dari endpoint publik untuk mengukur kecepatan).

Kebijakan singkat yang bisa dipakai:
> "Max Clean beroperasi sepenuhnya lokal. Tidak ada data yang dikumpulkan,
> disimpan, atau dikirim ke server mana pun. Fitur speedtest mengunduh
> berkas dari server pihak ketiga (Cloudflare/OVH) hanya untuk menghitung
> kecepatan; kontennya tidak diproses. Aplikasi tidak memerlukan akun."

---

## 5. Kesiapan "dijual publik" (di luar Store)

- **Lisensi:** MIT. Siap didistribusikan; untuk penjualan, pertimbangkan
  mengubah/menambahkan lisensi komersial bila diperlukan.
- **Signing Windows SmartScreen:** bila tidak lewat Store, tanda tangani
  `max-clean.exe` & installer dengan sertifikat code-signing agar tidak
  memicu peringatan SmartScreen.
- **EULA:** tambahkan bila akan dijual langsung.

---

## 6. Checklist akhir sebelum submisi

- [ ] Akun Partner Center aktif
- [ ] Sertifikat tanda tangan diperoleh
- [ ] MSIX dibangun & ditandatangani
- [ ] Manifest MSIX: identity, publisher, version cocok
- [ ] Logo Store memenuhi persyaratan MS
- [ ] Kebijakan privasi disiapkan & diunggah
- [ ] Screenshot/detail halaman Store
- [ ] Uji instal bersih dari MSIX (bukan hanya NSIS)
- [ ] Uji upgrade dari rilis sebelumnya
