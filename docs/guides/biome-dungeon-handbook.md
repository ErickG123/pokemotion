# Biome & Dungeon Handbook — PokéMotion V3

## 1. Classificação Semântica de Superfícies (`SURFACE_PROPERTIES_V3`)

A aparência visual é desacoplada das propriedades físicas e de gameplay:
- `ice`: `friction: 0.16`, `speedMultiplier: 1.15` (deslizamento real com inércia em `RapierPhysicsWorld3D`).
- `mud_swamp`: `speedMultiplier: 0.65` (redução real de velocidade no pântano).
- `sand`: `speedMultiplier: 0.90` (leve arrasto em areia/deserto).
- `shallow_water` / `deep_water`: sem collider sólido de cuboide; acessível a `amphibious`, `aquatic`, `flying`, `hover`.
- `lava`: acessível apenas a `flying`/`hover`, sinalizando `environmentalDamagePerSec: 12`.

## 2. Arquitetura de Mystery Dungeons (`generateDungeonV3`)

- **Salas Semânticas (`DungeonRoomKindV3`)**: `start`, `combat`, `treasure`, `rest`, `water_bridge`, `crystal`, `boss`, `exit`.
- **Conectividade Garantida**: Minimum Spanning Tree (Prim) + 1 ciclo tático + corredores de largura **>= 2 tiles** + reparo determinístico limitado a `5` tentativas (nunca loop infinito).
- **Paredes & Props**: `guild_wall` renderizado com `wall_dungeon` e `torch_lit` apenas em bordas adjacentes ao piso navegável; barris, caixas, bandeiras, escombros e baús instanciados por sala.
- **Progressão de Andares**: `dungeon_1` → `dungeon_2` → `dungeon_3` → retorno para `vila-inicial`.
