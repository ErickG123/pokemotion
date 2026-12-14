# AUX-03 — Relatório da Animation Engine
- **Data**: 2026-12-14 | **Estado**: **PASS**
- `AnimationPriorityController` (`packages/game-engine/src/animation-engine.ts`) garante hierarquia `faint > stunned > hurt > special_attack > basic_attack > dodge > interact > run > walk > idle`.
- Validado em `packages/game-engine/src/animation-engine.spec.ts` (2/2) e integrado em `PhaserHostComponent`.
