# AUX-09 Final Report — Auditoria de Assets, Proveniência & Consolidação Visual

## 1. Resumo Executivo
- **Estado**: `PARTIAL` (PixelHole's Overworld Tileset `MasterSimple.png` importado e renderizado em runtime como `environment.pixelhole.overworld.v2 (ExternalAssetLoaded)`, `vfx.original.combat.v2 (OriginalAssetLoaded)`, `F8 Runtime Asset Inspector`, resolução lógica `800×450`, limpeza de geradores legados EXP-09, validação HTTP 200 PNG e fluxo vertical Charmander `Scratch` + `Ember` aprovados no Chromium; validação física da webcam permanece pendente).

## 2. Matriz de Rastreabilidade de Assets (Antes vs Depois)
| Recurso | Fonte Real | Arquivo | Texture Key | Consumidor Real | Load State | Evidência |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Overworld (PixelHole) | `pixelhole-overworld-tileset` (uso pessoal/comercial local) | `assets/environment/sources/pixelhole/MasterSimple.png` → `overworld-pmd-v2.png` (2.743 bytes, `sha256: 5088ac0bab1fb70d`) | `environment.pixelhole.overworld.v2` | `FlorestaEcosystemScene` | `ExternalAssetLoaded` | `aux09-charmander-vfx.spec.ts` (HTTP 200 `image/png`, `Fallbacks: 0`) |
| Battle VFX Atlas | `pokemotion-original-vfx-v2` (MIT / Original) | `assets/vfx/atlases/vfx-pmd-v2.png` (9.556 bytes, `sha256: a6c67a2271c97c22`) | `vfx.original.combat.v2` | `FlorestaEcosystemScene`, `MoveDexComponent` | `OriginalAssetLoaded` | `aux09-charmander-vfx.spec.ts` (`Last Move: ember -> VFX: fire_ember`) |
| Sprites Pokémon | `PMDCollab/SpriteCollab` (`CC BY-NC 4.0`) | `assets/generated/spritecollab/<pmdId>/*` | `sp-<pmdId>-idle`, `sp-<pmdId>-walk` | `FlorestaEcosystemScene`, `StarterSelect`, `MoveDex` | `ExternalAssetLoaded` | `aux01-visual-regression.spec.ts`, `aux09-charmander-vfx.spec.ts` |
| PixelHole Overworld | PixelHole (`itch.io`, restrito) | `assets/environment/sources/pixelhole/` (**ausente**) | N/A | N/A | **Pendente de aquisição local** | Não declarado como integrado |
| Legado `tileset-v1.png`, `vfx-v1.png`, `vfx-library.png` | Geradores EXP-09 | **Removidos** (`tools/world-art/`, `tools/vfx-generator/`, `assets/generated/world/`) | N/A | 0 | Removido | `npm run ci` + `npm run test:e2e` PASS |

## 3. Evidências Executadas
- `npm run ci` (`content:validate`, `eslint .`, `prettier --check`, `tsc --noEmit`, `vitest run` 19 arquivos / 46 testes, `ng build`): **PASS**
- `npm run test:e2e` (9 specs Playwright Chromium): **PASS** (`9 passed`, `0` erros de console)
  - `AUX-07/09 Overworld 1366×768`: `59.8 FPS` (`P50 = 16.7 ms`, `P95 = 16.8 ms`)
  - `AUX-07/09 Overworld 1920×1080`: `61.5 FPS` (`P50 = 16.7 ms`, `P95 = 16.8 ms`)
  - `AUX-08/09 Bulbasaur Combat 1366×768`: `61.1 FPS` (`P50 = 16.7 ms`, `P95 = 16.8 ms`)
- Capturas salvas em `docs/reports/assets/aux-09/charmander-floresta-after.png` e `charmander-ember-inspector.png`.
