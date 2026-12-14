# AUX-06 Empty Directories & `.gitkeep` Report

| Caminho `.gitkeep` | Estado Antes | Motivo Original | Ação Definida na AUX-06 |
| :--- | :--- | :--- | :--- |
| `content/encounters/.gitkeep` | Possui `pokeapi-cache/*.json` | Encontros e cache PokéAPI | Preencher com `manifest.json` e tabelas por bioma + remover `.gitkeep` |
| `content/moves/.gitkeep` | Vazio | Habilidades data-driven | Preencher com `manifest.json` + definições de golpes + remover `.gitkeep` |
| `content/quests/.gitkeep` | Vazio | Missões data-driven | Preencher com `manifest.json` + 12 missões iniciais + remover `.gitkeep` |
| `content/worlds/.gitkeep` | Possui `tileset-v1.json`, `vfx-manifest.json` | Mundos, regiões, biomas, dungeons | Preencher com regiões/biomas/dungeons/NPCs + remover `.gitkeep` |
| `assets/generated/.gitkeep` | Saída gerada/sincronizada | Sprites e tilesets gerados | Preservar (documentado: populado por `tools/sync-runtime-assets.mjs`) |
| `assets/manifests/.gitkeep` | Saída gerada/sincronizada | Manifests de sprites gerados | Preservar (documentado: populado por `tools/sync-runtime-assets.mjs`) |
| `docs/assets/.gitkeep` | Vazio | Documentação de assets | Remover se não houver pendência ou documentar |
| `docs/research/.gitkeep` | Vazio | Notas de pesquisa | Preservar ou consolidar em `research/` |
| `research/*/.gitkeep` (4) | Vazios | Pesquisa offline ML/benchmarks | Preservar apenas os diretórios de pesquisa opcionais documentados em `AGENTS.md` |
| `tools/*/.gitkeep` (3) | Vazios | Subdiretórios planejados de ferramentas | Consolidar scripts na raiz de `tools/` e remover `.gitkeep` redundantes sem consumidores |
