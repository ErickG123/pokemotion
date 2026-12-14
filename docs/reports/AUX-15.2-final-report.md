# AUX-15.2 — Relatório Final: World Generation, Biome Architecture & Visual Quality Overhaul

- **Branch**: `experiment/3d-engine`
- **Status**: **PASS (Web/Vitest/E2E PASS; Webcam física pendente)**
- **Data**: 2026-12-14

## 1. Causas Identificadas na Auditoria
1. `world-3d-builder.ts` usava `PlaneGeometry` `2x` por tile com `Math.floor(vx/vz)`, causando caminhos quadriculados e transições borradas.
2. `bridge`, `cliff`, `house_wall`/`house_roof` e props (`flowers`, `mushrooms`, `pebbles`) usavam primitivas (`BoxGeometry`, `ConeGeometry`, `CylinderGeometry`) no lugar de modelos 3D CC0.
3. `Vale Nevado` (`snow_pine`) não possuía diferenciação visual de neve nem cristais translúcidos.

## 2. Entregas Realizadas
- **Expansão CC0 (`tools/environment-3d-importer.mjs` + `environment-models.manifest.json`)**:
  - Importados e validados `+14` novos modelos KayKit CC0-1.0 (`29` entradas totais com hashes SHA-256): `trees_a_large`, `trees_b_medium`, `tree_cut_a`, `rock_single_c`, `rock_single_d`, `hill_a`, `mountain_a_grass`, `waterlily_a`, `waterplant_a`, `fence_wood`, `fence_stone`, `wall_dungeon`, `banner_green`, `table_medium`.
- **Terreno & Materiais (`packages/world-engine/src/terrain-3d.ts` + `packages/renderer-3d/src/environment/world-3d-builder.ts`)**:
  - Malha `3x` por tile com interpolação bilinear + jitter orgânico nos caminhos (`sampleBlendedTileColor`), textura de micro-detalhe `256×256` e relevo multi-oitava suave preservando caminhabilidade em caminhos/spawns/pontes.
  - Substituição de `bridge`, `cliff`, `house_roof`, árvores, tocos, rochas e vitórias-régias por modelos KayKit CC0; tintagem nevada e cristais translúcidos para o `Vale Nevado`; calibração de `shadow.bias` e `normalBias` em `three-host.component.ts`.

## 3. Evidências Executadas
- `node tools/environment-3d-importer.mjs`: `29` entradas validadas (`CC0-1.0`).
- `npm run ci`: **PASS** (`40/40` arquivos, `101/101` testes Vitest, `eslint`, `prettier`, `tsc`, `ng build`).
- `npx playwright test apps/desktop/e2e/aux15-2-world-overhaul.spec.ts apps/desktop/e2e/aux15-01-env-assets.spec.ts`: **PASS** (`2/2` em `36.5s`, `0` 404s, `0` erros de console).
- Screenshots inspecionados em `docs/reports/assets/aux-15.2/`: `floresta-verdejante-3d.png`, `vale-nevado-3d.png`, `vila-inicial-3d.png`.
