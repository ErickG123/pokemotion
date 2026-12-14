# AUX-06 Requirements Coverage Matrix (Baseline)

| Área | Fonte Original | Estado Antes da AUX-06 | Estado Alvo na AUX-06 |
| :--- | :--- | :--- | :--- |
| Seleção Pokémon, Sprites PMDCollab, Catálogo PokéAPI | EXP-03/04, AUX-01/02 | Implementado e validado | Manter + vincular ao `content-engine` |
| Visão Computacional, Calibração, Gestos, Guia do Treinador | EXP-05..07, AUX-01, AUX-03/04 | Implementado e validado (Web) | Manter + consolidar dados |
| Mundos, Biomas, Regiões, Dungeons | EXP-08, EXP-14, AUX-01, AUX-06 | Parcial (`world-engine` + Floresta Verdejante) | 5 regiões + biomas + dungeon 3 andares data-driven |
| Encontros & Spawn por Bioma | EXP-11, AUX-02, AUX-06 | Parcial (`spawnWildEntities` + `pokeapi-cache`) | `content/encounters/` + Spawn por bioma |
| Ataques & Move Dex | EXP-12, AUX-02/03, AUX-06 | Parcial (hardcoded em `battle-engine`/`move-dex`) | `content/moves/` + validação cruzada |
| Missões, Itens, Inventário, NPCs, Diálogos, Conquistas, Pokédex | EXP-13..18, AUX-06 | Parcial (funções puras em `game-domain`, sem JSONs/UI integrada) | Conteúdo JSON + Event System + UI acessível + Persistência |
| Áudio & Recursos Sonoros | EXP-17, AUX-06.27 | Não implementado / Mínimo | Web Audio procedural engine com controle de volume |
| Desktop Rust/Tauri & SQLite | EXP-15, AUX-05 | Implementado e validado (cargo test + `--no-bundle`) | Preservar e suportar persistência expandida |
