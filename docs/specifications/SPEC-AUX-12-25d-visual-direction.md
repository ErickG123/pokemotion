# SPEC-AUX-12 — Direcao Artistica 2.5D (3/4) e Profundidade Simulada

## 1. Convencao Visual 3/4 (2.5D Simulado)
- **Projecao**: 2D ortografica com aparencia de tres quartos (3/4) — superficies superiores visiveis junto com faces frontais de altura (`1 tile = 32 px` logicos).
- **Luz Dominante**: Superior-esquerda (`~315°`), gerando realces no topo/esquerda de copas, pedras e edificios, e sombras de contato projetadas imediatamente abaixo/sudeste da base (`groundAnchor`).
- **Proporcoes de Escala**:
  - Unidade logica de mundo: `32x32 px` (`16x16 px` nativo em escala inteira `2x`, `nearest-neighbor` obrigatorio).
  - Personagens PMDCollab (`24..40 px` nativo): escala `2x` (`48..80 px` visuais), com `groundAnchor` no ponto real de contato dos pes (`footY`), nunca em `originY = 0.72` fixo.
  - Arvores, paredes e pilares: escala inteira `2x` (evitar escalas fracionarias como `2.5x` que distorcem texels).
  - Portas/portais: altura minima visual `>= 32 px` compativel com o sprite do jogador.
- **Sombras e Profundidade**:
  - Sombra de contato de personagens terrestres alinhada exatamente em `(groundAnchor.x, groundAnchor.y)` com `depth = groundAnchor.y - 1`.
  - Entidades voadoras/flutuantes (`Zubat`, `Gastly`, etc.) usam `elevationPx > 0` visual separado da sombra fixa no chao.
  - Ordenacao (`Y-sorting`): `depth = groundAnchor.y` para entidades e props com oclusao frontal de copas/paredes (`depth = baseY + offset`).

## 2. Criterios de Aprovacao por Bioma
- **Floresta Verdejante / Vila Inicial / Clareira**: contraste nitido entre grama, caminhos autotiled, bordas de agua e arvores com copa/tronco; legibilidade imediata de inimigos e VFX de combate.
- **Deserto / Vale Nevado / Cratera Vulcanica / Pantano / Ruinas**: faces frontais/verticais coerentes em pedras, cactos, pinheiros e pilares; sombras de contato em todos os props verticais.
- **Interiores & Dungeons**: paredes com face frontal distinta do piso (`guild_wall`, `rock`, `ruin_pillar`), tapetes/escadas legiveis e zero mistura de grama verde atras de pedras de caverna.

## 3. Fora de Escopo nesta Fase (AUX-12.01)
- Correcao definitiva de `originY` por especie e offsets de `AnimData.xml` (escopo de `AUX-12.02`).
- Y-sorting multi-camada e oclusao por copa (escopo de `AUX-12.03`).
- Penhascos navegaveis com elevacao (escopo de `AUX-12.04`).
