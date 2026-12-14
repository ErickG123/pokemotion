use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use tauri::State;

use crate::core::error::{next_correlation_id, AppError, IpcErrorPayload};
use crate::core::state::AppState;
use crate::shared::checksum::compute_sha256;
use crate::shared::path_guard::validate_identifier;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct PreferenceRecord {
    pub pref_key: String,
    pub payload_json: String,
    pub checksum_sha256: String,
    pub updated_at: String,
}

pub fn save_preference_to_conn(
    conn: &mut Connection,
    pref_key: &str,
    payload_json: &str,
) -> Result<PreferenceRecord, AppError> {
    validate_identifier(pref_key, "prefKey")?;
    let _: serde_json::Value = serde_json::from_str(payload_json)?;
    let checksum = compute_sha256(payload_json);

    let tx = conn.transaction()?;
    tx.execute(
        "INSERT INTO app_preferences (pref_key, payload_json, checksum_sha256, updated_at)
         VALUES (?1, ?2, ?3, datetime('now'))
         ON CONFLICT(pref_key) DO UPDATE SET
           payload_json = excluded.payload_json,
           checksum_sha256 = excluded.checksum_sha256,
           updated_at = datetime('now')",
        params![pref_key, payload_json, checksum],
    )?;
    tx.commit()?;

    load_preference_from_conn(conn, pref_key)?
        .ok_or_else(|| AppError::CorruptedData("failed to read back saved preference".to_string()))
}

pub fn load_preference_from_conn(
    conn: &Connection,
    pref_key: &str,
) -> Result<Option<PreferenceRecord>, AppError> {
    validate_identifier(pref_key, "prefKey")?;
    let mut stmt = conn.prepare(
        "SELECT pref_key, payload_json, checksum_sha256, updated_at
         FROM app_preferences WHERE pref_key = ?1",
    )?;
    let mut rows = stmt.query(params![pref_key])?;
    let Some(row) = rows.next()? else {
        return Ok(None);
    };
    let record = PreferenceRecord {
        pref_key: row.get(0)?,
        payload_json: row.get(1)?,
        checksum_sha256: row.get(2)?,
        updated_at: row.get(3)?,
    };
    if compute_sha256(&record.payload_json) != record.checksum_sha256 {
        return Err(AppError::CorruptedData(format!(
            "checksum mismatch for preference {pref_key}"
        )));
    }
    Ok(Some(record))
}

pub fn list_preferences_from_conn(conn: &Connection) -> Result<Vec<PreferenceRecord>, AppError> {
    let mut stmt = conn.prepare(
        "SELECT pref_key, payload_json, checksum_sha256, updated_at
         FROM app_preferences ORDER BY pref_key ASC",
    )?;
    let rows = stmt.query_map([], |row| {
        Ok(PreferenceRecord {
            pref_key: row.get(0)?,
            payload_json: row.get(1)?,
            checksum_sha256: row.get(2)?,
            updated_at: row.get(3)?,
        })
    })?;
    let mut result = Vec::new();
    for item in rows {
        let record = item?;
        if compute_sha256(&record.payload_json) != record.checksum_sha256 {
            return Err(AppError::CorruptedData(format!(
                "checksum mismatch for preference {}",
                record.pref_key
            )));
        }
        result.push(record);
    }
    Ok(result)
}

#[tauri::command]
pub fn save_preference(
    state: State<'_, AppState>,
    pref_key: String,
    payload_json: String,
) -> Result<PreferenceRecord, IpcErrorPayload> {
    let corr = next_correlation_id("pref-save");
    state
        .with_connection(|conn| save_preference_to_conn(conn, &pref_key, &payload_json))
        .map_err(|err| err.to_ipc_payload(corr))
}

#[tauri::command]
pub fn load_preference(
    state: State<'_, AppState>,
    pref_key: String,
) -> Result<Option<PreferenceRecord>, IpcErrorPayload> {
    let corr = next_correlation_id("pref-load");
    state
        .with_connection(|conn| load_preference_from_conn(conn, &pref_key))
        .map_err(|err| err.to_ipc_payload(corr))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::infrastructure::database::open_in_memory_connection;

    #[test]
    fn roundtrips_preferences_and_validates_json() {
        let mut conn = open_in_memory_connection().expect("db");
        let saved = save_preference_to_conn(&mut conn, "settings.v1", r#"{"language":"pt-BR"}"#)
            .expect("save pref");
        assert_eq!(saved.pref_key, "settings.v1");

        let loaded = load_preference_from_conn(&conn, "settings.v1")
            .expect("load pref")
            .expect("present");
        assert_eq!(loaded.payload_json, r#"{"language":"pt-BR"}"#);

        assert!(save_preference_to_conn(&mut conn, "settings.v1", "{bad").is_err());
    }
}
