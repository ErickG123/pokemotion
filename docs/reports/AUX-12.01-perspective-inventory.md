# AUX-12.01 — Inventario de Perspectiva, Ancoragem e Compatibilidade Artistica

## 1. Medicao de Ancoragem por Especie (Baseline `Idle-Anim.png`, `originY = 0.72`)
Medicao pixel a pixel nos arquivos reais em `apps/desktop/dist/desktop/browser/assets/sprites/spritecollab/`:

| Especie | `FrameWidth x FrameHeight` | `minY..maxY` opaco | Margem inferior transparente | `anchorY` (`0.72 * fh`) | Gap Pe vs Anchor (`maxY - anchorY`) | `originY` real do pe | Tipo |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `0001` Bulbasaur | `32x40` | `6..26` | `13 px` | `28.8 px` | `-2.80 px` (acima) | `0.675` | Terrestre |
| `0004` Charmander | `32x40` | `4..25` | `14 px` | `28.8 px` | `-3.80 px` (acima) | `0.650` | Terrestre |
| `0007` Squirtle | `32x32` | `3..20` | `11 px` | `23.0 px` | `-3.04 px` (acima) | `0.656` | Terrestre |
| `0025` Pikachu | `40x56` | `8..32` | `23 px` | `40.3 px` | `-8.32 px` (acima) | `0.589` | Terrestre |
| `0133` Eevee | `24x32` | `4..21` | `10 px` | `23.0 px` | `-2.04 px` (acima) | `0.688` | Terrestre |
| `0074` Geodude | `32x24` | `2..18` | `5 px` | `17.3 px` | `+0.72 px` | `0.792` | Flutuante |
| `0041` Zubat | `32x56` | `8..26` | `29 px` | `40.3 px` | `-14.32 px` (acima) | `0.482` | Voador |
| `0016` Pidgey | `24x40` | `10..26` | `13 px` | `28.8 px` | `-2.80 px` (acima) | `0.675` | Terrestre/Voador |

### Diagnostico das 5 Hipoteses
- **(a) Erro de ancoragem dos sprites ou sombra**: **CONFIRMADA**. `playerShadow` usa `(interpX, interpY + 1)` enquanto `wildVisuals` usa `(wx, wy - 2)` (divergencia de 3 px); alem disso, todos os selvagens recebem `'terrestrial'` em `resolveGroundAnchor()`, ignorando especies voadoras (`0041` Zubat).
- **(b) Margens transparentes e offsets incorretos**: **CONFIRMADA (CAUSA PRIMARIA)**. `resolveGroundAnchor()` fixa `originY = 0.72` para todas as especies, gerando flutuacao de `2.04 px` a `8.32 px` em especies terrestres (especialmente Pikachu com `23 px` de margem inferior).
- **(c) Incompatibilidade de perspectiva e proporcoes**: **CONFIRMADA**. Pisos PixelHole/originais sao estritamente planos (topo 2D), enquanto PMDCollab usa `3/4` com volume frontal; arvores usam escala fracionaria `2.5x` no baseline enquanto tiles usam `2x`.
- **(d) Desenho plano e ausencia de oclusao**: **CONFIRMADA**. Props sem sombra de contato no chao e falta de faces frontais de elevacao/penhasco.
- **(e) Camera/zoom exagerados**: **DESCARTADA como causa primaria** (`LOGICAL_WIDTH = 800`, `LOGICAL_HEIGHT = 450`, `cameraZoom = 1.0`, `Phaser.Scale.FIT` com `pixelArt: true` / `nearest-neighbor`).

## 2. Inventario de Compatibilidade Artistica por Conjunto
| Recurso / Conjunto | Fonte | Licenca | Projecao | Escala | Compatibilidade PMDCollab | Uso / Lacuna |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Grama, flores, agua, ponte, pedras | PixelHole local + `overworld-pmd-v2.png` | Uso local privado | Piso 2D plano / props 3/4 leves | `16x16` (`2x`) | Media-Alta (pisos ok; pedras/troncos ok apos remocao de fundo verde) | Falta face frontal de penhasco/margem profunda (`AUX-12.04`). |
| Arvores PixelHole | PixelHole local (`61..63`) | Uso local privado | 3/4 | `2.5x` (baseline) -> `2x` (ref) | Alta em `2x` | Escala `2.5x` no baseline causava texels nao-inteiros. |
| Cabanas, piso madeira, areia | Puny World (`punyworld-overworld-tileset.png`) | CC0 1.0 | 3/4 | `16x16` (`2x`) | Alta | Integrado em `vila-inicial`, `deserto-dourado`, `interior-*`. |
| Neve, gelo, lava, pantano, ruinas, baus, placas | Pokemotion Original Env v3 | Original do projeto | 3/4 simplificado | `16x16` (`2x`) | Media-Alta | Adicionadas sombras de contato na variante `floresta-verdejante-25d-ref`. |
| Sprites & Retratos Pokemon | PMDCollab/SpriteCollab | CC BY-NC (atribuicao no manifest) | 3/4 oficial PMD | `24..40 px` (`2x`) | Referencia principal | Requer `originY` por especie/frame (`AUX-12.02`). |
| VFX de Combate | `vfx-combat-24x6.png` | Original do projeto | 2D/3/4 | `24x24` (`2x`) | Alta | Manter alinhamento ao alvo (`AUX-12.06`). |
| `PMDCollab/RawAsset` | GitHub `PMDCollab/RawAsset` | Mista / inclui rips comerciais | 3/4 PMD | `24x24` DTEF | N/A | **Excluido do build** (`Restricted`). |
| `The Pixel Nook` / `Anokolisa` | itch.io | Free tier (download manual) | 3/4 | `16x16` | Candidato | `PendingDownload` (nao fabricado). |

## 3. Matriz de Cobertura por Bioma (Resumo)
- **Floresta / Vila / Clareira / Rio**: PixelHole + Puny World CC0; lacuna = elevacao/penhascos e oclusao de copa (`AUX-12.03/04`).
- **Deserto / Vale Nevado / Cratera / Pantano / Ruinas**: Puny World CC0 + Original Env v3; lacuna = faces frontais de parede e iluminacao atmosferica (`AUX-12.04/05`).
- **Interiores (`interior-*`) & Dungeons (`dungeon_1..3`)**: Puny World CC0 + Original Env v3; lacuna = autotiling 3/4 de parede de dungeon (`AUX-12.04/07`).
