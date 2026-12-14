# SPEC-AUX-14 — Modelos 3D, Anatomia, Sockets e Sincronizacao de Animacao

## 1. Contrato de Modelos e Anatomia (`packages/renderer-3d`)
- `PokemonModelProfile3D`: `speciesId`, `anatomy` (`quadruped | biped | winged | serpent | aquatic | orb`), `targetHeight` proporcional por especie/estagio evolutivo, `colliderRadius`, `colliderHalfHeight`, `canWalk`, `canFly`, `canSwim`, `baseElevationY`, `frontAxisSign`.
- `resolveSemanticSockets()`: busca ossos reais por hierarquia/nome (`mouth`, `bulb`, `tail`, `body`) com fallback local explicito.
- `resolveSemanticAnimationMap()`: mapeia clipes GLB reais sem reutilizar clipes incompativeis (ex.: `Chariard_dizzy` mapeado apenas para `hurt`, nunca `idle`).

## 2. Maquina de Locomocao & Root Motion (`locomotion-sync.ts`)
- `LocomotionAnimationController3D`: diferencia `requestedSpeed` de `effectiveSpeed` pos-colisao com histerese (`WALK_ENTER_SPEED = 0.28`, `WALK_EXIT_SPEED = 0.14`, `BLOCKED_GRACE_MS = 110`).
- `mixer.timeScale` sincronizado em `[0.65, 1.85]` com a velocidade fisica real.
- `neutralizeRootMotionXZ()`: mantem a fisica (`FixedStepExplorerSimulation` + `RapierPhysicsWorld3D`) como autoridade unica de posicao.
- `slerpYaw()`: rotacao suave pelo menor arco, travada durante `isAttackLocked()`.
