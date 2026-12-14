# AUX-06 Content Architecture & Coverage Report

## 1. Pacote `@pokemotion/content-engine`
- Criado `packages/content-engine/src/index.ts` com contratos tipados e `validateContentBundle()`.
- Validação automática de referências cruzadas em `tools/validate-content.mjs` (`npm run content:validate`, integrado ao `npm run ci`).
- Sincronização automática de `content/` para `apps/desktop/src/assets/content/` via `tools/sync-runtime-assets.mjs`.

## 2. Cobertura Real de Conteúdo (`content/`)
| Categoria | Arquivo | Quantidade |
| :--- | :--- | :--- |
| Manifest | `content/catalog.manifest.json` | 1 (v1.0.0) |
| Ataques | `content/moves/moves.json` | 20 golpes (5 iniciais + selvagens) |
| Biomas | `content/worlds/worlds.json` | 5 (`village`, `forest`, `glade`, `river`, `cavern`) |
| Regiões | `content/worlds/worlds.json` | 5 (`vila-inicial`, `floresta-verdejante`, `clareira-dos-ventos`, `rio-cristalino`, `caverna-rochosa`) |
| Dungeons | `content/worlds/worlds.json` | 1 (`caverna-musgosa`, 3 andares) |
| Encontros | `content/encounters/encounters.json` | 5 tabelas por bioma |
| Itens | `content/items/items.json` | 8 itens (berries, reviver seed, materiais) |
| Missões | `content/quests/quests.json` | 12 missões jogáveis |
| NPCs & Diálogos | `content/dialogues/npcs-dialogues.json` | 5 NPCs + 5 diálogos |
| Conquistas | `content/achievements/achievements.json` | 15 conquistas |
| Balanceamento | `content/balancing/balancing.json` | 3 presets (`assisted`, `normal`, `challenging`) |
