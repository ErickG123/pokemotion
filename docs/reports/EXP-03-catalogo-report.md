# Relatório de Fase — EXP-03: Catálogo Pokémon Offline e Seleção de Personagem

- **Fase**: EXP-03
- **Data**: 2026-12-14
- **Estado**: **PASS**

## 1. Entregas
- `@pokemotion/pokemon-domain` com `STARTER_CATALOG` (5 starters), `WILD_CATALOG` (7 espécies), `MOVES_CATALOG` e balanceamento próprio separado da PokéAPI.
- CLI `tools/asset-import/pokeapi-sync.mjs` com rate limit conservador (250ms), cache local em `content/encounters/pokeapi-cache/` e hash SHA-256.
- `StarterSelectComponent` (`/starter-select`) + `GameSessionService` persistindo starter selecionado na sessão antes de entrar em `/exploration`.

## 2. Evidências Reais
- `node tools/asset-import/pokeapi-sync.mjs`: 12/12 espécies cacheadas com SHA-256.
- `packages/pokemon-domain/src/index.spec.ts`: 3/3 testes passando.
- `exp01-shell.spec.ts` (Playwright): seleciona Pikachu e inicia `/exploration` com 0 erros.
