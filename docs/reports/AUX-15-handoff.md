# AUX-15 -> AUX-16 Handoff Tecnico

- **Heightfield unico**: `sampleTerrain3D(map, x, z, seed)` em `@pokemotion/world-engine`.
- **Surfaces**: `'ground' | 'bridge' | 'elevated' | 'water'`.
- **Proximo foco (AUX-16 Fisica & Locomocao)**: utilizar `canWalk`, `canFly`, `canSwim`, `colliderRadius`, `colliderHalfHeight` de `resolvePokemonModelProfile3D()` + `sampleTerrain3D` para regras completas de rampa, queda, gravidade, nado/voo e colisoes entre entidades.
