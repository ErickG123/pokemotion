# AUX-03 — Relatório do Guia do Treinador (Manual Interativo)
- **Data**: 2026-12-14 | **Estado**: **PASS**
- `GESTURE_REGISTRY` em `packages/gesture-engine/src/registry.ts` centraliza os 10 gestos obrigatórios.
- `TrainerGuideComponent` (`/guide`, atalho `? (F1)` na exploração) exibe cards com `<pm-hand-demo>`, instruções, `<pm-sprite-preview>` do Pokémon executando a ação, busca/filtros e prática persistida via `TrainingProgressService`.
