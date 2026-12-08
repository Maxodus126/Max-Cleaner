mod commands;

#[cfg(test)]
mod smoke_tests {
    // Command Tauri semuanya `async`; test perlu runtime untuk menjalankannya.
    // `tauri::async_runtime::block_on` tersedia dari dep `tauri`.
    fn block_on<F: std::future::Future>(f: F) -> F::Output {
        tauri::async_runtime::block_on(f)
    }

    #[test]
    fn updater_parse() {
        let text = include_str!("../testdata/winget.txt");
        let items = crate::commands::updater::parse_table(text);
        for i in items.iter().take(5) {
            eprintln!("  upd: [{}] id={} cur={} new={}", i.name, i.id, i.cur, i.new);
        }
        assert!(!items.is_empty(), "parser updater kosong");
    }

    #[test]
    fn all_features_on_windows() {
        assert!(cfg!(windows), "harus dijalankan di Windows");
        // Monitor
        let s = block_on(crate::commands::system::sys_stats());
        eprintln!("OS CPU: {} {}core mem={}% disk0={}% top={}",
            s.cpu.brand, s.cpu.cores, s.mem.usage as i32, s.disks[0].usage as i32, s.top.len());
        assert!(!s.disks.is_empty(), "tidak ada disk terdeteksi");
        // Junk scan (harus temukan TEMP)
        let junk = block_on(crate::commands::junk::scan_junk());
        eprintln!("Junk items={} total={}", junk.items.len(), junk.total);
        assert!(junk.items.len() > 0, "scan_junk kosong");
        // Apps (harus banyak terinstall)
        let apps = block_on(crate::commands::apps::list_apps());
        eprintln!("Apps terinstall={}", apps.len());
        assert!(apps.len() > 5, "list_apps terlalu sedikit: {}", apps.len());
        // Large files + duplicates + space map
        let large = block_on(crate::commands::files::scan_large_files(20));
        eprintln!("Large files={}", large.len());
        let dup = block_on(crate::commands::files::scan_duplicates(10));
        eprintln!("Duplicate groups={}", dup.len());
        let map = block_on(crate::commands::files::space_map(0));
        eprintln!("Space map entries={}", map.len());
        // Chat, Deep, Privacy, Cloud, Photos
        let chat = block_on(crate::commands::chat::scan_chat());
        eprintln!("Chat items={}", chat.len());
        let deep = block_on(crate::commands::deep::scan_deep());
        eprintln!("Deep items={} total={}", deep.len(), deep.iter().map(|d| d.size).sum::<u64>());
        let priv_ = block_on(crate::commands::privacy::scan_privacy());
        eprintln!("Privacy items={}", priv_.len());
        let cloud = block_on(crate::commands::cloud::scan_cloud());
        eprintln!("Cloud items={}", cloud.len());
        let photos = block_on(crate::commands::photos::similar_photos(20));
        eprintln!("Photo groups={}", photos.len());
        // Network / WiFi / startup
        let wifi = block_on(crate::commands::network::list_wifi());
        eprintln!("WiFi profiles={}", wifi.len());
        let startup = block_on(crate::commands::apps::list_startup());
        eprintln!("Startup entries={}", startup.len());
        let spec = block_on(crate::commands::system::machine_specs());
        eprintln!("OS: {}", spec.os);
        assert!(spec.os.to_lowercase().contains("windows"), "bukan Windows: {}", spec.os);
        eprintln!("SMOKE OK — semua fitur mengembalikan data Windows");
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::system::sys_stats,
            commands::system::network_stats,
            commands::system::machine_specs,
            commands::system::maintenance,
            commands::system::system_info,
            commands::junk::scan_junk,
            commands::junk::clean_junk,
            commands::junk::empty_trash,
            commands::junk::trash_size,
            commands::files::scan_large_files,
            commands::files::scan_duplicates,
            commands::files::space_map,
            commands::files::shredder,
            commands::files::path_exists,
            commands::deep::scan_deep,
            commands::deep::clean_deep,
            commands::chat::scan_chat,
            commands::chat::clean_chat,
            commands::privacy::scan_privacy,
            commands::privacy::clean_privacy,
            commands::privacy::browsers_running,
            commands::malware::malware_audit,
            commands::updater::list_updates,
            commands::updater::upgrade_app,
            commands::cloud::scan_cloud,
            commands::cloud::clean_cloud,
            commands::photos::similar_photos,
            commands::apps::list_apps,
            commands::apps::uninstall_app,
            commands::apps::list_startup,
            commands::apps::enable_startup,
            commands::apps::disable_startup,
            commands::network::list_wifi,
            commands::network::wifi_password,
            commands::network::scan_network,
            commands::network::speedtest
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
