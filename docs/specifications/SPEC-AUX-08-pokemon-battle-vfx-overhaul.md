# SPEC-AUX-08 — Pokémon Battle VFX Overhaul

## 1. Escopo
Evolução visual do sistema de combate em tempo real do PokéMotion com efeitos animados inspirados em Pokémon Mystery Dungeon, integrando cast/preparação, execução direcional/projétil/área, impacto sincronizado, reação de dano e áudio sem bloquear captura ou inferência da webcam.

## 2. Requisitos Rastreáveis
| ID | Requisito | Critério Verificável |
| :--- | :--- | :--- |
| AUX-08-R01 | Auditoria de fontes, licenças e projetos anteriores | Registro de disponibilidade de `PokeExpedition`, PMDCollab, PixelFX, PVFX Foundry e gerador original |
| AUX-08-R02 | Pipeline offline de VFX (`vfx:build`, `vfx:validate`, `vfx:coverage`) | Gera atlas pixel art `vfx-pmd-v2.png` (32×32 px, 6 frames/linha) e manifesto normalizado com SHA-256, pivôs, durações e licenças |
| AUX-08-R03 | Cobertura de 20 golpes iniciais + selvagens + 18 tipos elementais | Todos os golpes iniciais (Bulbasaur, Charmander, Squirtle, Pikachu, Eevee) e selvagens ativos + base para os 18 tipos no manifesto |
| AUX-08-R04 | Vertical slice Bulbasaur (`Tackle`, `Vine Whip`, `Razor Leaf`, `Leech Seed`) | Cast -> Execução direcional/projétil -> Impacto lógico -> Redução de HP idempotente em `CombatEngine` |
| AUX-08-R05 | Orientação direcional, Y-sort e sincronização | Efeitos orientados pelo vetor de direção; dano continua sendo autoridade da simulação lógica |
| AUX-08-R06 | Integração unificada com Move Dex e HUD | `VFX_REGISTRY` compartilhado elimina duplicação de `VFX_ROW_BY_MOVE` entre `PhaserHost` e `MoveDex` |
| AUX-08-R07 | Performance & Zero regressão de webcam | Nenhuma geração de PNG/atlas em runtime; FPS ~60 e sem bloqueio de captura/inferência |
