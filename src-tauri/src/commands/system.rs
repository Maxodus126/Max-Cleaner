use serde::Serialize;
use sysinfo::{Disks, Networks, System};

#[derive(Serialize)]
pub struct CpuInfo {
    pub brand: String,
    pub cores: usize,
    pub usage: f32,
}

#[derive(Serialize)]
pub struct MemInfo {
    pub total: u64,
    pub used: u64,
    pub usage: f32,
}

#[derive(Serialize)]
pub struct DiskInfo {
    pub name: String,
    pub mount: String,
    pub total: u64,
    pub free: u64,
    pub usage: f32,
}

#[derive(Serialize)]
pub struct NetInfo {
    pub rx: u64,
    pub tx: u64,
}

#[derive(Serialize)]
pub struct ProcInfo {
    pub name: String,
    pub mem: u64,
    pub cpu: f32,
}

#[derive(Serialize)]
pub struct SysStats {
    pub cpu: CpuInfo,
    pub mem: MemInfo,
    pub disks: Vec<DiskInfo>,
    pub net: NetInfo,
    pub top: Vec<ProcInfo>,
}

#[derive(Serialize)]
pub struct Specs {
    pub os: String,
    pub cpu_brand: String,
    pub cpu_cores: usize,
    pub mem_total: u64,
    pub disks: Vec<DiskInfo>,
    pub hostname: String,
}

#[tauri::command(async)]
pub async fn sys_stats() -> SysStats {
    let mut sys = System::new_all();
    sys.refresh_cpu_usage();
    sys.refresh_memory();

    // sysinfo butuh dua kali refresh_cpu_usage agar nilai usage akurat (pertama kalinya 0).
    // Tidur singkat cukup agar sampel CPU kedua punya rentang; 40ms hemat vs 80ms.
    std::thread::sleep(std::time::Duration::from_millis(40));
    sys.refresh_cpu_usage();

    let cpus = sys.cpus();
    let cpu = CpuInfo {
        brand: cpus.first().map(|c| c.brand().to_string()).unwrap_or_default(),
        cores: sys.physical_core_count().unwrap_or(cpus.len()),
        usage: cpus.iter().map(|c| c.cpu_usage()).sum::<f32>() / cpus.len().max(1) as f32,
    };

    let total = sys.total_memory();
    let used = sys.used_memory();
    let mem = MemInfo {
        total,
        used,
        usage: if total == 0 { 0.0 } else { used as f32 / total as f32 * 100.0 },
    };

    let mut disks = Disks::new_with_refreshed_list();
    disks.refresh(true);
    let disks: Vec<DiskInfo> = disks
        .iter()
        .map(|d| {
            let mt = d.mount_point().to_string_lossy().to_string();
            let total = d.total_space();
            let free = d.available_space();
            DiskInfo {
                name: d.name().to_string_lossy().to_string(),
                mount: mt,
                total,
                free,
                usage: if total == 0 { 0.0 } else { (total - free) as f32 / total as f32 * 100.0 },
            }
        })
        .collect();

    let mut nets = Networks::new_with_refreshed_list();
    nets.refresh(true);
    let (mut rx, mut tx) = (0u64, 0u64);
    for (_, d) in nets.iter() {
        rx += d.total_received();
        tx += d.total_transmitted();
    }

    // Proses terberat (memori).
    sys.refresh_processes(sysinfo::ProcessesToUpdate::All, true);
    let mut procs: Vec<ProcInfo> = sys
        .processes()
        .iter()
        .filter(|(_, p)| p.memory() > 0)
        .map(|(_, p)| ProcInfo {
            name: p.name().to_string_lossy().to_string(),
            mem: p.memory(),
            cpu: p.cpu_usage(),
        })
        .collect();
    procs.sort_by(|a, b| b.mem.cmp(&a.mem));
    procs.truncate(8);

    SysStats { cpu, mem, disks, net: NetInfo { rx, tx }, top: procs }
}

#[tauri::command(async)]
pub async fn machine_specs() -> Specs {
    let mut sys = System::new_all();
    sys.refresh_memory();
    let cpus = sys.cpus();
    let mut disks = Disks::new_with_refreshed_list();
    disks.refresh(true);
    let disks: Vec<DiskInfo> = disks
        .iter()
        .map(|d| DiskInfo {
            name: d.name().to_string_lossy().to_string(),
            mount: d.mount_point().to_string_lossy().to_string(),
            total: d.total_space(),
            free: d.available_space(),
            usage: 0.0,
        })
        .collect();
    Specs {
        os: format!("Windows {}", std::env::consts::OS),
        cpu_brand: cpus.first().map(|c| c.brand().to_string()).unwrap_or_default(),
        cpu_cores: sys.physical_core_count().unwrap_or(cpus.len()),
        mem_total: sys.total_memory(),
        disks,
        hostname: std::env::var("COMPUTERNAME").unwrap_or_default(),
    }
}

#[tauri::command(async)]
pub async fn network_stats() -> NetInfo {
    let mut nets = Networks::new_with_refreshed_list();
    nets.refresh(true);
    let (mut rx, mut tx) = (0u64, 0u64);
    for (_, d) in nets.iter() {
        rx += d.total_received();
        tx += d.total_transmitted();
    }
    NetInfo { rx, tx }
}

#[derive(Serialize)]
pub struct MaintenanceReport {
    pub cleaned: u64,
    pub tasks: Vec<String>,
}

#[tauri::command(async)]
pub async fn maintenance() -> MaintenanceReport {
    let mut cleaned = 0u64;
    let mut tasks = vec![];
    // 1. Kosongkan %TEMP% — hitung yang benar-benar terhapus (partial mudah terjadi
    //    karena file terkunci saat dipakai), jangan klaim penuh.
    if let Some(t) = std::env::var_os("TEMP") {
        let t = t.to_string_lossy().to_string();
        let before = super::dir_size(&t);
        // Hapus isi tanpa menghapus folder itu sendiri (lebih aman: beberapa app
        // menulis langsung ke %TEMP%; folder root harus tetap ada).
        if let Ok(rd) = std::fs::read_dir(&t) {
            for e in rd.filter_map(|x| x.ok()) {
                let p = e.path();
                if p.is_dir() { let _ = std::fs::remove_dir_all(&p); }
                else { let _ = std::fs::remove_file(&p); }
            }
        }
        let _ = std::fs::create_dir_all(&t);
        let after = super::dir_size(&t);
        let freed = before.saturating_sub(after);
        if freed > 0 {
            cleaned += freed;
            tasks.push("Temp dibersihkan".into());
        } else {
            tasks.push("Temp tidak ada yang bisa dibersihkan".into());
        }
    }
    // 2. PNG cache DNS
    if super::ps("Clear-DnsClientCache -ErrorAction SilentlyContinue").is_ok() {
        tasks.push("Cache DNS dibersihkan".into());
    }
    MaintenanceReport { cleaned, tasks }
}

#[tauri::command(async)]
pub async fn system_info() -> String {
    super::ps(
        "[System.Environment]::OSVersion.VersionString + ' | ' + (Get-CimInstance Win32_OperatingSystem).Caption",
    )
    .unwrap_or_else(|e| e)
}
