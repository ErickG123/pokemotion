# AUX-04 — Relatório Final Consolidado

- **Data**: 2026-12-14
- **Estado**: **PARTIAL** (todas as causas-raiz de main-thread contention, direção travada dos selvagens, ausência de wander persistente, animação em bloqueio e Signals excessivos foram corrigidas e validadas em build produção Angular + 37 testes Vitest + 5 E2E Playwright; validação final com **webcam física real** permanece pendente em `AUX-04-manual-webcam-validation.md`).

| Problema | Causa Comprovada | Arquivos Envolvidos | Correção Implementada | Status |
|---|---|---|---|---|
| Travamento da webcam durante ataques | `detectForVideo` rodava sincronamente na main thread em `rAF` sem Worker/RVFC/backpressure | `vision-runtime.service.ts`, `vision.worker.ts`, `vision-worker.model.ts` | Isolamento em `vision.worker.ts` (`ImageBitmap` zero-copy), `requestVideoFrameCallback`, `inFlight <= 1`, throttle de Signals ~15Hz | **PASS** (arquitetura/build) / **NÃO VERIFICADO** (webcam física) |
| Movimentação pouco natural dos selvagens | `directionFromDelta` comparava delta de 1 tick (`~1px`) com `> 4px`; sem `wander` persistente | `packages/game-domain/src/ecosystem.ts`, `ecosystem.spec.ts` | `directionFromVelocity` + `wanderTargetX/Y` persistente + `isMoving` baseado em deslocamento efetivo | **PASS** (37/37 Vitest) |
| Animações estranhas / reinício | `walk` tocava quando bloqueado; faltava `isMoving` e hierarquia de ataque | `phaser-host.component.ts`, `ecosystem.ts` | `isMoving` real + `AnimationPriorityController` + `play(key, true)` | **PASS** |
| Sobreposição no HUD e sombras | `.hud-target-card` colidia com `.region-box`; sombra deslocada | `game-shell.component.scss`, `phaser-host.component.ts` | `.hud-target-card` movido para `top: 4.8rem; left: 0.75rem`; sombra `interpY - 2` | **PASS** (screenshot verificado) |
