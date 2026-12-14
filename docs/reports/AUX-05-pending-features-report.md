# AUX-05 Pending Features & Integration Gaps

| ID | Pendência | Prioridade | Dependência | Impacto |
| :--- | :--- | :--- | :--- | :--- |
| P-01 | Arquitetura modular Rust (`core/`, `infrastructure/`, `features/`, `shared/`) + `AppState` | Alta | Nenhuma | Elimina abertura repetida de DB e acoplamento |
| P-02 | Contrato de erro IPC serializável (`code`, `message`, `recoverable`, `correlationId`) | Alta | P-01 | Diagnóstico claro sem expor internals |
| P-03 | Logging estruturado em buffer circular com `correlationId` e limpeza/exportação | Média | P-01 | Suporte ao Observatory no desktop |
| P-04 | SQLite com `WAL`, `busy_timeout`, `foreign_keys` e migrations v2 (`app_preferences`, `diagnostic_events`) | Alta | P-01 | Persistência real de configurações e calibração |
| P-05 | Listagem e remoção de slots (`list_game_slots`) + backup/restore com SHA-256 | Média | P-04 | Preservação e restauração de progresso |
| P-06 | `PlatformService` centralizado no Angular (Web vs Tauri Desktop) | Alta | P-02..P-05 | Remove `invoke` de componentes e evita fallback silencioso no desktop |
| P-07 | Conectar `HomeComponent` ao `SaveService` para estado real de `Continuar` | Média | P-06 | Botão `Continuar` funcional |
| P-08 | CSP `worker-src 'self' blob:` em `tauri.conf.json` + revisão de capabilities | Alta | Nenhuma | Garante execução do `vision.worker.ts` no WebView2 |
| P-09 | Testes Rust abrangentes (`cargo test`) + CI Cargo | Alta | P-01..P-05 | Cobertura de regressão desktop |
