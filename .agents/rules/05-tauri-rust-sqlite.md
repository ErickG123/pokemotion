# Rule: Tauri 2, Rust, and SQLite

- Organize `apps/desktop/src-tauri/src/` by feature: `commands/`, `domain/`, `persistence/`, `services/`.
- Keep Tauri `#[tauri::command]` handlers thin; delegate business logic to `domain/` and `services/`.
- Use typed errors (`thiserror` or explicit serializable error enums) and separate reusable DTOs in `domain/`.
- Configure restrictive CSP in `tauri.conf.json` and minimal capability permissions in `src-tauri/capabilities/`. Never enable global security bypasses or arbitrary command execution.
- SQLite persistence must use versioned SQL migrations, explicit transactions, and parameterized queries only.
- Test both web build and Tauri WebView2 desktop build; if MSVC/Tauri toolchain or hardware prevents desktop build in an environment, report it explicitly as `BLOCKED` or `NÃO VERIFICADO`.
