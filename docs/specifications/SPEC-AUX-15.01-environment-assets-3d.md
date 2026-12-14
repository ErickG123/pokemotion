# SPEC-AUX-15.01 — Environment Asset Acquisition, Runtime Integration & Visual Overhaul 3D

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-15, AUX-17

## 1. Escopo e Objetivo
Substituir primitivas geométricas provisórias (cones, esferas, dodecaedros e caixas) no cenário 3D por modelos ambientais reais CC0 importados de forma reprodutível, normalizados pelo ponto de apoio (`groundAnchor = min.y === 0`), registrados em manifest versionado e acompanhados de materiais de terreno com textura de superfície.

## 2. Fontes Autorizadas e Licenças
- **KayKit Medieval Hexagon Pack 1.0** (`https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0`, Licença `CC0-1.0`): árvores (`tree_single_A/B`, `trees_A_small/medium`), rochas (`rock_single_A/B/C`), casas (`building_home_A/B_green`, `building_well_green`), pontes (`building_bridge_A/B`), cercas (`fence_wood_straight`, `fence_stone_straight`) e textura `hexagons_medieval.png`.
- **KayKit Dungeon Remastered 1.0** (`https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0`, Licença `CC0-1.0`): baús (`chest.glb`, `chest_gold.glb`), barris (`barrel_large.gltf.glb`), caixas (`crates_stacked.gltf.glb`), pilares (`pillar.gltf.glb`), tochas (`torch_lit.gltf.glb`), escombros (`rubble_large.gltf.glb`), escadas (`stairs.gltf.glb`) e paredes (`wall.gltf.glb`).
- **Quaternius / Kenney**: fontes complementares documentadas (download direto via site/itch.io exige navegador quando sem mirror GitHub; não inventar pacotes ausentes).

## 3. Pipeline e Contratos
- **CLI Idempotente (`tools/environment-3d-importer.mjs`)**: baixa apenas arquivos ausentes, valida cabeçalho GLB/GLTF/PNG, calcula SHA-256 e gera `assets/3d/manifests/environment-models.manifest.json`.
- **Runtime Cache & Normalizer (`packages/renderer-3d/src/environment/environment-asset-cache.ts`)**: pré-carrega modelos da região antes de construir o cenário (`preloadEnvironmentModels3D()`), normaliza `Box3` para `min.y = 0` e escala alvo por categoria sem mascarar ausências.
- **Materiais de Terreno**: textura tileável procedural de detalhe (`CanvasTexture` com `RepeatWrapping` + `vertexColors: true`) e folhagem tematizada por bioma (floresta, deserto, neve).

## 4. Critérios de Aceite
1. Todos os modelos listados no manifest possuem arquivo válido no repositório e no build Angular (`apps/desktop/src/assets/3d/environment/`).
2. `buildWorld3D` instancia os modelos reais KayKit CC0 no gameplay normal (`floresta-verdejante`, `floresta-verdejante-25d-ref`, `deserto-dourado`, `vale-nevado`) com registro explícito de `KayKitCC0` vs `ProceduralFallback`.
3. Screenshots inspecionados em `docs/reports/assets/aux-15-01/` sem erros de console.
