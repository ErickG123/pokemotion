# ADR-0004: Pipeline de Tilesets, Escala Lógica e Autotiling (AUX-07)

## Status
Aceito (2026-12-14)

## Contexto
O tileset inicial `tileset-v1.png` (2,4 KB) usava poucos tiles geométricos e índices fixos em `FlorestaEcosystemScene`. Precisamos suportar o **PixelHole's Overworld Tileset** (16×16, distribuição local restrita quanto à republicação do pacote bruto) e referências técnicas do **PMDM** (24×24 dungeon, 47 máscaras blob) sem quebrar o build Web/Desktop offline.

## Decisão
1. **Formato próprio versionado (`environment-atlas.manifest.json`)**: desacopla mapeamentos semânticos (`ground`, `grass`, `path`, `shore`, `water`, `wall`, `tree`, `rock`, `bridge`, `shadow`, `decoration`) dos índices do atlas, evitando acoplamento rígido ao formato binário Tiled enquanto mantém compatibilidade de exportação de grid.
2. **Importação local idempotente + Fallback original coerente**: `tools/environment-importer.mjs` aceita o pacote PixelHole colocado localmente em `assets/environment/sources/pixelhole/` (ignorado no Git) e gera um atlas pixel art original 16×16/24×24 inspirado em PMD caso o pack privado não esteja presente, garantindo build 100% offline e sem violar termos de redistribuição.
3. **Unidade lógica e escala inteira**: cada célula lógica do mundo mantém `32×32 px` para física/colisão/alcance de combate (preservando `StepExplorerEntity`, A* e alcance de golpes), renderizando tiles 16×16 em escala inteira 2× (`nearest-neighbor`) e células de dungeon 24×24 em escala explícita sem interpolação borrada.
4. **Autotiling puro em `@pokemotion/world-engine`**: máscaras de 4 bits (16 estados) para caminhos/água/margens e 47 máscaras blob canônicas (8 vizinhos condicionados aos cardinais) para paredes de dungeon.
