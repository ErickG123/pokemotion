# Handoff Técnico AUX-07 → AUX-08 (Pokemon Battle & VFX Overhaul)

## 1. Contrato de Coordenadas, Escala e Unidade Lógica
- **Unidade lógica do mundo**: `32 × 32 px` por tile (`map.tileSize = 32`).
- **Tileset Overworld (`overworld-pmd-v2.png`)**: `16 × 16 px` nativos renderizados em escala inteira `2×` (`setScale(2)`), com `pixelArt: true` (nearest-neighbor).
- **Dungeon (`generateProceduralDungeon`)**: referência lógica `24 px` / `32 px` explícita sem interpolação borrada.
- **Zoom de câmera padrão**: `settings.cameraZoom` (`1.0` padrão sobre viewport lógico `640 × 360`).

## 2. Mapa de Camadas (`Depth`) em `FlorestaEcosystemScene`
| Camada | Depth |
| :--- | :--- |
| Terreno base (`grass`) | `0` |
| Decoração baixa (`flowers`, `tall_grass`) | `0.5` |
| Água animada (`48..51`) e margens (`32..47`) | `1` / `1.5` |
| Caminhos e pontes | `2` |
| Sombras, entidades e troncos (`player`, `wilds`, `treeTrunk`, `log`, `rock`) | `y` / `wy` (Y-sort pela posição dos pés) |
| Copas 2×2 de árvores (oclusão superior) | `wy + 48` |
| VFX de combate e projéteis | `py + 20` / `y + 30` |
| Floating text (`+XP`, `LEVEL UP!`) & Debug grid | `10000` / `9999` |

## 3. Âncoras, Emissores e Tempo
- **Spriter de Pokémon**: `origin(0.5, 0.8)` (pés alinhados ao chão e à sombra `ellipse(x, y - 2, ...)`).
- **Emissores de ataque**: centro de ataque a partir de `(px, py)` + deslocamento direcional (`24 px` para melee, origem `(px, py)` para projéteis).
- **Água**: troca de frame compartilhada a cada `260 ms` (`frames 48..51`), geometria fixa.
- **Preload**: `world-tiles` (`16×16`) e `vfx-library` (`32×32`) carregados em `preload()`; animações `vfx-row-0..11` registradas apenas em `create()`.

## 4. Benchmarks Baseline para Comparação no AUX-08
- **1366×768**: `60.9 FPS` (`P95 = 16.7 ms`)
- **1920×1080**: `60.8 FPS` (`P95 = 16.8 ms`)
- **Pendências**: validação interativa com webcam física e importação manual opcional do pack privado PixelHole em `assets/environment/sources/pixelhole/`.
