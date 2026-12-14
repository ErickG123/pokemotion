use tauri::Manager;

use crate::domain::{AppError, TauriEnvironmentInfo};
use crate::persistence::{
    check_sqlite_migrations_ready, delete_slot_from_conn, load_slot_from_conn, open_db_at,
    save_slot_to_conn, SaveSlotRecord,
};

pub fn collect_environment_info() -> Result<TauriEnvironmentInfo, AppError> {
    let sqlite_ready = check_sqlite_migrations_ready()?;
    Ok(TauriEnvironmentInfo {
        app_version: env!("CARGO_PKG_VERSION").to_string(),
        os: std::env::consts::OS.to_string(),
        sqlite_ready,
    })
}

fn resolve_db_path(app_handle: &tauri::AppHandle) -> Result<std::path::PathBuf, AppError> {
    let data_dir = app_handle
        .path()
        .app_local_data_dir()
        .map_err(|e| AppError::Io(e.to_string()))?;
    Ok(data_dir.join("pokemotion.sqlite3"))
}

pub fn save_game_slot_service(
    app_handle: &tauri::AppHandle,
    slot_id: &str,
    schema_version: i64,
    payload_json: &str,
) -> Result<SaveSlotRecord, AppError> {
    let db_path = resolve_db_path(app_handle)?;
    let mut conn = open_db_at(&db_path)?;
    save_slot_to_conn(&mut conn, slot_id, schema_version, payload_json)
}

pub fn load_game_slot_service(
    app_handle: &tauri::AppHandle,
    slot_id: &str,
) -> Result<Option<SaveSlotRecord>, AppError> {
    let db_path = resolve_db_path(app_handle)?;
    let conn = open_db_at(&db_path)?;
    load_slot_from_conn(&conn, slot_id)
}

pub fn delete_game_slot_service(
    app_handle: &tauri::AppHandle,
    slot_id: &str,
) -> Result<bool, AppError> {
    let db_path = resolve_db_path(app_handle)?;
    let mut conn = open_db_at(&db_path)?;
    delete_slot_from_conn(&mut conn, slot_id)
}
