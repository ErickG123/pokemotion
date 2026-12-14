# SPEC-AUX-15 — World Terrain & Procedural Environment Engine 3D

## 1. Contrato Espacial e Heightfield Único
- `sampleTerrain3D(map, x, z, seed)` em `packages/world-engine/src/terrain-3d.ts` define a função determinística única de altura e `surfaceId` (`'ground' | 'bridge' | 'elevated' | 'water'`).
- `buildWorld3D(map, meta, seed)` (Three.js) e `RapierPhysicsWorld3D` (Rapier3D) consomem o mesmo `sampleTerrain3D`, garantindo correspondência exata entre malha visual, colisão e navegação.
- Leito do rio deprimido (`-0.26 m`), ponte elevada (`+0.08 m`) com guarda-corpo, platô elevado (`+0.55 m`) com rampa `cliff_stairs` contínua, e interiores/dungeons/vila nivelados em `0 m`.

## 2. Materiais, Vegetação Poisson e Batching
- Malha de terreno subdividida (`2x` por tile) com mistura por vértices (`vertexColors: true`) e normais suaves (`computeVertexNormals()`).
- `generatePoissonVegetation3D(map, seed, 44)` distribui arbustos, flores, cogumelos e pedrinhas fora de caminhos, água, pontes, spawns e portais, renderizados via `THREE.InstancedMesh` junto das árvores (`3` draw calls para todas as árvores).
