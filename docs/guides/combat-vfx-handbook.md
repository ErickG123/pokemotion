# Combat & VFX Handbook — PokéMotion V3

Guia para cadastrar golpes, estratégias espaciais 3D, interações ambientais, projéteis específicos e presets `three.quarks`.

## 1. Cadastro do Golpe e Estratégia Espacial

1. Adicione a definição em `content/moves/moves.json` e `packages/pokemon-domain/src/index.ts` com `strategy` (`melee` | `projectile` | `directional` | `area`), `rangePx`, `areaRadiusPx`, `cooldownMs`, `power`, `type` e `category` (`physical` | `special`).
2. O ponto de emissão anatômico é resolvido por `resolveMoveEmissionSocket(move)` (`mouth`, `bulb`, `tail`, `body`).
3. A autoridade de dano reside exclusivamente em `@pokemotion/battle-engine` (`applyMoveHit`, `resolveSpatialTargets`, `isSegmentBlockedByWall`) — **nunca no VFX**.

## 2. Interações Ambientais Controladas (`environmental-combat.ts`)

`evaluateEnvironmentalCombatInteraction(moveType, surfaceId)` aplica regras próprias e limitadas do PokéMotion:
- `electric` + `water`/`swamp` → `1.25x` dano (`CONDUTOR!`)
- `ice` + `water`/`snow`/`ice` → `1.15x` dano (`CONGELADO!`)
- `fire` + `grass` → `1.15x` dano (`CHAMUSCADO!`)
- `water` + `lava` → `1.20x` dano (`VAPOR!`)
- `ground` + `volcanic_rock` → `1.15x` dano (`TREMOR!`)

## 3. VFX 3D (`three.quarks`) e Projéteis Específicos

1. Cadastre o preset em `MOVE_VFX_PRESETS_3D` (`packages/renderer-3d/src/vfx/vfx-3d.model.ts`) — atualmente **28 golpes** e **18 tipos elementais** com `validateVfxPreset3D()`.
2. Vincule o estilo geométrico do projétil em `packages/renderer-3d/src/vfx/projectile-vfx-factory.ts` (`leaf_blade`, `bubble`, `water_jet`, `flame_orb`, `star_swift`, `rock_chunk`, `shadow_orb`, `ice_shard`, `electric_bolt`, `poison_needle`).
3. Valide via CLI e Vitest:
   ```bash
   node tools/world-studio-cli.mjs vfx:validate
   npx vitest run packages/battle-engine packages/renderer-3d/src/vfx/vfx-3d-engine.spec.ts
   ```
