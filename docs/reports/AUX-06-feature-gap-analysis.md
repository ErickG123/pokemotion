# AUX-06 Feature Gap Analysis

1. **Content Engine & Cross-Validation (`AUX-06.04`, `AUX-06.05`)**: ausência de `@pokemotion/content-engine` e scripts `npm run content:validate` / `content:check-references`.
2. **Conteúdo Data-Driven (`AUX-06.06`..`06.24`)**: `content/moves/`, `content/quests/`, `content/encounters/`, `content/worlds/`, `content/items/`, `content/dialogues/`, `content/achievements/`, `content/balancing/` precisam de arquivos JSON reais consumidos pelas engines e pela UI.
3. **Gameplay Event System & Áudio (`AUX-06.15`, `AUX-06.27`)**: necessário barramento tipado síncrono/idempotente de eventos de gameplay e serviço de áudio Web Audio procedural compatível com autoplay policy.
4. **Interface do Jogador (`AUX-06.29`, `AUX-06.30`, `AUX-06.36`)**: expor painel/aba de Missões, Inventário, Pokédex, Conquistas, Regiões/Dungeon e métricas reais de cobertura de conteúdo no Observatory.
5. **Limpeza Controlada (`AUX-06.33`)**: remover `apps/desktop/src/app/features/spikes/` e `.gitkeep` substituídos ou obsoletos.
