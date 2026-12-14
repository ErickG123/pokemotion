# SPEC-EXP-04 — Engine 2D, Animações e Sandbox Jogável

- **Fase**: EXP-04
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
- Colisão autoritativa AABB em `@pokemotion/game-domain` (separação de eixos X/Y para deslizamento suave em obstáculos, normalização diagonal, estado `idle`/`walk`/`attack`).
- Mapeador de 8 direções PMD (`s, se, e, ne, n, nw, w, sw` -> linhas 0..7) em `@pokemotion/game-engine`.
- `PhaserHostComponent` carregando spritesheets reais (`Idle-Anim.png`, `Walk-Anim.png`) e `AnimData.xml` do starter selecionado, com y-sort pelos pés, sombra, pixel-snapping, câmera follow e sandbox com obstáculos originais + toggle de debug (`F3`).

## 2. Critérios de Aceite
- Jogar com qualquer um dos 5 starters no sandbox.
- Mover nas 8 direções com velocidade diagonal normalizada, parar em `Idle`, sem atravessar obstáculos.
- Testes unitários de colisão, normalização diagonal e ticks com delta variável.
- Playwright E2E valida movimentação e HUD sem erros de console.
