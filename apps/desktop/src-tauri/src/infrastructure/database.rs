use rusqlite::Connection;
use std::path::Path;

use crate::core::error::AppError;

pub const CURRENT_SCHEMA_VERSION: i64 = 2;

pub fn open_configured_connection(db_path: &Path) -> Result<Connection, AppError> {
    if let Some(parent) = db_path.parent() {
        std::fs::create_dir_all(parent).map_err(|e| AppError::Io(e.to_string()))?;
    }
    let conn = Connection::open(db_path)?;
    configure_pragmas(&conn, true)?;
    apply_migrations(&conn)?;
    Ok(conn)
}

pub fn open_in_memory_connection() -> Result<Connection, AppError> {
    let conn = Connection::open_in_memory()?;
    configure_pragmas(&conn, false)?;
    apply_migrations(&conn)?;
    Ok(conn)
}

fn configure_pragmas(conn: &Connection, enable_wal: bool) -> Result<(), AppError> {
    conn.execute_batch("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;")?;
    if enable_wal {
        conn.execute_batch("PRAGMA journal_mode = WAL;")?;
    }
    Ok(())
}

pub fn apply_migrations(conn: &Connection) -> Result<(), AppError> {
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS schema_migrations (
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

    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS app_preferences (
             pref_key TEXT PRIMARY KEY,
             payload_json TEXT NOT NULL,
             checksum_sha256 TEXT NOT NULL,
             updated_at TEXT NOT NULL
         );",
    )?;
    conn.execute(
        "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (2, datetime('now'))",
        [],
    )?;
    Ok(())
}

pub fn get_applied_schema_version(conn: &Connection) -> Result<i64, AppError> {
    let version: Option<i64> =
        conn.query_row("SELECT MAX(version) FROM schema_migrations", [], |row| {
            row.get(0)
        })?;
    Ok(version.unwrap_or(0))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn applies_v1_and_v2_migrations_idempotently() {
        let conn = open_in_memory_connection().expect("open in-memory db");
        apply_migrations(&conn).expect("re-apply migrations");
        let version = get_applied_schema_version(&conn).expect("read schema version");
        assert_eq!(version, CURRENT_SCHEMA_VERSION);
    }
}
