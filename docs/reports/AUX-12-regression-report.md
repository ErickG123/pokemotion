# AUX-12 — Relatorio de Regressao (Web / Build / E2E)

| Check / Comando | Resultado | Escopo |
| :--- | :--- | :--- |
| `npm run ci` (`content:validate`, `eslint .`, `prettier --check`, `tsc`, `vitest run`, `ng build`) | **PASS** (`23` arquivos, `57` testes Vitest, `0` issues de conteudo, build `apps/desktop/dist/desktop`) | Monorepo Web + Packages |
| `npx playwright test apps/desktop/e2e/aux12-25d-complete.spec.ts apps/desktop/e2e/aux12-01-perspective-baseline.spec.ts apps/desktop/e2e/aux11-multi-biome.spec.ts apps/desktop/e2e/aux10-stabilization-and-evolution.spec.ts` | **PASS** (`4/4` testes em `21.0s`, zero erros de console) | Fluxo real `/starter-select` -> `/game` |
| Desktop Tauri WebView2 / `cargo test` | Não re-executado nesta etapa Web | `NAO VERIFICADO` em AUX-12 |
