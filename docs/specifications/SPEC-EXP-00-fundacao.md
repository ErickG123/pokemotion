# SPEC-EXP-00 — Fundação, SDD e Prova de Compatibilidade

- **Fase**: EXP-00
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
Estabelecer a fundação do repositório **PokéMotion** (modo Pokémon Exploration):
- Inspeção do ambiente local (Node.js, npm, Rust/Cargo, WebView2, browsers, Git, Visual Studio Build Tools).
- Incorporação das regras globais em `AGENTS.md`, `.agents/rules/*` e `.agents/skills/*`.
- Estruturação do monorepo com npm workspaces, lockfile único, TypeScript `strict`, ESLint (fronteiras de pacotes e features), Prettier, Husky/commitlint e pipeline de CI Windows + Web.
- Documentação arquitetural: `ARCHITECTURE.md`, `ASSETS-POLICY.md`, `THREAT-MODEL.md`, ADRs (`ADR-0001`, `ADR-0002`, `ADR-0003`), `ROADMAP.md`, `INDEX.md`.
- Spikes mínimos executáveis no App Shell (`apps/desktop`):
  1. Angular 22 zoneless + Signals + Transloco (`pt-BR` padrão, `en`) + tokens CSS (sem emojis).
  2. Phaser `3.90.0` canvas montado como adaptador de simulação em passo fixo, controlado por teclado.
  3. MediaPipe Tasks Vision (`@mediapipe/tasks-vision`) verificando disponibilidade de arquivos WASM locais (sem dependência de CDN para o spike de empacotamento).
  4. Câmera (`getUserMedia` somente após consentimento explícito, `audio: false`, indicador ativo, teardown de tracks) + diagnóstico Tauri 2 / Rust.

## 2. Fora de Escopo
- Importação de assets SpriteCollab ou catálogo PokéAPI (EXP-02 / EXP-03).
- Rastreamento completo de landmarks de mão ou motor de gestos (EXP-06 / EXP-07).
- Mapas, batalhas, inventário, missões, dungeons ou persistência de save completa (EXP-04 a EXP-15).
- Modos independentes (Companion, Arena, AR, Capture independente).

## 3. Contratos de Referência (`@pokemotion/contracts`)
- `InputIntent`: `{ tick, timestampMs, source, moveX, moveY, facing, actions, confidence?, quality? }` com `moveX`/`moveY` normalizados em `[-1, 1]` e ações discretas por borda (`edge`).
- `VisionFrame`: `{ timestampMs, trackedId, handedness, confidence, landmarks, quality, modelVersion }`.
- `GameEvent`: `{ type, tick, entityId, payload }`.
- `AssetManifest`: `{ version, speciesId, form, shiny, source, commit, path, hash, credits, license, animations, fallback }`.
- `SaveSnapshot`: `{ schemaVersion, seed, rngState, mapId, player, party, inventory, quests, settings, contentVersion }`.

## 4. Requisitos Funcionais e Não Funcionais
- **RF-01**: O App Shell exibe o status real do ambiente (versão Angular/zoneless, suporte WebGL/Canvas, disponibilidade Tauri, estado da câmera, estado WASM MediaPipe, idioma `pt-BR`/`en`).
- **RF-02**: O spike Phaser renderiza um grid/marcador procedural não-proprietário movido por teclado (WASD / setas) usando simulação em passo fixo no `@pokemotion/game-engine`.
- **RF-03**: O spike de câmera só invoca `getUserMedia` após clique explícito no botão de consentimento, exibe indicador ativo enquanto ligada e encerra todas as tracks ao parar ou sair da rota.
- **RF-04**: O modo teclado funciona integralmente mesmo quando a câmera é negada ou indisponível.
- **RNF-01**: Zero HTML/SCSS inline em arquivos `.ts` (inclusive testes).
- **RNF-02**: Zero emojis na UI; apenas ícones SVG com licença verificada ou texto.
- **RNF-03**: Dependências entre `packages/*` acíclicas e features Angular isoladas entre si.
- **RNF-04**: CSP restritiva em `tauri.conf.json` e comandos Tauri finos com erros tipados.

## 5. Cenários de Erro e Fallback
- **Permissão de câmera negada / hardware ausente**: exibir estado claro (`denied` ou `unavailable`), instruções de recuperação e manter modo teclado ativo sem crash.
- **WASM local ausente**: relatar erro diagnóstico claro no painel de compatibilidade sem travar o shell.
- **Execução fora do Tauri (browser puro)**: detector de runtime marca Tauri como `web-fallback` e usa fallback web seguro sem lançar exceções não tratadas.

## 6. Critérios de Aceite Verificáveis
- `npm run lint` e `npm run typecheck` passam com código de saída 0.
- `npm run test` (Vitest) passa cobrindo contratos, simulação fixed-step e componentes do shell.
- `npm run build` (Angular produção) gera bundle sem erros e com assets WASM copiados localmente.
- `npm run test:e2e` (Playwright) abre o App Shell, verifica idioma PT-BR/EN, movimentação por teclado no spike Phaser e ausência de erros de console.
- `cargo fmt --check`, `cargo clippy`, `cargo test` executados em `apps/desktop/src-tauri` (ou bloqueio de toolchain MSVC registrado explicitamente).

## 7. Matriz de Rastreabilidade
| ID | Requisito | Arquivo(s) Alvo | Teste / Evidência |
|---|---|---|---|
| RF-01 | Painel de status do ambiente e i18n | `apps/desktop/src/app/features/shell/*` | `shell.component.spec.ts` + Playwright |
| RF-02 | Spike Phaser fixed-step + teclado | `packages/game-engine/*`, `apps/desktop/src/app/features/spikes/*` | `fixed-loop.spec.ts` + Playwright |
| RF-03 | Consentimento explícito de câmera e teardown | `apps/desktop/src/app/core/camera/*` | `camera-consent.service.spec.ts` |
| RF-04 | Fallback de teclado equivalente | `packages/input-engine/*`, `apps/desktop/src/app/features/spikes/*` | `input-engine.spec.ts` + Playwright |
| RNF-01..04 | Qualidade, CSP, fronteiras, Tauri Rust | `eslint.config.mjs`, `tauri.conf.json`, `src-tauri/src/*` | `npm run lint`, `cargo test` |
