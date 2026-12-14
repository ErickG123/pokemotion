# AUX-08 Final Report — Pokémon Battle VFX Overhaul

## 1. Resumo Executivo & Decisão de Gate
- **Decisão**: **GO (Web / Build / Testes Automatizados)** | **Webcam física / WebView2 interativo: PENDENTE (`NÃO VERIFICADO`)**.
- **Entregas Principais**:
  1. Pipeline offline `tools/vfx-builder.mjs` (`npm run vfx:build`) gerando `assets/vfx/atlases/vfx-pmd-v2.png` (24 linhas × 6 frames, 32×32 px, 9.276 bytes, `sha256: 350ab73fea95059b`) e `assets/vfx/manifests/vfx-atlas.manifest.json`.
  2. Registro único `MOVE_VFX_REGISTRY` + `ELEMENT_DEFAULT_VFX_ROW` em `packages/battle-engine/src/vfx-registry.ts`, eliminando a duplicação entre `PhaserHostComponent` e `MoveDexComponent`.
  3. Vertical slice Bulbasaur (`Tackle`, `Vine Whip`, `Razor Leaf`, `Leech Seed`) + golpes de Charmander, Squirtle, Pikachu, Eevee e selvagens com cast flash, orientação direcional, projéteis, hurt tint flash e rótulos `SUPER!` / `RES.`.
  4. Nenhuma geração de PNG/atlas em runtime; captura e inferência da webcam permanecem desacopladas do loop de combate.

## 2. Evidências Executadas
- `npm run ci` (`content:validate`, `eslint .`, `prettier --check`, `tsc --noEmit`, `vitest run` 19 arquivos / 46 testes, `ng build`): **PASS**
- `npm run test:e2e` (8 specs Playwright Chromium, incluindo `aux08-battle-vfx.spec.ts` com Bulbasaur): **PASS** (`8 passed`, `aux08-bulbasaur-vfx.png` capturado sem erros de console)
- **Performance medida (Playwright Chromium)**:
  - `AUX-08 Bulbasaur Combat 1366×768`: `49.3 FPS` (`P50 = 16.7 ms`, `P95 = 33.4 ms`, `P99 = 49.9 ms`, 6 workers em paralelo)
  - `AUX-07/08 Overworld 1366×768`: `52.1 FPS` (`P50 = 16.7 ms`) | `1920×1080`: `50.9 FPS` (`P50 = 16.7 ms`)

## 3. Pendências
- Validação física com webcam real (10 punhos + 10 palmas com mão oposta movendo) e execução interativa no WebView2 empacotado.
