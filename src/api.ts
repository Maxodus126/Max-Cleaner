import { invoke } from "@tauri-apps/api/core";

export interface CpuInfo { brand: string; cores: number; usage: number }
export interface MemInfo { total: number; used: number; usage: number }
export interface DiskInfo { name: string; mount: string; total: number; free: number; usage: number }
export interface NetInfo { rx: number; tx: number }
export interface ProcInfo { name: string; mem: number; cpu: number }
export interface SysStats { cpu: CpuInfo; mem: MemInfo; disks: DiskInfo[]; net: NetInfo; top: ProcInfo[] }
export interface Specs { os: string; cpu_brand: string; cpu_cores: number; mem_total: number; disks: DiskInfo[]; hostname: string }
export interface JunkItem { path: string; size: number; note: string }
export interface JunkResult { items: JunkItem[]; total: number }
export interface FileItem { path: string; size: number; modified: number }
export interface DupGroup { size: number; files: FileItem[] }
export interface MapItem { path: string; size: number }
export interface AppItem { name: string | null; uninstall: string | null; size_mb: number | null; version: string | null }
export interface StartupItem { name: string; command: string; location: string }
export interface WifiProfile { ssid: string }
export interface NetHost { ip: string; mac: string; state: string }
export interface SpeedResult { mbps: number; bytes: number; ms: number; error?: string }
export interface DeepItem { name: string; path: string; size: number; group: string; safe: boolean }
export interface ChatItem { app: string; path: string; size: number; kind: string }
export interface PrivacyItem { owner: string; title: string; path: string; size: number; safe: boolean }
export interface CloudItem { name: string; path: string; size: number; safe: boolean }
export interface PhotoGroup { size: number; files: string[] }
export interface UpdateItem { name: string; id: string; cur: string; new: string }
export interface DefenderStatus { enabled: boolean; realtime: boolean; sig_version: string; last_scan: string }
export interface MalStartup { name: string; command: string; location: string }
export interface MalwareAudit { defender: DefenderStatus; autostart: MalStartup[]; suspicious: string[] }

export const api = {
  sysStats: () => invoke<SysStats>("sys_stats"),
  machineSpecs: () => invoke<Specs>("machine_specs"),
  networkStats: () => invoke<NetInfo>("network_stats"),
  scanJunk: () => invoke<JunkResult>("scan_junk"),
  cleanJunk: () => invoke<number>("clean_junk"),
  trashSize: () => invoke<number>("trash_size"),
  emptyTrash: () => invoke<number>("empty_trash"),
  scanLarge: (limit = 300) => invoke<FileItem[]>("scan_large_files", { limit }),
  scanDuplicates: (limit = 200) => invoke<DupGroup[]>("scan_duplicates", { limit }),
  spaceMap: (depth = 1) => invoke<MapItem[]>("space_map", { depth }),
  shredder: (path: string) => invoke<number>("shredder", { path }),
  listApps: () => invoke<AppItem[]>("list_apps"),
  uninstallApp: (uninstall: string) => invoke<void>("uninstall_app", { uninstall }),
  listStartup: () => invoke<StartupItem[]>("list_startup"),
  disableStartup: (name: string, location: string) => invoke<void>("disable_startup", { name, location }),
  enableStartup: (name: string, command: string) => invoke<void>("enable_startup", { name, command }),
  listWifi: () => invoke<WifiProfile[]>("list_wifi"),
  wifiPassword: (ssid: string) => invoke<string>("wifi_password", { ssid }),
  scanNetwork: () => invoke<NetHost[]>("scan_network"),
  speedtest: () => invoke<SpeedResult>("speedtest"),
  maintenance: () => invoke<{ cleaned: number; tasks: string[] }>("maintenance"),
  systemInfo: () => invoke<string>("system_info"),
  scanDeep: () => invoke<DeepItem[]>("scan_deep"),
  cleanDeep: (paths: string[]) => invoke<number>("clean_deep", { items: paths }),
  scanChat: () => invoke<ChatItem[]>("scan_chat"),
  cleanChat: (paths: string[]) => invoke<number>("clean_chat", { items: paths }),
  scanPrivacy: () => invoke<PrivacyItem[]>("scan_privacy"),
  cleanPrivacy: (paths: string[]) => invoke<[number, string[]]>("clean_privacy", { paths }),
  scanCloud: () => invoke<CloudItem[]>("scan_cloud"),
  cleanCloud: (paths: string[]) => invoke<number>("clean_cloud", { items: paths }),
  similarPhotos: () => invoke<PhotoGroup[]>("similar_photos"),
  listUpdates: () => invoke<UpdateItem[]>("list_updates"),
  upgradeApp: (id: string) => invoke<void>("upgrade_app", { id }),
  checkSelfUpdate: () => invoke<{ current: string; latest: string; update_available: boolean; download_url: string; release_url: string }>("check_self_update_cmd"),
  openUpdatePage: (url: string) => invoke<void>("open_update_page", { url }),
  malwareAudit: () => invoke<MalwareAudit>("malware_audit"),
  browsersRunning: () => invoke<string[]>("browsers_running"),
};
