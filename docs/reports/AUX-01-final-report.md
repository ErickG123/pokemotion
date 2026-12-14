# AUX-01 — Relatório Final Consolidado

- **Data**: 2026-12-14
- **Estado Global**: **PARTIAL** (todas as entregas de arquitetura, sprites individuais, *Floresta Verdejante*, design system, HUD de jogo, `VisionRuntimeService`, `InputRouter`, `Observatory`, Vitest, Playwright + inspeção visual de screenshots e build Windows Desktop `pokemotion-desktop.exe` passaram; testes com **webcam física real** e inspeção interativa da janela WebView2 permanecem marcados como **NÃO VERIFICADO** conforme `AUX-01-manual-hardware-validation.md`).

## 1. Resumo das Melhorias Implementadas
- **AUX-01.01 (Engine de Sprites & Inspector)**: Substituídas spritesheets inteiras por `<pm-sprite-preview>` (renderização `<canvas>` nearest-neighbor frame a frame usando durações reais de `AnimData.xml`), expandido `spritecollab-cli.mjs` (12 espécies com `Attack`/`Hurt`/`Sleep`/sombras/portraits) e criado o Sprite Inspector completo em `/assets-viewer`.
- **AUX-01.02 & AUX-01.03 (Seleção & Design System)**: Redesign completo de `StarterSelectComponent` com paleta Mystery Dungeon (verde/madeira/dourado/pergaminho), cards animados individuais, portrait, preview Idle/Walk, atributos balanceados, habilidades e navegação por teclado.
- **AUX-01.04 a AUX-01.06 (Cenário Procedural, Floresta Verdejante & Câmera)**: Gerador de atlas pixel-art 12-tiles (`tools/world-art/generate-tileset.mjs`), mapa `Floresta Verdejante` conectado com ponte sobre rio animado (troca de frame sem pulsar escala), oclusão de copas por profundidade (`y-sort`), zoom configurável (`1x`/`1.5x`/`2x`) e colisão AABB nos troncos/pedras.
- **AUX-01.07 a AUX-01.12 (Visão Computacional Ponta a Ponta)**: Provisionado modelo local `hand_landmarker.task` (`7.8 MB`), criado `VisionRuntimeService` (10 estados explícitos, `audio: false`), `WebcamOverlayComponent` (21 landmarks + zona neutra + vetor), integrado `InputRouter` no `PhaserHostComponent` respeitando `keyboard` / `webcam` / `hybrid` sem retorno silencioso ao teclado quando `webcam` é escolhido.
- **AUX-01.13 a AUX-01.16 (HUD de Jogo, Settings & Observatory)**: Novo HUD de exploração (portrait, HP/XP, região, seletor de modo, barra de ações/gestos, preview recolhível) e `ObservatoryComponent` conectado às métricas reais.

## 2. Evidências Reais
- `npm run ci`: **PASS** (ESLint, Prettier, TypeScript `strict`, 12 arquivos / **26 testes Vitest**, Angular 22 build produção).
- `npm run test:e2e`: **PASS** (**4 testes Playwright Chromium** passando, 0 erros de console, screenshots reais inspecionados).
- `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`: **PASS** (2/2 testes Rust SQLite).
- `npm run tauri:build --workspace=@pokemotion/desktop -- --no-bundle`: **PASS** (`pokemotion-desktop.exe`).
