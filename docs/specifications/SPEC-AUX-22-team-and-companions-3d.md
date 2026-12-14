# SPEC-AUX-22 — PokéMotion 3D: Pokémon Team & Companion System

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-18 a AUX-21

## 1. Escopo e Objetivo
Implementar o domínio de equipe e companheiros (líder + até 3 companheiros ativos + reserva), recrutamento idempotente, formação espacial, ordens de combate/exploração e troca de líder preservando progresso individual por instância.

## 2. Requisitos Funcionais (22.01 a 22.05)
- **Contratos (`packages/game-domain/src/team-companions.ts`)**: `PartyMemberInstance` (com `instanceId` único distinto de `speciesNationalId`), `TeamState` (`activeParty` <= 4, `reserve`, `leaderInstanceId`, `formation`, `command`, `processedOfferIds`).
- **Recrutamento Idempotente**: `recruitCompanion(team, offer)` evita duplicação por `offerId`, aceita múltiplas instâncias da mesma espécie e encaminha excedente para `reserve`.
- **Formação e Ordens**: `computeFormationSlots(...)`, `issueCompanionCommand(...)` (`follow | wait | defend | attack_target | regroup`) e `switchTeamLeader(...)`.

## 3. Critérios de Aceite
1. Testes unitários cobrindo recrutamento idempotente, equipe cheia -> reserva, duas instâncias da mesma espécie, troca de líder (bloqueando membro derrotado) e slots de formação para 4 membros.
