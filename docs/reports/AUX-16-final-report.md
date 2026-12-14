# AUX-16 — Relatório Final: Advanced Physics & Pokémon Locomotion 3D

**Branch:** `experiment/3d-engine`  
**Estado:** `PASS (Web / Vitest / Playwright E2E)` | `PENDENTE FISICO (Webcam / WebView2)`

## 1. Entregas
- **16.01 Autoridade Física (`packages/physics-3d`)**:
  - `FIXED_PHYSICS_DT = 1 / 60` (`MAX_PHYSICS_SUBSTEPS = 4`) via `RapierPhysicsWorld3D.advanceFixed(...)`.
  - Collider `heightfield` gerado 1:1 a partir de `sampleTerrain3D(map, x, z, seed)`, somado a colliders de `bridge` e obstáculos sólidos com `PHYSICS_COLLISION_GROUP` (`TERRAIN`, `BRIDGE`, `OBSTACLE`, `WATER`, `CHARACTER`, `SENSOR`).
  - Separação explícita de `groundAnchorY`, `visualPivotY`, `eyeHeight` e sockets (`computeCharacterSockets`).
- **16.02 Controlador Terrestre**:
  - `RAPIER.KinematicCharacterController` com `snapToGround = 0.35`, `autostep(0.38, 0.25, true)`, `maxSlopeClimbAngle = 48°`, `minSlopeSlideAngle = 30°`, gravidade explícita (`-18 m/s²`), aceleração/desaceleração, salto, corrida e detecção de `surfaceId`.
- **16.03 Perfis de Locomoção (`locomotion-profiles.ts`)**:
  - Perfis orientados a dados (`terrestrial`, `amphibious`, `aquatic`, `flying`, `hover`, `subterranean`) separados da anatomia e resolvidos por `resolveSpeciesLocomotionProfile(speciesNationalId, types)`.
- **16.04 Máquina de Estados e Física de Combate**:
  - Estados `grounded | airborne | swimming | hovering | landing | dodging | stunned`, janela de invulnerabilidade na esquiva (`triggerDodge`), empurrão físico (`applyKnockback`) sem tunelamento e suporte a ataque em movimento.
- **16.05 Integração Compartilhada (`three-host.component.ts`)**:
  - Jogador e Pokémon selvagens compartilham `stepCharacterLocomotion(...)` em `RapierPhysicsWorld3D`, com sincronização `world3dTo2d` para portais, baús, IA e HUD.

## 2. Verificação
- `npm run ci`: **PASS** (`content:validate` `0` issues, `eslint .`, `prettier --check`, `tsc`, `vitest run` `28` arquivos / `74` testes — incluindo `5/5` em `packages/physics-3d/src/index.spec.ts` com determinismo 30/60/120 FPS, ponte, rampa/platô, perfis e knockback contra parede — e `ng build`).
- `npx playwright test apps/desktop/e2e/aux16-3d-physics.spec.ts`: **PASS** (`1/1` em `34.4s`, `0` erros de console).
- Evidências visuais inspecionadas em `docs/reports/assets/aux-16/bulbasaur-bridge-dodge-attack.png` e `docs/reports/assets/aux-16/bulbasaur-plateau-ramp.png`.
