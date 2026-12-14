# SPEC-AUX-26 — PokéMotion 3D: Content Expansion & Adventure Systems

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-14 a AUX-25

## 1. Escopo e Objetivo
Consolidar a validação de grafo de missões (sem ciclos involuntários), reivindicação atômica e idempotente de recompensas (protegida contra inventário cheio), contrato de expedição em dungeon com checkpoints seguros e registro de Pokédex (`seen | encountered | recruited`).

## 2. Requisitos Funcionais (26.01 a 26.06)
- **`validateQuestDependencyGraph`** (`packages/content-engine/src/adventure-validation.ts`): detecta ciclos e pré-requisitos ausentes.
- **`claimQuestRewardAtomic`**: garante idempotência por `questId` e proteção contra `inventoryFull` / quantidades inválidas.
- **`ExpeditionState` & `PokedexDiscoveryState`**: checkpoints por andar sem apagar progresso ao retornar e registro monotônico de espécies.

## 3. Critérios de Aceite
1. Testes unitários cobrindo grafo com ciclo, recompensa duplicada, inventário cheio, expedição e Pokédex.
2. `npm run ci` e `npm run content:validate` aprovados.
