# Relatório de Fase — EXP-02: Importador Automático SpriteCollab

- **Fase**: EXP-02
- **Data**: 2026-12-14
- **Estado**: **PASS**

## 1. Entregas
- Parser XML seguro (`parseAnimDataXml`) e resolvedor com fallback (`resolveAnimationWithFallback`) em `@pokemotion/asset-engine` com proteção contra `<!DOCTYPE`/`<!ENTITY>` e validação de dimensões/durações.
- CLI `tools/asset-import/spritecollab-cli.mjs` (`sync`, `inspect`, `validate`, `build`) com escrita atômica, SHA-256, modo `--offline` e registro de créditos/licença (`CC BY-NC 4.0`).
- Viewer de Sprites (`AssetsViewerComponent`) em `/assets-viewer` exibindo spritesheet real, animações parseadas, licença e créditos.

## 2. Evidências Reais
- `node tools/asset-import/spritecollab-cli.mjs sync`: 12/12 espécies sincronizadas (`0001, 0004, 0007, 0025, 0133` e `0010, 0016, 0019, 0043, 0054, 0074, 0092`).
- `node tools/asset-import/spritecollab-cli.mjs sync --offline`: 12/12 `cached`.
- `node tools/asset-import/spritecollab-cli.mjs validate`: 12/12 `valid: true`.
- `packages/asset-engine/src/index.spec.ts`: 2/2 testes passando (XXE, `CopyOf` alias, fallback e dimensões inválidas).
