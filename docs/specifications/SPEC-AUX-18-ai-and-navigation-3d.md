# SPEC-AUX-18 — PokéMotion 3D: Advanced Pokémon AI & Navigation

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-15 a AUX-17

## 1. Escopo e Objetivo
Aprimorar a navegação e inteligência artificial dos Pokémon selvagens e NPCs com pathfinding A* consciente de superfície e perfil de locomoção, linha de visão bloqueada por obstáculos, separação/steering entre agentes, orçamento de consultas por tick, rotinas sociais e replay determinístico.

## 2. Requisitos Funcionais (18.01 a 18.05)
- **Navegação por Superfície (`packages/game-domain/src/navigation-3d.ts`)**:
  - `NavigationGridCache` por `(map.id, capability)` com `findPath(map, start, goal, capability, maxNodes)`, `nearestTraversablePoint(...)` e `hasLineOfSight(map, ax, ay, bx, by)`.
  - Pontes sobre água são atravessáveis por perfis terrestres; água é atravessável apenas por `amphibious`, `aquatic`, `flying` e `hover`.
- **Orçamento e Steering (`stepWildEcosystemBatch`)**:
  - Máximo de `4` recálculos A* por tick (`maxPathQueriesPerTick = 4`) para manter orçamento previsível com `10/25/50` agentes.
  - Separação entre agentes próximos (`avoidanceRadiusPx = 28`) e recuperação automática quando bloqueado (`stuckFrames >= 12`).
- **Percepção, Grupos e Replay**:
  - Sem detecção através de paredes/rochas (`hasLineOfSight`).
  - Estados `idle | wander | patrol | investigate | observe | alert | chase | attack | retreat | flee | return_to_territory | hurt | stunned | fainted`, razão da decisão registrada e replay determinístico `runDeterministicAiReplay(...)`.

## 3. Critérios de Aceite
1. Testes unitários cobrindo ponte/rampa, alvo atrás de parede, caminho impossível, recuperação de agente preso, grupos, respawn e benchmark com `10/25/50` agentes.
2. Exploração 3D normal com múltiplos Pokémon selvagens patrulhando, desviando de obstáculos e combatendo sem erros de console.
