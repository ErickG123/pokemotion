# Relatório de Fase — EXP-04: Engine 2D, Animações e Sandbox Jogável

- **Fase**: EXP-04
- **Data**: 2026-12-14
- **Estado**: **PASS**

## 1. Entregas
- Colisão autoritativa AABB com deslizamento separado por eixo e normalização diagonal em `@pokemotion/game-domain`.
- Mapeador de 8 direções PMD (`PMD_DIRECTION_ROW`) e simulação fixed-step com obstáculos em `@pokemotion/game-engine`.
- `PhaserHostComponent` carregando spritesheets reais (`Idle-Anim.png`, `Walk-Anim.png`) e `AnimData.xml` do starter escolhido, com sombra, y-sort, pixel snapping, câmera follow e debug overlay (`F3`).

## 2. Evidências Reais
- `npm run ci`: **PASS** (13/13 testes Vitest + build Angular produção).
- `npm run test:e2e`: **3 passed** (`exp04-sandbox.spec.ts` seleciona Charmander e move no sandbox com teclado sem erros de console).
