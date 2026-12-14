use serde::Serialize;
use std::path::PathBuf;
use tauri::{Manager, State};

use crate::core::error::{next_correlation_id, AppError, IpcErrorPayload};
use crate::core::state::AppState;
use crate::shared::path_guard::resolve_safe_child;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TauriEnvironmentInfo {
    pub app_version: String,
    pub os: String,
    pub sqlite_ready: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalAssetCheckResult {
    pub relative_path: String,
    pub exists: bool,
    pub size_bytes: u64,
}

#[tauri::command]
pub fn get_environment_info(
    state: State<'_, AppState>,
) -> Result<TauriEnvironmentInfo, IpcErrorPayload> {
    Ok(TauriEnvironmentInfo {
        app_version: env!("CARGO_PKG_VERSION").to_string(),
        os: std::env::consts::OS.to_string(),
        sqlite_ready: state.is_database_ready(),
    })
}

#[tauri::command]
pub fn verify_local_assets(
    app_handle: tauri::AppHandle,
    relative_paths: Vec<String>,
) -> Result<Vec<LocalAssetCheckResult>, IpcErrorPayload> {
    let corr = next_correlation_id("assets");
    let resource_dir = app_handle
        .path()
        .resource_dir()
        .unwrap_or_else(|_| PathBuf::from("."));

    let mut results = Vec::with_capacity(relative_paths.len());
    for rel in relative_paths {
        let target =
            resolve_safe_child(&resource_dir, &rel).map_err(|err| err.to_ipc_payload(&corr))?;
        let meta = std::fs::metadata(&target);
        match meta {
            Ok(m) => results.push(LocalAssetCheckResult {
                relative_path: rel,
                exists: m.is_file(),
                size_bytes: m.len(),
            }),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
                results.push(LocalAssetCheckResult {
                    relative_path: rel,
                    exists: false,
                    size_bytes: 0,
                })
            }
            Err(e) => return Err(AppError::Io(e.to_string()).to_ipc_payload(corr)),
        }
    }
    Ok(results)
}

#[tauri::command]
pub fn exit_app(app_handle: tauri::AppHandle) {
    app_handle.exit(0);
}
