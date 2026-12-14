pub mod commands;
pub mod domain;
pub mod persistence;
pub mod services;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::get_environment_info,
            commands::save_game_slot,
            commands::load_game_slot,
            commands::delete_game_slot,
            commands::exit_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running PokéMotion Tauri application");
}
