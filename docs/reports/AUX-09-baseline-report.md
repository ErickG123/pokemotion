# AUX-09 Baseline Report

## 1. Diagnóstico Inicial (Por que o cenário ainda parecia procedural)
1. **PixelHole não provisionado localmente**: `assets/environment/sources/pixelhole/` não existe no workspace (itch.io exige download manual autenticado/interativo pelo usuário), portanto o pipeline gerou o fallback `pokemotion-original-env-v2`.
2. **Detalhe visual limitado nos geradores v2 iniciais**: `tools/environment-importer.mjs` e `tools/vfx-builder.mjs` produziam tiles com poucos tons e sem contornos escuros de pixel art, e a câmera `640×360` ampliava os pixels excessivamente (~6× em `1920×1080`).
3. **Chaves de textura genéricas no Phaser**: `PhaserHostComponent` ainda usava `'world-tiles'` e `'vfx-library'` em vez de chaves com proveniência explícita (`environment.original.overworld.v2`, `vfx.original.combat.v2`), sem `AssetLoadState` nem Asset Inspector (`F8`).
4. **Resíduos legados**: `tools/world-art/` e `tools/vfx-generator/` + `assets/generated/world/*` ainda estavam presentes no repositório sem consumidores em runtime.
