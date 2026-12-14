# SPEC-EXP-03 — Catálogo Pokémon Offline e Seleção de Personagem

- **Fase**: EXP-03
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
- Domínio de catálogo e balanceamento em `@pokemotion/pokemon-domain` separado dos dados de referência PokéAPI (`content/moves/moves-v1.json`, `content/encounters/catalog-v1.json`).
- Mapeamento explícito PokéAPI <-> PMD IDs (`0001`, `0004`, `0007`, `0025`, `0133` + selvagens `0010, 0016, 0019, 0043, 0054, 0074, 0092`).
- CLI `tools/asset-import/pokeapi-sync.mjs` com rate limit conservador, cache e hash.
- Tela de seleção de starter (`StarterSelectComponent`) com pesquisa/filtros, stats, tipos, ataques, cobertura de sprites, créditos e persistência na sessão (`GameSessionService`) antes de entrar em `/exploration`.

## 2. Critérios de Aceite
- Cinco starters selecionáveis com tipos, stats e ataques coerentes.
- Catálogo e seleção funcionam offline após provisionamento.
- Testes unitários validam mapeamento, balanceamento e isolamento de seed de teste.
