# AUX-04.00 — Relatório de Reprodução dos Bugs

| Bug Relatado | Reprodução / Condição | Diferenciação Técnica |
|---|---|---|
| Travamento da captura/reconhecimento durante ataques | Ataques na main thread criam `Text` + `Tween` + `Sprite` VFX no mesmo frame em que `detectForVideo` roda sincronamente em `rAF`. | Não é congelamento físico da câmera; é **bloqueio da main thread + ausência de Worker/backpressure dedicado** e ausência de `requestVideoFrameCallback`. |
| Movimentação pouco natural dos selvagens | Selvagens ficam parados em `idle` fora do raio do jogador e nunca mudam de direção ao perseguir. | `stepWildPokemonAi` não possuía estado `wander` com destino persistente e `directionFromDelta` comparava delta de 1 tick (`~1px`) com limiar `> 4px`. |
| Animações estranhas e sombras deslocadas | `walk` tocava mesmo quando bloqueado contra obstáculo; `Attack-Anim.png` não era usado no jogador; `hpBg` e sombras não respeitavam `frameHeight`. | Falta de verificação de deslocamento real (`movedDist`) e separação de `AnimationPriorityController` com sprite de ataque. |
