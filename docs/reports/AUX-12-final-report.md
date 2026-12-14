# AUX-12 — Relatorio Final: 2.5D World Rendering & Visual Depth Overhaul

**Estado**: `PARTIAL (Web / Visual / Vitest / Playwright E2E PASS; Webcam fisica & WebView2 desktop pendentes de execucao interativa)`

## 1. Sintese das Causas Confirmadas e Correcoes (AUX-12.01 .. AUX-12.08)
- **Flutuacao de sprites terrestres (Confirmada)**: `resolveGroundAnchor()` usava `originY = 0.72` fixo, causando flutuacao de `2.04 px` a `8.32 px` (Pikachu tinha `23 px` de margem transparente). Corrigido com `SPECIES_FOOT_ORIGIN_Y` (`44` especies medidas nos PNGs reais do SpriteCollab em `packages/game-domain/src/spatial.ts`), alem de unificar sombras de jogador e selvagens em `(groundAnchor.x, groundAnchor.y)` e aplicar `resolveSpeciesMovementDomain()` para diferenciar `flying` (`10 px`) e `floating` (`5 px`).
- **Y-sorting e Oclusao Contextual (`AUX-12.03`)**: Implementados `computeDeterministicDepth()` e `evaluateCanopyOcclusion()` em `packages/game-domain/src/depth-sorting.ts` com histerese (`+6 px`) e respeito a `reducedMotion`, integrados ao `PhaserHostComponent`.
- **Elevacao, Penhascos e Ponte (`AUX-12.04`)**: Adicionados tiles `cliff` (`128`) e `cliff_stairs` (`129`) ao `overworld-pmd-v2.png` e `SEMANTIC_TERRAIN_CATALOG`, com plato elevado e escada navegavel em `floresta-verdejante-25d-ref`.
- **Iluminacao e Composicao (`AUX-12.05`)**: Criado `packages/world-engine/src/biome-atmosphere.ts` (`BIOME_ATMOSPHERE_PROFILES` + `resolveBiomeAtmosphere()` com presets `low`/`medium`/`high` e `reducedMotion`) aplicado no renderer normal.
- **Camera, 8 Direcoes e VFX (`AUX-12.06`)**: Preservados `AimResolution` e `createAttackDirectionSnapshot` do `AUX-10` com escala inteira `2x` (`pixelArt: true`) e planos de profundidade coerentes.
- **Reconstrucao e Conectividade (`AUX-12.07`)**: Validados `16` regioes em `REGION_CATALOG` e `30` seeds deterministicas (`1001..1030`) em `dungeon_1..3` (`terrain-catalog.spec.ts`).
- **Regressao e Evidencias (`AUX-12.08`)**: `npm run ci` (`23` arquivos / `57` testes Vitest + build Angular) e `4/4` testes E2E Playwright aprovados com screenshots reais em `docs/reports/assets/aux-12/`.
