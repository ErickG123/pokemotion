# SPEC-EXP-02 — Importador Automático SpriteCollab

- **Fase**: EXP-02
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
- Parser seguro de `AnimData.xml` em `@pokemotion/asset-engine` com proteção contra XXE (`<!ENTITY`, `<!DOCTYPE`) e limite de tamanho, suporte a `CopyOf`, `Durations`, `FrameWidth`/`FrameHeight`, `RushFrame`/`HitFrame`/`ReturnFrame` e diagnóstico de cobertura.
- CLI Node em `tools/asset-import/spritecollab-cli.mjs` com subcomandos `sync`, `inspect`, `validate`, `build`, concorrência limitada, retry/backoff, escrita atômica, validação de caminho, SHA-256, modo offline com cache e registro de créditos/licença (`CC BY-NC 4.0`).
- Viewer de Assets (`AssetsViewerComponent`) no Angular com seleção de espécie, animação, direção, velocidade, toggle de sombra, busca, exibição de licença/créditos e faltantes explícitos.

## 2. Critérios de Aceite
- Fixtures XML testam alias `CopyOf`, frame inválido, XXE bloqueado e fallback de animação faltante.
- CLI sincroniza/valida starters (`0001, 0004, 0007, 0025, 0133`) e conjunto selvagem (`0010, 0016, 0019, 0043, 0054, 0074, 0092`) sem clonar histórico completo; segunda execução reaproveita cache.
- Viewer renderiza metadados, créditos e frames reais sem retângulos disfarçados de personagem.
