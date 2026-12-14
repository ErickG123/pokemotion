# SPEC-AUX-15.2 — Advanced 3D World Generation, Biome Architecture & Visual Quality Overhaul

- **Fase**: `AUX-15.2` (`AUX-15.02`)
- **Branch**: `experiment/3d-engine`
- **Status**: `ACTIVE`

## 1. Diagnóstico da Causa Raiz (Auditoria)
1. `world-3d-builder.ts` usava `PlaneGeometry` com apenas `2` vértices por tile e `Math.floor(vx), Math.floor(vz)` na coloração de vértices, gerando caminhos quadriculados e transições borradas.
2. `bridge`, `cliff`, `house_wall`/`house_roof`, `sign`, `flowers`, `mushrooms` e `pebbles` usavam primitivas (`BoxGeometry`, `ConeGeometry`, `CylinderGeometry`, `DodecahedronGeometry`) em vez dos modelos KayKit CC0 já disponíveis ou importáveis.
3. `snow_pine` (Vale Nevado) usava exatamente as mesmas árvores verdes da Floresta Verdejante sem cobertura de neve nem variação de bioma.

## 2. Requisitos Funcionais
- **RF-01 (Expansão CC0)**: Importar e validar no `environment-models.manifest.json` novos modelos KayKit CC0 (árvores grandes/médias, tocos cortados, colinas, montanhas, rochas C/D, plantas aquáticas, vitórias-régias, cercas de madeira/pedra, paredes/estandartes de dungeon).
- **RF-02 (Terreno & Transições Suaves)**: Aumentar a densidade da malha do terreno (`3x` por tile), suavizar transições de caminho/grama/areia/neve com blend bilinear + ruído determinístico multi-oitava (sem bordas quadriculadas) e gerar variação natural de relevo preservando `sampleTerrain3D` compartilhado com o Rapier3D.
- **RF-03 (Substituição de Primitivas por Modelos CC0 & Identidade de Bioma)**:
  - `bridge` -> usar `bridge_a` (KayKit) com alinhamento automático ao eixo da travessia.
  - `house_wall` / `house_roof` -> usar `house_a` nos pontos de construção da Vila Inicial.
  - `cliff` -> usar `hill_a` / `rock_single_c` / `rock_single_d` (KayKit) com variação de escala natural, eliminando cubos `BoxGeometry` crus.
  - `snow_pine` -> adicionar variante nevada limpa sobre os modelos de pinheiro/árvore no Vale Nevado + cristais translúcidos.
  - `water` -> adicionar `waterlily_a` e `waterplant_a` nas margens.
  - `fence` / `dungeon` -> usar `fence_wood`, `fence_stone`, `wall_dungeon`, `pillar`, `torch_lit`, `banner_green`.
- **RF-04 (Iluminação, Sombras & Ferramenta de Inspeção)**:
  - Sombras suaves equilibradas (`PCFSoftShadowMap`, bias calibrado) e `World Generation Inspector` no Developer Mode (`F8` / `Observatory`).
