# AUX-12.01 — Relatorio: Auditoria de Perspectiva, Direcao Artistica e Cena de Referencia

**Estado**: `APROVADO VISUAL E AUTOMATIZADO (WEB)` / `PENDENTE FISICO (WEBCAM)`

## 1. Matriz de Rastreabilidade (AUX-12.01)
| Requisito | Causa ou Hipotese | Implementacao | Arquivos | Teste | Evidencia | Resultado | Limitacoes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Reproduzir flutuacao e medir ancoragem por especie | `originY = 0.72` fixo + divergencia de `3 px` entre sombra do jogador (`+1`) e selvagens (`-2`) + selvagens voadores como `'terrestrial'` | Script de medicao pixel-a-pixel nos PNGs reais + marcadores de debug `F8` | `packages/game-domain/src/spatial.ts`, `phaser-host.component.ts` | Script Node + `aux12-01-perspective-baseline.spec.ts` | `AUX-12.01-perspective-inventory.md`, `baseline-pikachu.png` | Aprovado visual e automatizado | Correcao de `originY` por especie pertence a `AUX-12.02` |
| Inventario de compatibilidade artistica e matriz por bioma | Mistura de pisos 2D planos com sprites 3/4 PMDCollab e escala `2.5x` fracionaria em arvores | Classificacao de projecao, escala, licenca e lacunas por bioma | `docs/reports/AUX-12.01-perspective-inventory.md` | Revisao de arquivos e manifests | `AUX-12.01-perspective-inventory.md` | Aprovado visual | Packs itch.io continuam `PendingDownload` |
| SPEC de direcao artistica 2.5D (3/4) e ADR de profundidade | Ausencia de convencao documentada de unidade logica (`32 px`), luz (`315°`) e escala inteira (`2x`) | Criacao da SPEC e do ADR-0004 sem migracao para 3D/isometrico | `docs/specifications/SPEC-AUX-12-25d-visual-direction.md`, `docs/adr/ADR-0004-25d-simulated-depth-in-phaser.md` | Revisao arquitetural e `npm run ci` | Documentos versionados | Aprovado | Nenhuma |
| Regiao de referencia integrada A/B | Necessidade de comparar baseline vs composicao 2.5D na rota normal sem alterar saves | Adicionada `floresta-verdejante-25d-ref` com mesmo `seed = 2002`, sombras de contato em props e arvores `2x` | `packages/world-engine/src/index.ts`, `phaser-host.component.ts` | `terrain-catalog.spec.ts` + `aux12-01-perspective-baseline.spec.ts` | `candidate-ref-25d.png` | Aprovado visual e automatizado | Validacao fisica de webcam pendente |

## 2. Checks Executados
- `npm run ci`: `content:validate` (`0` issues), `eslint .`, `prettier --check`, `tsc` (packages + desktop), `vitest run` (`22` arquivos, `54` testes passando), `ng build` (`apps/desktop/dist/desktop`).
- `npx playwright test apps/desktop/e2e/aux12-01-perspective-baseline.spec.ts`: `1/1 passed` (`14.5s`), zero erros de console.
