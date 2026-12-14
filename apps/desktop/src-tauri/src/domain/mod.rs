use serde::Serialize;
use thiserror::Error;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TauriEnvironmentInfo {
    pub app_version: String,
    pub os: String,
    pub sqlite_ready: bool,
}

#[derive(Debug, Error)]
pub enum AppError {
    #[error("persistence error: {0}")]
    Persistence(#[from] rusqlite::Error),
    #[error("corrupted save: {0}")]
    CorruptedSave(String),
    #[error("io error: {0}")]
    Io(String),
}
