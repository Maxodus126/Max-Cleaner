import { MODULES, mod } from "./theme";
import { L, fmt, lang, setLang } from "./i18n";
import { api, type SysStats } from "./api";
import "./styles.css";

// ---------- state ----------
const state: { module: string; stats: SysStats | null; loading: boolean; freed: number } = {
  module: "dashboard",
  stats: null,
  loading: false,
  freed: 0,
};

const app = document.getElementById("app")!;
const el = <T extends HTMLElement>(t: string) => document.createElement(t) as T;

// ---------- toast ----------
let toastTimer: number;
function toast(msg: string, kind: "ok" | "err" = "ok") {
  let t = document.getElementById("toast") as HTMLElement | null;
  if (!t) { t = el("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = (kind === "ok" ? "Berhasil: " : "Gagal: ") + msg;
  t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t!.classList.remove("show"), 2800);
}

// ---------- dialog confirm ----------
function confirmDialog(opts: { title: string; body: string; confirmText?: string; danger?: boolean; onConfirm: () => void }) {
  const backdrop = el("div"); backdrop.className = "backdrop";
  const dlg = el("div"); dlg.className = "dialog";
  dlg.innerHTML = `
    <div class="dialog-head"><h4>${opts.title}</h4></div>
    <div class="dialog-body">${opts.body}</div>
    <div class="dialog-foot"></div>`;
  const foot = dlg.querySelector(".dialog-foot") as HTMLElement;
  const cancel = el("button"); cancel.className = "btn secondary"; cancel.textContent = "Batal";
  const ok = el("button"); ok.className = "btn " + (opts.danger ? "danger" : "primary");
  ok.textContent = opts.confirmText ?? "Lanjutkan";
  // Tutup lewat jalur mana pun harus melepas listener keydown (cegah bocor).
  const close = (decisive: boolean) => {
    backdrop.remove();
    document.removeEventListener("keydown", onKey);
    if (decisive) opts.onConfirm();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(false); };
  cancel.onclick = () => close(false);
  ok.onclick = () => close(true);
  foot.append(cancel, ok);
  backdrop.appendChild(dlg);
  backdrop.onclick = (e) => { if (e.target === backdrop) close(false); };
  document.addEventListener("keydown", onKey);
  document.body.appendChild(backdrop);
  ok.focus();
}

function setModule(id: string) { stopTimer(); state.module = id; render(); }

let viewTimer = 0;
function stopTimer() { if (viewTimer) { clearInterval(viewTimer); viewTimer = 0; } }

async function call<T>(fn: () => Promise<T>, errorMsg = "Gagal"): Promise<T | null> {
  try { return await fn(); } catch (e) { toast(`${errorMsg}: ${e}`, "err"); return null; }
}

// ---------- shell ----------
function render() {
  const m = mod(state.module);
  app.innerHTML = "";
  const shell = el("div"); shell.className = "shell";
  shell.appendChild(sidebar(m));
  shell.appendChild(content(m));
  app.appendChild(shell);
}

function updateFreed() {
  const foot = app.querySelector(".side-foot");
  if (!foot) return;
  const old = foot.querySelector(".freed");
  if (state.freed <= 0) { old?.remove(); return; }
  let f = old as HTMLElement | null;
  if (!f) { f = el("div"); f.className = "freed"; foot.insertBefore(f, foot.firstChild); }
  f.innerHTML = `<div><div class="lbl">${L("Dilegakan sesi ini")}</div><div class="amt">${fmt(state.freed)}</div></div>`;
}

function sidebar(m: ReturnType<typeof mod>): HTMLElement {
  const sb = el("div"); sb.className = "sidebar";
  const brand = el("div"); brand.className = "brand";
  const logo = el("div"); logo.className = "logo"; logo.textContent = "M";
  const nm = el("div");
  nm.innerHTML = `<div class="name">${L("Max Cleaner")}</div><div class="tag">${L("Perawatan Windows")}</div>`;
  brand.append(logo, nm);
  sb.appendChild(brand);

  const nav = el("div"); nav.className = "nav";
  let section = "";
  for (const md of MODULES) {
    if (md.section !== section) {
      section = md.section;
      if (section) { const s = el("div"); s.className = "nav-section"; s.textContent = L(section); nav.appendChild(s); }
    }
    const row = el("div"); row.className = "nav-row" + (md.id === m.id ? " active" : "");
    row.dataset.id = md.id;
    row.tabIndex = 0;
    const nm2 = el("span"); nm2.textContent = L(md.key);
    row.appendChild(nm2);
    row.onclick = () => setModule(md.id);
    row.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setModule(md.id); } };
    nav.appendChild(row);
  }
  sb.appendChild(nav);

  const foot = el("div"); foot.className = "side-foot";
  if (state.freed > 0) {
    const f = el("div"); f.className = "freed";
    f.innerHTML = `<div><div class="lbl">${L("Dilegakan sesi ini")}</div><div class="amt">${fmt(state.freed)}</div></div>`;
    foot.appendChild(f);
  }
  const perm = el("div"); perm.className = "perm ok";
  perm.innerHTML = `<span class="ic">OK</span><span class="txt">${L("Izin lengkap")}</span>`;
  foot.appendChild(perm);
  sb.appendChild(foot);
  return sb;
}

function content(m: ReturnType<typeof mod>): HTMLElement {
  const c = el("div"); c.className = "content";

  const head = el("div"); head.className = "topbar";
  const left = el("div"); left.className = "brand-mini";
  left.innerHTML = `<span class="dot"></span><div>${L("Max Cleaner")}</div>`;
  const right = el("div"); right.className = "right";
  const langBtn = el("button"); langBtn.className = "btn pill"; langBtn.textContent = lang === "id" ? "EN" : "ID";
  langBtn.setAttribute("aria-label", "Ganti bahasa");
  langBtn.onclick = () => { setLang(lang === "id" ? "en" : "id"); render(); };
  right.appendChild(langBtn);
  head.append(left, right);
  c.appendChild(head);

  const inner = el("div"); inner.className = "content-inner";

  const headline = el("div"); headline.className = "headline";
  const hrow = el("div"); hrow.className = "headline-row";
  const titles = el("div");
  titles.innerHTML = `<h1>${L(m.key)}</h1><div class="sub">${L(m.sub)}</div>`;
  hrow.appendChild(titles);
  headline.appendChild(hrow);
  inner.appendChild(headline);

  const views: Record<string, () => HTMLElement> = {
    dashboard: vDashboard, monitor: vMonitor,
    junk: vJunk, trash: vTrash, deep: vDeep, cloud: vCloud, chatFiles: vChat,
    spaceLens: vSpace, large: vLarge, duplicates: vDup, shredder: vShredder,
    malware: vMalware, privacy: vPrivacy,
    uninstaller: vUninstall, startup: vStartup, updater: vUpdater,
    maintenance: vMaintenance, network: vNetwork, speedtest: vSpeedtest, wifi: vWifi,
    about: vAbout, donate: vDonate, similarPhotos: vSimilar,
  };
  inner.appendChild((views[m.id] ?? vAbout)());
  c.appendChild(inner);
  return c;
}

// ---------- shared components ----------
function boxCard(title: string, body: Node, foot?: Node): HTMLElement {
  const b = el("div"); b.className = "box-card";
  const head = el("div"); head.className = "box-head";
  head.innerHTML = `<h3>${L(title)}</h3>`;
  const bodyEl = el("div"); bodyEl.className = "box-body"; bodyEl.appendChild(body);
  b.append(head, bodyEl);
  if (foot) { const f = el("div"); f.className = "box-foot"; f.appendChild(foot); b.appendChild(f); }
  return b;
}

function statCard(label: string) {
  const c = el("div"); c.className = "stat";
  c.innerHTML = `<div class="stat-wrap"><div class="stat-top"><span class="stat-label">${L(label)}</span></div><div class="stat-val">0</div><div class="stat-meta">—</div></div>`;
  return c;
}

function qaTile(key: string, sub: string, onClick: () => void): HTMLElement {
  const b = el("button"); b.className = "qa";
  b.innerHTML = `<div class="qa-title">${L(key)}</div><div class="qa-sub">${L(sub)}</div>`;
  b.onclick = onClick;
  return b;
}

function btn(label: string, cls = "primary", onClick?: () => void): HTMLButtonElement {
  const b = el("button"); b.className = `btn ${cls}`; b.textContent = label;
  if (onClick) b.onclick = onClick;
  return b;
}

function emptyState(msg: string): HTMLElement {
  const d = el("div"); d.className = "empty";
  d.innerHTML = `<p>${msg}</p>`;
  return d;
}

function scrub(rows: (string | number)[][]): HTMLElement {
  const t = el("table"); const tb = el("tbody");
  for (const r of rows) {
    const tr = el("tr");
    for (const cell of r) { const td = el("td"); td.textContent = String(cell); tr.appendChild(td); }
    tb.appendChild(tr);
  }
  t.appendChild(tb); return t;
}

interface SelRow { key: string; path: string; cols: string[]; checked: boolean }
function selTable(rows: SelRow[]) {
  const t = el("table"); const tb = el("tbody");
  const sel = new Map<string, { path: string; on: boolean }>();
  for (const r of rows) sel.set(r.key, { path: r.path, on: r.checked });
  for (const r of rows) {
    const tr = el("tr");
    const td0 = el("td"); td0.style.width = "40px";
    const ck = document.createElement("input"); ck.type = "checkbox"; ck.checked = r.checked;
    ck.style.accentColor = "var(--brand)";
    ck.setAttribute("aria-label", r.cols.join(" "));
    ck.onchange = () => { sel.get(r.key)!.on = ck.checked; };
    td0.appendChild(ck); tr.appendChild(td0);
    for (const c of r.cols) { const td = el("td"); td.textContent = c; tr.appendChild(td); }
    tb.appendChild(tr);
  }
  t.appendChild(tb);
  return { tbl: t, selected: (): string[] => [...sel].filter(([, v]) => v.on).map(([, v]) => v.path) };
}

// ===== Dashboard =====
function vDashboard(): HTMLElement {
  const wrap = el("div");

  // Banner pembaruan aplikasi (self-update) — cek via GitHub releases.
  const updBanner = el("div"); updBanner.className = "update-banner"; updBanner.style.display = "none";
  updBanner.innerHTML = `<div class="ub-txt"></div><div class="ub-actions"></div>`;
  wrap.appendChild(updBanner);
  const ubTxt = updBanner.querySelector(".ub-txt") as HTMLElement;
  const ubActions = updBanner.querySelector(".ub-actions") as HTMLElement;

  const glass = el("div"); glass.className = "glass-sheet";
  const inner = el("div"); inner.style.cssText = "padding: 32px 36px";

  const grid = el("div"); grid.className = "grid grid-3";
  const cJunk = statCard("Pembersihan");
  const cTrash = statCard("Tempat Sampah");
  const cApps = statCard("Aplikasi");
  const cLarge = statCard("File Kamu");
  const cSecurity = statCard("Keamanan");
  const cDrive = statCard("Disk");
  grid.append(cJunk, cTrash, cApps, cLarge, cSecurity, cDrive);
  inner.appendChild(grid);

  const bar = el("div"); bar.className = "flex between mt";
  const status = el("div"); status.className = "chip info"; status.textContent = L("Memindai…");
  bar.appendChild(status);
  const run = btn(L("Jalankan Pembersihan"), "primary round");
  bar.appendChild(run);
  inner.appendChild(bar);

  glass.appendChild(inner);
  wrap.appendChild(glass);

  // Aksi cepat: isi ruang, dan beri jalan masuk ke modul utama (bukan dekorasi).
  const qaTitle = el("div"); qaTitle.className = "section-head";
  qaTitle.style.marginTop = "28px";
  qaTitle.innerHTML = `<h2>${L("Aksi Cepat")}</h2>`;
  wrap.appendChild(qaTitle);

  const qa = el("div"); qa.className = "qa-grid";
  qa.append(
    qaTile("Sampah Sistem", "Cache & log", () => setModule("junk")),
    qaTile("Deep Clean", "Cache browser & build", () => setModule("deep")),
    qaTile("Tempat Sampah", "Kosongkan permanen", () => setModule("trash")),
    qaTile("Pembaruan Aplikasi", "Versi baru semua app", () => setModule("updater")),
    qaTile("Privasi", "Riwayat & cookie", () => setModule("privacy")),
    qaTile("File Besar & Lama", "Pemakan ruang", () => setModule("large")),
    qaTile("Perlindungan Malware", "Defender & autostart", () => setModule("malware")),
    qaTile("Monitor", "CPU, RAM, disk", () => setModule("monitor")),
  );
  wrap.appendChild(qa);

  const valOf = (c: HTMLElement) => c.querySelector(".stat-val") as HTMLElement;
  const metaOf = (c: HTMLElement) => c.querySelector(".stat-meta") as HTMLElement;

  const load = async () => {
    const [junk, trash, apps, large, stats] = await Promise.all([
      call(() => api.scanJunk()), call(() => api.trashSize()), call(() => api.listApps()),
      call(() => api.scanLarge(50)), call(() => api.sysStats()),
    ]);
    valOf(cJunk).textContent = fmt(junk?.total ?? 0);
    valOf(cTrash).textContent = fmt(trash ?? 0);
    valOf(cApps).textContent = String(apps?.length ?? 0);
    valOf(cLarge).textContent = fmt(large?.reduce((a, b) => a + b.size, 0) ?? 0);
    const u = stats?.disks[0]?.usage ?? 0;
    valOf(cDrive).textContent = u.toFixed(0) + "%";
    metaOf(cDrive).textContent = `${fmt(stats?.disks[0]?.free ?? 0)} bebas`;
    valOf(cSecurity).textContent = "—";
    status.className = "chip ok";
    status.textContent = L("Siap dibersihkan");
  };
  load();

  // Cek self-update sekali saat dashboard dibuka — pakai plugin updater resmi
  // (unduh + pasang otomatis, bukan sekadar buka tautan).
  (async () => {
    const { check, download, install } = await import("@tauri-apps/plugin-updater").catch(() => null);
    if (!check) return;
    try {
      const update = await check();
      if (!update) return;
      ubTxt.textContent = `Versi baru ${update.version} tersedia (sekarang ${update.currentVersion}).`;
      const btn = el("button"); btn.className = "btn sm primary"; btn.textContent = "Update sekarang";
      btn.onclick = async () => {
        btn.disabled = true; btn.textContent = "Mengunduh…";
        try {
          await download(update);
          btn.textContent = "Menginstal…";
          await install(update);
        } catch (e) {
          btn.disabled = false; btn.textContent = "Update sekarang";
          toast(`Update gagal: ${String(e)}`, "err");
        }
      };
      ubActions.appendChild(btn);
      updBanner.style.display = "flex";
    } catch { /* offline / endpoint tak terjangkau — abaikan diam-diam */ }
  })();

  run.onclick = () => {
    confirmDialog({
      title: L("Jalankan Pembersihan"),
      body: L("Sampah sistem, cache browser, dan file temp akan dihapus permanen."),
      confirmText: L("Bersihkan"),
      danger: true,
      onConfirm: async () => {
        const freed = await call(() => api.cleanJunk(), "Gagal membersihkan");
        if (freed) { state.freed += freed; toast(`+${fmt(freed)} ${L("dibersihkan")}`); updateFreed(); load(); }
      },
    });
  };
  return wrap;
}

// ===== Monitor =====
function vMonitor(): HTMLElement {
  const wrap = el("div");
  const grid = el("div"); grid.className = "grid grid-3";
  const cpu = el("div"); cpu.className = "card"; cpu.style.textAlign = "center";
  const mem = el("div"); mem.className = "card"; mem.style.textAlign = "center";
  const disk = el("div"); disk.className = "card"; disk.style.textAlign = "center";
  const ring = (node: HTMLElement, pct: number, label: string, color: string) => {
    const r = 60, c = 2 * Math.PI * r;
    node.innerHTML = `
      <svg width="132" height="132" viewBox="0 0 140 140" role="img" aria-label="${label} ${pct.toFixed(0)} persen">
        <circle cx="70" cy="70" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="10"/>
        <circle cx="70" cy="70" r="${r}" fill="none" stroke="${color}" stroke-width="10"
          stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(pct, 100) / 100)}" stroke-linecap="round" style="transition: stroke-dashoffset .5s var(--ease)"/>
      </svg>
      <div class="center"><div class="val">${pct.toFixed(0)}%</div><div class="lbl">${label}</div></div>`;
    node.classList.add("ring");
  };
  grid.append(cpu, mem, disk);
  wrap.appendChild(grid);

  const procBody = el("div"); procBody.className = "scroll";
  const procCard = boxCard("Proses terberat", procBody);
  procCard.style.marginTop = "20px";
  wrap.appendChild(procCard);

  const refresh = async () => {
    const s = await call(() => api.sysStats());
    if (!s) return;
    state.stats = s;
    ring(cpu, s.cpu.usage, "CPU", "var(--brand)");
    ring(mem, s.mem.usage, "RAM", "var(--info)");
    ring(disk, s.disks[0]?.usage ?? 0, "Disk", "var(--warn)");
    const rows: [string, string, string][] = (s.top ?? []).map(p => [p.name, fmt(p.mem), `CPU ${p.cpu.toFixed(0)}%`]);
    procBody.innerHTML = "";
    procBody.appendChild(rows.length ? scrub(rows) : emptyState(L("Tidak ada data proses")));
  };
  refresh();
  // 4s: sys_stats memuat ulang daftar proses + disk tiap polling; interval
  // lebih rapat hanya membakar CPU/RAM tanpa manfaat visual.
  viewTimer = window.setInterval(refresh, 4000);
  return wrap;
}

// ===== Junk =====
function vJunk(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const scanBtn = btn(L("Pindai"), "secondary", async () => {
    scanBtn.disabled = true; scanBtn.textContent = L("Memindai…");
    const r = await call(() => api.scanJunk(), "Gagal memindai");
    scanBtn.disabled = false; scanBtn.textContent = L("Pindai ulang");
    if (!r) return;
    body.innerHTML = "";
    if (!r.items.length) { body.appendChild(emptyState(L("Tidak ada sampah ditemukan"))); return; }
    body.appendChild(scrub(r.items.map(i => [i.note, i.path, fmt(i.size)])));
    const total = el("div"); total.className = "c-sub mt"; total.textContent = `Total: ${fmt(r.total)}`;
    body.appendChild(total);
  });
  const cleanBtn = btn(L("Hapus semua"), "danger", () => {
    confirmDialog({ title: L("Hapus sampah sistem?"), body: L("File temp dan cache akan dihapus permanen."), confirmText: L("Hapus"), danger: true,
      onConfirm: async () => {
        const freed = await call(() => api.cleanJunk());
        if (freed) { state.freed += freed; toast(`+${fmt(freed)} ${L("dibersihkan")}`); updateFreed(); body.innerHTML = ""; body.appendChild(emptyState(L("Sudah dibersihkan"))); }
      } });
  });
  body.appendChild(emptyState(L("Tekan Pindai untuk mencari sampah")));
  const foot = el("div"); foot.className = "flex"; foot.style.gap = "10px";
  foot.append(scanBtn, cleanBtn);
  wrap.appendChild(boxCard("Sampah Sistem", body, foot));
  return wrap;
}

// ===== Trash =====
function vTrash(): HTMLElement {
  const wrap = el("div");
  const body = el("div");
  const sizeEl = el("div"); sizeEl.style.cssText = "font-size:32px;font-weight:700;letter-spacing:-1px"; sizeEl.textContent = "—";
  body.appendChild(sizeEl);
  const load = async () => { const s = await call(() => api.trashSize()); if (s != null) sizeEl.textContent = fmt(s); };
  load();
  const emptyBtn = btn(L("Kosongkan permanen"), "danger", () => {
    confirmDialog({ title: L("Kosongkan Tempat Sampah?"), body: L("Semua file di Recycle Bin akan dihapus permanen dan tidak bisa dikembalikan."), confirmText: L("Kosongkan"), danger: true,
      onConfirm: async () => {
        const freed = await call(() => api.emptyTrash());
        if (freed != null) { state.freed += freed; toast(`-${fmt(freed)}`); updateFreed(); load(); }
      } });
  });
  wrap.appendChild(boxCard("Tempat Sampah", body, emptyBtn));
  return wrap;
}

// ===== Deep Clean =====
function vDeep(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  let sel: () => string[] = () => [];
  const scanBtn = btn(L("Pindai"), "secondary", async () => {
    scanBtn.disabled = true; scanBtn.textContent = L("Memindai…");
    const items = await call(() => api.scanDeep(), "Gagal memindai");
    scanBtn.disabled = false; scanBtn.textContent = L("Pindai ulang");
    if (!items) return;
    body.innerHTML = "";
    if (!items.length) { body.appendChild(emptyState(L("Tidak ada yang bisa dibersihkan"))); return; }
    const rows: SelRow[] = items.map(i => ({ key: i.path, path: i.path, checked: i.safe, cols: [i.group, i.name, fmt(i.size)] }));
    const r = selTable(rows); sel = r.selected; body.appendChild(r.tbl);
  });
  const cleanBtn = btn(L("Hapus dipilih"), "danger", () => {
    const paths = sel();
    if (!paths.length) return toast(L("Tidak ada yang dipilih"), "err");
    confirmDialog({ title: L("Hapus item terpilih?"), body: `${paths.length} ${L("item akan dihapus permanen.")}`, confirmText: L("Hapus"), danger: true,
      onConfirm: async () => {
        const freed = await call(() => api.cleanDeep(paths), "Gagal membersihkan");
        if (freed != null) { state.freed += freed; toast(`+${fmt(freed)} ${L("dibersihkan")}`); updateFreed(); scanBtn.click(); }
      } });
  });
  body.appendChild(emptyState(L("Cache browser, Electron, installer lama, folder build")));
  const foot = el("div"); foot.className = "flex"; foot.style.gap = "10px"; foot.append(scanBtn, cleanBtn);
  wrap.appendChild(boxCard("Deep Clean", body, foot));
  return wrap;
}

// ===== Cloud =====
function vCloud(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  let sel: () => string[] = () => [];
  const scanBtn = btn(L("Pindai"), "secondary", async () => {
    scanBtn.disabled = true; scanBtn.textContent = L("Memindai…");
    const items = await call(() => api.scanCloud(), "Gagal memindai");
    scanBtn.disabled = false; scanBtn.textContent = L("Pindai ulang");
    if (!items) return;
    body.innerHTML = "";
    if (!items.length) { body.appendChild(emptyState(L("Tidak ada sinkronisasi cloud terdeteksi"))); return; }
    const rows: SelRow[] = items.map(i => ({ key: i.path, path: i.path, checked: i.safe, cols: [i.name, fmt(i.size)] }));
    const r = selTable(rows); sel = r.selected; body.appendChild(r.tbl);
  });
  const cleanBtn = btn(L("Hapus dipilih"), "danger", () => {
    const paths = sel();
    if (!paths.length) return toast(L("Tidak ada yang dipilih"), "err");
    confirmDialog({ title: L("Hapus cache cloud?"), body: L("Cache akan dibuat ulang otomatis saat sinkronisasi berikutnya."), confirmText: L("Hapus"), danger: true,
      onConfirm: async () => {
        const freed = await call(() => api.cleanCloud(paths), "Gagal membersihkan");
        if (freed != null) { state.freed += freed; toast(`+${fmt(freed)} ${L("dibersihkan")}`); updateFreed(); scanBtn.click(); }
      } });
  });
  body.appendChild(emptyState(L("Cache OneDrive, Google Drive, Dropbox")));
  const foot = el("div"); foot.className = "flex"; foot.style.gap = "10px"; foot.append(scanBtn, cleanBtn);
  wrap.appendChild(boxCard("Pembersihan Cloud", body, foot));
  return wrap;
}

// ===== Chat =====
function vChat(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  let sel: () => string[] = () => [];
  const scanBtn = btn(L("Pindai"), "secondary", async () => {
    scanBtn.disabled = true; scanBtn.textContent = L("Memindai…");
    const items = await call(() => api.scanChat(), "Gagal memindai");
    scanBtn.disabled = false; scanBtn.textContent = L("Pindai ulang");
    if (!items) return;
    body.innerHTML = "";
    if (!items.length) { body.appendChild(emptyState(L("Tidak ada lampiran chat ditemukan"))); return; }
    const rows: SelRow[] = items.map(i => ({ key: i.path, path: i.path, checked: true, cols: [i.app, i.kind, i.path, fmt(i.size)] }));
    const r = selTable(rows); sel = r.selected; body.appendChild(r.tbl);
  });
  const cleanBtn = btn(L("Hapus dipilih"), "danger", () => {
    const paths = sel();
    if (!paths.length) return toast(L("Tidak ada yang dipilih"), "err");
    confirmDialog({ title: L("Hapus lampiran chat?"), body: L("Media dari WhatsApp/Telegram akan dihapus dari disk."), confirmText: L("Hapus"), danger: true,
      onConfirm: async () => {
        const freed = await call(() => api.cleanChat(paths), "Gagal membersihkan");
        if (freed != null) { state.freed += freed; toast(`+${fmt(freed)} ${L("dibersihkan")}`); updateFreed(); scanBtn.click(); }
      } });
  });
  body.appendChild(emptyState(L("Media WhatsApp, Telegram, Zoom, Skype")));
  const foot = el("div"); foot.className = "flex"; foot.style.gap = "10px"; foot.append(scanBtn, cleanBtn);
  wrap.appendChild(boxCard("Lampiran Chat", body, foot));
  return wrap;
}

// ===== Files =====
function vSpace(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Pindai folder"), "primary", async () => {
    b.disabled = true; b.textContent = L("Memindai…");
    const map = await call(() => api.spaceMap(1));
    b.disabled = false; b.textContent = L("Pindai ulang");
    if (!map) return;
    body.innerHTML = "";
    body.appendChild(map.length ? scrub(map.map(x => [x.path, fmt(x.size)])) : emptyState(L("Tidak ada data")));
  });
  body.appendChild(emptyState(L("Lihat folder yang paling makan tempat")));
  wrap.appendChild(boxCard("Peta Ruang", body, b));
  return wrap;
}

function vLarge(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Pindai"), "primary", async () => {
    b.disabled = true; b.textContent = L("Memindai…");
    const files = await call(() => api.scanLarge());
    b.disabled = false; b.textContent = L("Pindai ulang");
    if (!files) return;
    body.innerHTML = "";
    body.appendChild(files.length ? scrub(files.map(f => [fmt(f.size), f.path])) : emptyState(L("Tidak ada file besar")));
  });
  body.appendChild(emptyState(L("Temukan file terbesar di folder kamu")));
  wrap.appendChild(boxCard("File Besar & Lama", body, b));
  return wrap;
}

function vDup(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Pindai"), "primary", async () => {
    b.disabled = true; b.textContent = L("Memindai…");
    const groups = await call(() => api.scanDuplicates());
    b.disabled = false; b.textContent = L("Pindai ulang");
    if (!groups) return;
    body.innerHTML = "";
    if (!groups.length) { body.appendChild(emptyState(L("Tidak ada duplikat ditemukan"))); return; }
    const rows: [string, string][] = groups.slice(0, 50).map(g => [fmt(g.size), g.files.map(f => f.path).join("  |  ")]);
    body.appendChild(scrub(rows));
  });
  body.appendChild(emptyState(L("Cari file yang isinya sama persis")));
  wrap.appendChild(boxCard("File Duplikat", body, b));
  return wrap;
}

function vShredder(): HTMLElement {
  const wrap = el("div");
  const body = el("div");
  const input = el("input"); input.className = "input"; input.placeholder = L("Tempel path file/folder di sini");
  input.setAttribute("aria-label", L("Path file"));
  body.appendChild(input);
  const hint = el("div"); hint.className = "c-sub"; hint.style.marginTop = "10px";
  hint.textContent = L("File akan dihapus permanen, tidak lewat Recycle Bin.");
  body.appendChild(hint);
  const b = btn(L("Hapus permanen"), "danger", () => {
    if (!input.value) return toast(L("Isi path dulu"), "err");
    const p = input.value;
    confirmDialog({ title: L("Hapus permanen?"), body: `${p}<br><br>${L("Tindakan ini tidak bisa dibatalkan.")}`, confirmText: L("Hapus"), danger: true,
      onConfirm: async () => {
        const freed = await call(() => api.shredder(p));
        if (freed != null) { state.freed += freed; toast(`-${fmt(freed)}`); updateFreed(); input.value = ""; }
      } });
  });
  wrap.appendChild(boxCard("Penghapus Permanen", body, b));
  return wrap;
}

function vSimilar(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Pindai"), "primary", async () => {
    b.disabled = true; b.textContent = L("Memindai…");
    const groups = await call(() => api.similarPhotos(), "Gagal memindai");
    b.disabled = false; b.textContent = L("Pindai ulang");
    if (!groups) return;
    body.innerHTML = "";
    if (!groups.length) { body.appendChild(emptyState(L("Tidak ada foto mirip ditemukan"))); return; }
    body.appendChild(scrub(groups.slice(0, 50).map(g => [fmt(g.size), g.files.join("  |  ")])));
  });
  body.appendChild(emptyState(L("Deteksi foto near-duplikat di Pictures")));
  wrap.appendChild(boxCard("Foto Mirip", body, b));
  return wrap;
}

// ===== Security =====
function vMalware(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Audit keamanan"), "primary", async () => {
    b.disabled = true; b.textContent = L("Mengaudit…");
    const r = await call(() => api.malwareAudit(), "Gagal audit");
    b.disabled = false; b.textContent = L("Audit ulang");
    if (!r) return;
    body.innerHTML = "";
    const chips = el("div"); chips.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px";
    const mk = (label: string, ok: boolean) => { const c = el("div"); c.className = "chip " + (ok ? "ok" : "danger"); c.textContent = label; return c; };
    chips.append(mk("Defender " + (r.defender.enabled ? "aktif" : "nonaktif"), r.defender.enabled),
      mk("Real-time " + (r.defender.realtime ? "aktif" : "nonaktif"), r.defender.realtime));
    body.appendChild(chips);
    body.appendChild(scrub([
      [L("Versi signature"), r.defender.sig_version || "—"],
      [L("Scan terakhir"), r.defender.last_scan || "—"],
    ]));
    if (r.suspicious.length) {
      const warn = el("div"); warn.className = "c-sub"; warn.style.marginTop = "16px"; warn.textContent = L("Autostart mencurigakan:");
      body.appendChild(warn);
      body.appendChild(scrub(r.suspicious.map(s => [s, ""])));
    }
  });
  body.appendChild(emptyState(L("Periksa Windows Defender & autostart")));
  wrap.appendChild(boxCard("Perlindungan Malware", body, b));
  return wrap;
}

function vPrivacy(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  let sel: () => string[] = () => [];
  const scanBtn = btn(L("Pindai"), "secondary", async () => {
    scanBtn.disabled = true; scanBtn.textContent = L("Memindai…");
    const items = await call(() => api.scanPrivacy(), "Gagal memindai");
    scanBtn.disabled = false; scanBtn.textContent = L("Pindai ulang");
    if (!items) return;
    body.innerHTML = "";
    if (!items.length) { body.appendChild(emptyState(L("Tidak ada jejak ditemukan"))); return; }
    const rows: SelRow[] = items.map(i => ({ key: i.path, path: i.path, checked: i.safe, cols: [i.owner, i.title, fmt(i.size)] }));
    const r = selTable(rows); sel = r.selected; body.appendChild(r.tbl);
  });
  const cleanBtn = btn(L("Hapus dipilih"), "danger", () => {
    const paths = sel();
    if (!paths.length) return toast(L("Tidak ada yang dipilih"), "err");
    confirmDialog({ title: L("Hapus data privasi?"), body: L("Riwayat & cookie dihapus permanen. Cookie terhapus membuatmu keluar dari situs. Tutup browser dulu."), confirmText: L("Hapus"), danger: true,
      onConfirm: async () => {
        const running = await call(() => api.browsersRunning());
        if (running?.length) return toast(`${L("Tutup dulu")}: ${running.join(", ")}`, "err");
        const [done, failed] = (await call(() => api.cleanPrivacy(paths), "Gagal menghapus")) ?? [0, []];
        toast(failed.length ? `${done} ${L("dihapus")} · ${failed.length} ${L("gagal")}` : `${done} ${L("jejak dihapus")}`, failed.length ? "err" : "ok");
        scanBtn.click();
      } });
  });
  body.appendChild(emptyState(L("Riwayat browser, cookie, riwayat form")));
  const foot = el("div"); foot.className = "flex"; foot.style.gap = "10px"; foot.append(scanBtn, cleanBtn);
  wrap.appendChild(boxCard("Privasi", body, foot));
  return wrap;
}

// ===== Apps =====
function vUninstall(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Muat daftar"), "primary", async () => {
    b.disabled = true; b.textContent = L("Memuat…");
    const apps = await call(() => api.listApps());
    b.disabled = false; b.textContent = L("Muat ulang");
    if (!apps) return;
    body.innerHTML = "";
    if (!apps.length) { body.appendChild(emptyState(L("Tidak ada aplikasi"))); return; }
    const list = el("div"); list.className = "list";
    for (const a of apps) {
      const item = el("div"); item.className = "list-item";
      // EstimatedSize dari registry bersatuan KB — konversi ke MB.
      const szMb = a.size_mb ?? 0;
      const sizeTxt = szMb ? `${(szMb / 1024).toFixed(0)} MB` : "";
      item.innerHTML = `<div><div class="title">${a.name ?? ""}</div><div class="sub">${a.version ?? ""}</div></div><span class="meta">${sizeTxt}</span>`;
      const ub = btn("Uninstall", "sm danger", () => {
        confirmDialog({ title: L("Uninstall aplikasi?"), body: `${a.name}<br><br>${L("Uninstaller bawaan aplikasi akan dibuka.")}`, confirmText: L("Uninstall"), danger: true,
          onConfirm: () => {
            api.uninstallApp(a.uninstall ?? "")
              .then(() => toast(`${L("Menjalankan uninstall")}: ${a.name}`))
              .catch(e => toast(`${L("Gagal")}: ${e}`, "err"));
          } });
      });
      item.appendChild(ub);
      list.appendChild(item);
    }
    body.appendChild(list);
  });
  body.appendChild(emptyState(L("Muat daftar aplikasi terinstall")));
  wrap.appendChild(boxCard("Uninstaller", body, b));
  return wrap;
}

function vStartup(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const load = async () => {
    body.innerHTML = "";
    const items = await call(() => api.listStartup());
    if (!items) return;
    if (!items.length) { body.appendChild(emptyState(L("Tidak ada program startup"))); return; }
    const list = el("div"); list.className = "list";
    for (const it of items) {
      const item = el("div"); item.className = "list-item";
      item.innerHTML = `<div><div class="title">${it.name}</div><div class="sub mono">${it.command.slice(0, 60)}</div></div>`;
      const dis = btn(L("Nonaktifkan"), "sm", () => {
        api.disableStartup(it.name, it.location)
          .then(() => { toast(`${it.name} ${L("nonaktif")}`); load(); })
          .catch(e => toast(`${L("Gagal")}: ${e}`, "err"));
      });
      item.appendChild(dis);
      list.appendChild(item);
    }
    body.appendChild(list);
  };
  load();
  const b = btn(L("Muat ulang"), "secondary", load);
  wrap.appendChild(boxCard("Startup & Agen", body, b));
  return wrap;
}

function vUpdater(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Periksa update"), "primary", async () => {
    b.disabled = true; b.textContent = L("Memeriksa…");
    const items = await call(() => api.listUpdates(), L("Gagal memeriksa (butuh winget?)"));
    b.disabled = false; b.textContent = L("Periksa ulang");
    if (!items) return;
    body.innerHTML = "";
    if (!items.length) { body.appendChild(emptyState(L("Semua aplikasi sudah terbaru"))); return; }
    const list = el("div"); list.className = "list";
    for (const u of items) {
      const item = el("div"); item.className = "list-item";
      item.innerHTML = `<div><div class="title">${u.name}</div><div class="sub mono">${u.cur} → ${u.new}</div></div>`;
      const ub = btn(L("Perbarui"), "sm primary", () => {
        api.upgradeApp(u.id)
          .then(() => toast(`${L("Memperbarui")} ${u.name}…`))
          .catch(e => toast(`${L("Gagal")}: ${e}`, "err"));
      });
      item.appendChild(ub);
      list.appendChild(item);
    }
    body.appendChild(list);
  });
  body.appendChild(emptyState(L("Periksa pembaruan via winget")));
  wrap.appendChild(boxCard("Pembaruan Aplikasi", body, b));
  return wrap;
}

// ===== Optimasi =====
function vMaintenance(): HTMLElement {
  const wrap = el("div");
  const body = el("div");
  const out = el("div"); out.className = "c-sub"; body.appendChild(out);
  const b = btn(L("Jalankan perawatan"), "primary", async () => {
    b.disabled = true; b.textContent = L("Menjalankan…");
    const r = await call(() => api.maintenance());
    b.disabled = false; b.textContent = L("Jalankan lagi");
    if (!r) return;
    out.innerHTML = r.tasks.map(t => `<div class="chip ok" style="display:inline-flex;margin:4px">${t}</div>`).join("") + `<div class="chip ok" style="display:inline-flex;margin:4px">+${fmt(r.cleaned)}</div>`;
    state.freed += r.cleaned; updateFreed();
  });
  body.appendChild(emptyState(L("Bersihkan temp & cache DNS")));
  wrap.appendChild(boxCard("Perawatan", body, b));
  return wrap;
}

// ===== Network =====
function vNetwork(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Pindai jaringan"), "primary", async () => {
    b.disabled = true; b.textContent = L("Memindai…");
    const hosts = await call(() => api.scanNetwork());
    b.disabled = false; b.textContent = L("Pindai ulang");
    body.innerHTML = "";
    if (!hosts || !hosts.length) { body.appendChild(emptyState(L("Tidak ada perangkat ditemukan"))); return; }
    body.appendChild(scrub(hosts.map(h => [h.ip, h.mac || "—", h.state])));
  });
  body.appendChild(emptyState(L("Perangkat yang terhubung di jaringan")));
  wrap.appendChild(boxCard("Scan Jaringan", body, b));
  return wrap;
}

function vSpeedtest(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.style.textAlign = "center";
  const val = el("div"); val.style.cssText = "font-size:42px;font-weight:700;letter-spacing:-1px;padding:20px 0";
  val.textContent = "—";
  const unit = el("div"); unit.className = "c-sub"; unit.textContent = "Mbps";
  body.append(val, unit);
  const b = btn(L("Mulai speedtest"), "primary", async () => {
    b.disabled = true; val.textContent = L("mengukur…"); val.style.fontSize = "22px";
    const r = await call(() => api.speedtest());
    b.disabled = false; b.textContent = L("Ulangi");
    val.style.fontSize = "42px";
    if (!r) { val.textContent = "—"; return; }
    val.textContent = r.error ? r.error : r.mbps.toFixed(1);
    if (r.error) val.style.fontSize = "16px";
  });
  wrap.appendChild(boxCard("Speedtest", body, b));
  return wrap;
}

function vWifi(): HTMLElement {
  const wrap = el("div");
  const body = el("div"); body.className = "scroll";
  const b = btn(L("Tampilkan SSID"), "primary", async () => {
    b.disabled = true; b.textContent = L("Memuat…");
    const p = await call(() => api.listWifi());
    b.disabled = false; b.textContent = L("Muat ulang");
    body.innerHTML = "";
    if (!p || !p.length) { body.appendChild(emptyState(L("Tidak ada profil Wi-Fi tersimpan"))); return; }
    const list = el("div"); list.className = "list";
    for (const w of p) {
      const item = el("div"); item.className = "list-item";
      item.innerHTML = `<div class="title">${w.ssid}</div>`;
      const gb = btn(L("Lihat password"), "sm", async () => {
        const pass = await call(() => api.wifiPassword(w.ssid));
        toast(`${w.ssid}: ${pass ?? "—"}`);
      });
      item.appendChild(gb);
      list.appendChild(item);
    }
    body.appendChild(list);
  });
  body.appendChild(emptyState(L("Lihat password Wi-Fi yang tersimpan")));
  wrap.appendChild(boxCard("Password Wi-Fi", body, b));
  return wrap;
}

// ===== Lainnya =====
function vAbout(): HTMLElement {
  const wrap = el("div");
  const body = el("div");
  body.innerHTML = `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px">
      <div class="logo" style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,var(--brand),var(--brand-hover));box-shadow:0 4px 16px rgba(34,197,94,0.35);display:grid;place-items:center;font-size:20px;font-weight:700;color:#fff">M</div>
      <div><div style="font-size:18px;font-weight:700">Max Cleaner</div><div class="c-sub">v1.3.0 · Windows</div></div>
    </div>
    <div class="c-sub">Pembersih & perawatan Windows. Dibuat dengan Tauri v2 + Rust.</div>
    <div class="c-sub" style="margin-top:8px">Open source · MIT License — dibangun ulang oleh Tim Max Cleaner</div>`;
  wrap.appendChild(boxCard("Tentang", body));
  return wrap;
}

function vDonate(): HTMLElement {
  const body = el("div");
  body.innerHTML = `<div class="c-sub">Max Cleaner adalah proyek open source. Temukan kami di GitHub &mdash; bantu dengan laporan bug, saran fitur, atau bintang.</div>`;
  const row = el("div"); row.className = "flex"; row.style.gap = "10px"; row.style.marginTop = "12px";
  const gh = btn("GitHub", "primary", () => { window.open("https://github.com/Maxodus126/Max-Cleaner", "_blank"); });
  const rel = btn("Rilis", "secondary", () => { window.open("https://github.com/Maxodus126/Max-Cleaner/releases", "_blank"); });
  row.append(gh, rel);
  body.appendChild(row);
  return boxCard("Open Source", body);
}

// Tangkap error tak terduga secara global — tampilkan sebagai toast, bukan
// diam (memudahkan menemukan & memperbaiki crash UI).
window.addEventListener("error", (e) => { try { toast(`Error: ${e.message}`, "err"); } catch {} });
window.addEventListener("unhandledrejection", (e) => { try { toast(`Error: ${String(e.reason)}`, "err"); } catch {} });

render();
