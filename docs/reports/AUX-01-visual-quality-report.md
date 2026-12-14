# AUX-01 — Relatório de Qualidade Visual

- **Data**: 2026-12-14
- **Screenshots Inspecionados**:
  - `docs/reports/screenshots/aux01-home.png`
  - `docs/reports/screenshots/aux01-starter-select.png`
  - `docs/reports/screenshots/aux01-floresta-verdejante.png`
  - `docs/reports/screenshots/aux01-sprite-inspector.png`

## Achados da Inspeção Visual
- **Seleção de Starter**: Todos os 5 starters renderizam personagens individuais animados em pixel art nítida, sem spritesheets completas, com portrait de Pikachu e painel de detalhes alinhado.
- **Floresta Verdejante**: Terreno pixel-art com grama, flores, caminho de terra, rocha e HUD de jogo bem contrastado. Durante a inspeção de `aux01-floresta-verdejante.png`, foi detectado leve deslocamento vertical da sombra sob o Pikachu em movimento (`interpY + 4`), corrigido imediatamente para `interpY - 2` em `PhaserHostComponent`.
- **Sprite Inspector**: Exibe frame individual recortado com bounding box ciano, ponto de origem âmbar, sombra, seletor de 8 direções e lista completa de animações de `AnimData.xml`.
