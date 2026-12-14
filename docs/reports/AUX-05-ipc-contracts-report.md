# AUX-05 IPC Contracts & Web/Desktop Abstraction Report

## 1. Centralização no Angular
- `apps/desktop/src/app/core/platform/platform.model.ts`: contratos TypeScript espelhados (`IpcErrorPayload`, `PlatformError`, `SaveSlotRecord`, `SaveSlotSummary`, `PreferenceRecord`, `BackupBundle`, `BackupRestoreSummary`, `DesktopDiagnosticsSnapshot`, `LocalAssetCheckResult`).
- `apps/desktop/src/app/core/platform/platform.service.ts`: ponto único para `@tauri-apps/api/core` `invoke`, com adaptador Web (`localStorage`) e tratamento tipado de `PlatformError` no Desktop (sem fallback silencioso em caso de erro de banco).
- `HomeComponent`, `EnvironmentService`, `SaveService` e `SettingsService` atualizados para consumir `PlatformService`.

## 2. Matriz de Comandos Tauri (`#[tauri::command]`)
| Comando Rust | Feature | Retorno | Uso no Angular |
| :--- | :--- | :--- | :--- |
| `get_environment_info` | `system` | `TauriEnvironmentInfo` | `EnvironmentService` / `PlatformService` |
| `verify_local_assets` | `system` | `Vec<LocalAssetCheckResult>` | `PlatformService` |
| `exit_app` | `system` | `()` | `HomeComponent` via `PlatformService` |
| `save_game_slot` | `saves` | `SaveSlotRecord` | `SaveService` via `PlatformService` |
| `load_game_slot` | `saves` | `Option<SaveSlotRecord>` | `SaveService` via `PlatformService` |
| `list_game_slots` | `saves` | `Vec<SaveSlotSummary>` | `SaveService` / `HomeComponent` |
| `delete_game_slot` | `saves` | `bool` | `SaveService` via `PlatformService` |
| `save_preference` | `preferences` | `PreferenceRecord` | `SettingsService` via `PlatformService` |
| `load_preference` | `preferences` | `Option<PreferenceRecord>` | `SettingsService` via `PlatformService` |
| `export_backup_bundle` | `backup` | `BackupBundle` | `PlatformService` |
| `import_backup_bundle` | `backup` | `BackupRestoreSummary` | `PlatformService` |
| `get_desktop_diagnostics` | `diagnostics` | `DesktopDiagnosticsSnapshot` | `PlatformService` |
| `clear_desktop_logs` | `diagnostics` | `()` | `PlatformService` |
