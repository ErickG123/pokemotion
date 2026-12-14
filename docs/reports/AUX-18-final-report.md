# AUX-18 — Relatório Final: Advanced Pokémon AI & Navigation 3D

**Branch:** `experiment/3d-engine`  
**Estado:** `PASS (Web / Vitest / Playwright E2E)` | `PENDENTE FISICO (Webcam / WebView2)`

## 1. Entregas
- **18.01–18.02 Navegação por Superfície e Orçamento (`packages/game-domain/src/navigation-3d.ts`)**:
  - `isNavTileTraversable(map, gx, gy, capability)` diferenciando pontes sobre água (`terrestrial` atravessa ponte, evita água; `amphibious`, `aquatic`, `flying`, `hover` atravessam água).
  - `findPathAStar(...)` com octile heuristic e `nearestTraversablePoint(...)` para recuperação de agentes presos.
- **18.03–18.05 Percepção, Steering e Replay (`stepWildEcosystemBatch`, `runDeterministicAiReplay`)**:
  - `hasLineOfSight(...)` impede detecção através de paredes/rochas.
  - Separação entre agentes próximos (`avoidanceRadiusPx = 28`) e orçamento de consultas (`maxPathQueriesPerTick = 4`) validado com `10/50` agentes em `< 25 ms`.
  - Integrado ao runtime 3D em `three-host.component.ts`.

## 2. Verificação
- `npm run ci`: **PASS** (`31` arquivos / `81` testes — incluindo `3/3` em `packages/game-domain/src/navigation-3d.spec.ts` — `eslint`, `prettier`, `tsc` e `ng build`).
- `npx playwright test apps/desktop/e2e/aux18-3d-ai-nav.spec.ts`: **PASS** (`1/1` em `18.0s`, `0` erros de console).
- Evidência visual: `docs/reports/assets/aux-18/eevee-wild-ai-combat.png`.
