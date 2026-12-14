# AUX-12 — Relatorio de Limpeza Estrutural

- Nenhuma engine paralela ou duplicada foi criada; toda a simulação permanece em `@pokemotion/game-domain`, `@pokemotion/world-engine` e `PhaserHostComponent`.
- Coordenadas e ancoragem consolidados em `packages/game-domain/src/spatial.ts` (`SPECIES_FOOT_ORIGIN_Y`, `projectVisualPose`).
- Ordenação e oclusão isolados em `packages/game-domain/src/depth-sorting.ts`.
- Arquivos `assets/environment/sources/` e `*.zip` mantidos fora do Git via `.gitignore`.
