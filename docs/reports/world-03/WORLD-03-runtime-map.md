# WORLD-03.00.02 — Mapeamento Real do Runtime 3D (AS-IS)

- **Branch**: `experiment/3d-engine`
- **Data**: 2026-12-14

## 1. Diagrama AS-IS do Fluxo Real de Execução

```mermaid
flowchart TD
    Menu["HomeComponent + MainMenuSceneComponent (@defer)"] --> Select["StarterSelectComponent (GameSessionService)"]
    Select --> Shell["GameShellComponent (?engine=3d)"]
    Shell --> Host["ThreeHostComponent (bootThreeRegion)"]
    Host --> MapGen["createRegionMap() [Tilemap 2D Legado]"]
    MapGen --> Terrain["sampleTerrain3D() + buildWorld3D()"]
    MapGen --> Physics["RapierPhysicsWorld3D (heightfield + cuboids em solidGrid)"]
    MapGen --> Sim2D["FixedStepExplorerSimulation [2D Legado!]"]
    Host --> EnvCache["preloadEnvironmentModels3D() (28 GLTF/GLB KayKit)"]
    Host --> GlbCache["instantiatePokemonModel3D() (DRACO + SkeletonUtils)"]
    Host --> Loop["requestAnimationFrame(loop)"]
    Loop --> Input["InputRouter (Keyboard + VisionRuntimeService)"]
    Input --> Sim2D
    Input --> Physics
    Loop --> AI["stepWildEcosystemBatch (A* + LoS + Separation)"]
    AI --> Physics
    Loop --> Combat["fireMove() -> resolveSpatialTargets / stepProjectile -> applyMoveHit"]
    Combat --> VFX["VfxEngine3D (Three.Quarks) + Sphere/Cylinder Primitives"]
    Loop --> Anim["LocomotionAnimationController3D -> playerRig / wildRigs"]
    Loop --> Render["THREE.WebGLRenderer.render(scene, camCtrl.camera)"]
    Loop --> HUD["hudChanged.emit() -> GameShellComponent"]
    Loop --> Save["localStorage['pokemotion-3d-save-v1'] (parcial)"]
```

## 2. Desconexões e Achados de Runtime Confirmados

| Tipo de Desconexão | Evidência no Código | Impacto Real |
|---|---|---|
| **Serviço/Módulo existe mas NÃO é usado no 3D** | `packages/game-domain/src/team-companions.ts` (`recruitPokemon`, `computeCompanionFormation`) | Companheiros nunca aparecem nem seguem o jogador no gameplay 3D. |
| **Serviço/Módulo existe mas NÃO é usado no 3D** | `packages/battle-engine/src/combat-execution.ts` (`CombatExecutionController`, `evaluateBossPhaseTransition`) | Fases `windup/active/recovery/interrupted` e fases de chefe não controlam o combate real em `ThreeHostComponent`. |
| **Assets pré-carregados com 0 consumidores** | `barrel_large`, `crates_stacked`, `rubble_large`, `mountain_a_grass`, `waterplant_a`, `fence_wood`, `fence_stone`, `banner_green`, `table_medium` em `environment-asset-cache.ts` | Baixados e carregados na VRAM durante `preloadEnvironmentModels3D()`, mas nunca clonados por `world-3d-builder.ts`. |
| **Legado 2D dirigindo o 3D** | `FixedStepExplorerSimulation` em `ThreeHostComponent` + `WorldMapDefinition.tiles` em `world-3d-builder.ts` | `facing` vem de 8 direções 2D sem compensar yaw da câmera; geometria 3D herda grades retangulares e caminhos ortogonais. |
| **Fallbacks silenciosos / sem notificação** | `sign`, `cactus`, `ice_crystal` em `world-3d-builder.ts` usam `CylinderGeometry`/`BoxGeometry`/`OctahedronGeometry` sem incrementar `fallbackInstances`; projéteis usam `SphereGeometry` genérica. | Relatórios de fallback subestimam primitivas reais na cena. |
| **Obstáculos físicos sem representação visual** | `log` e `table` têm `solidGrid = true` (collider Rapier ativo), mas nenhum ramo `else if` em `world-3d-builder.ts`. | Jogador colide com paredes invisíveis em florestas e interiores. |
