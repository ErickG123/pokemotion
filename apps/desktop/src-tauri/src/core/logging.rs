use serde::{Deserialize, Serialize};
use std::collections::VecDeque;
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

const MAX_LOG_ENTRIES: usize = 256;

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum LogLevel {
    Debug,
    Info,
    Warn,
    Error,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct DiagnosticLogEntry {
    pub timestamp_epoch_ms: u64,
    pub level: LogLevel,
    pub target: String,
    pub correlation_id: String,
    pub message: String,
}

pub struct DiagnosticLogger {
    entries: Mutex<VecDeque<DiagnosticLogEntry>>,
}

impl Default for DiagnosticLogger {
    fn default() -> Self {
        Self {
            entries: Mutex::new(VecDeque::with_capacity(MAX_LOG_ENTRIES)),
        }
    }
}

impl DiagnosticLogger {
    pub fn record(
        &self,
        level: LogLevel,
        target: impl Into<String>,
        correlation_id: impl Into<String>,
        message: impl Into<String>,
    ) {
        let entry = DiagnosticLogEntry {
            timestamp_epoch_ms: current_epoch_ms(),
            level,
            target: target.into(),
            correlation_id: correlation_id.into(),
            message: message.into(),
        };
        if let Ok(mut guard) = self.entries.lock() {
            if guard.len() >= MAX_LOG_ENTRIES {
                guard.pop_front();
            }
            guard.push_back(entry);
        }
    }

    pub fn snapshot(&self) -> Vec<DiagnosticLogEntry> {
        self.entries
            .lock()
            .map(|guard| guard.iter().cloned().collect())
            .unwrap_or_default()
    }

    pub fn clear(&self) {
        if let Ok(mut guard) = self.entries.lock() {
            guard.clear();
        }
    }
}

pub fn current_epoch_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| u64::try_from(d.as_millis()).unwrap_or(u64::MAX))
        .unwrap_or(0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bounds_ring_buffer_to_max_entries() {
        let logger = DiagnosticLogger::default();
        for idx in 0..(MAX_LOG_ENTRIES + 20) {
            logger.record(LogLevel::Info, "test", "corr-1", format!("msg-{idx}"));
        }
        let items = logger.snapshot();
        assert_eq!(items.len(), MAX_LOG_ENTRIES);
        assert_eq!(items[0].message, "msg-20");
    }
}
