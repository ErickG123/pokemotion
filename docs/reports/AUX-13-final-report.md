# AUX-13 — Relatório Final: Experimento Full 3D & Avaliação de Migração

**Branch**: `experiment/3d-engine` (origem `cbceee0` na `main`)
**Estado**: `PARTIAL / EXPERIMENTAL PASS` (Web 3D, GLBs reais Pokémon 3D API, Rapier3D, Three.Quarks e E2E PASS; Webcam física e WebView2 Desktop pendentes de validação em hardware)

## 1. Arquitetura, Desacoplamento e Dependências
- **Desacoplamento Phaser**: Auditoria comprovou que apenas `phaser-host.component.ts` e `phaser-spike.component.ts` importavam `phaser`; todos os `10` pacotes de domínio/motor já eram 100% agnósticos de renderer.
- **Dependências instaladas**: `three` (`^0.187.0`), `@dimforge/rapier3d-compat` (`^0.21.0`), `three.quarks` (`^0.18.0`), `@types/three` (`^0.187.0`).
- **Novos pacotes**:
  - `packages/physics-3d`: `RapierPhysicsWorld3D` (character controller, colisão estática por tile, ponte elevada, raycast de superfície `raycastSurfaceY`).
  - `packages/renderer-3d`: `glb-model-cache.ts` (`GLTFLoader` + `DRACOLoader` local `/assets/draco/` + `SkeletonUtils.clone()` + normalização `Box3.min.y = 0` + `unloadUnusedPokemonGlbs()`), `pokemon-rig-factory.ts` (fallback articulado), `world-3d-builder.ts` (biomas, vila, interiores e dungeons 3D), `vfx-3d-engine.ts` (`Three.Quarks` cobrindo 18 tipos), `CameraController3D` (câmera inclinada Mystery Dungeon + raycast de mira `screenToWorldXZ`).
- **Lazy Loading**: `<pm-three-host>` carregado via `@defer (when rendererMode() === '3d')` em `GameShellComponent`, mantendo o bundle inicial em `1.89 MB` (`434.72 kB` transferido) e chunk 3D sob demanda (`5.16 MB`).

## 2. Provisionamento Pokémon 3D API
- `node tools/assets-3d-importer.mjs --preset=starters-and-wilds --forms=regular,shiny`:
  - `92` requisitados (`46` espécies entre iniciais, evoluções e selvagens × `regular` e `shiny`).
  - **`80` GLBs provisionados localmente** (`16` com clipes de animação embutidos, ex.: Bulbasaur `0001` com 9 clipes; demais com animação procedural suave sobre o pivô normalizado).
  - `12` variantes `shiny` indisponíveis na API registradas em `assets/3d/manifests/pokemon-models.manifest.json`.
  - Modelos mantidos fora do Git via `.gitignore` (`assets/3d/pokemon/`, `apps/desktop/src/assets/3d/`, `apps/desktop/src/assets/draco/`).

## 3. Verificação Executada
- `npm run ci`: **PASS** (`content:validate` `0` issues, `eslint .`, `prettier --check`, `tsc`, `vitest run` `25` arquivos / `60` testes passando, `ng build` concluído).
- `npx playwright test apps/desktop/e2e/aux13-3d-engine.spec.ts`: **1/1 passed** (`27.8s`), zero erros de console; evidências reais em `docs/reports/assets/aux-13/` (`floresta-3d-bulbasaur-combat.png`, `vila-3d.png`, `dungeon-3d.png`) inspecionadas visualmente mostrando Bulbasaur, Oddish, Weedle, Caterpie e Spearow em GLB 3D real.

## 4. Comparação 2D/2.5D vs 3D & Recomendação Técnica
| Critério | Phaser 2D/2.5D (`main`) | Three.js + Rapier3D (`experiment/3d-engine`) |
| :--- | :--- | :--- |
| Ancoragem & Profundidade | Requer `SPECIES_FOOT_ORIGIN_Y` e Y-sorting manual | Contato natural via `Box3.min.y = 0` + raycast 3D + `PCFSoftShadowMap` |
| Animações | SpriteCollab 8 direções completas | GLBs reais excelentes quando animados (`Bulbasaur`), porém `64/80` GLBs da API são estáticos (`0` clipes) |
| Tamanho do Bundle | `1.89 MB` inicial | `+5.16 MB` lazy chunk + GLBs externos (`50–550 KB`/espécie) |
| Licenciamento | PMDCollab + Puny World CC0 | Modelos da Pokémon 3D API são IP de terceiros (`Restricted` para redistribuição pública) |

**Recomendação**: **Manter o modo 3D como experimental na branch `experiment/3d-engine`** (ou arquitetura híbrida opcional para usuário local), preservando `main` em Phaser 2.5D até que o usuário decida sobre licenciamento de modelos 3D e cobertura completa de animações.
