# AUX-19.1 — Relatório Final: Combat Runtime Integration, Damage, Hitboxes & VFX Correction

- **Branch**: `experiment/3d-engine`
- **Status**: **PASS (Web/Vitest/E2E PASS; Webcam física pendente)**
- **Data**: 2026-12-14

## 1. Resumo das Correções
- **Direcionamento & Mira (`three-host.component.ts`)**: Movimento passivo do mouse (`onPointerMove`) não sobrescreve mais `activeTarget`/`facing` em ataques por teclado ou webcam; clique explícito (`onPointerDown`) ativa mira por ponteiro com janela temporizada.
- **Cooldown & Deduplicação**: `gestureGate.evaluate(...)` e `combatDeduper.tryAccept(...)` são validados **antes** de consumir `basicCooldownUntilMs` / `specialCooldownUntilMs`.
- **Hitboxes 3D, Projéteis & Sockets (`three-host.component.ts`, `three-combat.utils.ts`, `combat-execution.ts`)**:
  - `melee`, `directional` e `area` agora resolvem alvos via `resolveSpatialTargets(..., map)` com checagem de parede (`isSegmentBlockedByWall`) e emitem efeitos a partir dos sockets reais (`resolveMoveEmissionSocket` -> `mouth`, `bulb`, `tail`, `body`).
  - `projectile` usa detecção contínua segmento-ponto (`pointToSegmentDistance`) e malha/VFX elemental (`resolveElementColorHex` + `VfxEngine3D` + anéis/feixes visuais).
- **Combate Bilateral**: Pokémon selvagens hostis atacam o jogador em alcance corpo a corpo, reduzindo `playerHp`, respeitando `playerInvulnUntilMs` na esquiva e disparando animação `hurt`.
- **HUD Contextual & Combat Inspector**: Barras de vida projetadas 3D -> tela sobre inimigos próximos (`.enemy-float-bar`), números flutuantes de dano/crítico/efetividade/derrota/XP (`.combat-float-msg`) e `Combat Inspector (F8)` no Developer Mode.

## 2. Evidências Executadas
- `npm run ci`: **PASS** (`40/40` arquivos, `101/101` testes Vitest, `eslint`, `prettier`, `tsc`, `ng build`).
- `npx playwright test apps/desktop/e2e/aux19-1-combat-3d.spec.ts`: **PASS** (`1/1` em `44.1s`, `0` erros de console).
- Evidências visuais inspecionadas em `docs/reports/assets/aux-19.1/`:
  - `01-initial-3d-exploration.png`
  - `02-squirtle-water-gun-hit.png` (`water_gun`, `Hits: 1`, `Dmg: 39 (54 -> 15)`, barra contextual reduzida)
  - `03-squirtle-tackle-hit.png` (`tackle`, `Hits: 1`, `Dmg: 15 (15 -> 0)`, `Squirtle HP 105/112`, `-24 CRIT!`, `DERROTADO!`, `+48 XP`)
