# AUX-15.01 — Relatório Final: Environment Asset Acquisition, Runtime Integration & Visual Overhaul

**Branch:** `experiment/3d-engine`  
**Estado:** `PASS (Web / Vitest / Playwright E2E)` | `PENDENTE FISICO (Webcam / WebView2)`

## 1. Auditoria & Aquisição
- **Diagnóstico inicial**: `assets/3d/` continha apenas modelos Pokémon; objetos ambientais em `world-3d-builder.ts` usavam primitivas (`ConeGeometry`, `SphereGeometry`, `DodecahedronGeometry`, `BoxGeometry`).
- **Pacotes CC0 importados (`tools/environment-3d-importer.mjs`)**:
  - `KayKit-Medieval-Hexagon-Pack-1.0` (`CC0-1.0`): `tree_single_A/B`, `trees_A_small`, `rock_single_A/B`, `building_home_A_green`, `building_bridge_A`, `hexagons_medieval.png`.
  - `KayKit-Dungeon-Remastered-1.0` (`CC0-1.0`): `chest.glb`, `chest_gold.glb`, `barrel_large.glb`, `crates_stacked.glb`, `pillar.glb`, `torch_lit.glb`, `rubble_large.glb`.
  - Manifest versionado com hashes SHA-256 e licença por item em `assets/3d/manifests/environment-models.manifest.json` (`15/15` validados).

## 2. Normalização & Integração Runtime
- **Cache e Normalização (`packages/renderer-3d/src/environment/environment-asset-cache.ts`)**: `preloadEnvironmentModels3D()` normaliza `Box3` (`min.y === 0`) e escala alvo antes do build da cena em `three-host.component.ts`.
- **World Renderer & Materiais (`world-3d-builder.ts`)**: substituição de árvores, arbustos, rochas, pilares e baús por instâncias KayKit CC0 (com rastreamento explícito `kaykitInstances` vs `fallbackInstances`), textura procedural tileável de detalhe no terreno e filtragem de vegetação verde no deserto.

## 3. Verificação
- `node tools/environment-3d-importer.mjs`: `15/15` modelos importados e validados.
- `npm run ci`: **PASS** (`30` arquivos / `78` testes, `eslint`, `prettier`, `tsc`, `ng build`).
- `npx playwright test apps/desktop/e2e/aux15-01-env-assets.spec.ts`: **PASS** (`1/1` em `22.2s`, `0` 404s em `/assets/3d/environment/`, `0` erros de console).
- Evidências inspecionadas em `docs/reports/assets/aux-15-01/`.
