# AUX-01 — Relatório de Sprites e Animações

- **Data**: 2026-12-14
- **Fonte**: `PMDCollab/SpriteCollab` (12 espécies: `0001, 0004, 0007, 0025, 0133` + `0010, 0016, 0019, 0043, 0054, 0074, 0092`).
- **Correções**:
  - `computeSpriteSheetGrid` calcula colunas/linhas pelas dimensões reais da imagem e `FrameWidth`/`FrameHeight` de cada animação (tratando diferenças como Pikachu `Walk 32x40` vs `Attack 80x80`).
  - `SpritePreviewComponent` usa `imageSmoothingEnabled = false` (nearest-neighbor) e durações reais de `AnimData.xml`.
  - Testes unitários em `packages/asset-engine/src/index.spec.ts` (3/3 passando).
