# ADR-0004: Profundidade 2.5D Simulada em Phaser 2D sem Projecao Isometrica ou 3D

- **Status**: Accepted
- **Contexto**: Os sprites do PMDCollab utilizam perspectiva 3/4 com altura visual e sombras proprias, enquanto o renderer inicial do Pokemotion desenhava pisos planos 2D e aplicava `originY = 0.72` fixo em todos os sprites.
- **Decisao**: Manter o Phaser 2D com simulacao `FixedStepExplorerSimulation` em `1 tile = 32 px` logicos (`16x16 px` nativos em escala inteira `2x`, `pixelArt: true` / `nearest-neighbor`), simulando profundidade 2.5D via:
  1. `groundAnchor` unico por entidade (separando `footY`, `elevationPx` e `shadow`).
  2. `Y-sorting` deterministico baseado em `groundAnchor.y`.
  3. Faces frontais de paredes/penhascos/margens e sombras de contato nos tiles e props.
- **Consequencias**:
  - Preserva 100% da fisica 2D, colisao por grid, pathfinding A*, mira, VFX, webcam/Vision Worker e saves existentes.
  - Evita migracao para Three.js ou projecao isometrica, mantendo compatibilidade Web e Tauri WebView2.
