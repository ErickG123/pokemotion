use crate::domain::TauriEnvironmentInfo;
use crate::persistence::SaveSlotRecord;
use crate::services::{
    collect_environment_info, delete_game_slot_service, load_game_slot_service,
    save_game_slot_service,
};

#[tauri::command]
pub fn get_environment_info() -> Result<TauriEnvironmentInfo, String> {
    collect_environment_info().map_err(|err| err.to_string())
}

#[tauri::command]
pub fn save_game_slot(
    app_handle: tauri::AppHandle,
    slot_id: String,
    schema_version: i64,
    payload_json: String,
) -> Result<SaveSlotRecord, String> {
    save_game_slot_service(&app_handle, &slot_id, schema_version, &payload_json)
        .map_err(|err| err.to_string())
}

#[tauri::command]
pub fn load_game_slot(
    app_handle: tauri::AppHandle,
    slot_id: String,
) -> Result<Option<SaveSlotRecord>, String> {
    load_game_slot_service(&app_handle, &slot_id).map_err(|err| err.to_string())
}

#[tauri::command]
pub fn delete_game_slot(app_handle: tauri::AppHandle, slot_id: String) -> Result<bool, String> {
    delete_game_slot_service(&app_handle, &slot_id).map_err(|err| err.to_string())
}

#[tauri::command]
pub fn exit_app(app_handle: tauri::AppHandle) {
    app_handle.exit(0);
}
