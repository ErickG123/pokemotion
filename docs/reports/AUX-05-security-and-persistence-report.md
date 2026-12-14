# AUX-05 Security, CSP & SQLite Persistence Report

## 1. Persistência SQLite (`infrastructure/database.rs`)
- **PRAGMAs**: `foreign_keys = ON`, `busy_timeout = 5000`, `journal_mode = WAL` (em disco).
- **Migrations**:
  - `v1`: `schema_migrations`, `save_slots` (com `checksum_sha256`).
  - `v2`: `app_preferences` (com `checksum_sha256` para `settings.v1`, calibração e progresso).
- **Integridade**: leitura de saves, preferências e backups valida SHA-256 e rejeita dados adulterados com `AppError::CorruptedData` (`CORRUPTED_DATA`).
- **Prevenção de Path Traversal**: `shared/path_guard.rs` valida `slotId`, `prefKey` e caminhos relativos em `verify_local_assets`.

## 2. Segurança Tauri e CSP (`tauri.conf.json` e `capabilities/default.json`)
- CSP atualizada para incluir `worker-src 'self' blob:`, permitindo `vision.worker.ts` dentro do WebView2 sem relaxar `default-src 'self'`, `'wasm-unsafe-eval'` ou `connect-src 'self' ipc: http://ipc.localhost`.
- Capabilities mantidas mínimas (`core:default` na janela `main`).
- Sem plugins de execução arbitrária de shell ou acesso amplo ao filesystem.
