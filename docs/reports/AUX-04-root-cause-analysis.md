# AUX-04.00 — Análise de Causa Raiz (Root Cause Analysis)

1. **Main-thread contention (`VisionRuntimeService`)**:
   - *Causa*: `HandLandmarker.detectForVideo` rodava na main thread dentro de `requestAnimationFrame` sem Web Worker e sem `requestVideoFrameCallback`.
   - *Correção*: Isolar inferência em `vision.worker.ts` (transferindo `ImageBitmap` zero-copy com `bitmap.close()` e fallback explícito para main thread caso o runtime não suporte Worker/OffscreenCanvas), com controle de concorrência `inFlight` (máximo 1 inferência ativa, fila `latest-only`, timestamps estritamente crescentes).
2. **Direção travada dos selvagens (`packages/game-domain/src/ecosystem.ts`)**:
   - *Causa*: `directionFromDelta(nextX - entity.x, nextY - entity.y)` usava limiar `> 4` em um passo de `0.016s` (`~1.0 px`), sempre falhando e retornando `fallback` (`'s'`).
   - *Correção*: Calcular direção a partir do vetor de velocidade normalizado (`vx`, `vy`) com histerese angular e adicionar `wander` natural com destino persistente e pausas aleatórias determinísticas (`SeededRng`).
3. **Animação de ataque e bloqueio (`PhaserHostComponent`)**:
   - *Causa*: `PhaserHostComponent` não carregava `Attack-Anim.png` nem usava deslocamento real para alternar `Idle`/`Walk`.
   - *Correção*: Verificar deslocamento efetivo (`Math.hypot(actualDx, actualDy) > 0.15`) antes de tocar `Walk`, e tocar `Attack` quando `animCtrl.getState()` for `basic_attack`/`special_attack` (com `ignoreIfPlaying = true` no Phaser `play(key, true)`).
4. **Atualizações excessivas de Angular Signals**:
   - *Causa*: `VisionRuntimeService` atualizava `overlaySignal` a cada frame de inferência.
   - *Correção*: Separar `latestVisionIntent` (lido pelo Phaser a 60Hz sem Signals) da atualização de UI (`overlaySignal` limitado a ~15Hz quando preview aberto).
