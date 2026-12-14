# AUX-05 Rust Inventory

## 1. Dependências (`apps/desktop/src-tauri/Cargo.toml`)
- `tauri = "2"` (runtime desktop)
- `serde = { version = "1", features = ["derive"] }`
- `serde_json = "1"`
- `sha2 = "0.10"` (checksum SHA-256 de saves)
- `thiserror = "2"` (erros tipados)
- `rusqlite = { version = "0.32", features = ["bundled"] }` (SQLite embarcado)
- `tauri-build = "2"` (build-dependency)

## 2. Inventário de Módulos Atuais (`apps/desktop/src-tauri/src/`)
| Arquivo | Responsabilidade Atual | Problemas Identificados |
| :--- | :--- | :--- |
| `main.rs` | Chama `pokemotion_desktop_lib::run()` | Adequado, manter mínimo |
| `lib.rs` | `tauri::Builder::default().invoke_handler(...)` | Falta `.manage(AppState)` e setup de DB/logging |
| `commands/mod.rs` | 5 `#[tauri::command]`: `get_environment_info`, `save_game_slot`, `load_game_slot`, `delete_game_slot`, `exit_app` | Retorna `Result<_, String>` sem `IpcErrorPayload`; sem comandos de preferências, listagem de slots, backup ou diagnóstico |
| `domain/mod.rs` | `TauriEnvironmentInfo`, `AppError` (`Persistence`, `CorruptedSave`, `Io`) | Sem código de erro estruturado, `correlationId` ou `recoverable` |
| `services/mod.rs` | `collect_environment_info`, `save/load/delete_game_slot_service` | Abre DB a cada chamada sem `AppState` |
| `persistence/mod.rs` | `SaveSlotRecord`, `apply_migrations` (v1), `save_slot_to_conn`, `load_slot_from_conn`, `delete_slot_from_conn` | Sem `WAL`, `busy_timeout`, `list_slots`, preferências, backup ou logging |

## 3. Pontos de Integração Angular (`@tauri-apps/api/core`)
- `apps/desktop/src/app/core/runtime/environment.service.ts` -> `invoke('get_environment_info')`
- `apps/desktop/src/app/core/save/save.service.ts` -> `invoke('save_game_slot')`, `invoke('load_game_slot')`
- `apps/desktop/src/app/features/home/home.component.ts` -> `invoke('exit_app')`
