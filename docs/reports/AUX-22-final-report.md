# AUX-22 — Relatório Final: Pokémon Team & Companion System

**Branch:** `experiment/3d-engine`  
**Estado:** `PASS (Web / Vitest)` | `PENDENTE FISICO (Webcam / WebView2)`

## 1. Entregas
- **22.01–22.05 Modelo de Equipe, Recrutamento e Formação (`packages/game-domain/src/team-companions.ts`)**:
  - `TeamState` com `activeParty` (líder + até 3 companheiros, máx 4), `reserve`, `formation` (`trail | wedge | guard`) e `command` (`follow | wait | defend | attack_target | regroup`).
  - `recruitCompanion(...)` idempotente por `offerId`, preservando instâncias duplicadas da mesma espécie e encaminhando excedente para `reserve`.
  - `switchTeamLeader(...)` validando membro vivo na equipe ativa e `computeFormationSlots(...)` com checagem de navegabilidade.

## 2. Verificação
- `npm run ci`: **PASS** (`35` arquivos / `89` testes — incluindo `1/1` em `packages/game-domain/src/team-companions.spec.ts` — `eslint`, `prettier`, `tsc` e `ng build`).
