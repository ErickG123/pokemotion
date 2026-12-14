# SPEC-WORLD-03 — PokéMotion World Engine V3 (Next Generation World, Environment & Gameplay Engine)

- **Branch**: `experiment/3d-engine`
- **Versão**: `3.0.0-alpha`
- **Status**: Approved for Incremental Vertical Implementation
- **Referências**: `AGENTS.md`, `ADR-0005`, `ADR-0006`, `WORLD-03-architecture-audit.md`, `WORLD-03-runtime-map.md`, `WORLD-03-asset-inventory.md`

---

## 1. Escopo e Não-Escopo

### Escopo
Evolução estrutural do motor 3D do PokéMotion (`packages/world-engine`, `packages/physics-3d`, `packages/renderer-3d`, `packages/battle-engine`, `packages/game-domain`, `packages/content-engine`, `apps/desktop`, `tools/`) para uma arquitetura orientada a dados, determinística e expansível (**World Engine V3**):
1. **Asset Pipeline V3**: inventário íntegro, normalização unificada, cobertura explícita por categoria/bioma, eliminação de obstáculos invisíveis (`log`, `table`) e fallbacks silenciosos, integração de todos os assets KayKit CC0 já provisionados e geometrias estilizadas originais para lacunas (flores, cogumelos, berries, cactos, cristais).
2. **World Architecture V3**: separação de perfis de mundo (`hub`, `overworld`, `mystery_dungeon`, `arena`, `interior`, `special`), `WorldDefinitionV3`, pipeline explícito de geração multi-estágio com streams PRNG isolados por subsistema.
3. **Advanced Terrain, Topology & Biomes V3**: terreno 3D contínuo com FBM/Simplex + restrições topológicas, classificação semântica de superfícies (`SurfaceClassV3`), caminhos orgânicos por splines/curvas, hidrologia coerente (rios, lagos, pontes, lagos congelados sem manchas azuis retangulares), limites naturais e 3 **Golden Worlds** de referência (`Floresta Verdejante`, `Vale Nevado`, `Mystery Dungeon 3F`) + evolução estrutural dos demais biomas (`Vila Inicial`, `Deserto Dourado`, `Cratera Vulcânica`, `Pântano Nebuloso`, `Ruínas Antigas`, `Região Costeira`).
4. **Mystery Dungeon V3**: gerador dedicado com templates semânticos de sala (`start`, `combat`, `treasure`, `rest`, `water_bridge`, `crystal`, `boss`, `exit`), corredores largos (>= 2 tiles) compatíveis com o bioma, paredes modulares (`wall_dungeon`), validação determinística de conectividade e reparo limitado sem loops infinitos, correção do portal de retorno do 3º andar para `vila-inicial`.
5. **Pokémon Anatomy, Animation & Locomotion V3**: `AnimationStateV3` completo (`idle`, `walk`, `run`, `dodge`, `physical_attack`, `special_attack`, `hurt`, `faint`, `jump`, `fly`, `swim`), preservação de bind pose em `neutralizeRootMotionXZ`, rotação suave e máquina de animação por instância também para Pokémon selvagens, correção de orientação (`13.glb` Weedle), mapeamento de clipes genéricos (`Armature|ArmatureAction` para Eevee), atualização completa de collider e perfil de locomoção na evolução ao vivo.
6. **Physics, Navigation & Surface Mechanics V3**: remoção de cuboides sólidos sobre `water`/`lava` em `RapierPhysicsWorld3D` (liberando natação/voo sobre água!), física de superfície real (`ice` inércia/deslizamento, `swamp` redução de velocidade, `sand` leve arrasto, `lava` dano ambiental controlado), passo fixo compartilhado para jogador, companheiros e selvagens, objetos interativos (baús, placas, berries, portas, cristais).
7. **Combat Engine V3 & Elemental VFX V3**: integração real de `CombatExecutionController` no loop 3D, consumo de PP/cooldowns, combate ambiental controlado (elétrico+água, gelo+água/terreno, fogo+vegetação), biblioteca VFX com **>= 25 golpes distintos** com geometrias/projéteis específicos por golpe (eliminando esfera genérica única), partículas ambientais (neve, folhas, pólen, brasas, respingos) sob orçamento controlado.
8. **Living World, Team & Progression V3**: habitats dinâmicos por bioma (fim do hardcode `['forest','clearing','riverbank']`), comportamentos naturais (idle, patrulha, descanso, curiosidade, fuga, territorialidade), integração do `TeamEngine` (companheiros visíveis seguindo em formação), sincronia bidirecional de progressão/XP/descobertas/baús com `AdventureStateService` e `SaveSnapshot`.
9. **Studio CLI & Engineering Handbooks**: expansão de `tools/world-studio-cli.mjs` com comandos estruturados (`world:generate`, `world:validate`, `biome:validate`, `dungeon:generate`, `dungeon:validate`, `animations:audit`, `assets:coverage`, `moves:validate`, `vfx:validate`, `content:check`, `architecture:check`) e guias completos em `docs/guides/`.

### Fora de Escopo
- Merge automático para `main` (preservar `main` intacta em Phaser 2.5D).
- Compra de assets pagos ou inclusão de ROMs/mapas oficiais.
- Validação com webcam física ou build MSI/NSIS sem hardware/MSVC (registrar explicitamente como `NÃO VERIFICADO` / `BLOCKED` se indisponível).

---

## 2. Requisitos Funcionais e Não-Funcionais

| ID | Tipo | Descrição | Critério Verificável |
|---|---|---|---|
| **RF-01** | Funcional | Perfis de mundo especializados (`hub`, `overworld`, `mystery_dungeon`, `arena`, `interior`, `special`) e `WorldDefinitionV3` versionado com PRNG separado por subsistema. | Mesma seed+versão gera mapa idêntico; variar apenas seed de vegetação não move spawn/portais/POIs. |
| **RF-02** | Funcional | Biomas estruturalmente distintos (Floresta, Vale Nevado, Deserto, Vulcão, Pântano, Ruínas, Costeira, Vila) com caminhos orgânicos, hidrologia coerente e POIs funcionais. | Floresta e Vale Nevado possuem topologias, alturas, hidrologias e paletas estruturalmente diferentes (não recoloração). |
| **RF-03** | Funcional | `SurfaceClassV3` separada da aparência visual com física real em `RapierPhysicsWorld3D` (`ice`, `swamp`, `water`, `lava`, `bridge`, `ground`). | Nadadores atravessam água sem collider invisível; gelo mantém inércia; pântano reduz velocidade; lava aplica dano controlado. |
| **RF-04** | Funcional | `DungeonGeneratorV3` com salas semânticas, corredores >= 2 tiles, paredes `wall_dungeon`, validação determinística de conectividade e 3 andares retornando a `vila-inicial`. | 100 seeds × 3 andares = 100% conectadas, spawn e saída alcançáveis, 0 loops infinitos. |
| **RF-05** | Funcional | `AnimationStateMachineV3` para jogador, companheiros e selvagens com rotação orientada, preservação de bind pose e evolução atualizando collider + locomoção. | Pikachu ereto em Idle/Walk; selvagens viram para a direção de movimento e exibem `hurt`/`attack` sem sobrescrita no mesmo frame. |
| **RF-06** | Funcional | `CombatEngineV3` com `CombatExecutionController`, dano real bilateral, barras de HP refletindo o domínio e interações ambientais (elétrico+água, gelo+terreno, fogo+folhagem). | Testes unitários + E2E comprovam redução real de HP, dedupe, colisão em parede e bônus/efeito ambiental controlado. |
| **RF-07** | Funcional | `VfxEngineV3` (`three.quarks`) com 18 tipos elementais, >= 25 golpes com efeitos/projéteis distintos e partículas ambientais por bioma/clima sob orçamento. | `vfx-3d-engine.spec.ts` valida >= 25 golpes distintos e teto de emissores; 0 uso de esfera genérica única para todos os projéteis. |
| **RF-08** | Funcional | Mundo vivo: habitats por bioma, comportamentos naturais de IA, companheiros em formação, objetos interativos (baús, placas, berries, portais) e persistência sincronizada com `AdventureStateService`. | Recarregar página preserva região, nível, XP, baús abertos e POIs descobertos. |
| **RF-09** | Funcional | `World Studio CLI` com subcomandos JSON e exit codes confiáveis para geração/validação de mundos, biomas, dungeons, assets, animações, golpes e VFX. | Todos os comandos CLI executam com exit code `0` e saída JSON válida. |
| **RNF-01** | Arquitetura | Domínio puro em `packages/*` sem imports de Angular/Three/Rapier; separação estrita `.ts/.html/.scss`; tipos em `*.model.ts`; sem emojis na UI. | `npm run lint`, `npm run format:check`, `npm run typecheck` e `architecture:check` passam com 0 erros. |
| **RNF-02** | Performance | Presets gráficos (`low`/`medium`/`high`) com `InstancedMesh` / materiais compartilhados, descarte limpo de GPU/WebGL em trocas de região e budget de partículas. | 20 trocas de mundo sem exceções ou leaks; frame time e draw calls registrados no benchmark comparativo. |
| **RNF-03** | Privacidade | Webcam exclusivamente sob consentimento explícito, `audio: false`, fallback equivalente por teclado/mouse. | `vision-engine` e `CameraConsentService` preservados sem regressão. |

---

## 3. Cenários de Erro e Fallback

1. **Asset GLB indisponível offline**: `instantiatePokemonModel3D` recorre ao rig articulado com marcação explícita `isExternalGlb: false`; `environment-asset-cache` registra `fallbackInstances` sem falhar silenciosamente.
2. **Seed de dungeon desconexa**: `DungeonValidationEngine` executa reparo determinístico (túnel de ligação) limitado a `maxRetries = 5`; se falhar, retorna erro tipado sem loop infinito.
3. **Perda de contexto WebGL**: `ThreeHostComponent` intercepta `webglcontextlost`/`webglcontextrestored` e restaura o viewport sem travar o input.
4. **Save legado (`pokemotion-3d-save-v1`)**: `SaveMigration` converte automaticamente para o formato V3 preservando região, espécie, nível, XP e posição sem sobrescrever destrutivamente antes da validação.

---

## 4. Matriz de Rastreabilidade (Planejada → Validada na Entrega)

| Requisito | Módulos / Arquivos | Testes | Evidência |
|---|---|---|---|
| RF-01..RF-04 | `packages/world-engine/src/v3/*`, `packages/physics-3d/src/*`, `packages/renderer-3d/src/environment/*` | `world-v3.spec.ts`, `dungeon-v3.spec.ts`, `physics-3d/src/index.spec.ts` | `WORLD-03-world-generation.md`, `WORLD-03-seed-validation.md`, screenshots |
| RF-05 | `packages/renderer-3d/src/models/*`, `apps/desktop/src/app/features/exploration/three-host.component.ts` | `locomotion-sync.spec.ts`, `pokemon-anatomy.registry.spec.ts` | `WORLD-03-animation-coverage.md`, screenshots |
| RF-06..RF-07 | `packages/battle-engine/src/*`, `packages/renderer-3d/src/vfx/*`, `three-host.component.ts` | `combat-execution.spec.ts`, `vfx-3d-engine.spec.ts`, `world03-e2e.spec.ts` | `WORLD-03-combat-validation.md`, `WORLD-03-vfx-coverage.md`, screenshots |
| RF-08..RF-09 | `packages/game-domain/src/*`, `tools/world-studio-cli.mjs`, `apps/desktop/src/app/*` | `world-studio.spec.ts`, `world03-e2e.spec.ts`, CLI runs | `WORLD-03-final-report.md`, `docs/guides/*` |
