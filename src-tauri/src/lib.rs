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

    /// Jalankan SEMUA command read-only, pastikan tidak ada yang panic/crash.
    #[test]
    fn all_readonly_commands_no_crash() {
        // Monitor / spesifikasi
        let s = block_on(crate::commands::system::sys_stats());
        assert!(!s.disks.is_empty());
        let _ = block_on(crate::commands::system::network_stats());
        let _ = block_on(crate::commands::system::machine_specs());
        let _ = block_on(crate::commands::system::system_info());

        // Sampah
        let _ = block_on(crate::commands::junk::scan_junk());
        let _ = block_on(crate::commands::junk::trash_size());

        // File
        let _ = block_on(crate::commands::files::scan_large_files(10));
        let _ = block_on(crate::commands::files::scan_duplicates(5));
        let _ = block_on(crate::commands::files::space_map(0));
        let tmp = std::env::temp_dir().to_string_lossy().into_owned();
        assert!(block_on(crate::commands::files::path_exists(tmp)));

        // Deep / chat / privacy / cloud / photos
        let _ = block_on(crate::commands::deep::scan_deep());
        let _ = block_on(crate::commands::chat::scan_chat());
        let _ = block_on(crate::commands::privacy::scan_privacy());
        let _ = block_on(crate::commands::privacy::browsers_running());
        let _ = block_on(crate::commands::cloud::scan_cloud());
        let _ = block_on(crate::commands::photos::similar_photos(5));

        // Malware
        let m = block_on(crate::commands::malware::malware_audit());
        let _ = (m.defender, m.autostart, m.suspicious);

        // Apps & startup
        let apps = block_on(crate::commands::apps::list_apps());
        assert!(apps.len() > 5, "list_apps too few: {}", apps.len());
        let _ = block_on(crate::commands::apps::list_startup());

        // Jaringan
        let _ = block_on(crate::commands::network::list_wifi());

        // Updater: winget boleh tidak tersedia — harus graceful, bukan panic.
        if let Ok(u) = block_on(crate::commands::updater::list_updates()) {
            let _ = u;
        }
        eprintln!("READONLY OK — tidak ada command yang crash");
    }

    /// Uji self-update: harus tidak crash & memuat versi dari GitHub.
    #[test]
    fn self_update_cmd_no_crash() {
        let info = crate::commands::updater::check_self_update();
        eprintln!("SelfUpdate current={} latest={} available={} url_len={}",
            info.current, info.latest, info.update_available, info.download_url.len());
        assert!(!info.current.is_empty(), "current version kosong");
        // latest biasanya terisi (bisa sama dengan current bila sudah terbaru).
        if info.latest.is_empty() {
            eprintln!("WARN: latest kosong (offline / API tak terjangkau) — bukan kegagalan.");
        }
    }

    /// Uji command destruktif di sandbox aman (bukan data asli user),
    /// plus guard path sensitif.
    #[test]
    fn destructive_commands_sandbox() {
        use std::fs;
        let sand = std::env::temp_dir().join(format!("maxclean_selftest_{}", std::process::id()));
        let _ = fs::remove_dir_all(&sand);
        fs::create_dir_all(&sand).unwrap();

        // — shredder (file) —
        let f1 = sand.join("a.txt");
        fs::write(&f1, vec![1u8; 100]).unwrap();
        let freed = block_on(crate::commands::files::shredder(f1.to_string_lossy().into_owned()))
            .expect("shredder file");
        assert_eq!(freed, 100, "shredder harus kembali 100 byte");
        assert!(!f1.exists());

        // — clean_chat (file) —
        let d1 = sand.join("sub");
        fs::create_dir_all(&d1).unwrap();
        fs::write(d1.join("b.bin"), vec![2u8; 200]).unwrap();
        let cf = d1.join("b.bin").to_string_lossy().into_owned();
        let freed = block_on(crate::commands::chat::clean_chat(vec![cf]));
        assert!(freed >= 200, "clean_chat freed={freed}");

        // — clean_cloud (dir) —
        let d2 = sand.join("c2");
        fs::create_dir_all(&d2).unwrap();
        fs::write(d2.join("x"), vec![3u8; 50]).unwrap();
        let freed = block_on(crate::commands::cloud::clean_cloud(vec![d2.to_string_lossy().into_owned()]));
        assert!(freed >= 50, "clean_cloud freed={freed}");
        assert!(!d2.exists());

        // — clean_deep (dir) —
        let d3 = sand.join("c3");
        fs::create_dir_all(&d3).unwrap();
        fs::write(d3.join("y"), vec![4u8; 77]).unwrap();
        let freed = block_on(crate::commands::deep::clean_deep(vec![d3.to_string_lossy().into_owned()]));
        assert!(freed >= 77, "clean_deep freed={freed}");

        // — clean_privacy (file) —
        let pf = sand.join("priv");
        fs::write(&pf, vec![5u8; 33]).unwrap();
        let (done, failed) = block_on(crate::commands::privacy::clean_privacy(vec![pf.to_string_lossy().into_owned()]));
        assert_eq!(done, 1, "clean_privacy done={done} failed={failed:?}");
        assert!(failed.is_empty());

        // — Guard: shredder menolak root & path konteks —
        assert!(block_on(crate::commands::files::shredder("C:\\".into())).is_err(), "root drive harus ditolak");
        let tmp = std::env::var_os("TEMP").unwrap().to_string_lossy().into_owned();
        assert!(!crate::commands::is_safe_delete_path(&tmp), "nilai persis %TEMP% harus ditolak");
        // Sub-folder di dalam %TEMP% tetap diizinkan (bukan persis).
        let sub = format!("{}\\sub", tmp);
        assert!(crate::commands::is_safe_delete_path(&sub), "sub-folder TEMP harus diizinkan");

        let _ = fs::remove_dir_all(&sand);
        eprintln!("DESTRUCTIVE OK — semua command hapus bekerja di sandbox + guard aktif");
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
            commands::updater::check_self_update_cmd,
            commands::updater::open_update_page,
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
