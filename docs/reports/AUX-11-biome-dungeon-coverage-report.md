# AUX-11 — Cobertura de Biomas, Interiores e Perfis de Dungeon

## 1. Atlas Ambiental (`overworld-pmd-v2.png`)
- Dimensoes: `256x256 px` (`16x16` tiles, `32x32` logico via escala 2x no Phaser).
- SHA-256 atual: `37f141e64ba52d88` (`5,449` bytes, `pixelHoleLocalDetected: true`).
- Mapeamento semantico centralizado em `packages/world-engine/src/terrain-catalog.ts` (`SEMANTIC_TERRAIN_CATALOG`).

## 2. Regioes Jogaveis (`REGION_CATALOG` em `packages/world-engine/src/index.ts`)
- **Biomas externos (9 entradas)**: `vila-inicial`, `floresta-verdejante`, `clareira-dos-ventos`, `rio-cristalino`, `deserto-dourado`, `vale-nevado`, `cratera-vulcanica`, `pantano-nebuloso`, `ruinas-antigas`.
- **Interiores funcionais (3 entradas)**: `interior-guilda`, `interior-cura`, `interior-treino` (com piso de madeira Puny World CC0, tapete central, mesas, placa, bau e portal de retorno `cave_door` para a vila).
- **Perfis de Dungeon (3 entradas)**: `dungeon_1` / `caverna-rochosa` (Caverna Musgosa), `dungeon_2` (Abismo de Brasas), `dungeon_3` (Santuario Gelido).
- Todos os 15 mapas em `REGION_CATALOG` passam em `validateWorldMap()` em `packages/world-engine/src/terrain-catalog.spec.ts`.

## 3. Evidencias Visuais Capturadas (Playwright)
- `docs/reports/assets/aux-11/vila-inicial.png`
- `docs/reports/assets/aux-11/deserto-dourado.png`
- `docs/reports/assets/aux-11/vale-nevado.png`
- `docs/reports/assets/aux-11/cratera-vulcanica.png`
- `docs/reports/assets/aux-11/interior-guilda.png`
- `docs/reports/assets/aux-11/dungeon-moss.png`
