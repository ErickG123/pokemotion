# WORLD-03 — Handoff Técnico (World Engine V3)

- **Branch**: `experiment/3d-engine`
- **Status**: Concluído na branch experimental (sem merge para `main`).
- **Como rodar**:
  ```bash
  npm install
  node tools/assets-3d-importer.mjs --preset=starters-and-wilds --forms=regular
  npm run dev
  # Abrir http://localhost:4200 (Menu 3D V3) ou selecionar starter e alternar para "3D Exp."
  ```
- **Como validar tudo**:
  ```bash
  npm run ci
  node tools/world-studio-cli.mjs architecture:check
  node tools/world-studio-cli.mjs vfx:validate
  npx playwright test apps/desktop/e2e/world03-v3-validation.spec.ts
  ```
- **Documentação & Guias de Expansão**:
  - `docs/specifications/SPEC-WORLD-03-engine-v3.md`
  - `docs/adr/ADR-0006-world-engine-v3-architecture.md`
  - `docs/guides/world-creation-handbook.md`
  - `docs/guides/pokemon-3d-asset-animation-handbook.md`
  - `docs/guides/combat-vfx-handbook.md`
  - `docs/guides/biome-dungeon-handbook.md`
  - `docs/guides/asset-provisioning-handbook.md`
