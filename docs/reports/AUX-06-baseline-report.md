# AUX-06 Baseline Report

## 1. Estado Inicial da Auditoria Global
- **Commit base**: `e921a87` (`main`)
- **Gates ativos antes da AUX-06**:
  - `npm run ci`: PASS (ESLint, Prettier, `tsc --noEmit`, Vitest 15 arquivos / 37 testes, `ng build`)
  - `npm run test:e2e`: PASS (5 specs Chromium)
  - `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`: PASS (9 testes Rust)

## 2. Principais Lacunas Identificadas
1. **Diretórios de conteúdo com `.gitkeep`**: `content/moves/`, `content/quests/`, `content/encounters/` e `content/worlds/` não possuem definições data-driven completas nem manifests/schemas validados por um `@pokemotion/content-engine`.
2. **Validação cruzada de conteúdo ausente**: não existem scripts `content:validate` / `content:check-references` integrados ao fluxo de build/CI.
3. **Sistema de itens/diálogos/conquistas orientados a conteúdo**: `packages/game-domain/src/progression.ts` possui funções puras de inventário, missões, XP e companheiro, mas falta catálogo JSON de itens, NPCs/diálogos, conquistas, encontros por bioma e mundos/dungeons carregados via registry.
4. **Código de spike não roteado**: `apps/desktop/src/app/features/spikes/` não está em `app.routes.ts`.
