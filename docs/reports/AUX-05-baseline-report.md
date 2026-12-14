# AUX-05 Baseline Report — PokéMotion Rust & Tauri

## 1. Contexto da Auditoria
Auditoria realizada em `apps/desktop/src-tauri` e nas integrações Angular `@tauri-apps/api/core` antes das refatorações da fase **AUX-05**.

## 2. Ambiente Verificado
- **OS**: Windows 11
- **Rust / Cargo**: `rustc 1.99.1`, `cargo 1.99.1`
- **Tauri**: `tauri` crate `2.x`, `@tauri-apps/api@2.13.0`, `@tauri-apps/cli@2.13.1`, WebView2 Runtime `158.0.4370.61`
- **Angular**: `22.3.3` (zoneless, standalone, Signals)

## 3. Baseline Automatizado Antes da Refatoração
- `npm run ci`: PASS (ESLint, Prettier, `tsc --noEmit`, Vitest 15 arquivos / 37 testes, Angular `ng build`)
- `npm run test:e2e`: PASS (5 specs Chromium)
- `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`: PASS (2 testes em `persistence::tests`)
- `npm run tauri:build --workspace=@pokemotion/desktop -- --no-bundle`: PASS (`pokemotion-desktop.exe`)

## 4. Achados Críticos do Baseline
1. **Arquitetura Rust plana**: apenas 4 arquivos (`commands/mod.rs`, `domain/mod.rs`, `services/mod.rs`, `persistence/mod.rs`) sem `core/` (erros estruturados, logging, `AppState`) ou separação por features.
2. **Conexões SQLite repetidas**: `services/mod.rs` abre nova `Connection` (`open_db_at`) e executa `apply_migrations` em cada chamada de comando, sem `tauri::State`, `WAL`, `busy_timeout` ou pool/mutex gerenciado.
3. **Erros IPC em string simples**: comandos retornam `Result<T, String>` via `.map_err(|err| err.to_string())`, sem contrato serializável (`code`, `message`, `recoverable`, `correlationId`).
4. **`invoke` espalhado no Angular**: `HomeComponent` chama `invoke('exit_app')` diretamente; `EnvironmentService` e `SaveService` chamam `invoke` diretamente sem `PlatformService` centralizado.
5. **Persistência desktop incompleta**: `SettingsService`, `CalibrationService` e `TrainingProgressService` persistem apenas em `localStorage`; `delete_game_slot` existe no Rust mas não é exposto em `SaveService`; `HomeComponent.hasSave` é `signal(false)` fixo em vez de consultar `SaveService`.
6. **CSP para Web Workers**: `tauri.conf.json` não declara `worker-src 'self' blob:`, necessária para `vision.worker.ts` dentro do WebView2.
