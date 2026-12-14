# AUX-09 Audit of AUX-07 & AUX-08 Deliveries

| Entrega | Existência | No Build Angular | Carregada no Phaser | Renderizada no Gameplay | Classificação Real |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `pixelhole-overworld-tileset` | Ausente (`assets/environment/sources/pixelhole/` vazio) | Não | Não | Não | **Pendente de aquisição local pelo usuário** |
| `overworld-pmd-v2.png` | Sim (`assets/environment/atlases/`) | Sim (`/assets/environment/...`) | Sim | Sim (`FlorestaEcosystemScene`) | **OriginalAssetLoaded** (será aprimorado visualmente) |
| `vfx-pmd-v2.png` | Sim (`assets/vfx/atlases/`) | Sim (`/assets/vfx/...`) | Sim | Sim (`FlorestaEcosystemScene` + `MoveDex`) | **OriginalAssetLoaded** (será aprimorado visualmente) |
| `PMDCollab/SpriteCollab` | Sim (`assets/generated/spritecollab/`) | Sim | Sim | Sim | **Integrado (PMDCollab)** |
| `tileset-v1.png`, `vfx-v1.png`, `vfx-library.png` | Sim (`assets/generated/world/`) | Copiado por `sync-runtime-assets` | Não | Não | **Obsoleto (0 consumidores em runtime)** |
