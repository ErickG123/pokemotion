# World Creation Handbook — PokéMotion World Engine V3

Guia prático para criar, validar e integrar novos mundos, regiões e biomas no **World Engine V3** sem alterar a engine central.

## 1. Arquitetura de Criação Orientada a Dados

- **Contratos**: `packages/world-engine/src/v3/world-v3.model.ts` (`WorldDefinitionV3`, `BiomeProfileV3`, `GeneratedWorldV3`, `PoiPlacementV3`, `InteractiveObjectV3`).
- **Registro de Biomas**: `packages/world-engine/src/v3/biome-v3.registry.ts` (`BIOME_PROFILES_V3`, `SURFACE_PROPERTIES_V3`, `resolveBiomeForRegionV3`).
- **Terreno & Streams PRNG Isolados**: `packages/world-engine/src/v3/terrain-v3.ts` (`deriveSubsystemSeed`, `fbm2D`, `sampleTerrainV3`).
- **Gerador Multi-Estágio**: `packages/world-engine/src/v3/world-generator-v3.ts` (`generateWorldV3`).
- **Renderer 3D**: `packages/renderer-3d/src/environment/world-3d-builder.ts` (`buildWorld3D`).

## 2. Passo a Passo: Como Criar um Novo Mundo / Região

1. **Definir o Bioma (`BIOME_PROFILES_V3`)**:
   Adicione uma entrada em `packages/world-engine/src/v3/biome-v3.registry.ts` especificando `worldType` (`'hub' | 'overworld' | 'mystery_dungeon' | 'arena' | 'interior' | 'special'`), `baseSurface`, `pathSurface`, `lighting` (`skyColorHex`, `fogColorHex`, `hemiSkyHex`, `dirLightIntensity`, `ambientParticleKind`), `encounterHabitats`, `elevationScale` e `mechanics`.
2. **Registrar o ID da Região (`REGION_CATALOG`)**:
   Adicione o novo `RegionMapId` em `packages/world-engine/src/index.ts` e mapeie-o em `resolveBiomeForRegionV3(regionId)`.
3. **Configurar Topologia, Hidrologia, Caminhos, POIs e Interativos**:
   Em `generateWorldV3(regionId, seed)`:
   - Use `deriveSubsystemSeed(seed, 'topology')` para traçar clareiras (`carveClearing`), rios/lagos (`hydrology`) e curvas orgânicas (`sampleQuadraticBezier` + `carveSplinePath`).
   - Use `deriveSubsystemSeed(seed, 'vegetation')` para distribuir `scatterProps` sem deslocar spawn, portais ou POIs.
   - Cadastre `pois` (`PoiPlacementV3`) e `interactives` (`sign`, `chest`, `berry_bush`, `crystal_node`).
   - Chame `ensureConnectivity(...)` para validação determinística com reparo limitado.
4. **Validar via CLI e Testes de 100 Seeds**:
   ```bash
   npx vitest run packages/world-engine/src/v3/world-v3.spec.ts
   node tools/world-studio-cli.mjs assets:coverage
   node tools/world-studio-cli.mjs architecture:check
   ```
5. **Integrar ao Gameplay e Menu**:
   O `ThreeHostComponent` (`apps/desktop/src/app/features/exploration/three-host.component.ts`) consome automaticamente qualquer `RegionMapId` presente em `REGION_CATALOG` via `generateWorldV3(regionId, seed)`.
