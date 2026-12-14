pub mod core;
pub mod features;
pub mod infrastructure;
pub mod shared;

use tauri::Manager;

use crate::core::logging::LogLevel;
use crate::core::state::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::default())
        .setup(|app| {
            let state = app.state::<AppState>();
            let data_dir = app.path().app_local_data_dir()?;
            let db_path = data_dir.join("pokemotion.sqlite3");
            if let Err(err) = state.initialize_database(db_path) {
                state.logger.record(
                    LogLevel::Error,
                    "setup",
                    "startup",
                    format!("SQLite initialization failed: {err}"),
                );
                return Err(Box::new(err));
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            features::system::get_environment_info,
            features::system::verify_local_assets,
            features::system::exit_app,
            features::saves::save_game_slot,
            features::saves::load_game_slot,
            features::saves::list_game_slots,
            features::saves::delete_game_slot,
            features::preferences::save_preference,
            features::preferences::load_preference,
            features::backup::export_backup_bundle,
            features::backup::import_backup_bundle,
            features::diagnostics::get_desktop_diagnostics,
            features::diagnostics::clear_desktop_logs,
        ])
        .run(tauri::generate_context!())
        .expect("error while running PokéMotion Tauri application");
}
