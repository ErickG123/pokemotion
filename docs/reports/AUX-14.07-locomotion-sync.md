# AUX-14.07 — Sincronização Locomoção vs Física

- **Thresholds e Histerese**: `WALK_ENTER_SPEED = 0.28`, `WALK_EXIT_SPEED = 0.14`, `BLOCKED_GRACE_MS = 110`.
- **Bloqueio por obstáculo**: quando `requestedSpeed > 0.28` e `effectiveSpeed <= 0.14` por `>= 110 ms`, `LocomotionAnimationController3D` transiciona para `idle` (`transitionReason: 'blocked-by-obstacle'`).
- **Speed Matching**: `mixer.timeScale = clamp(effectiveSpeed / referenceWalkSpeed, 0.65, 1.85)`.
- **Orientação corporal**: `slerpYaw(currentYaw, facingRad, dtSec, 14)` interpola pelo menor arco sem sobrescrever direção durante `isAttackLocked(nowMs)`.
