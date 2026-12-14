# AUX-15.01 — Handoff Técnico: Assets Ambientais 3D

## 1. Contratos e Pipeline
- Importer idempotente: `node tools/environment-3d-importer.mjs` -> `assets/3d/environment/kaykit/` + `assets/3d/manifests/environment-models.manifest.json`.
- Sync para runtime Angular: `tools/sync-runtime-assets.mjs` copia `assets/3d/` para `apps/desktop/src/assets/3d/`.
- Cache runtime: `preloadEnvironmentModels3D()`, `hasEnvironmentModel3D(id)`, `cloneEnvironmentModel3D(id)`.

## 2. Próxima Etapa
- **AUX-18 (Advanced Pokémon AI & Navigation)**: navegação por superfícies/navgrid, prevenção de bloqueio, percepção, rotinas, grupos e replay determinístico.
