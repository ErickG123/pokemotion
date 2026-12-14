use sha2::{Digest, Sha256};

pub fn compute_sha256(input: &str) -> String {
    compute_bytes_sha256(input.as_bytes())
}

pub fn compute_bytes_sha256(bytes: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(bytes);
    format!("{:x}", hasher.finalize())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn computes_deterministic_sha256() {
        assert_eq!(compute_sha256("pokemotion"), compute_sha256("pokemotion"));
        assert_eq!(compute_sha256("pokemotion").len(), 64);
    }
}
