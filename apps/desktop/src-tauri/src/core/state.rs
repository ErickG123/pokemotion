use rusqlite::Connection;
use std::path::PathBuf;
use std::sync::Mutex;

use crate::core::error::AppError;
use crate::core::logging::{DiagnosticLogger, LogLevel};
use crate::infrastructure::database::open_configured_connection;

pub struct AppState {
    db_path: Mutex<Option<PathBuf>>,
    db_conn: Mutex<Option<Connection>>,
    pub logger: DiagnosticLogger,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            db_path: Mutex::new(None),
            db_conn: Mutex::new(None),
            logger: DiagnosticLogger::default(),
        }
    }
}

impl AppState {
    pub fn initialize_database(&self, db_path: PathBuf) -> Result<(), AppError> {
        let conn = open_configured_connection(&db_path)?;
        {
            let mut path_guard = self.db_path.lock().map_err(|_| AppError::StateLock)?;
            *path_guard = Some(db_path.clone());
        }
        {
            let mut conn_guard = self.db_conn.lock().map_err(|_| AppError::StateLock)?;
            *conn_guard = Some(conn);
        }
        self.logger.record(
            LogLevel::Info,
            "state",
            "startup",
            format!("SQLite initialized at {}", db_path.display()),
        );
        Ok(())
    }

    pub fn with_connection<F, R>(&self, f: F) -> Result<R, AppError>
    where
        F: FnOnce(&mut Connection) -> Result<R, AppError>,
    {
        let mut conn_guard = self.db_conn.lock().map_err(|_| AppError::StateLock)?;
        let conn = conn_guard.as_mut().ok_or_else(|| {
            AppError::Io("database connection has not been initialized".to_string())
        })?;
        f(conn)
    }

    pub fn is_database_ready(&self) -> bool {
        self.db_conn
            .lock()
            .map(|guard| guard.is_some())
            .unwrap_or(false)
    }
}
