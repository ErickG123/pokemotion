# AUX-16 — Handoff Técnico: Física e Locomoção 3D

## 1. Contratos e APIs
- `RapierPhysicsWorld3D` (`packages/physics-3d/src/index.ts`):
  - `advanceFixed(dtSec, onFixedStep)` — acumulador determinístico `1/60s`.
  - `stepCharacterLocomotion(id, CharacterIntent3D, dtSec)` — retorna `PhysicsBodyState3D` (`x, y, z, vx, vy, vz, grounded, surfaceId, locomotionState, groundAnchorY, visualPivotY, eyeHeight, invulnerable, speed`).
  - `triggerDodge(id, dirX, dirZ)`, `applyKnockback(id, impulseX, impulseZ, durationSec)`, `applyStun(id, durationSec)`.
  - `getCharacterDebugSnapshot(id)` — dados para overlay de debug.
- `resolveSpeciesLocomotionProfile(speciesNationalId, types)` (`packages/physics-3d/src/locomotion-profiles.ts`): mapeamento por espécie para `terrestrial | amphibious | aquatic | flying | hover | subterranean`.

## 2. Reprodução
- `npm run ci`
- `npx playwright test apps/desktop/e2e/aux16-3d-physics.spec.ts`

## 3. Próxima Etapa
- **AUX-17 (Advanced Camera & Cinematic Engine)**: consolidar perfis de câmera (ortográfica inclinada, combate/alvo, diálogo, evolução, fotografia), oclusão contextual de copas sem alterar material global, raycast centralizado e máquina de estados de câmera.
