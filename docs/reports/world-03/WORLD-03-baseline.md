# WORLD-03.00.03 — Baseline Funcional e Visual (AS-IS)

- **Branch**: `experiment/3d-engine`
- **Data**: 2026-12-14
- **Seed padrão**: `2002` | **Resolução**: `1366x768` | **Preset**: `high` | **Webcam**: `desligada (teclado ativo)`

## 1. Checks Executados na Baseline (Antes de Qualquer Alteração de Código da Engine)

| Check | Comando | Status | Evidência |
|---|---|---|---|
| Content Validate | `npm run content:validate` | **PASS** | `0` issues (`20` moves, `5` biomes, `5` regions, `1` dungeon) |
| Vitest Unit | `npm run test` | **PASS** | `41/41` arquivos, `104/104` testes (`2.48s`) |
| TypeScript Strict | `npm run typecheck` | **PASS** | `0` erros em packages + desktop |
| Rust Cargo Test | `cargo test` (`apps/desktop/src-tauri`) | **PASS** | `9/9` testes Rust |
| World Studio CLI | `node tools/world-studio-cli.mjs report-export` | **PASS** | `29` env models, `7/46` pokemon models |
| Playwright Baseline | `npx playwright test apps/desktop/e2e/world03-baseline.spec.ts` | **CAPTURED (8 screenshots)** | `0` 404s em `/assets/3d/`; erros 404 apenas de sprites 2D quando Phaser inicia antes do toggle 3D |

## 2. Problemas Reproduzíveis Confirmados Visualmente na Baseline

1. **Floresta Verdejante (`docs/reports/assets/world-03/baseline/starter-bulbasaur-floresta.png`)**:
   - Interseção central em cruz `+` borrada sobre plano verde quase uniforme; ausência de flores, cogumelos, bordas orgânicas e composição de clareira.
2. **Vale Nevado (`docs/reports/assets/world-03/baseline/region-vale-nevado.png`)**:
   - Manchas azuis borradas sobre o chão branco; placa feita de 2 blocos marrons primitivos; cristal feito de 1 octaedro primitivo; árvores verdes escuras sem cobertura de neve convincente; Pokémon de floresta (`Oddish`, `Spearow`) aparecendo no bioma nevado.
3. **Dungeon 1F (`docs/reports/assets/world-03/baseline/region-dungeon-1.png`)**:
   - Paredes compostas por pilhas de rochas genéricas em vez de paredes modulares (`wall_dungeon`), ausência de tochas, pilares, barris, salas semânticas ou corredores estruturados; `Weedle` (`13.glb`) com orientação distorcida.
4. **Iniciais validados**: `Bulbasaur`, `Charmander`, `Squirtle`, `Pikachu` (ereto), `Eevee` capturados em `docs/reports/assets/world-03/baseline/starter-*-floresta.png`.

## 3. Handoff Milestone 1 → Milestone 2
- Auditoria dos 30 sistemas, mapa de runtime AS-IS, inventário/integridade de assets, SPEC (`SPEC-WORLD-03-engine-v3.md`), ADR (`ADR-0006`) e baseline visual concluídos.
- Próximo passo: **Milestone 2** — Implementar **World Engine V3**, **Terrain & Surface Engine V3**, **Biome Engine V3** (Golden Worlds: Floresta Verdejante, Vale Nevado, Vila Inicial e demais biomas) e **Mystery Dungeon Generator V3**.
