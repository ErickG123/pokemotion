# AUX-11 — Auditoria do Repositorio PMDCollab/RawAsset

## 1. Estrutura Auditada
Auditoria via GitHub API em `https://github.com/PMDCollab/RawAsset`:
- `TileDtef/`: 185 entradas (tilesets DTEF 24x24 px).
- `Tile/`: 2 entradas.
- `Object/`: 89 entradas.
- `Item/`: 287 entradas.
- `Particle/`: 667 entradas.

## 2. Classificacao de Procedencia e Decisao
- O repositorio contem mistura de contribuicoes comunitarias e rips originarios de jogos comerciais (como *Pokemon Mystery Dungeon: Explorers of Sky*).
- Seguindo a regra do projeto ("Somente importar para o jogo os recursos cuja utilizacao esteja autorizada; quando a situacao de um asset for incerta, registrar sem incorporar ao build distribuivel"), o `pmdcollab-rawasset` permanece classificado como `Restricted` em `assets/environment/manifests/sources-manifest.json` e **nao** e redistribuido no build Web/Desktop.
- Para suportar o formato DTEF com seguranca juridica, foi implementado o parser clean-room `tools/dtef-importer.ts` (sem copia de codigo GPL do `skytemple-dtef`).
