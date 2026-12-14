use serde::Serialize;
use std::sync::atomic::{AtomicU64, Ordering};
use thiserror::Error;

static CORRELATION_SEQ: AtomicU64 = AtomicU64::new(1);

pub fn next_correlation_id(prefix: &str) -> String {
    let seq = CORRELATION_SEQ.fetch_add(1, Ordering::Relaxed);
    format!("{prefix}-{seq:06}")
}

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct IpcErrorPayload {
    pub code: String,
    pub message: String,
    pub recoverable: bool,
    pub correlation_id: String,
}

#[derive(Debug, Error)]
pub enum AppError {
    #[error("validation error: {0}")]
    Validation(String),
    #[error("database error: {0}")]
    Database(#[from] rusqlite::Error),
    #[error("serialization error: {0}")]
    Serialization(#[from] serde_json::Error),
    #[error("corrupted data: {0}")]
    CorruptedData(String),
    #[error("io error: {0}")]
    Io(String),
    #[error("state lock poisoned")]
    StateLock,
}

impl AppError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::Validation(_) => "VALIDATION_ERROR",
            Self::Database(_) => "DATABASE_ERROR",
            Self::Serialization(_) => "SERIALIZATION_ERROR",
            Self::CorruptedData(_) => "CORRUPTED_DATA",
            Self::Io(_) => "IO_ERROR",
            Self::StateLock => "STATE_LOCK_ERROR",
        }
    }

    pub fn recoverable(&self) -> bool {
        !matches!(self, Self::StateLock)
    }

    pub fn to_ipc_payload(&self, correlation_id: impl Into<String>) -> IpcErrorPayload {
        IpcErrorPayload {
            code: self.code().to_string(),
            message: self.to_string(),
            recoverable: self.recoverable(),
            correlation_id: correlation_id.into(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn serializes_structured_ipc_error_payload() {
        let err = AppError::CorruptedData("checksum mismatch".to_string());
        let payload = err.to_ipc_payload("save-000001");
        let json = serde_json::to_string(&payload).expect("serialize payload");
        assert!(json.contains("\"code\":\"CORRUPTED_DATA\""));
        assert!(json.contains("\"recoverable\":true"));
        assert!(json.contains("\"correlationId\":\"save-000001\""));
    }
}
