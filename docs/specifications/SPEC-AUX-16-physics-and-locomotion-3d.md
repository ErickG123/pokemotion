# SPEC-AUX-16 — PokéMotion 3D: Advanced Physics & Pokémon Locomotion

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-15 (`terrain-3d.ts` deterministic heightfield)

## 1. Escopo e Objetivo
Consolidar `@pokemotion/physics-3d` como autoridade física única de posição, velocidade, gravidade, colisões, superfícies e estados de locomoção na versão Full 3D, compartilhada entre jogador e Pokémon selvagens/aliados, mantendo compatibilidade com a simulação 2D/Phaser na branch original.

## 2. Requisitos Funcionais (16.01 a 16.05)

### 16.01 — Autoridade Física
- **Timestep Fixo**: Acumulador fixo `FIXED_PHYSICS_DT = 1 / 60` s (`maxSubsteps = 4`) independente da taxa de renderização (30/60/120 FPS).
- **Malha de Colisão do Terreno**: `RapierPhysicsWorld3D` gera `RAPIER.ColliderDesc.heightfield(...)` a partir de `sampleTerrain3D(map, x, z, seed)`, além de colliders dedicados para `bridge` (acima da água) e obstáculos sólidos.
- **Collision Groups**: Grupos bitmask (`TERRAIN`, `BRIDGE`, `OBSTACLE`, `WATER`, `CHARACTER`, `SENSOR`) para filtrar colisões e consultas de superfície sem confundir água com ponte.
- **Separação de Referências**:
  - `groundAnchorY`: ponto lógico de contato com o solo/superfície.
  - `colliderCenterY = groundAnchorY + halfHeight + radius`.
  - `visualPivotY = groundAnchorY + hover/swim offset`.
  - `eyeHeight` e `sockets` (`mouth`, `hand`, `center`) derivados do perfil da entidade.

### 16.02 — Controlador Terrestre
- Reutiliza `RAPIER.KinematicCharacterController` com `snapToGround = 0.35`, `autostep(0.38, 0.25, true)`, `maxSlopeClimbAngle = 48°` e `minSlopeSlideAngle = 30°`.
- Gravidade explícita (`-18 m/s²`), aceleração/desaceleração suavizadas, corrida, salto, queda e detecção de `surfaceId` (`ground`, `bridge`, `water`, `lava`, `cliff`, `cliff_stairs`, `obstacle`, `air`).
- Pontes sobre água fornecem suporte acima do canal do rio (`surfaceId = 'bridge'`).

### 16.03 — Perfis de Locomoção Orientados a Dados
- Separa anatomia de `LocomotionCapability`: `'terrestrial' | 'flying' | 'hover' | 'aquatic' | 'amphibious' | 'subterranean'`.
- `resolveSpeciesLocomotionProfile(speciesNationalId, types)`:
  - `Bulbasaur`, `Charmander`, `Pikachu`, `Eevee`: `terrestrial`
  - `Squirtle`, `Poliwag`, `Psyduck`: `amphibious`
  - `Zubat`, `Pidgey`, `Pidgeotto`, `Spearow`, `Butterfree`, `Beedrill`: `flying`
  - `Gastly`: `hover`
  - `Diglett`: `subterranean`
- Cada perfil define `maxSpeed`, `sprintMultiplier`, `acceleration`, `deceleration`, `hoverHeight`, `swimDepth`, `jumpImpulse`, `dodgeSpeed` e `validSurfaces`.

### 16.04 — Máquina de Estados e Física de Combate
- Estados explícitos: `'grounded' | 'airborne' | 'swimming' | 'hovering' | 'landing' | 'dodging' | 'stunned'`.
- Esquiva (`triggerDodge`) e empurrão (`applyKnockback`) aplicam velocidade controlada pelo `KinematicCharacterController`, impedindo teleporte através de paredes.
- Ataques respeitam movimento simultâneo quando permitido e não confundem clipe visual com deslocamento físico.

### 16.05 — Controlador Compartilhado e Debug
- Jogador e Pokémon selvagens usam `stepCharacterLocomotion(...)` em `RapierPhysicsWorld3D`.
- Inspeção de debug opcional (desativada por padrão no gameplay) expõe `collider`, `grounded`, `velocity`, `surfaceId` e `groundNormal`.

## 3. Critérios de Aceite
1. Deslocamento, gravidade, rampa, degrau, ponte sobre água e knockback contra parede consistentes entre 30, 60 e 120 FPS com o mesmo timestep fixo.
2. Perfis `terrestrial`, `flying`/`hover` e `amphibious` exercitados com transições válidas e recuperação de spawn inválido.
3. Exploração 3D normal (caminhar, esquivar, subir rampa/platô, atravessar ponte, atacar em movimento) sem flutuação indevida ou erros de console.
