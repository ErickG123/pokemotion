# AUX-09 Asset Provenance & PixelHole Integration Report

## 1. Proveniência Real dos Assets em Runtime
- **Personagens e Selvagens**: `PMDCollab/SpriteCollab` (`CC BY-NC 4.0`, créditos por espécie em `assets/manifests/spritecollab/`).
- **Overworld & Dungeon**: **PixelHole's Overworld Tileset (`pixelhole-overworld-tileset`)** (`ExternalAssetLoaded`), importado localmente de `assets/environment/sources/pixelhole/MasterSimple.png` (extraído de `Pixelole's overword Tileset1.0 free.zip`, ambos ignorados no Git por restrição de republicação do pacote bruto).
  - Fallback original `pokemotion-original-env-v2` (`MIT / Original`) preservado em `tools/environment-importer.mjs` caso o fonte local não esteja presente.
- **VFX de Combate**: `pokemotion-original-vfx-v2` (`MIT / Original`, gerado por `tools/vfx-builder.mjs`).
  - Referências estudadas: Pokémon Mystery Dungeon (Explorers of Sky), PixelFX, PVFX Foundry. Nenhum sprite proprietário extraído da franquia foi redistribuído.

## 2. Como Integrar o PixelHole Localmente (Opcional)
1. Baixe oficialmente o pacote em `https://pixelhole.itch.io/pixelholes-overworld-tileset`.
2. Coloque o arquivo `overworld.png` em `assets/environment/sources/pixelhole/overworld.png` (ignorado pelo Git).
3. Execute `npm run environment:import` e `npm run build` — a chave no manifesto passará automaticamente para `pixelhole-overworld-tileset` (`ExternalAssetLoaded`).
