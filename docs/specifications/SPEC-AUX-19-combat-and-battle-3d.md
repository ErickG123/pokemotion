# SPEC-AUX-19 — PokéMotion 3D: Advanced Combat & Battle Engine

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-18

## 1. Escopo e Objetivo
Consolidar a execução de combate em tempo real com máquina de estados (`windup`, `active`, `recovery`, `interrupted`, `cancelled`, `completed`), deduplicação de comandos por ID, estratégias espaciais 3D (`melee`, `cone`, `beam`, `area`, `projectile`, `dash`, `status`), bloqueio por obstáculos, histórico de eventos e contrato de fases de chefe.

## 2. Requisitos Funcionais (19.01 a 19.05)
- **`CombatExecutionController` & `CombatCommandDeduplicator`** (`packages/battle-engine/src/combat-execution.ts`):
  - Impede disparo duplicado por gesto mantido ou reenvio do mesmo `commandId`.
  - Transições explícitas de fase com cancelamento e interrupção.
- **Estratégias Espaciais (`resolveSpatialTargets`)**:
  - Consulta swept/segmento e cone/área com verificação de linha de visão contra `solidGrid` (sem acertar através de paredes).
  - Prevenção de friendly fire por `teamId`.
- **Chefes & Histórico**:
  - `evaluateBossPhaseTransition` para escalonamento controlado (<= 50% HP).
  - `CombatEventLog` limitado para auditoria e HUD.

## 3. Critérios de Aceite
1. Testes unitários cobrindo 8 direções, obstáculos, AoE/cone/melee/projectile, golpes de status (`power = 0`), deduplicação, friendly fire e fase de chefe.
2. Exploração 3D normal com ataques bloqueados por obstáculos, acertos válidos, XP e sem erros de console.
