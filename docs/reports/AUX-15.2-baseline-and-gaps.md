# AUX-15.2 — Auditoria de Baseline e Matriz de Lacunas Ambientais

- **Data**: 2026-12-14
- **Branch**: `experiment/3d-engine`

## 1. Achados da Auditoria (`world-3d-builder.ts` + `terrain-3d.ts`)
- **Terreno**: `PlaneGeometry` `2x` por tile com amostragem discreta `Math.floor(vx/vz)` produzia caminhos quadriculados e transições borradas.
- **Primitivas indevidas encontradas**:
  - `bridge`: `BoxGeometry(1, 0.06, 1)` + `railGeo` em vez de `bridge_a` (KayKit).
  - `cliff`: `BoxGeometry(1, 0.62, 1)` cinza em vez de `hill_a`/`rock_single_*`.
  - `house_wall`/`house_roof`: `BoxGeometry` + `ConeGeometry` em vez de `house_a`.
  - `flowers` (`ConeGeometry` vermelho), `mushrooms` (`CylinderGeometry`), `pebbles` (`DodecahedronGeometry`).
- **Lacuna de Bioma**: `Vale Nevado` (`snow_pine`) reutilizava árvores verdes sem diferenciação de neve nem formações glaciais dedicadas.

## 2. Expansão Planejada (CC0-1.0 KayKit GitHub)
- Adição de `14` novos modelos CC0 verificados ao `tools/environment-3d-importer.mjs` (totalizando `28` modelos ambientais CC0 + textura compartilhada): `trees_a_large`, `trees_b_medium`, `tree_cut_a`, `rock_single_c`, `rock_single_d`, `hill_a`, `mountain_a_grass`, `waterlily_a`, `waterplant_a`, `fence_wood`, `fence_stone`, `wall_dungeon`, `banner_green`, `table_medium`.
