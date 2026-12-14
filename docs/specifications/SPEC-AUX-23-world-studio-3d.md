# SPEC-AUX-23 — PokéMotion 3D: PokéMotion World Studio 3D

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-14 a AUX-22

## 1. Escopo e Objetivo
Consolidar ferramentas orientadas a agentes e CLI determinística para validação de conteúdo, cobertura de assets 3D (Pokémon + KayKit CC0), cobertura de golpes/VFX, drafts com undo/redo e proteção contra path traversal, sem carregar ferramentas pesadas na rota normal do jogo.

## 2. Requisitos Funcionais (23.01 a 23.05)
- **Content API & Undo/Redo (`packages/content-engine/src/world-studio.ts`)**: `StudioCommandStack<T>` com `execute/undo/redo/reset`, validação de caminhos seguros (`assertSafeRelativeAssetPath` bloqueando `..` e caminhos absolutos) e validação de referências.
- **CLI Agent-Driven (`tools/world-studio-cli.mjs`)**: subcomandos `content-validate`, `assets-coverage`, `moves-coverage`, `vfx-validate`, `report-export` com saída JSON estável e exit code não-zero em erro.

## 3. Critérios de Aceite
1. Testes unitários cobrindo undo/redo, round-trip de draft, rejeição de path traversal e detecção de referência quebrada.
2. Execução real da CLI com JSON estável e exit code `0` para os dados do projeto.
