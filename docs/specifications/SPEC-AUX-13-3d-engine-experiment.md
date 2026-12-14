# SPEC-AUX-13 — PokéMotion 3D Experimental Engine (Three.js + Rapier3D + Three.Quarks + Pokémon 3D API)

## 1. Escopo
- Isolar o experimento 3D na branch `experiment/3d-engine` a partir do commit `cbceee0` (`main` preservada intacta com Phaser 2D/2.5D).
- Reaproveitar 100% dos pacotes de domínio (`@pokemotion/contracts`, `@pokemotion/game-domain`, `@pokemotion/pokemon-domain`, `@pokemotion/world-engine`, `@pokemotion/battle-engine`, `@pokemotion/input-engine`, `@pokemotion/vision-engine`, `@pokemotion/gesture-engine`, `@pokemotion/content-engine`).
- Adicionar `packages/physics-3d` (`@dimforge/rapier3d-compat`) e `packages/renderer-3d` (`three`, `three.quarks`, `GLTFLoader` + `DRACOLoader` local + `SkeletonUtils`).
- Provisionar modelos GLB reais da `Pokemon-3D-api/assets` via `tools/assets-3d-importer.mjs` (`regular` + `shiny`) com cache sob demanda, normalização automática de escala/contato (`Box3.min.y = 0`) e descarregamento de não utilizados (`unloadUnusedPokemonGlbs()`).
- Disponibilizar alternância `2D Phaser` ↔ `3D Exp.` no `GameShellComponent` via `@defer` (mantendo bundle inicial em `1.89 MB`) e namespace de save isolado (`pokemotion_save_3d_exp_v1`).

## 2. Restrições de Licenciamento e Isolamento
- Modelos GLB baixados da Pokémon 3D API permanecem em `assets/3d/pokemon/` e `apps/desktop/src/assets/3d/` (ambos no `.gitignore`) exclusivamente para uso experimental autorizado pelo usuário, sem redistribuição pública no Git.
- Nenhum merge automático para `main`.
