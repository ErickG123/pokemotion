# Relatório de Fase — EXP-00: Fundação, SDD e Prova de Compatibilidade

- **Fase**: EXP-00
- **Data**: 2026-12-14
- **Estado**: **PARTIAL** (todos os gates automatizados Web, Domínio, E2E, Rust e build desktop Windows passaram; validação com webcam física e inspeção interativa da janela WebView2 marcadas como **NÃO VERIFICADO**)

## 1. Escopo Executado
1. **Inspeção do ambiente local**:
   - Node.js `v24.16.0`, npm `12.2.3`, Git `2.54.0.windows.1`
   - Rust `1.99.1 (58cf8f9c3 2026-10-13)`, Cargo `1.99.1 (5f94df478 2026-08-27)`
   - WebView2 Runtime `158.0.4370.61`, Windows SDK `10.0.26100.0`
2. **Governança SDD, Regras e Skills**:
   - `AGENTS.md` incorporando integralmente `00-INSTRUCOES-GLOBAIS.md`.
   - Regras por tecnologia em `.agents/rules/` (`01-architecture-and-boundaries.md` a `06-testing-and-sdd.md`).
   - Skills locais em `.agents/skills/` (`sdd-phase-execution`, `verification-and-gates`).
   - Especificação `docs/specifications/SPEC-EXP-00-fundacao.md`, `ARCHITECTURE.md`, `ASSETS-POLICY.md`, `THREAT-MODEL.md`, `ROADMAP.md`, `INDEX.md` e ADRs `ADR-0001`, `ADR-0002`, `ADR-0003`.
3. **Monorepo e Qualidade**:
   - `package.json` com npm workspaces (`packages/*`, `apps/*`) e `package-lock.json` único na raiz.
   - `tsconfig.base.json` (`strict: true`, aliases `@pokemotion/*`), `eslint.config.mjs` (proibição de `template`/`styles` inline em `@Component`, proibição de `setInterval`, isolamento entre `features/*` e aciclicidade de `packages/*`), Prettier, Husky + commitlint, `.github/workflows/ci.yml` (Windows Desktop + Web).
   - 10 pacotes criados sob `packages/*` com implementação inicial e testes unitários em `contracts`, `game-domain`, `game-engine`, `input-engine` e `vision-engine`.
4. **App Shell Angular 22 + Spikes + Tauri 2**:
   - `apps/desktop`: Angular `22.3.3` zoneless (`provideZonelessChangeDetection()`), standalone, SCSS com tokens (zero emojis, zero HTML/SCSS inline), Transloco `8.4.1` (`pt-BR` padrão e `en`).
   - Painel de diagnóstico de ambiente (`EnvironmentService`).
   - Spike Phaser `3.90.0` (`PhaserSpikeComponent`) acoplado ao `FixedStepExplorerSimulation` (60Hz) e `KeyboardInputAdapter`.
   - Spike Câmera + MediaPipe WASM local (`CameraVisionSpikeComponent`, `CameraConsentService`, `tools/sync-mediapipe-wasm.mjs` copiando WASM de `@mediapipe/tasks-vision@1.4.0`).
   - Backend Tauri `2.13.1` (`apps/desktop/src-tauri`) modular (`commands`, `domain`, `persistence`, `services`), CSP restritiva, `rusqlite 0.32.1` (`bundled`) validado com teste de migration em memória.

## 2. Decisões e Versões Fixadas
- **Phaser `3.90.0`** (ADR-0002): última release estável 3.x, evitando quebras da linha 4.x e mantendo a simulação autoritativa em passo fixo no `@pokemotion/game-engine`.
- **SQLite via `rusqlite 0.32.1` (`bundled`)** (ADR-0003): escolhido sobre `tauri-plugin-sql` para manter queries parametrizadas, transações e migrations versionadas encapsuladas em Rust.
- **WASM local MediaPipe**: sincronizado via `tools/sync-mediapipe-wasm.mjs` (`prestart` / `prebuild`) para `apps/desktop/src/assets/wasm/mediapipe/` (ignorado no git, reproduzível offline após `npm install`).

## 3. Evidências Reais de Execução

| Gate / Comando | Resultado | Duração | Observações |
|---|---|---|---|
| `npm run lint` | **PASS** (exit 0) | < 3s | ESLint 9.39.5 + `angular-eslint` 22.8.0 + regras de fronteira |
| `npm run format:check` | **PASS** (exit 0) | < 2s | Prettier 3.8.1 em `apps/desktop/src` e `packages` |
| `npm run typecheck` | **PASS** (exit 0) | < 4s | TypeScript `~6.0.2` (`strict`) em `packages` e `apps/desktop` |
| `npm run test` | **PASS** (exit 0) | 440ms | Vitest 4.1.12 — 5 arquivos, 7 testes passando |
| `npm run build` | **PASS** (exit 0) | 7.25s | Angular `22.3.1` build produção (`1.65 MB` inicial / `379.50 kB` transfer) |
| `npm run test:e2e` | **PASS** (exit 0) | 11.8s | Playwright 1.66.0 Chromium — i18n, WASM `FilesetResolver` local, movimento Phaser via teclado, 0 erros de console |
| `cargo fmt --check` | **PASS** (exit 0) | < 1s | `apps/desktop/src-tauri` |
| `cargo clippy --all-targets -- -D warnings` | **PASS** (exit 0) | 12.7s | Zero warnings |
| `cargo test` | **PASS** (exit 0) | 34.6s | 1 teste passando (`sqlite_in_memory_migration_check_succeeds`) |
| `npm run tauri:build --workspace=@pokemotion/desktop -- --no-bundle` | **PASS** (exit 0) | 3m24s | Gerou `apps/desktop/src-tauri/target/release/pokemotion-desktop.exe` |
| Webcam física (`getUserMedia` em hardware real) | **NÃO VERIFICADO** | — | Requer execução manual em máquina com webcam física conectada |
| Inspeção interativa da janela WebView2 (`pokemotion-desktop.exe`) | **NÃO VERIFICADO** | — | Binário compilado; abertura interativa da GUI não executada nesta sessão |

## 4. Matriz de Rastreabilidade (EXP-00)
| ID | Requisito | Implementação | Evidência |
|---|---|---|---|
| RF-01 | Painel de ambiente e i18n PT-BR/EN | `apps/desktop/src/app/features/shell/*`, `core/runtime/*` | `npm run build`, `exp00-smoke.spec.ts` |
| RF-02 | Spike Phaser fixed-step + teclado | `packages/game-engine/src/index.ts`, `features/spikes/phaser-spike.component.ts` | `game-engine/src/index.spec.ts`, `exp00-smoke.spec.ts` |
| RF-03 | Consentimento explícito de câmera e teardown | `core/camera/camera-consent.service.ts`, `camera-vision-spike.component.ts` | Revisão de código + `exp00-smoke.spec.ts` (estado inicial `idle`) |
| RF-04 | Fallback de teclado equivalente | `packages/input-engine/src/index.ts` | `input-engine/src/index.spec.ts`, `exp00-smoke.spec.ts` |
| RNF-01..04 | Qualidade, CSP, fronteiras, Tauri Rust | `eslint.config.mjs`, `tauri.conf.json`, `src-tauri/src/*` | `npm run lint`, `cargo clippy`, `cargo test`, `tauri build --no-bundle` |

## 5. Como Rodar
- **Web dev**: `npm run dev` (abre em `http://127.0.0.1:4200`)
- **Desktop Tauri dev**: `npm run dev:desktop`
- **Checks completos**: `npm run ci` e `npm run test:e2e`
- **Rust checks**: `cd apps/desktop/src-tauri && cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test`

## 6. Riscos, Pendências e Próximos Passos
- **Pendência para fechamento completo**: abrir `npm run dev:desktop` (ou `pokemotion-desktop.exe`) em hardware com webcam física e clicar em *"Autorizar e Testar Webcam"* para confirmar permissão de mídia no WebView2.
- **Próxima fase**: `EXP-01 — Shell desktop, design system e fluxo inicial` (após confirmação da validação manual da câmera ou registro explícito de fallback).
