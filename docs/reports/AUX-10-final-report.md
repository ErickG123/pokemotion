# AUX-10 Final Report — Estabilização, Mira, Mundo & Progressão Pokémon

## 1. Resumo Executivo
- **Estado**: `PARTIAL` (Todas as correções de ancoragem, sombras, mira por mouse/alvo/direção, conectividade ponte/trilha/margens, cadeias evolutivas com sprites PMDCollab provisionados, learnsets, maestria, perfil/evolução UI, Vitest 21/21 arquivos / 52 testes e Playwright 10/10 specs a ~61.8 FPS aprovados; validação interativa com webcam física permanece pendente).

## 2. Problemas Corrigidos (Etapa A)
- **Flutuação e sombras (`B-01`)**: `resolveGroundAnchor` em `packages/game-domain/src/spatial.ts` (`originY = 0.72`, `elevationPx` por domínio e sombra em `interpY + 1`).
- **Mira e direção de ataques (`B-02`)**: `createAttackDirectionSnapshot` com conversão `cameras.main.getWorldPoint(pointer.x, pointer.y)`, retículo de mira, `emissionX/Y` e `angleRad` compartilhados entre projétil e VFX.
- **Conectividade ponte/trilha/água (`B-03`)**: `createFlorestaVerdejanteMap` conecta a trilha principal em `y=10..11` até ambos os lados da ponte (`x=14..22`); `environment-importer.mjs` gerou máscaras de margem `32..47` e ponte `52..53` sem linhas de grade.

## 3. Progressão, Evolução & Maestria (Etapa B)
- **Cadeias suportadas (`packages/pokemon-domain/src/progression.ts`)**: Bulbasaur → Ivysaur → Venusaur; Charmander → Charmeleon → Charizard; Squirtle → Wartortle → Blastoise; Pikachu → Raichu (`thunder-stone`); Eevee → Vaporeon (`water-stone`) / Jolteon (`thunder-stone`) / Flareon (`fire-stone`) / Espeon (`friendship >= 120`).
- **Sprites provisionados (`tools/asset-import/spritecollab-cli.mjs`)**: 45 espécies em `assets/generated/spritecollab/` incluindo todas as formas evoluídas e Eeveelutions.
- **Pedras evolutivas (`content/items/items.json`)**: `fire-stone`, `water-stone`, `thunder-stone`, `leaf-stone`.
- **Learnsets, Slots & Maestria**: aprendizado automático por nível, 4 slots equipáveis, Maestria Lv 1..5 concedida apenas em acertos válidos (`+8%` poder/nível, `-5%` cooldown/nível, mínimo `350 ms`).
- **UI & Persistência**: modal Perfil/Evolução (`P`) integrado ao `GameShellComponent` e `AdventureStateService` (persistido em Web `localStorage` e Desktop SQLite via `PlatformService`).

## 4. Evidências Executadas
- `npm run ci` (`content:validate`, `eslint .`, `prettier --check`, `tsc --noEmit`, `vitest run` 21 arquivos / 52 testes, `ng build`): **PASS**
- `npm run test:e2e` (10 specs Playwright Chromium): **PASS** (`10 passed`, `0` erros de console):
  - `1366×768`: `62.1 FPS` (`P50 = 16.7 ms`, `P95 = 16.7 ms`)
  - `1920×1080`: `61.8 FPS` (`P50 = 16.7 ms`, `P95 = 16.8 ms`)
  - `Bulbasaur Combat 1366×768`: `61.7 FPS` (`P50 = 16.7 ms`, `P95 = 16.8 ms`)
- Capturas visuais inspecionadas: `docs/reports/assets/aux-10/bulbasaur-anchored.png`, `bulbasaur-bridge-combat.png`, `profile-evolution.png`.
- **Pendência (`NÃO VERIFICADO`)**: validação física com webcam real.
