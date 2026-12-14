use rusqlite::Connection;
use serde::{Deserialize, Serialize};
use tauri::State;

use crate::core::error::{next_correlation_id, AppError, IpcErrorPayload};
use crate::core::logging::{current_epoch_ms, LogLevel};
use crate::core::state::AppState;
use crate::features::preferences::{
    list_preferences_from_conn, save_preference_to_conn, PreferenceRecord,
};
use crate::features::saves::{load_slot_from_conn, save_slot_to_conn, SaveSlotRecord};
use crate::shared::checksum::compute_sha256;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupBundlePayload {
    pub format_version: i64,
    pub exported_at_epoch_ms: u64,
    pub saves: Vec<SaveSlotRecord>,
    pub preferences: Vec<PreferenceRecord>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupBundle {
    pub format_version: i64,
    pub exported_at_epoch_ms: u64,
    pub checksum_sha256: String,
    pub saves: Vec<SaveSlotRecord>,
    pub preferences: Vec<PreferenceRecord>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct BackupRestoreSummary {
    pub restored_saves: usize,
    pub restored_preferences: usize,
}

pub fn export_backup_from_conn(conn: &Connection) -> Result<BackupBundle, AppError> {
    let mut stmt = conn.prepare("SELECT slot_id FROM save_slots ORDER BY slot_id ASC")?;
    let slot_ids = stmt
        .query_map([], |row| row.get::<_, String>(0))?
        .collect::<Result<Vec<_>, _>>()?;

    let mut saves = Vec::with_capacity(slot_ids.len());
    for slot_id in slot_ids {
        if let Some(record) = load_slot_from_conn(conn, &slot_id)? {
            saves.push(record);
        }
    }
    let preferences = list_preferences_from_conn(conn)?;
    let exported_at_epoch_ms = current_epoch_ms();
    let payload = BackupBundlePayload {
        format_version: 1,
        exported_at_epoch_ms,
        saves: saves.clone(),
        preferences: preferences.clone(),
    };
    let canonical = serde_json::to_string(&payload)?;
    let checksum_sha256 = compute_sha256(&canonical);

    Ok(BackupBundle {
        format_version: 1,
        exported_at_epoch_ms,
        checksum_sha256,
        saves,
        preferences,
    })
}

pub fn import_backup_to_conn(
    conn: &mut Connection,
    bundle: &BackupBundle,
) -> Result<BackupRestoreSummary, AppError> {
    let payload = BackupBundlePayload {
        format_version: bundle.format_version,
        exported_at_epoch_ms: bundle.exported_at_epoch_ms,
        saves: bundle.saves.clone(),
        preferences: bundle.preferences.clone(),
    };
    let canonical = serde_json::to_string(&payload)?;
    if compute_sha256(&canonical) != bundle.checksum_sha256 {
        return Err(AppError::CorruptedData(
            "backup bundle checksum verification failed".to_string(),
        ));
    }

    for save in &bundle.saves {
        save_slot_to_conn(conn, &save.slot_id, save.schema_version, &save.payload_json)?;
    }
    for pref in &bundle.preferences {
        save_preference_to_conn(conn, &pref.pref_key, &pref.payload_json)?;
    }

    Ok(BackupRestoreSummary {
        restored_saves: bundle.saves.len(),
        restored_preferences: bundle.preferences.len(),
    })
}

#[tauri::command]
pub fn export_backup_bundle(state: State<'_, AppState>) -> Result<BackupBundle, IpcErrorPayload> {
    let corr = next_correlation_id("backup-export");
    state
        .with_connection(|conn| export_backup_from_conn(conn))
        .inspect(|bundle| {
            state.logger.record(
                LogLevel::Info,
                "backup",
                &corr,
                format!("Exported {} saves", bundle.saves.len()),
            );
        })
        .map_err(|err| err.to_ipc_payload(corr))
}

#[tauri::command]
pub fn import_backup_bundle(
    state: State<'_, AppState>,
    bundle: BackupBundle,
) -> Result<BackupRestoreSummary, IpcErrorPayload> {
    let corr = next_correlation_id("backup-import");
    state
        .with_connection(|conn| import_backup_to_conn(conn, &bundle))
        .inspect(|summary| {
            state.logger.record(
                LogLevel::Info,
                "backup",
                &corr,
                format!("Restored {} saves", summary.restored_saves),
            );
        })
        .map_err(|err| err.to_ipc_payload(corr))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::infrastructure::database::open_in_memory_connection;

    #[test]
    fn exports_and_restores_verified_backup_bundle() {
        let mut src = open_in_memory_connection().expect("src db");
        save_slot_to_conn(&mut src, "slot-1", 1, r#"{"schemaVersion":1}"#).expect("save");
        save_preference_to_conn(&mut src, "settings.v1", r#"{"language":"en"}"#).expect("pref");

        let mut bundle = export_backup_from_conn(&src).expect("export");
        let mut dst = open_in_memory_connection().expect("dst db");
        let summary = import_backup_to_conn(&mut dst, &bundle).expect("restore");
        assert_eq!(summary.restored_saves, 1);
        assert_eq!(summary.restored_preferences, 1);

        bundle.checksum_sha256 = "tampered".to_string();
        assert!(import_backup_to_conn(&mut dst, &bundle).is_err());
    }
}
