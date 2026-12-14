# SPEC-AUX-07 — Environment & World Visual Overhaul

## 1. Escopo
Evolução visual dos ambientes de exploração e dungeons do PokéMotion, substituindo o tileset geométrico básico (`tileset-v1.png`) por um pipeline de tilesets pixel art inspirado em Pokémon Mystery Dungeon, com suporte prioritário ao **PixelHole's Overworld Tileset** (importação local idempotente) e complemento/fallback original licenciado, autotiling orientado a dados, profundidade por Y-sort, água animada com fase estável e perfis de bioma/dungeon.

## 2. Requisitos Rastreáveis
| ID | Requisito | Critério Verificável |
| :--- | :--- | :--- |
| AUX-07-R01 | Manifesto de fontes e licenças (`sources-manifest.json`) | Registra ID, autor, URL, versão, hash SHA-256, licença e restrições de redistribuição |
| AUX-07-R02 | Pipeline de provisionamento (`environment:import`, `environment:build`, `environment:validate`) | Importa pack local PixelHole quando presente ou gera atlas PMD-style original determinístico; rejeita path traversal |
| AUX-07-R03 | Contrato de escala e unidade lógica | Overworld 16×16 nativo (escala inteira 2× = 32 px lógicos por tile); Dungeon 24×24; nearest-neighbor sem deformação |
| AUX-07-R04 | Autotiling orientado a dados | Máscaras cardinais (4-bit / 16 estados) para caminhos/água/margens e 47 máscaras blob (8 vizinhos condicionados) para paredes de dungeon |
| AUX-07-R05 | Conectividade e flood fill | Validação determinística em 20+ seeds por perfil garantindo spawn, portais, NPCs e saídas alcançáveis |
| AUX-07-R06 | Vertical slice — Floresta Verdejante | Clareira inicial, caminhos orgânicos com curvas, rio contínuo com margens, ponte com guarda-corpo, árvores multi-tile com copa/oclusão e tronco sólido |
| AUX-07-R07 | Profundidade, colisão por footprint e água animada | Camadas ordenadas por Y dos pés; água em 4 frames sem oscilação de escala; hitbox de árvore apenas no tronco |
| AUX-07-R08 | 5 Biomas/Regiões + Dungeon 3 andares | Vila Inicial, Floresta Verdejante, Clareira dos Ventos, Rio Cristalino, Caverna Rochosa e dungeon Caverna Musgosa com perfil visual próprio |
| AUX-07-R09 | Preservação de webcam, combate, saves e Web/Desktop | Zero regressão em Vision Worker, ataques, saves existentes, Vitest e Playwright |
