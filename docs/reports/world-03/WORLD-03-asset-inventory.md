# WORLD-03.01 — Inventário, Integridade, Cobertura e Licenças de Assets 3D (Baseline)

- **Branch**: `experiment/3d-engine`
- **Data**: 2026-12-14

## 1. Inventário por Categoria e Estágio (1..9)

Estágios: `1. Descoberto` → `2. Baixado` → `3. Extraído` → `4. Processado` → `5. Registrado` → `6. Carregável` → `7. Instanciado` → `8. Visualmente validado` → `9. Funcionalmente validado`.

| Categoria | Fonte | Licença | Qtde no Disco | Qtde no Manifest | Qtde Instanciada no Gameplay | Estágio Atual |
|---|---|---|---|---|---|---|
| **Pokémon GLB (regular)** | `Pokemon-3D-api/assets` (`models/opt/regular`) | IP Pokémon (uso experimental local autorizado pelo usuário; não redistribuir) | `46` | `46` regular (`80` total c/ shiny em manifest anterior) | Dinâmico (starters + selvagens) | `9` (starters/selvagens principais); `6` (demais) |
| **Ambiente KayKit Nature (GLTF+BIN+PNG)** | `KayKit-Medieval-Hexagon-Pack-1.0` | `CC0-1.0` | `15` modelos + `1` textura | `16` entradas | `11` usados (`tree_single_a/b`, `trees_a_large`, `trees_b_medium`, `trees_small`, `tree_cut_a`, `rock_single_a..d`, `hill_a`, `waterlily_a`); `2` sem consumidor (`mountain_a_grass`, `waterplant_a`) | `8` (usados) / `6` (sem consumidor) |
| **Ambiente KayKit Buildings (GLTF+BIN+PNG)** | `KayKit-Medieval-Hexagon-Pack-1.0` | `CC0-1.0` | `4` modelos | `4` entradas | `2` usados (`house_a`, `bridge_a`); `2` sem consumidor (`fence_wood`, `fence_stone`) | `8` (usados) / `6` (sem consumidor) |
| **Ambiente KayKit Dungeon (GLB)** | `KayKit-Dungeon-Remastered-1.0` | `CC0-1.0` | `10` modelos | `10` entradas | `5` usados (`chest`, `chest_gold`, `pillar`, `torch_lit`, `wall_dungeon`); `5` sem consumidor (`barrel_large`, `crates_stacked`, `rubble_large`, `banner_green`, `table_medium`) | `8` (usados) / `6` (sem consumidor) |
| **Decodificador DRACO** | `three/examples/jsm/libs/draco/gltf` | `Apache-2.0` | Sincronizado no build | N/A | Carregado em `glb-model-cache.ts` | `9` |
| **VFX Runtime (`three.quarks`)** | `three.quarks@^0.18.0` | `MIT` | `18` elementais + `11` golpes | `vfx-3d.model.ts` | `VfxEngine3D` | `8` (limitado a 11 golpes; falta expansão >=25 + ambientais) |

## 2. Auditoria de Integridade (WORLD-03.01.02)

- **46/46 GLBs Pokémon regular**: cabeçalho binário `glTF` válido, `0` arquivos vazios, `0` respostas HTML, `0` ponteiros Git LFS, tamanho máximo `529 KB` (`1.glb`).
- **Extensões glTF detectadas**: `EXT_texture_webp` (46/46), `KHR_draco_mesh_compression` (46/46), `KHR_materials_specular` (1/46).
- **Rotações de raiz anômalas (+90° X)**: `25.glb` (Pikachu) e `15.glb` (Beedrill) — compensadas em `ANATOMICAL_SPECIES_PROFILES`. Alerta encontrado: `13.glb` (Weedle) tem nó raiz `-90° X` padrão, logo `pitchCorrectionRad: -Math.PI / 2` em `ANATOMICAL_SPECIES_PROFILES[13]` precisa ser removido para não inclinar o modelo.
- **Clipes embutidos nos 46 GLBs regular**: `13/46` possuem clipes embutidos (`1`: 9 clipes; `6`: `Chariard_dizzy`; `15`: `ArmatureAction.001`; `25`: `Impactrueno`; `41`: `Take 001`; `133, 134, 135, 136, 196, 197, 470, 471`: `Armature|ArmatureAction`). Os demais `33/46` são estáticos e dependem de animação procedural anatomicamente restrita.
- **29/29 entradas KayKit CC0**: todos os `.gltf`, `.bin`, `.glb` e `.png` validados com cabeçalhos e SHA-256 íntegros em `assets/3d/manifests/environment-models.manifest.json`.

## 3. Matriz de Cobertura Ambiental por Categoria (WORLD-03.01.06 — Baseline)

| Categoria | Modelos Distintos (Baseline) | Origem Real | Status Baseline | Plano WORLD-03 |
|---|---|---|---|---|
| Árvores | `4` (`tree_single_a/b`, `trees_a_large`, `trees_b_medium`) | KayKit CC0 | Coberto | Integrar instancing + adicionar variantes de bioma |
| Pinheiros / Árvores Nevadas | `0` distintos (tintagem em árvore genérica) | Recoloração | Lacuna | Adicionar árvores nevadas/pinheiros dedicados ou geometria estilizada + material compartilhado |
| Arbustos | `1` (`trees_small`) | KayKit CC0 | Parcial | Combinar com folhagem/arbustos modulares e berries |
| Flores / Samambaias / Cogumelos | `0` modelos 3D distintos (`flower_clump` ignorado; `mushroom` usava toco!) | Lacuna | **Ausente** | Criar geometrias estilizadas dedicadas (flores/cogumelos/samambaias/berries) com `InstancedMesh` e/ou novos assets CC0 |
| Rochas / Penhascos / Montanhas | `6` (`rock_single_a..d`, `hill_a`, `mountain_a_grass`) | KayKit CC0 | Coberto (`mountain_a_grass` sem consumidor!) | Conectar `mountain_a_grass` e `hill_a` nos limites naturais e relevo |
| Troncos | `1` (`tree_cut_a`) | KayKit CC0 | `log` invisível no builder! | Renderizar `tree_cut_a` / tronco caído para todos os `log` |
| Cactos / Palmeiras | `0` modelos distintos (`cactus` era cilindro verde!) | Primitiva | **Ausente** | Construir cactos articulados / palmeiras estilizadas ou importar CC0 |
| Cristais / Formações de Gelo | `0` modelos distintos (octaedro primitivo) | Primitiva | Parcial | Criar aglomerados cristalinos multi-faceta com shader/material compartilhado |
| Pontes / Construções / Ruínas | `3` (`bridge_a`, `house_a`, `pillar`) | KayKit CC0 | Parcial (`house_wall` caía em cubos) | Eliminar cubos de casa; integrar `fence_wood`, `fence_stone`, `banner_green`, `rubble_large`, `wall_dungeon` |
| Paredes / Pisos / Escadas / Portas | `1` (`wall_dungeon`) | KayKit CC0 | Parcial | Usar `wall_dungeon` em dungeons + portais/escadas/portas estilizadas |
| Baús / Placas / Mesas / Barris / Caixas | `5` (`chest`, `chest_gold`, `table_medium`, `barrel_large`, `crates_stacked`) | KayKit CC0 | `3` sem consumidor (`table_medium`, `barrel_large`, `crates_stacked`)! | Integrar todos em Vila, Interiores e Dungeons + placa detalhada interativa |
| Berries / Recursos Coletáveis | `0` | Ausente | **Ausente** | Adicionar arbustos de berries, cristais coletáveis e recursos de bioma interativos |
