import { MODULES, mod } from "./theme";
import { L, fmt, lang, setLang } from "./i18n";
import { api, type SysStats, type AppItem, type StartupItem } from "./api";
import "./styles.css";

// ---------- state ----------
const state: {
  module: string;
  stats: SysStats | null;
  loading: boolean;
  toast: string | null;
  freed: number;
} = {
  module: "dashboard",
  stats: null,
  loading: false,
  toast: null,
  freed: 0,
};

const app = document.getElementById("app")!;
const el = <T extends HTMLElement>(t: string) => document.createElement(t) as T;

// ---------- helpers ----------
let toastTimer: number;
// Toast overlay independen — tidak memicu render ulang (mencegah loop scan).
function toast(msg: string) {
  state.toast = msg;
  let t = document.getElementById("toast");
  if (!t) { t = el("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    state.toast = null;
    const cur = document.getElementById("toast");
    if (cur) cur.classList.remove("show");
  }, 2500);
}

function setModule(id: string) {
  stopTimer();
  state.module = id;
  render();
}

// Timer monitor disimpan di scope modul agar selalu bisa dihentikan.
let viewTimer = 0;
function stopTimer() { if (viewTimer) { clearInterval(viewTimer); viewTimer = 0; } }

async function call<T>(fn: () => Promise<T>, errorMsg = "Gagal"): Promise<T | null> {
  try { return await fn(); } catch (e) {
    toast(`${errorMsg}: ${e}`);
    return null;
  }
}

// ---------- render ----------
function render() {
  const m = mod(state.module);
  app.innerHTML = "";

  const shell = el("div"); shell.className = "shell";

  // background gradient
  const bg = el("div"); bg.className = "bg";
  bg.style.background = `linear-gradient(135deg, ${m.g0}, ${m.g1})`;
  bg.style.setProperty("--glow", m.glow);
  bg.style.setProperty("--glow2", m.glow2);
  shell.appendChild(bg);

  shell.appendChild(sidebar(m));
  shell.appendChild(content(m));
  app.appendChild(shell);
}

// Update angka "Dilegakan sesi ini" tanpa render ulang penuh.
function updateFreed() {
  const foot = app.querySelector(".side-foot");
  if (!foot) return;
  const old = foot.querySelector(".freed");
  if (state.freed <= 0) { old?.remove(); return; }
  let f = old as HTMLElement | null;
  if (!f) {
    f = el("div"); f.className = "freed";
    foot.insertBefore(f, foot.firstChild);
  }
  f.innerHTML = `<span>🌿</span><div><div class="lbl">${L("Dilegakan sesi ini")}</div><div class="amt">${fmt(state.freed)}</div></div>`;
}

function sidebar(m: ReturnType<typeof mod>): HTMLElement {
  const sb = el("div"); sb.className = "sidebar";

  const brand = el("div"); brand.className = "brand";
  const logo = el("div"); logo.className = "logo";
  logo.style.background = `linear-gradient(135deg, var(--teal), var(--lime))`;
  const nm = el("div");
  const n1 = el("div"); n1.className = "name"; n1.textContent = L("Max Clean");
  const n2 = el("div"); n2.className = "tag"; n2.textContent = L("Perawatan Windows");
  nm.append(n1, n2);
  brand.append(logo, nm);
  sb.appendChild(brand);

  const nav = el("div"); nav.className = "nav";
  let section = "";
  for (const mod2 of MODULES) {
    if (mod2.section !== section) {
      section = mod2.section;
      if (section) {
        const s = el("div"); s.className = "nav-section";
        s.textContent = L(section); nav.appendChild(s);
      }
    }
    const row = el("div"); row.className = "nav-row" + (mod2.id === m.id ? " active" : "");
    row.dataset.id = mod2.id;
    const ic = el("span"); ic.className = "ic"; ic.textContent = mod2.icon;
    const nm2 = el("span"); nm2.textContent = L(mod2.key);
    const hint = el("span"); hint.className = "hint"; hint.textContent = L(mod2.sub);
    row.append(ic, nm2, hint);
    row.onclick = () => setModule(mod2.id);
    nav.appendChild(row);
  }
  sb.appendChild(nav);

  const foot = el("div"); foot.className = "side-foot";
  if (state.freed > 0) {
    const f = el("div"); f.className = "freed";
    f.innerHTML = `<span>🌿</span><div><div class="lbl">${L("Dilegakan sesi ini")}</div><div class="amt">${fmt(state.freed)}</div></div>`;
    foot.appendChild(f);
  }
  const perm = el("div"); perm.className = "perm ok";
  perm.innerHTML = `<span class="ic">✅</span><span class="txt">${L("Izin lengkap")}</span>`;
  foot.appendChild(perm);
  sb.appendChild(foot);
  return sb;
}

function content(m: ReturnType<typeof mod>): HTMLElement {
  const c = el("div"); c.className = "content";
  const inner = el("div"); inner.className = "content-inner";
  const views: Record<string, () => HTMLElement> = {
    dashboard: vDashboard, monitor: vMonitor,
    junk: vJunk, trash: vTrash, deep: vDeep, cloud: vCloud, chatFiles: vChat,
    spaceLens: vSpace, large: vLarge, duplicates: vDup, shredder: vShredder,
    malware: vMalware, privacy: vPrivacy,
    uninstaller: vUninstall, startup: vStartup, updater: vUpdater,
    maintenance: vMaintenance, network: vNetwork, speedtest: vSpeedtest, wifi: vWifi,
    about: vAbout, donate: vDonate, similarPhotos: vSimilar,
  };

  const head = el("div"); head.className = "headline";
  head.innerHTML = `<span>${m.icon}</span><div><div>${L(m.key)}</div><div class="sub">${L(m.sub)}</div></div>`;
  const langBtn = el("button"); langBtn.className = "btn pill"; langBtn.style.marginLeft = "auto";
  langBtn.textContent = lang === "id" ? "EN" : "ID";
  langBtn.onclick = () => { setLang(lang === "id" ? "en" : "id"); render(); };
  head.appendChild(langBtn);
  inner.appendChild(head);

  const body = el("div"); body.className = "grow mt space-y";
  const view = (views[m.id] ?? vAbout)();
  body.appendChild(view);
  inner.appendChild(body);
  c.appendChild(inner);
  return c;
}

// ---------- views ----------
function card(titleKey: string, sub: string, contentNode: Node): HTMLElement {
  const c = el("div"); c.className = "card";
  const head = el("div"); head.className = "c-head"; head.textContent = L(titleKey);
  const subEl = el("div"); subEl.className = "c-sub"; subEl.textContent = sub;
  c.append(head, subEl, contentNode);
  return c;
}

function btn(label: string, cls = "primary", onClick?: () => void): HTMLButtonElement {
  const b = el("button"); b.className = `btn ${cls}`; b.textContent = label;
  if (onClick) b.onclick = onClick;
  return b;
}

function empty(msg = "Belum ada data"): HTMLElement {
  const d = el("div"); d.style.cssText = "text-align:center;opacity:.5;padding:30px";
  d.textContent = msg; return d;
}

function scrub(rows: (string | number)[][]): HTMLElement {
  const t = el("table");
  const tb = el("tbody");
  for (const r of rows) {
    const tr = el("tr");
    for (const cell of r) {
      const td = el("td"); td.textContent = String(cell); tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
  t.appendChild(tb);
  return t;
}

interface SelRow { key: string; path: string; cols: string[]; checked: boolean }
function selTable(rows: SelRow[]) {
  const t = el("table"); const tb = el("tbody");
  const state = new Map<string, { path: string; on: boolean }>();
  for (const r of rows) state.set(r.key, { path: r.path, on: r.checked });
  for (const r of rows) {
    const tr = el("tr");
    const td0 = el("td");
    const ck = document.createElement("input"); ck.type = "checkbox"; ck.checked = r.checked;
    ck.onchange = () => { state.get(r.key)!.on = ck.checked; };
    td0.appendChild(ck); tr.appendChild(td0);
    for (const c of r.cols) { const td = el("td"); td.textContent = c; tr.appendChild(td); }
    tb.appendChild(tr);
  }
  t.appendChild(tb);
  return { tbl: t, selected: (): string[] => [...state].filter(([_, v]) => v.on).map(([_, v]) => v.path) };
}

// ===== Dashboard / Smart Scan =====
function vDashboard(): HTMLElement {
  const wrap = el("div"); wrap.style.cssText = "position:relative;min-height:420px";
  const h = el("div"); h.className = "headline"; h.textContent = state.loading ? L("Memindai…") : L("Pindai Cerdas");
  wrap.appendChild(h);

  const grid = el("div"); grid.className = "grid grid-3 mt";
  const mk = (key: string, icon: string) => {
    const c = el("div"); c.className = "card stat";
    c.innerHTML = `<div class="stat-top"><span class="stat-ic">${icon}</span><span class="stat-label">${L(key)}</span></div><div class="stat-val">—</div><div class="stat-meta">—</div>`;
    return c;
  };
  const cJunk = mk("Pembersihan", "🧹");
  const cTrash = mk("Tempat Sampah", "🗑️");
  const cApps = mk("Aplikasi", "📦");
  const cLarge = mk("File Kamu", "📄");
  const cSecurity = mk("Keamanan", "🛡️");
  const cDrive = mk("Disk", "💾");
  grid.append(cJunk, cSecurity, cTrash, cApps, cLarge, cDrive);
  wrap.appendChild(grid);

  const valOf = (c: HTMLElement) => c.querySelector(".stat-val") as HTMLElement;
  const metaOf = (c: HTMLElement) => c.querySelector(".stat-meta") as HTMLElement;

  state.loading = true;
  h.textContent = L("Memindai…");
  const load = async () => {
    try {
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
    } finally {
      state.loading = false;
      h.textContent = L("Pindai Cerdas");
    }
  };
  load();

  const run = el("button"); run.className = "btn primary round";
  run.textContent = L("Jalankan");
  run.onclick = async () => {
    const freed = await call(() => api.cleanJunk(), "Gagal membersihkan");
    if (freed) { state.freed += freed; toast(`${L("Beres! Windows kamu lebih lega.")} +${fmt(freed)}`); updateFreed(); }
  };
  wrap.appendChild(run);
  return wrap;
}

// ===== Monitor =====
function vMonitor(): HTMLElement {
  const wrap = el("div");
  const cpu = el("div"); cpu.className = "ring";
  const mem = el("div"); mem.className = "ring";
  const disk = el("div"); disk.className = "ring";
  const ring = (node: HTMLElement, pct: number, label: string) => {
    const c = 2 * Math.PI * 60;
    node.innerHTML = `
      <svg width="140" height="140">
        <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="10"/>
        <circle cx="70" cy="70" r="60" fill="none" stroke="var(--lime)" stroke-width="10"
          stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}" stroke-linecap="round"/>
      </svg>
      <div class="center"><div class="val">${pct.toFixed(0)}%</div><div class="lbl">${label}</div></div>`;
  };
  const grid = el("div"); grid.className = "grid grid-3";
  grid.append(cpu, mem, disk);
  wrap.appendChild(grid);

  const proc = el("div"); proc.className = "card mt";
  proc.innerHTML = `<div class="c-head">⚙️ ${L("Proses terberat")}</div>`;
  const tbl = el("div"); tbl.className = "scroll"; tbl.style.marginTop = "10px";
  proc.appendChild(tbl);
  wrap.appendChild(proc);

  const refresh = async () => {
    const s = await call(() => api.sysStats());
    if (!s) return;
    state.stats = s;
    ring(cpu, s.cpu.usage, s.cpu.brand.slice(0, 18));
    ring(mem, s.mem.usage, "RAM");
    ring(disk, s.disks[0]?.usage ?? 0, s.disks[0]?.mount ?? "Disk");
    const rows: [string, string, string][] = s.disks.map(d => [d.mount, d.name, `${d.usage.toFixed(0)}% (${fmt(d.free)} bebas)`]);
    if (s.top?.length) rows.unshift(...s.top.map(p => ["⚙️", p.name, `${fmt(p.mem)} · CPU ${p.cpu.toFixed(0)}%`]));
    tbl.innerHTML = "";
    tbl.appendChild(scrub(rows));
  };
  refresh();
  const id = setInterval(refresh, 3000);
  viewTimer = id;
  return wrap;
}

// ===== Junk (Sampah Sistem) =====
function vJunk(): HTMLElement {
  const wrap = el("div");
  const list = el("div"); list.className = "card";
  list.innerHTML = `<div class="c-head">🧹 ${L("Pembersihan")}</div>`;
  const box = el("div"); box.className = "scroll"; box.style.marginTop = "10px";
  list.appendChild(box);
  wrap.appendChild(list);

  const scanBtn = btn(L("Pindai"), "primary", async () => {
    const r = await call(() => api.scanJunk(), "Gagal memindai");
    if (!r) return;
    box.innerHTML = "";
    box.appendChild(scrub(r.items.map(i => [i.note, i.path, fmt(i.size)])));
    const total = el("div"); total.className = "c-sub"; total.style.marginTop = "8px";
    total.textContent = `Total: ${fmt(r.total)}`;
    box.appendChild(total);
  });
  const cleanBtn = btn("Hapus", "primary", async () => {
    const freed = await call(() => api.cleanJunk());
    if (freed) { state.freed += freed; toast(`+${fmt(freed)} dibersihkan`); updateFreed(); }
  });
  const row = el("div"); row.className = "flex between mt";
  row.append(scanBtn, cleanBtn);
  wrap.appendChild(row);
  return wrap;
}

function vTrash(): HTMLElement {
  const wrap = el("div");
  const card = el("div"); card.className = "card";
  card.innerHTML = `<div class="c-head">🗑️ ${L("Tempat Sampah")}</div>`;
  const size = el("div"); size.className = "c-val"; size.textContent = "—";
  card.appendChild(size);
  wrap.appendChild(card);
  const load = async () => { const s = await call(() => api.trashSize()); if (s != null) size.textContent = fmt(s); };
  load();
  const empty = btn("Kosongkan permanen", "primary", async () => {
    const freed = await call(() => api.emptyTrash());
    if (freed != null) { state.freed += freed; toast(`-${fmt(freed)}`); updateFreed(); }
  });
  empty.style.width = "100%"; empty.style.marginTop = "20px";
  wrap.appendChild(empty);
  return wrap;
}

function vDeep(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">🧽 ${L("Deep Clean")}</div>`;
  const body = el("div"); body.className = "scroll"; body.style.marginTop = "10px"; box.appendChild(body);
  wrap.appendChild(box);
  let sel: () => string[] = () => [];
  const scanBtn = btn(L("Pindai"), "primary", async () => {
    const items = await call(() => api.scanDeep(), "Gagal memindai");
    if (!items) return;
    const rows: SelRow[] = items.map(i => ({ key: i.path, path: i.path, checked: i.safe, cols: [i.group, i.name, fmt(i.size)] }));
    const r = selTable(rows); sel = r.selected;
    body.innerHTML = ""; body.appendChild(r.tbl);
  });
  const sub = el("div"); sub.className = "c-sub mt"; sub.textContent = L("Item aman terpilih otomatis. Yang tidak aman (installer lama, folder build) periksa dulu.");
  const cleanBtn = btn("Hapus dipilih", "primary", async () => {
    const paths = sel();
    if (!paths.length) return toast("Tidak ada yang dipilih");
    const freed = await call(() => api.cleanDeep(paths), "Gagal membersihkan");
    if (freed != null) { state.freed += freed; toast(`+${fmt(freed)} dibersihkan`); updateFreed(); }
  });
  const row = el("div"); row.className = "flex between mt"; row.append(scanBtn, cleanBtn);
  wrap.append(box, sub, row);
  return wrap;
}

function vCloud(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">☁️ ${L("Pembersihan Cloud")}</div>`;
  const body = el("div"); body.className = "scroll"; body.style.marginTop = "10px"; box.appendChild(body);
  wrap.appendChild(box);
  let sel: () => string[] = () => [];
  const scanBtn = btn(L("Pindai"), "primary", async () => {
    const items = await call(() => api.scanCloud(), "Gagal memindai");
    if (!items) return;
    const rows: SelRow[] = items.map(i => ({ key: i.path, path: i.path, checked: i.safe, cols: [i.name, fmt(i.size)] }));
    const r = selTable(rows); sel = r.selected;
    body.innerHTML = ""; body.appendChild(r.tbl);
  });
  const cleanBtn = btn("Hapus dipilih", "primary", async () => {
    const paths = sel();
    if (!paths.length) return toast("Tidak ada yang dipilih");
    const freed = await call(() => api.cleanCloud(paths), "Gagal membersihkan");
    if (freed != null) { state.freed += freed; toast(`+${fmt(freed)} dibersihkan`); updateFreed(); }
  });
  const row = el("div"); row.className = "flex between mt"; row.append(scanBtn, cleanBtn);
  wrap.appendChild(row);
  return wrap;
}
function vChat(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">💬 ${L("Lampiran Chat")}</div>`;
  const body = el("div"); body.className = "scroll"; body.style.marginTop = "10px"; box.appendChild(body);
  wrap.appendChild(box);
  let sel: () => string[] = () => [];
  const scanBtn = btn(L("Pindai"), "primary", async () => {
    const items = await call(() => api.scanChat(), "Gagal memindai");
    if (!items) return;
    const rows: SelRow[] = items.map(i => ({ key: i.path, path: i.path, checked: true, cols: [i.app, i.kind, i.path, fmt(i.size)] }));
    const r = selTable(rows); sel = r.selected;
    body.innerHTML = ""; body.appendChild(r.tbl);
  });
  const cleanBtn = btn("Hapus dipilih", "primary", async () => {
    const paths = sel();
    if (!paths.length) return toast("Tidak ada yang dipilih");
    const freed = await call(() => api.cleanChat(paths), "Gagal membersihkan");
    if (freed != null) { state.freed += freed; toast(`+${fmt(freed)} dibersihkan`); updateFreed(); }
  });
  const row = el("div"); row.className = "flex between mt"; row.append(scanBtn, cleanBtn);
  wrap.appendChild(row);
  return wrap;
}

// ===== Files =====
function vSpace(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">🥧 ${L("Peta Ruang")}</div>`;
  const tree = el("div"); tree.className = "scroll"; tree.style.marginTop = "10px"; box.appendChild(tree);
  wrap.appendChild(box);
  const b = btn("Pindai folder", "primary", async () => {
    const map = await call(() => api.spaceMap(1));
    if (!map) return;
    tree.innerHTML = ""; tree.appendChild(scrub(map.map(x => [x.path, fmt(x.size)])));
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

function vLarge(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">📄 ${L("File Kamu")}</div>`;
  const list = el("div"); list.className = "scroll"; list.style.marginTop = "10px"; box.appendChild(list);
  wrap.appendChild(box);
  const b = btn(L("Pindai"), "primary", async () => {
    const files = await call(() => api.scanLarge());
    if (!files) return;
    list.innerHTML = ""; list.appendChild(scrub(files.map(f => [fmt(f.size), f.path])));
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

function vDup(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">📑 ${L("File Kamu")}</div>`;
  const list = el("div"); list.className = "scroll"; list.style.marginTop = "10px"; box.appendChild(list);
  wrap.appendChild(box);
  const b = btn(L("Pindai"), "primary", async () => {
    const groups = await call(() => api.scanDuplicates());
    if (!groups) return;
    list.innerHTML = "";
    const rows: [string, string][] = [];
    for (const g of groups.slice(0, 30)) rows.push([fmt(g.size), g.files.map(f => f.path).join("  |  ")]);
    list.appendChild(scrub(rows));
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

function vShredder(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">🔥 ${L("File Kamu")}</div>`;
  const input = el("input"); input.placeholder = "Tempel path file/folder di sini"; input.className = "btn";
  input.style.width = "100%"; input.style.textAlign = "left";
  box.appendChild(input); wrap.appendChild(box);
  const b = btn("Hapus permanen", "primary", async () => {
    if (!input.value) return toast("Isi path dulu");
    const freed = await call(() => api.shredder(input.value));
    if (freed != null) { state.freed += freed; toast(`-${fmt(freed)}`); updateFreed(); }
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

function vSimilar(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">🖼️ ${L("Foto Mirip")}</div>`;
  const body = el("div"); body.className = "scroll"; body.style.marginTop = "10px"; box.appendChild(body);
  wrap.appendChild(box);
  const scanBtn = btn(L("Pindai"), "primary", async () => {
    const groups = await call(() => api.similarPhotos(), "Gagal memindai");
    if (!groups) return;
    body.innerHTML = "";
    const rows: [string, string][] = [];
    for (const g of groups.slice(0, 40)) rows.push([fmt(g.size), g.files.join("  |  ")]);
    body.appendChild(scrub(rows.length ? rows : [["Tidak ada foto mirip ditemukan", ""]]));
  });
  scanBtn.style.marginTop = "14px"; wrap.appendChild(scanBtn);
  return wrap;
}

// ===== Security =====
function vMalware(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">🛡️ ${L("Keamanan")}</div>`;
  const body = el("div"); body.className = "scroll"; body.style.marginTop = "10px"; box.appendChild(body);
  wrap.appendChild(box);
  const b = btn("Audit", "primary", async () => {
    const r = await call(() => api.malwareAudit(), "Gagal audit");
    if (!r) return;
    body.innerHTML = "";
    const rows: [string, string][] = [
      ["Windows Defender", r.defender.enabled ? "Aktif" : "Nonaktif"],
      ["Proteksi real-time", r.defender.realtime ? "Aktif" : "Nonaktif"],
      ["Versi signature", r.defender.sig_version || "—"],
      ["Scan terakhir", r.defender.last_scan || "—"],
    ];
    body.appendChild(scrub(rows));
    if (r.suspicious.length) {
      const warn = el("div"); warn.className = "c-sub"; warn.style.marginTop = "10px";
      warn.textContent = "⚠️ Autostart mencurigakan:";
      body.appendChild(warn);
      body.appendChild(scrub(r.suspicious.map(s => [s, ""])));
    }
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}
function vPrivacy(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">🙈 ${L("Privasi")}</div>`;
  const body = el("div"); body.className = "scroll"; body.style.marginTop = "10px"; box.appendChild(body);
  wrap.appendChild(box);
  let sel: () => string[] = () => [];
  const scanBtn = btn(L("Pindai"), "primary", async () => {
    const items = await call(() => api.scanPrivacy(), "Gagal memindai");
    if (!items) return;
    const rows: SelRow[] = items.map(i => ({ key: i.path, path: i.path, checked: i.safe, cols: [i.owner, i.title, fmt(i.size)] }));
    const r = selTable(rows); sel = r.selected;
    body.innerHTML = ""; body.appendChild(r.tbl);
  });
  const warn = el("div"); warn.className = "c-sub mt"; warn.textContent = L("Data dihapus permanen. Menghapus cookie membuatmu keluar dari situs. Tutup browser dulu agar file tidak terkunci.");
  const cleanBtn = btn("Hapus dipilih", "primary", async () => {
    const paths = sel();
    if (!paths.length) return toast("Tidak ada yang dipilih");
    const running = await call(() => api.browsersRunning());
    if (running?.length) return toast(`Tutup dulu: ${running.join(", ")} (file browser terkunci)`);
    const [done, failed] = (await call(() => api.cleanPrivacy(paths), "Gagal menghapus")) ?? [0, []];
    toast(failed.length ? `${done} dihapus · ${failed.length} gagal` : `${done} jejak dihapus`);
    render();
  });
  const row = el("div"); row.className = "flex between mt"; row.append(scanBtn, cleanBtn);
  wrap.append(box, warn, row);
  return wrap;
}

// ===== Apps =====
function vUninstall(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">❌ ${L("Aplikasi")}</div>`;
  const list = el("div"); list.className = "scroll"; list.style.marginTop = "10px"; box.appendChild(list);
  wrap.appendChild(box);
  const b = btn("Muat daftar", "primary", async () => {
    const apps = await call(() => api.listApps());
    if (!apps) return;
    list.innerHTML = "";
    const t = el("table"); const tb = el("tbody");
    for (const a of apps) {
      const tr = el("tr");
      const nm = el("td"); nm.textContent = a.name ?? "";
      const sz = el("td"); sz.textContent = (a.size_mb ?? 0) ? `${a.size_mb} MB` : "";
      const act = el("td");
      const ub = btn("Uninstall", "primary", () => { api.uninstallApp(a.uninstall ?? ""); toast(`Menjalankan uninstall: ${a.name}`); });
      act.appendChild(ub);
      tr.append(nm, sz, act); tb.appendChild(tr);
    }
    t.appendChild(tb); list.appendChild(t);
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

function vStartup(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">⚡ ${L("Aplikasi")}</div>`;
  const list = el("div"); list.className = "scroll"; list.style.marginTop = "10px"; box.appendChild(list);
  wrap.appendChild(box);
  const load = async () => {
    const items = await call(() => api.listStartup());
    if (!items) return;
    list.innerHTML = "";
    const t = el("table"); const tb = el("tbody");
    for (const it of items) {
      const tr = el("tr");
      const nm = el("td"); nm.textContent = it.name;
      const cmd = el("td"); cmd.textContent = it.command.slice(0, 40);
      const act = el("td");
      const dis = btn("Nonaktifkan", "primary", () => { api.disableStartup(it.name, it.location); toast(`${it.name} nonaktif`); load(); });
      act.appendChild(dis);
      tr.append(nm, cmd, act); tb.appendChild(tr);
    }
    t.appendChild(tb); list.appendChild(t);
  };
  load();
  return wrap;
}

function vUpdater(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">⬇️ ${L("Pembaruan Aplikasi")}</div>`;
  const body = el("div"); body.className = "scroll"; body.style.marginTop = "10px"; box.appendChild(body);
  wrap.appendChild(box);
  const checkBtn = btn("Periksa update", "primary", async () => {
    const items = await call(() => api.listUpdates(), "Gagal memeriksa (butuh winget?)");
    if (!items) return;
    body.innerHTML = "";
    if (!items.length) { body.appendChild(empty("Semua aplikasi sudah terbaru")); return; }
    const t = el("table"); const tb = el("tbody");
    for (const u of items) {
      const tr = el("tr");
      const n = el("td"); n.textContent = u.name;
      const v = el("td"); v.textContent = `${u.cur} → ${u.new}`;
      const a = el("td");
      const b = btn("Perbarui", "primary", () => { api.upgradeApp(u.id); toast(`Memperbarui ${u.name}…`); });
      a.appendChild(b);
      tr.append(n, v, a); tb.appendChild(tr);
    }
    t.appendChild(tb); body.appendChild(t);
  });
  checkBtn.style.marginTop = "14px"; wrap.appendChild(checkBtn);
  return wrap;
}

// ===== Optimasi =====
function vMaintenance(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">🔧 ${L("Perawatan")}</div>`;
  const out = el("div"); out.className = "c-sub"; out.style.marginTop = "10px"; box.appendChild(out);
  wrap.appendChild(box);
  const b = btn("Jalankan perawatan", "primary", async () => {
    const r = await call(() => api.maintenance());
    if (!r) return;
    out.innerHTML = r.tasks.map(t => `<div>✓ ${t}</div>`).join("") + `<div>✓ +${fmt(r.cleaned)}</div>`;
    state.freed += r.cleaned; updateFreed();
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

// ===== Network =====
function vNetwork(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">📡 ${L("Jaringan")}</div>`;
  const list = el("div"); list.className = "scroll"; list.style.marginTop = "10px"; box.appendChild(list);
  wrap.appendChild(box);
  const b = btn("Pindai jaringan", "primary", async () => {
    const hosts = await call(() => api.scanNetwork());
    list.innerHTML = "";
    if (!hosts || !hosts.length) { list.appendChild(empty("Tidak ada perangkat ditemukan")); return; }
    list.appendChild(scrub(hosts.map(h => [h.ip, h.mac ? h.mac : "—", h.state])));
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

function vSpeedtest(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">🚀 ${L("Jaringan")}</div>`;
  const val = el("div"); val.className = "c-val"; val.textContent = "—"; box.appendChild(val);
  wrap.appendChild(box);
  const b = btn("Mulai speedtest", "primary", async () => {
    val.textContent = "mengukur…";
    const r = await call(() => api.speedtest());
    if (!r) return;
    val.textContent = r.error ? r.error : `${r.mbps.toFixed(1)} Mbps`;
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

function vWifi(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card"; box.innerHTML = `<div class="c-head">📶 ${L("Password Wi-Fi")}</div>`;
  const list = el("div"); list.className = "scroll"; list.style.marginTop = "10px"; box.appendChild(list);
  wrap.appendChild(box);
  const b = btn("Tampilkan SSID", "primary", async () => {
    const p = await call(() => api.listWifi());
    if (!p) return;
    list.innerHTML = "";
    const t = el("table"); const tb = el("tbody");
    for (const w of p) {
      const tr = el("tr");
      const nm = el("td"); nm.textContent = w.ssid;
      const act = el("td");
      const gb = btn("Lihat password", "primary", async () => {
        const pass = await call(() => api.wifiPassword(w.ssid));
        toast(`${w.ssid}: ${pass ?? "—"}`);
      });
      act.appendChild(gb);
      tr.append(nm, act); tb.appendChild(tr);
    }
    t.appendChild(tb); list.appendChild(t);
  });
  b.style.marginTop = "14px"; wrap.appendChild(b);
  return wrap;
}

// ===== Lainnya =====
function vAbout(): HTMLElement {
  const wrap = el("div");
  const box = el("div"); box.className = "card";
  box.innerHTML = `<div class="c-head">ℹ️ ${L("Tentang")}</div>
    <div class="c-sub mt">Max Clean for Windows — v0.1.0</div>
    <div class="c-sub mt">Port dari djie-clean (macOS). MIT License.</div>`;
  wrap.appendChild(box);
  return wrap;
}
function vDonate(): HTMLElement {
  const box = el("div"); box.className = "card";
  box.innerHTML = `<div class="c-head">❤️ ${L("Donasi")}</div>
    <div class="c-sub mt">Dukung pengembang asli lewat Saweria: saweria.co/adjiedotapk</div>`;
  return box;
}

render();
