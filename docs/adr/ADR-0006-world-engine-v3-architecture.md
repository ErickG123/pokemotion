# ADR-0006: Arquitetura PokéMotion World Engine V3 (Data-Driven, Multi-Stage & Single Runtime VFX)

- **Status**: Accepted (`experiment/3d-engine`)
- **Data**: 2026-12-14
- **Contexto**: A auditoria `WORLD-03.00` demonstrou que o protótipo 3D (`AUX-13..30`) reutilizou o tilemap 2D legado (`WorldMapDefinition.tiles`) como fonte única de geometria 3D, fazendo com que 5 biomas compartilhassem a mesma topologia retangular, criou colliders sólidos sobre água/lava bloqueando natação/voo, deixou 9 modelos KayKit sem consumidores, sobrescreveu estados de animação de selvagens no mesmo frame e utilizou primitivas genéricas de esfera/cilindro para ataques.

## Decisões Arquiteturais

1. **World Engine V3 em Pipeline Multi-Estágio com Retrocompatibilidade**:
   - Criar módulos especializados em `packages/world-engine/src/v3/` (`world-v3.model.ts`, `biome-v3.registry.ts`, `terrain-v3.ts`, `topology-v3.ts`, `dungeon-v3.ts`, `world-generator-v3.ts`) mantendo `WorldMapDefinition` projetado como saída compatível para consumidores existentes (`RapierPhysicsWorld3D`, `navigation-3d`, `PhaserHostComponent`, `MainMenuSceneComponent`) e enriquecendo com `GeneratedWorldV3` (altura contínua, `SurfaceClassV3`, splines de caminho, hidrologia, POIs, objetos interativos, perfis de encontro, metadados de salas de dungeon e sementes isoladas por subsistema).
   - Evitar duplicação de engines: o mesmo `generateWorldV3()` alimenta tanto o gameplay (`ThreeHostComponent`), quanto o menu 3D (`MainMenuSceneComponent`) e a CLI (`tools/world-studio-cli.mjs`).

2. **Física & Superfícies Desacopladas da Cor Visual**:
   - Em `RapierPhysicsWorld3D`, `water` e `lava` NÃO geram `cuboid` sólidos de obstáculo; a travessia é governada exclusivamente por `canTraverseSurface(profile, surfaceId)` + `SurfacePhysicsProperties` (`ice` com baixa fricção/inércia, `swamp` com multiplicador de velocidade `0.62`, `sand` com `0.9`, `lava` com sinalização de dano ambiental).
   - Todos os personagens (jogador, companheiros e selvagens) avançam sob o mesmo passo fixo `advanceFixed(FIXED_PHYSICS_DT)`.

3. **Runtime Único de Partículas (`three.quarks`)**:
   - Manter `three.quarks` (`VfxEngine3D`) como runtime principal único de partículas 3D (evitando carregar Effekseer WASM em paralelo e duplicar buffers GPU).
   - Substituir a esfera única de projéteis por fábricas geométricas/materiais específicas por golpe (`projectile-vfx-factory.ts`) + `>= 25` presets de golpes em `MOVE_VFX_PRESETS_3D` + partículas ambientais em orçamento compartilhado.

4. **Consolidação de Estado & Persistência V3**:
   - Sincronizar nível, XP, espécie, baús abertos, POIs descobertos e regiões visitadas entre `ThreeHostComponent` e `AdventureStateService`, migrando automaticamente o slot `pokemotion-3d-save-v1` sem perda de dados.

## Consequências
- **Positivas**: Novos biomas, mundos, Pokémon e golpes podem ser adicionados via registros de dados e validados pela CLI sem alterar a engine.
- **Trade-offs**: Camada de projeção `GeneratedWorldV3 -> WorldMapDefinition` adiciona uma estrutura intermediária leve, mas garante zero regressão nos 41 testes unitários e no modo 2D legado.
