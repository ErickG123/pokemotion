# AUX-04 — Relatório de Movimentação dos Pokémon Selvagens
- **Data**: 2026-12-14 | **Estado**: **PASS**
- `directionFromVelocity` calcula direção pelo vetor de velocidade (`> 8 px/s`) em vez de delta de 1 tick; `wanderTargetX/Y` persistente com pausas de `1.6s` e `isMoving` baseado no deslocamento efetivo.
