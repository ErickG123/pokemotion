# AUX-05 Implementation Plan

## Fase 1 — Núcleo e Infraestrutura Rust (AUX-05.01..05, 08..13)
1. Criar `core/error.rs` com `AppError` (`thiserror`) e `IpcErrorPayload` (`code`, `message`, `recoverable`, `correlationId`).
2. Criar `core/logging.rs` com `DiagnosticLogger` (ring buffer em memória, filtro por nível, sem frames/dados sensíveis).
3. Criar `shared/checksum.rs` (SHA-256) e `shared/path_guard.rs` (prevenção de path traversal e extensão segura).
4. Criar `infrastructure/database.rs` com `DbManager` (`PRAGMA foreign_keys = ON`, `journal_mode = WAL`, `busy_timeout = 5000`, migrations v1 e v2).
5. Criar `core/state.rs` com `AppState` gerenciado via `tauri::State`.

## Fase 2 — Features Rust e Comandos Tauri Finos (AUX-05.05, 14..19, 25)
1. `features/system.rs`: `get_environment_info`, `exit_app`, `verify_local_assets`.
2. `features/saves.rs`: `save_game_slot`, `load_game_slot`, `list_game_slots`, `delete_game_slot` com validação de slotId e integridade SHA-256.
3. `features/preferences.rs`: `save_preferences`, `load_preferences` (settings, calibração, progresso de treinamento).
4. `features/backup.rs`: `export_backup_bundle`, `import_backup_bundle` com manifesto e checksum SHA-256.
5. `features/diagnostics.rs`: `get_desktop_diagnostics`, `clear_desktop_logs`.

## Fase 3 — Abstração de Plataforma Angular e Segurança Tauri (AUX-05.06..07, 20..22, 26..31)
1. Criar `apps/desktop/src/app/core/platform/platform.model.ts` e `platform.service.ts`.
2. Atualizar `EnvironmentService`, `SaveService`, `HomeComponent` e `ObservatoryComponent` para usar `PlatformService`.
3. Atualizar `tauri.conf.json` com `worker-src 'self' blob:` na CSP.
4. Validar `cargo fmt`, `cargo clippy`, `cargo test`, `npm run tauri:build -- --no-bundle`, `npm run ci`, `npm run test:e2e`.
