# AUX-15 — Relatório Final: World Terrain & Procedural Environment Engine 3D

**Branch**: `experiment/3d-engine`
**Estado**: `PASS (Web / Vitest 30-seed / Playwright E2E)` | `PENDENTE FISICO (Webcam / WebView2)`

## 1. Entregas
- **15.01-02 Heightfield Compartilhado**: `packages/world-engine/src/terrain-3d.ts` (`sampleTerrain3D`) compartilhado entre `world-3d-builder.ts` e `RapierPhysicsWorld3D` (`packages/physics-3d/src/index.ts`).
- **15.03-04 Malha Suave, Rio e Ponte**: Terreno subdividido com `vertexColors`, `computeVertexNormals()`, rio abaixo das margens (`-0.07 m` água / `-0.26 m` leito) e ponte elevada (`+0.06..0.08 m`) com guarda-corpo.
- **15.05-06 Poisson + `InstancedMesh`**: `generatePoissonVegetation3D()` + árvores e vegetação agrupadas em `THREE.InstancedMesh` (reduzindo centenas de malhas para poucos draw calls).
- **15.07 Expansão Multi-Bioma & 30 Seeds**: Validados `30` seeds determinísticas (`2001..2030`) em todos os `16` mapas de `REGION_CATALOG` (`terrain-3d.spec.ts`), além de E2E em Floresta/Ponte, Platô, Deserto e Vale Nevado.

## 2. Verificação
- `npm run ci` e `npx playwright test apps/desktop/e2e/aux15-3d-terrain.spec.ts` aprovados após a última edição. Evidências visuais em `docs/reports/assets/aux-15/`.
