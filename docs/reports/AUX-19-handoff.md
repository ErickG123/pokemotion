# AUX-19 — Handoff Técnico: Combate Avançado 3D

## 1. API e Contratos
- `CombatExecutionController`, `CombatCommandDeduplicator`, `CombatEventLog`, `isSegmentBlockedByWall`, `resolveSpatialTargets`, `evaluateBossPhaseTransition` (`packages/battle-engine/src/combat-execution.ts`).

## 2. Próxima Etapa
- **AUX-20 (Pokémon 3D VFX Studio)**: schema versionado de VFX, presets distintos para os 18 tipos e golpes jogáveis (charge/cast/projectile/beam/impact/aura), orçamento/pooling no `VfxEngine3D` (`three.quarks`) e validação CLI/UI.
