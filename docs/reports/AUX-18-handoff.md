# AUX-18 — Handoff Técnico: IA e Navegação 3D

## 1. API e Contratos
- `stepWildEcosystemBatch(entities, playerX, playerY, map, dtSeconds, nowMs, maxPathQueriesPerTick = 4)` (`packages/game-domain/src/navigation-3d.ts`).
- `findPathAStar(map, startPx, goalPx, capability, maxExpanded)`, `hasLineOfSight(...)`, `nearestTraversablePoint(...)`, `runDeterministicAiReplay(...)`.

## 2. Próxima Etapa
- **AUX-19 (Advanced Combat & Battle Engine 3D)**: máquina de execução (`windup/active/recovery/interrupted/cancelled/completed`), estratégias espaciais 3D, deduplicação de comandos, chefes iniciais e histórico de combate.
