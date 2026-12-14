use std::path::{Component, Path, PathBuf};

use crate::core::error::AppError;

pub fn validate_identifier(raw: &str, field_name: &str) -> Result<(), AppError> {
    if raw.is_empty() || raw.len() > 64 {
        return Err(AppError::Validation(format!(
            "{field_name} must be between 1 and 64 characters"
        )));
    }
    let valid = raw
        .chars()
        .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_' || c == '.');
    if !valid || raw.contains("..") {
        return Err(AppError::Validation(format!(
            "{field_name} contains unsupported characters"
        )));
    }
    Ok(())
}

pub fn resolve_safe_child(base_dir: &Path, relative_path: &str) -> Result<PathBuf, AppError> {
    if relative_path.is_empty() || relative_path.contains('\0') {
        return Err(AppError::Validation("invalid relative path".to_string()));
    }
    let candidate = Path::new(relative_path);
    if candidate.is_absolute() {
        return Err(AppError::Validation(
            "absolute paths are not permitted".to_string(),
        ));
    }
    for comp in candidate.components() {
        match comp {
            Component::Normal(_) | Component::CurDir => {}
            Component::ParentDir | Component::RootDir | Component::Prefix(_) => {
                return Err(AppError::Validation(
                    "path traversal components are not permitted".to_string(),
                ));
            }
        }
    }
    Ok(base_dir.join(candidate))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_invalid_identifiers_and_traversal() {
        assert!(validate_identifier("slot-1", "slotId").is_ok());
        assert!(validate_identifier("../bad", "slotId").is_err());
        assert!(validate_identifier("", "slotId").is_err());

        let base = Path::new("assets");
        assert!(resolve_safe_child(base, "models/hand_landmarker.task").is_ok());
        assert!(resolve_safe_child(base, "../secrets.txt").is_err());
    }
}
