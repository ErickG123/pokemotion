# SPEC-EXP-15 — SQLite, Saves e Funcionamento Offline
- **Fase**: EXP-15 | **Status**: Em execução | **Data**: 2026-12-14
- Persistência SQLite em Rust (`rusqlite` bundled) com migrations versionadas (`schema_migrations`), transações, checksum e recuperação de save corrompido.
- `SaveService` com IPC Tauri e fallback navegador explícito.
