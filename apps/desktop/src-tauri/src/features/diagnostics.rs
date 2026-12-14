use serde::Serialize;
use tauri::State;

use crate::core::error::{next_correlation_id, IpcErrorPayload};
use crate::core::logging::DiagnosticLogEntry;
use crate::core::state::AppState;
use crate::infrastructure::database::get_applied_schema_version;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopDiagnosticsSnapshot {
    pub app_version: String,
    pub os: String,
    pub arch: String,
    pub sqlite_ready: bool,
    pub schema_version: i64,
    pub save_count: i64,
    pub preference_count: i64,
    pub logs: Vec<DiagnosticLogEntry>,
}

#[tauri::command]
pub fn get_desktop_diagnostics(
    state: State<'_, AppState>,
) -> Result<DesktopDiagnosticsSnapshot, IpcErrorPayload> {
    let corr = next_correlation_id("diag");
    state
        .with_connection(|conn| {
            let schema_version = get_applied_schema_version(conn)?;
            let save_count: i64 =
                conn.query_row("SELECT COUNT(*) FROM save_slots", [], |r| r.get(0))?;
            let preference_count: i64 =
                conn.query_row("SELECT COUNT(*) FROM app_preferences", [], |r| r.get(0))?;
            Ok(DesktopDiagnosticsSnapshot {
                app_version: env!("CARGO_PKG_VERSION").to_string(),
                os: std::env::consts::OS.to_string(),
                arch: std::env::consts::ARCH.to_string(),
                sqlite_ready: true,
                schema_version,
                save_count,
                preference_count,
                logs: state.logger.snapshot(),
            })
        })
        .map_err(|err| err.to_ipc_payload(corr))
}

#[tauri::command]
pub fn clear_desktop_logs(state: State<'_, AppState>) {
    state.logger.clear();
}
