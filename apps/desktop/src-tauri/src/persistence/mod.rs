use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::path::Path;

use crate::domain::AppError;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlotRecord {
    pub slot_id: String,
    pub schema_version: i64,
    pub payload_json: String,
    pub checksum_sha256: String,
    pub updated_at: String,
}

fn compute_sha256(input: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(input.as_bytes());
    format!("{:x}", hasher.finalize())
}

pub fn apply_migrations(conn: &Connection) -> Result<(), AppError> {
    conn.execute_batch(
        "PRAGMA foreign_keys = ON;
         CREATE TABLE IF NOT EXISTS schema_migrations (
             version INTEGER PRIMARY KEY,
             applied_at TEXT NOT NULL
         );
         CREATE TABLE IF NOT EXISTS save_slots (
             slot_id TEXT PRIMARY KEY,
             schema_version INTEGER NOT NULL,
             payload_json TEXT NOT NULL,
             checksum_sha256 TEXT NOT NULL,
             updated_at TEXT NOT NULL
         );",
    )?;
    conn.execute(
        "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (1, datetime('now'))",
        [],
    )?;
    Ok(())
}

pub fn check_sqlite_migrations_ready() -> Result<bool, AppError> {
    let conn = Connection::open_in_memory()?;
    apply_migrations(&conn)?;
    let count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='save_slots'",
        [],
        |row| row.get(0),
    )?;
    Ok(count == 1)
}

pub fn save_slot_to_conn(
    conn: &mut Connection,
    slot_id: &str,
    schema_version: i64,
    payload_json: &str,
) -> Result<SaveSlotRecord, AppError> {
    apply_migrations(conn)?;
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
        .ok_or_else(|| AppError::CorruptedSave("failed to read back saved slot".to_string()))
}

pub fn load_slot_from_conn(
    conn: &Connection,
    slot_id: &str,
) -> Result<Option<SaveSlotRecord>, AppError> {
    apply_migrations(conn)?;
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
    let expected = compute_sha256(&record.payload_json);
    if expected != record.checksum_sha256 {
        return Err(AppError::CorruptedSave(format!(
            "checksum mismatch for slot '{}'",
            record.slot_id
        )));
    }
    Ok(Some(record))
}

pub fn delete_slot_from_conn(conn: &mut Connection, slot_id: &str) -> Result<bool, AppError> {
    apply_migrations(conn)?;
    let tx = conn.transaction()?;
    let affected = tx.execute(
        "DELETE FROM save_slots WHERE slot_id = ?1",
        params![slot_id],
    )?;
    tx.commit()?;
    Ok(affected > 0)
}

pub fn open_db_at(path: &Path) -> Result<Connection, AppError> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent).map_err(|e| AppError::Io(e.to_string()))?;
    }
    let conn = Connection::open(path)?;
    apply_migrations(&conn)?;
    Ok(conn)
}

#[cfg(test)]
mod tests {
    use super::{
        check_sqlite_migrations_ready, delete_slot_from_conn, load_slot_from_conn,
        save_slot_to_conn,
    };
    use rusqlite::{params, Connection};

    #[test]
    fn sqlite_in_memory_migration_check_succeeds() {
        let ready = check_sqlite_migrations_ready().expect("sqlite check should succeed");
        assert!(ready);
    }

    #[test]
    fn save_load_delete_roundtrip_and_corruption_detection() {
        let mut conn = Connection::open_in_memory().expect("in-memory sqlite");
        let saved = save_slot_to_conn(&mut conn, "slot-1", 1, r#"{"seed":42}"#)
            .expect("save should succeed");
        assert_eq!(saved.slot_id, "slot-1");

        let loaded = load_slot_from_conn(&conn, "slot-1")
            .expect("load should succeed")
            .expect("slot should exist");
        assert_eq!(loaded.payload_json, r#"{"seed":42}"#);

        conn.execute(
            "UPDATE save_slots SET payload_json = '{\"seed\":999}' WHERE slot_id = ?1",
            params!["slot-1"],
        )
        .expect("tamper simulation");

        let corrupted = load_slot_from_conn(&conn, "slot-1");
        assert!(corrupted.is_err());

        let deleted = delete_slot_from_conn(&mut conn, "slot-1").expect("delete should succeed");
        assert!(deleted);
    }
}
