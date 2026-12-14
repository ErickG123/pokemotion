# AUX-08 Move × VFX × Animation × License Coverage Matrix

Fonte única de verdade: `packages/battle-engine/src/vfx-registry.ts` (`MOVE_VFX_REGISTRY` + `ELEMENT_DEFAULT_VFX_ROW`).

| Golpe (`moveId`) | Espécies Principais | Tipo | Efeito (`effectId`) | Linha | Direcional | Animação PMD | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `tackle` | Bulbasaur, Squirtle, Eevee, selvagens | normal | `tackle_impact` | 0 | Não | `Attack` | PASS |
| `scratch` | Charmander, Paras | normal | `scratch_slash` | 1 | Sim | `Strike` | PASS |
| `quick_attack` | Pikachu, Eevee, Pidgey | normal | `quick_dash` | 2 | Sim | `Charge` | PASS |
| `vine_whip` | Bulbasaur, Bellsprout | grass | `vine_whip` | 3 | Sim | `Attack` | PASS |
| `razor_leaf` | Bulbasaur | grass | `razor_leaf` | 4 | Sim | `Shoot` | PASS |
| `leech_seed` | Bulbasaur | grass | `leech_seed` | 5 | Não | `Shoot` | PASS |
| `ember` | Charmander | fire | `fire_ember` | 6 | Sim | `Shoot` | PASS |
| `flamethrower` | Charmander | fire | `fire_flamethrower` | 7 | Sim | `Shoot` | PASS |
| `fire_spin` | Charmander | fire | `fire_spin` | 8 | Não | `Attack` | PASS |
| `water_gun` | Squirtle, Psyduck | water | `water_gun` | 9 | Sim | `Shoot` | PASS |
| `bubble` | Squirtle | water | `water_bubble` | 10 | Sim | `Shoot` | PASS |
| `water_pulse` | Squirtle | water | `water_pulse` | 11 | Não | `Attack` | PASS |
| `thunder_shock` | Pikachu | electric | `electric_shock` | 12 | Sim | `Attack` | PASS |
| `thunderbolt` | Pikachu | electric | `electric_bolt` | 13 | Não | `Attack` | PASS |
| `electro_ball` | Pikachu | electric | `electric_orb` | 14 | Sim | `Shoot` | PASS |
| `swift` | Eevee | normal | `normal_star` | 15 | Sim | `Shoot` | PASS |
| `sand_attack` | Eevee | ground | `ground_sand` | 16 | Sim | `Attack` | PASS |
| `poison_sting` / `acid` | Weedle, Oddish | poison | `poison_cloud` | 17 | Sim | `Shoot` | PASS |
| `gust` | Pidgey | flying | `flying_gust` | 18 | Sim | `Attack` | PASS |
| `rock_throw` | Geodude | rock | `rock_throw` | 19 | Sim | `Shoot` | PASS |
| `bite`, `lick`, `night_shade`, `absorb`, `string_shot`, `peck`, `fury_attack`, `stun_spore`, `supersonic`, `wrap` | Selvagens ativos | diversos | mapeados no `MOVE_VFX_REGISTRY` | 1..23 | Conforme golpe | `Attack`/`Shoot`/`Strike` | PASS |
| Base dos **18 tipos elementais** | Biblioteca (`ELEMENT_DEFAULT_VFX_ROW`) | 18 tipos | `element_<type>` | 0..23 | Fallback | `Attack` | Biblioteca pronta |
