# AUX-11 — Relatorio de Licencas e Proveniencia de Assets

## 1. Registro em `assets/environment/manifests/sources-manifest.json` (schemaVersion 2)
- `puny-world-cc0`: CC0 1.0 Public Domain — verificado na fonte OpenGameArt (`16x16-puny-world-tileset`), baixado via `tools/asset-downloader.mjs` para `assets/environment/sources/puny-world/punyworld-overworld-tileset.png` (100,044 bytes, `432x1040` px).
- `pixelhole-overworld-tileset`: Uso local privado (`assets/environment/sources/pixelhole/MasterSimple.png`, gitignored); composto localmente em `overworld-pmd-v2.png`.
- `pokemotion-original-env-v3`: Assets originais gerados por `tools/environment-importer.mjs` (neve, gelo, lava, cinza vulcanica, pantano, ruinas, baus, placas, parede da guilda, portal em arco).
- `pmdcollab-rawasset`: Marcado como `Restricted` (excluido do build distribuivel por conter rips comerciais).
- `the-pixel-nook` e `anokolisa-pixel-crawler`: Marcados como `PendingDownload` (download interativo no itch.io).

## 2. Codigo de Importacao
- `tools/dtef-importer.ts`: implementacao clean-room MIT propria; nenhum codigo GPL de `SkyTemple/skytemple-dtef` foi copiado.
- `assets/environment/sources/` e `*.zip` permanecem ignorados no `.gitignore`.
