# AUX-14 — Relatorio Final: Pokemon 3D Asset & Animation Engine

**Branch**: `experiment/3d-engine`
**Estado**: `PASS (Web / Vitest / Playwright E2E)` | `PENDENTE FISICO (Webcam / Desktop WebView2)`

## 1. Entregas
- **14.01 Inventario e Identidade**: `tools/assets-3d-importer.mjs` provisionou `80` GLBs reais (`46` `regular`, `34` `shiny`, `12` shiny indisponiveis) com extracao de `animations`, `meshes`, `skins`, `materials`, `nodes` e `boneNames` em `assets/3d/manifests/pokemon-models.manifest.json`.
- **14.02-14.03 Normalizacao, Anatomia e Sockets**: `packages/renderer-3d/src/models/pokemon-model-profile.ts` + `glb-model-cache.ts` (`DRACOLoader` local + `SkeletonUtils.clone()` + `Box3.min.y = 0` + `SRGBColorSpace` + `resolveSemanticSockets`).
- **14.04-14.05 Animacao e Fallback**: `resolveSemanticAnimationMap` + animacao procedural com limites de articulacao para GLBs estaticos.
- **14.06 Evolucao ao Vivo e Testes**: `ThreeHostComponent` realiza troca ao vivo de especie ao evoluir (`Bulbasaur -> Ivysaur`, `2.glb`) com particulas `Three.Quarks` e liberacao do rig anterior.

## 2. Evidencias
- Unitarios: `pokemon-model-profile.spec.ts` (`4` testes) e `locomotion-sync.spec.ts` (`3` testes).
- E2E Playwright: `aux14-3d-models-animations.spec.ts` validando Charmander (`4.glb`), Pikachu (`25.glb`) e evolucao ao vivo Bulbasaur -> Ivysaur (`2.glb`) com `0` erros de console. Screenshots em `docs/reports/assets/aux-14/`.
