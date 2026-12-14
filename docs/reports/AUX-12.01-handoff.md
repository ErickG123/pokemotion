# AUX-12.01 -> AUX-12.02 Handoff Tecnico

## 1. Parametros Fixados para Comparacao Continua
- **Regiao baseline (A)**: `floresta-verdejante` (`seed = 2002`, `32x22` tiles, `tileSize = 32`, `spawn = (8, 10)`).
- **Regiao candidata (B)**: `floresta-verdejante-25d-ref` (`seed = 2002`, mesma geometria logica + `sign`, `chest`, `ruin_pillar`, `stairs`, sombras de contato e arvores `2x`).
- **Resolucao & Camera**: `LOGICAL_WIDTH = 800`, `LOGICAL_HEIGHT = 450`, `cameraZoom = 1.0`, `Phaser.Scale.FIT`, `pixelArt: true`.
- **Evidencias de baseline salvas**: `docs/reports/assets/aux-12/01/` (`baseline-bulbasaur.png`, `baseline-pikachu.png`, `baseline-charmander-debug.png`, `candidate-ref-25d.png`).

## 2. Alvos Prioritarios para AUX-12.02 (Ancoragem, Pes e Sombras)
1. **Substituir `originY = 0.72` fixo em `resolveGroundAnchor()`** por ancora baseada no `footY` real (ou metadata por especie/frame do `AnimData.xml` / bounds do PNG), eliminando os gaps medidos:
   - `0025` Pikachu: `-8.32 px` (`bottomPad = 23 px`, `trueFootOriginY = 0.589`)
   - `0004` Charmander: `-3.80 px` (`bottomPad = 14 px`, `trueFootOriginY = 0.650`)
   - `0007` Squirtle: `-3.04 px` (`bottomPad = 11 px`, `trueFootOriginY = 0.656`)
   - `0001` Bulbasaur: `-2.80 px` (`bottomPad = 13 px`, `trueFootOriginY = 0.675`)
   - `0133` Eevee: `-2.04 px` (`bottomPad = 10 px`, `trueFootOriginY = 0.688`)
2. **Unificar offset da sombra** entre jogador (`interpY + 1`) e selvagens (`wy - 2`) para `groundAnchor.y` exato (`0 px` de divergencia).
3. **Diferenciar entidades voadoras/flutuantes** (`0041` Zubat, `0074` Geodude, `0092` Gastly) ao chamar `resolveGroundAnchor()` no `PhaserHostComponent`, mantendo a sombra no chao e aplicando `elevationPx` apenas ao sprite.
