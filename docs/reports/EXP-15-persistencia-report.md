# Relatório de Fase — EXP-15: SQLite, Saves e Funcionamento Offline
- **Fase**: EXP-15 | **Data**: 2026-12-14 | **Estado**: **PASS**
- Persistência SQLite (`rusqlite 0.32.1` bundled) com `schema_migrations`, `save_slots`, transações e verificação SHA-256 contra corrupção.
- `cargo test` (`save_load_delete_roundtrip_and_corruption_detection`): **PASS**.
- `SaveService` com suporte Tauri IPC e fallback explícito `localStorage` no modo Web.
