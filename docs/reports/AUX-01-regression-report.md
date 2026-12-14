# AUX-01 — Relatório de Regressão

- **Data**: 2026-12-14
- **Suíte Vitest**: 12 arquivos, 26 testes passando (0 falhas).
- **Suíte Playwright E2E**: 4 arquivos (`exp00-smoke`, `exp01-shell`, `exp04-sandbox`, `aux01-visual-regression`), 4 testes passando, 0 erros de console/pageerror.
- **Rust (`src-tauri`)**: `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` (2 passed) e `tauri build --no-bundle` passando.
