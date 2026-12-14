# AUX-06 Implementation Plan

1. **Content Engine (`packages/content-engine`) + Validação (`tools/validate-content.mjs`)**:
   - Schemas, tipos, registries (`ContentCatalog`), resolução de referências cruzadas (moves -> VFX, encounters -> species/biomes, quests -> items/species/regions, worlds -> biomes/NPCs/encounters, NPCs -> dialogues/quests) e detecção de IDs duplicados.
   - Scripts `content:validate`, `content:check-references`, `content:report` em `package.json`.
2. **População Real de `content/`**:
   - `content/catalog.manifest.json`
   - `content/moves/moves.json` (golpes dos 5 iniciais + selvagens)
   - `content/encounters/encounters.json` (tabelas por bioma: vila, floresta, clareira, rio, caverna)
   - `content/worlds/worlds.json` (5 regiões: Vila Inicial, Floresta Verdejante, Clareira dos Ventos, Rio Cristalino, Caverna Rochosa + dungeon de 3 andares + biomas)
   - `content/items/items.json` (Oran Berry, Sitrus Berry, Pecha Berry, Cheri Berry, Rawst Berry, Reviver Seed, recursos de exploração)
   - `content/quests/quests.json` (12 missões iniciais jogáveis)
   - `content/dialogues/npcs-dialogues.json` (5 NPCs funcionais com diálogos e missões)
   - `content/achievements/achievements.json` (15 conquistas iniciais)
   - `content/balancing/balancing.json` (3 presets: assistida, normal, desafiadora)
3. **Engines & Serviços (`packages/game-domain`, `apps/desktop`)**:
   - `GameplayEventBus` tipado em `packages/game-domain` integrando missões, conquistas, Pokédex e XP.
   - `ContentCatalogService` + `AudioEngineService` (Web Audio procedural sem bloqueio) + `ExplorationProgressService` (inventário, missões, Pokédex, conquistas, região/dungeon ativa persistidos via `SaveService` / `PlatformService`).
   - Integração no `ObservatoryComponent` com cobertura real do conteúdo e exportação do relatório.
4. **Limpeza Controlada & Gates**:
   - Remover `apps/desktop/src/app/features/spikes/` e `.gitkeep` redundantes.
   - Executar `npm run content:validate`, `npm run ci`, `npm run test:e2e`, `cargo test` e gerar os relatórios finais `AUX-06-*`.
