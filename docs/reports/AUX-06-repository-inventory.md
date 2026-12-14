# AUX-06 Repository Inventory

| Caminho | Tipo | Responsabilidade Atual | Estado | Ação |
| :--- | :--- | :--- | :--- | :--- |
| `apps/desktop/src/app/features/spikes/` | Angular feature | Protótipo EXP-00 não roteado em `app.routes.ts` | Obsoleto | Candidato à remoção controlada |
| `content/encounters/` | Conteúdo | Contém apenas `.gitkeep` e `pokeapi-cache/` | Parcial | Popular com tabelas por bioma e manifest |
| `content/moves/` | Conteúdo | Contém apenas `.gitkeep` | Ausente | Popular com golpes dos 5 iniciais + selvagens |
| `content/quests/` | Conteúdo | Contém apenas `.gitkeep` | Ausente | Popular com 12 missões iniciais |
| `content/worlds/` | Conteúdo | Contém `tileset-v1.json`, `vfx-manifest.json` e `.gitkeep` | Parcial | Popular com 5 regiões, biomas, dungeon e NPCs |
| `packages/*` (10 pacotes) | Domínio / Engines | Contratos, visão, gestos, input, pokémon, mundo, batalha, domínio | Funcional | Adicionar `@pokemotion/content-engine` |
| `apps/desktop/src-tauri/` | Desktop Rust | Refatorado em AUX-05 (`core`, `features`, `infrastructure`, `shared`) | Funcional | Preservar e integrar dados novos via saves |
