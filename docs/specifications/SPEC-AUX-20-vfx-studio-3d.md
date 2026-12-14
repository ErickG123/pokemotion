# SPEC-AUX-20 — PokéMotion 3D: Pokémon 3D VFX Studio

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-19

## 1. Escopo e Objetivo
Consolidar a biblioteca tridimensional de efeitos especiais (`three.quarks`) com schema versionado e validado, presets distintos para todos os 18 tipos elementais e golpes jogáveis, reutilização de materiais por `(tipo, fase)`, limite de emissores simultâneos e limpeza determinística em troca de mapa.

## 2. Requisitos Funcionais (20.01 a 20.05)
- **Schema & Validação (`vfx-3d.model.ts`)**: `VfxPreset3D` com `schemaVersion`, `id`, `elementType`, `phase`, `shape` (`sphere | cone | ring`), `particleCount`, `durationSec`, `startSpeed`, `startSize`, `gravity`, cores RGBA e `validateVfxPreset3D()`.
- **Biblioteca Elemental (18 Tipos + Golpes)**: `ELEMENTAL_VFX_PRESETS_3D` + `MOVE_VFX_PRESETS_3D` (`ember`, `flamethrower`, `water_gun`, `bubble`, `vine_whip`, `razor_leaf`, `thunder_shock`, `thunderbolt`, `tackle`, `scratch`, `quick_attack`) com geometria/forma/velocidade/gravidade diferenciadas.
- **Runtime & Orçamento (`VfxEngine3D`)**: `BatchedRenderer` único, cache de `MeshBasicMaterial` compartilhado por `(elementType, phase)`, teto de `24` emissores simultâneos e `clearAll()`/`dispose()`.

## 3. Critérios de Aceite
1. Testes unitários cobrindo schema inválido, 18 presets elementais, presets de golpes jogáveis, orçamento máximo simultâneo e `clearAll()`.
2. Gameplay 3D normal emitindo `spawnMoveEffect` em cast/impacto/evolução sem erros de console.
