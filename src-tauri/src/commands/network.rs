use serde::Serialize;

#[derive(Serialize)]
pub struct WifiProfile {
    pub ssid: String,
}

#[derive(Serialize)]
pub struct NetHost {
    pub ip: String,
    pub mac: String,
    pub state: String,
}

#[tauri::command(async)]
pub async fn list_wifi() -> Vec<WifiProfile> {
    let out = super::ps("netsh wlan show profiles");
    let mut profiles = vec![];
    if let Ok(s) = out {
        for line in s.lines() {
            let t = line.trim();
            if let Some(idx) = t.find(':') {
                if t.starts_with("All User Profile") || t.starts_with("Profil Semua Pengguna") {
                    let ssid = t[idx + 1..].trim().trim_matches('"');
                    if !ssid.is_empty() {
                        profiles.push(WifiProfile { ssid: ssid.to_string() });
                    }
                }
            }
        }
    }
    profiles
}

#[tauri::command(async)]
pub async fn wifi_password(ssid: String) -> Result<String, String> {
    let script = format!("netsh wlan show profile name=\"{}\" key=clear", ssid.replace('"', ""));
    let out = super::ps(&script)?;
    for line in out.lines() {
        let t = line.trim();
        if t.to_lowercase().contains("key content") || t.to_lowercase().contains("isi konten") {
            if let Some(i) = t.rfind(':') {
                return Ok(t[i + 1..].trim().to_string());
            }
        }
    }
    Err("Password tidak ditemukan (butuh admin?)".into())
}

#[tauri::command(async)]
pub async fn scan_network() -> Vec<NetHost> {
    // Coba Get-NetNeighbor (butuh admin di beberapa Windows).
    let out = super::ps(
        "Get-NetNeighbor -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.State -eq 'Reachable' -or $_.State -eq 'Stale' } | Select-Object IPAddress,LinkLayerAddress,State | ConvertTo-Json -Compress",
    );
    if let Ok(s) = out {
        if let Ok(v) = serde_json::from_str::<serde_json::Value>(&s) {
            let arr = v.as_array().cloned().unwrap_or_default();
            if !arr.is_empty() {
                let mut hosts = vec![];
                for h in arr {
                    hosts.push(NetHost {
                        ip: h["IPAddress"].as_str().unwrap_or("").to_string(),
                        mac: h["LinkLayerAddress"].as_str().unwrap_or("").to_string(),
                        state: h["State"].as_str().unwrap_or("").to_string(),
                    });
                }
                return hosts;
            }
        }
    }

    // Fallback: scan subnet lokal tanpa admin.
    let mut hosts = vec![];
    if let Ok(ip_out) = super::ps("Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.InterfaceAlias -notlike '*Loopback*' } | Select-Object IPAddress,InterfaceAlias,PrefixLength | ConvertTo-Json -Compress") {
        if let Ok(v) = serde_json::from_str::<serde_json::Value>(&ip_out) {
            let arr = v.as_array().cloned().unwrap_or_default();
            for entry in arr {
                let ip = entry["IPAddress"].as_str().unwrap_or("").to_string();
                if ip.is_empty() { continue; }
                // Coba hanya .1 dan .254 untuk mempercepat.
                for suffix in [1u8, 254u8] {
                    let target = if let Some(idx) = ip.rfind('.') {
                        format!("{}.{}", &ip[..=idx], suffix)
                    } else {
                        continue;
                    };
                    if target == ip { continue; }
                    let ping = super::ps(&format!(
                        "Test-NetConnection -ComputerName '{}' -Port 80 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty TcpTestSucceeded",
                        target
                    ));
                    if ping.as_deref() == Ok("True") {
                        hosts.push(NetHost { ip: target, mac: "—".into(), state: "Reachable".into() });
                    }
                }
            }
        }
    }
    hosts
}

#[derive(Serialize)]
pub struct SpeedResult {
    pub mbps: f64,
    pub bytes: u64,
    pub ms: u64,
    pub error: Option<String>,
}

#[tauri::command(async)]
pub async fn speedtest() -> SpeedResult {
    // Ukur kecepatan unduh dengan GET file ~10MB (Cloudflare speed endpoint).
    let urls = [
        "https://speed.cloudflare.com/__down?bytes=10000000",
        "https://proof.ovh.net/files/10Mb.dat",
    ];
    let client = reqwest_timeout();
    for u in urls {
        let start = std::time::Instant::now();
        match client.get(u).send().and_then(|r| r.bytes()) {
            Ok(b) => {
                let ms = start.elapsed().as_millis() as u64;
                let bytes = b.len() as u64;
                let mbps = if ms > 0 { bytes as f64 * 8.0 / 1_000_000.0 / (ms as f64 / 1000.0) } else { 0.0 };
                return SpeedResult { mbps, bytes, ms, error: None };
            }
            Err(e) => {
                let _ = e;
            }
        }
    }
    SpeedResult { mbps: 0.0, bytes: 0, ms: 0, error: Some("Gagal mengukur (offline / terblokir)".into()) }
}

fn reqwest_timeout() -> reqwest::blocking::Client {
    reqwest::blocking::Client::builder()
        .timeout(std::time::Duration::from_secs(8))
        .build()
        .unwrap_or_else(|_| reqwest::blocking::Client::new())
}
