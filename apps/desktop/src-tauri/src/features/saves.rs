use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use tauri::State;

use crate::core::error::{next_correlation_id, AppError, IpcErrorPayload};
use crate::core::logging::LogLevel;
use crate::core::state::AppState;
use crate::shared::checksum::compute_sha256;
use crate::shared::path_guard::validate_identifier;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlotRecord {
    pub slot_id: String,
    pub schema_version: i64,
    pub payload_json: String,
    pub checksum_sha256: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlotSummary {
    pub slot_id: String,
    pub schema_version: i64,
    pub checksum_sha256: String,
    pub updated_at: String,
}

pub fn save_slot_to_conn(
    conn: &mut Connection,
    slot_id: &str,
    schema_version: i64,
    payload_json: &str,
) -> Result<SaveSlotRecord, AppError> {
    validate_identifier(slot_id, "slotId")?;
    let _: serde_json::Value = serde_json::from_str(payload_json)?;
    let checksum = compute_sha256(payload_json);

    let tx = conn.transaction()?;
    tx.execute(
        "INSERT INTO save_slots (slot_id, schema_version, payload_json, checksum_sha256, updated_at)
         VALUES (?1, ?2, ?3, ?4, datetime('now'))
         ON CONFLICT(slot_id) DO UPDATE SET
           schema_version = excluded.schema_version,
           payload_json = excluded.payload_json,
           checksum_sha256 = excluded.checksum_sha256,
           updated_at = datetime('now')",
        params![slot_id, schema_version, payload_json, checksum],
    )?;
    tx.commit()?;

    load_slot_from_conn(conn, slot_id)?
        .ok_or_else(|| AppError::CorruptedData("failed to read back saved slot".to_string()))
}

pub fn load_slot_from_conn(
    conn: &Connection,
    slot_id: &str,
) -> Result<Option<SaveSlotRecord>, AppError> {
    validate_identifier(slot_id, "slotId")?;
    let mut stmt = conn.prepare(
        "SELECT slot_id, schema_version, payload_json, checksum_sha256, updated_at
         FROM save_slots WHERE slot_id = ?1",
    )?;
    let mut rows = stmt.query(params![slot_id])?;
    let Some(row) = rows.next()? else {
        return Ok(None);
    };
    let record = SaveSlotRecord {
        slot_id: row.get(0)?,
        schema_version: row.get(1)?,
        payload_json: row.get(2)?,
        checksum_sha256: row.get(3)?,
        updated_at: row.get(4)?,
    };
    if compute_sha256(&record.payload_json) != record.checksum_sha256 {
        return Err(AppError::CorruptedData(format!(
            "checksum mismatch for slot {slot_id}"
        )));
    }
    Ok(Some(record))
}

pub fn list_slots_from_conn(conn: &Connection) -> Result<Vec<SaveSlotSummary>, AppError> {
    let mut stmt = conn.prepare(
        "SELECT slot_id, schema_version, checksum_sha256, updated_at
         FROM save_slots ORDER BY updated_at DESC, slot_id ASC",
    )?;
    let rows = stmt.query_map([], |row| {
        Ok(SaveSlotSummary {
            slot_id: row.get(0)?,
            schema_version: row.get(1)?,
            checksum_sha256: row.get(2)?,
            updated_at: row.get(3)?,
        })
    })?;
    let mut result = Vec::new();
    for item in rows {
        result.push(item?);
    }
    Ok(result)
}

pub fn delete_slot_from_conn(conn: &mut Connection, slot_id: &str) -> Result<bool, AppError> {
    validate_identifier(slot_id, "slotId")?;
    let affected = conn.execute(
        "DELETE FROM save_slots WHERE slot_id = ?1",
        params![slot_id],
    )?;
    Ok(affected > 0)
}

#[tauri::command]
pub fn save_game_slot(
    state: State<'_, AppState>,
    slot_id: String,
    schema_version: i64,
    payload_json: String,
) -> Result<SaveSlotRecord, IpcErrorPayload> {
    let corr = next_correlation_id("save");
    state
        .with_connection(|conn| save_slot_to_conn(conn, &slot_id, schema_version, &payload_json))
        .inspect(|_record| {
            state.logger.record(
                LogLevel::Info,
                "saves",
                &corr,
                format!("Saved slot {slot_id}"),
            );
        })
        .map_err(|err| {
            state
                .logger
                .record(LogLevel::Error, "saves", &corr, err.to_string());
            err.to_ipc_payload(corr)
        })
}

#[tauri::command]
pub fn load_game_slot(
    state: State<'_, AppState>,
    slot_id: String,
) -> Result<Option<SaveSlotRecord>, IpcErrorPayload> {
    let corr = next_correlation_id("load");
    state
        .with_connection(|conn| load_slot_from_conn(conn, &slot_id))
        .map_err(|err| {
            state
                .logger
                .record(LogLevel::Error, "saves", &corr, err.to_string());
            err.to_ipc_payload(corr)
        })
}

#[tauri::command]
pub fn list_game_slots(
    state: State<'_, AppState>,
) -> Result<Vec<SaveSlotSummary>, IpcErrorPayload> {
    let corr = next_correlation_id("list-saves");
    state
        .with_connection(|conn| list_slots_from_conn(conn))
        .map_err(|err| err.to_ipc_payload(corr))
}

#[tauri::command]
pub fn delete_game_slot(
    state: State<'_, AppState>,
    slot_id: String,
) -> Result<bool, IpcErrorPayload> {
    let corr = next_correlation_id("del-save");
    state
        .with_connection(|conn| delete_slot_from_conn(conn, &slot_id))
        .map_err(|err| err.to_ipc_payload(corr))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::infrastructure::database::open_in_memory_connection;

    #[test]
    fn saves_lists_loads_and_deletes_slot() {
        let mut conn = open_in_memory_connection().expect("db");
        let saved = save_slot_to_conn(
            &mut conn,
            "slot-1",
            1,
            r#"{"schemaVersion":1,"player":{"x":1}}"#,
        )
        .expect("save slot");
        assert_eq!(saved.slot_id, "slot-1");

        let list = list_slots_from_conn(&conn).expect("list slots");
        assert_eq!(list.len(), 1);

        let loaded = load_slot_from_conn(&conn, "slot-1")
            .expect("load slot")
            .expect("slot present");
        assert_eq!(loaded.checksum_sha256, saved.checksum_sha256);

        assert!(delete_slot_from_conn(&mut conn, "slot-1").expect("delete slot"));
        assert!(load_slot_from_conn(&conn, "slot-1")
            .expect("load empty")
            .is_none());
    }

    #[test]
    fn detects_corrupted_checksum() {
        let mut conn = open_in_memory_connection().expect("db");
        save_slot_to_conn(&mut conn, "slot-corrupt", 1, r#"{"ok":true}"#).expect("save");
        conn.execute(
            "UPDATE save_slots SET payload_json = '{\"ok\":false}' WHERE slot_id = 'slot-corrupt'",
            [],
        )
        .expect("tamper");

        let err = load_slot_from_conn(&conn, "slot-corrupt").expect_err("must detect tampering");
        assert!(matches!(err, AppError::CorruptedData(_)));
    }
}
