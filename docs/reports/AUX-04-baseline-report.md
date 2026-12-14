# AUX-04.00 — Relatório de Baseline e Reprodução

- **Data**: 2026-12-14
- **Foco**: Estabilização da versão Web (`ng serve` e build de produção Angular).

## Cenários Auditados
1. **Exploração e combate sem webcam**: Estável em 60 FPS no navegador Chromium, porém com movimentação travada de Pokémon selvagens e direção estática.
2. **Exploração e combate com webcam / MediaPipe**: `VisionRuntimeService` executava `handLandmarker.detectForVideo` sincronamente na **main thread** dentro de `requestAnimationFrame`, disputando CPU com `Phaser` (`update`, `tweens`, `add.text`) e Angular Signals.
3. **Animações e direções de selvagens**: `directionFromDelta(nextX - entity.x, nextY - entity.y)` usava limiar de `4 px` sobre um deslocamento de ~`1 px` por tick (`60Hz`), impedindo mudança de direção durante caminhada/perseguição.
4. **Sombras e alinhamento**: `shadow` e `hpBar` usavam offsets fixos sem considerar `frameHeight` real e deslocamento efetivo.
