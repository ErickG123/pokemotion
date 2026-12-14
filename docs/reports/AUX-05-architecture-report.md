# AUX-05 Rust & Tauri Architecture Report

## 1. Estrutura Antes vs Depois (`apps/desktop/src-tauri/src/`)

### Antes
```text
src/
├── main.rs
├── lib.rs
├── commands/mod.rs
├── domain/mod.rs
├── persistence/mod.rs
└── services/mod.rs
```

### Depois
```text
src/
├── main.rs
├── lib.rs                      # Bootstrap, .manage(AppState), .setup() DB init, 13 comandos
├── core/
│   ├── error.rs                # AppError (thiserror) + IpcErrorPayload { code, message, recoverable, correlationId }
│   ├── logging.rs              # DiagnosticLogger em ring buffer (256 entradas, sem frames/PII)
│   └── state.rs                # AppState gerenciado via tauri::State (Connection única + Logger)
├── infrastructure/
│   └── database.rs             # PRAGMA foreign_keys=ON, journal_mode=WAL, busy_timeout=5000, migrations v1..v2
├── shared/
│   ├── checksum.rs             # SHA-256 determinístico
│   └── path_guard.rs           # Validação de identificadores e prevenção de path traversal
└── features/
    ├── system.rs               # get_environment_info, verify_local_assets, exit_app
    ├── saves.rs                # save_game_slot, load_game_slot, list_game_slots, delete_game_slot
    ├── preferences.rs          # save_preference, load_preference
    ├── backup.rs               # export_backup_bundle, import_backup_bundle (verificação SHA-256)
    └── diagnostics.rs          # get_desktop_diagnostics, clear_desktop_logs
```

## 2. Benefícios Alcançados
- Eliminação de aberturas repetidas de `rusqlite::Connection` e `apply_migrations` a cada chamada IPC.
- Erros estruturados e rastreáveis por `correlationId` sem expor stack traces internos.
- Domínio de jogo mantido em TypeScript (`packages/*`) sem duplicação em Rust.
