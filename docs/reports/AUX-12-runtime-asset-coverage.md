# AUX-12 — Cobertura de Assets em Runtime

| Asset / Atlas | Texture Key | Origem / Licenca | Consumidor Real | Fallback |
| :--- | :--- | :--- | :--- | :--- |
| `overworld-pmd-v2.png` (`256x256`) | `environment.pixelhole.overworld.v2` | PixelHole (local) + Puny World (CC0) + Pokemotion Env v3 (Original) | `FlorestaEcosystemScene` (`PhaserHostComponent`) | `ProceduralFallback` explicitado no inspector `F8` |
| `vfx-combat-24x6.png` | `vfx.original.combat.v2` | Pokemotion Original | `spawnVfx()` / `stepProjectilesAndHits()` | N/A (`0` fallbacks observados) |
| SpriteCollab (`44` especies) | `sp-<pmdId>-idle` / `walk` / `attack` | PMDCollab/SpriteCollab (creditos nos manifests) | Jogador & selvagens em `PhaserHostComponent` | Frame `0` / `idle` |
