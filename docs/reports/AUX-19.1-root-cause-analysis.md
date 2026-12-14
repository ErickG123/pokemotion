# AUX-19.1 — Análise de Causa Raiz (Root Cause Analysis) do Combate 3D

- **Data**: 2026-12-14
- **Branch**: `experiment/3d-engine`
- **Arquivos auditados**:
  - `apps/desktop/src/app/features/exploration/three-host.component.ts`
  - `apps/desktop/src/app/features/exploration/game-shell.component.html`
  - `apps/desktop/src/app/features/exploration/phaser-host.model.ts`
  - `packages/battle-engine/src/index.ts`
  - `packages/battle-engine/src/combat-execution.ts`
  - `packages/renderer-3d/src/vfx/vfx-3d-engine.ts`

## Causas Raiz Identificadas

1. **Sequestro da mira por `onPointerMove` (`three-host.component.ts:293-302, 558`)**:
   - `onPointerMove` grava `mouseWorldX` e `mouseWorldY` permanentemente ao menor movimento do ponteiro sobre o canvas.
   - `fireMove` usa `preferredMode: mouseWorldX !== undefined ? 'mouse' : activeTarget ? 'target' : 'facing'`. Assim, qualquer movimento prévio do mouse faz ataques por teclado (`Space`/`Q`/`E`) ou webcam dispararem na direção onde o cursor ficou parado, errando o alvo à frente do Pokémon.

2. **Ataques corpo a corpo e direcionais tratados como projétil 2D único (`three-host.component.ts:582-627`)**:
   - Golpes `melee` (`tackle`, `scratch`, `quick_attack`, `projectileSpeedPx: 0`) e `directional` (`water_gun`, `vine_whip`, `thunder_shock`) são enviados para `createProjectile` com `emissionOffsetPx = 14`.
   - Em curta distância (`< 14px`), o projétil nasce **atrás/além** do inimigo e não colide.
   - A colisão usa distância 2D fixa `<= 24` (`three-host.component.ts:627`), ignorando `move.strategy`, `move.areaRadiusPx` e volumes 3D.

3. **Cooldown consumido antes da validação (`three-host.component.ts:599-605, 551-553`)**:
   - `basicCooldownUntilMs` / `specialCooldownUntilMs` são atualizados antes de `fireMove`, que pode retornar cedo em `gestureGate.evaluate(...)` ou `combatDeduper.tryAccept(...)`, desperdiçando o cooldown sem executar o golpe.

4. **Pokémon selvagens não atacam o jogador (`three-host.component.ts:720-762`)**:
   - `stepWildEcosystemBatch` movimenta os selvagens até o jogador, mas não há resolução de ataque inimigo nem redução de `playerHp`, tornando o combate unilateral.

5. **Projéteis visuais genéricos, sockets não utilizados e ausência de feedback na HUD**:
   - Projéteis usam apenas uma esfera amarela (`SphereGeometry(0.16)`, `0xfacc15`), sem distinção elemental nem uso de `playerRig.attachments` (`mouth`, `tail`, `head`, `center`) para origem da emissão.
   - `GameShellComponent` não exibe barras de vida contextuais projetadas sobre os Pokémon hostis, nem números flutuantes de dano, efetividade, crítico ou Combat Inspector no Developer Mode.
