# AUX-06 Cleanup & Removal Report

## 1. Itens Removidos com Segurança
| Item | Tipo | Motivo | Verificação Prévia |
| :--- | :--- | :--- | :--- |
| `content/encounters/.gitkeep` | `.gitkeep` | Substituído por `encounters.json` | Diretório populado |
| `content/moves/.gitkeep` | `.gitkeep` | Substituído por `moves.json` | Diretório populado |
| `content/quests/.gitkeep` | `.gitkeep` | Substituído por `quests.json` | Diretório populado |
| `content/worlds/.gitkeep` | `.gitkeep` | Substituído por `worlds.json` | Diretório populado |
| `tools/asset-import/.gitkeep`, `tools/model-training/.gitkeep`, `tools/world-art/.gitkeep` | `.gitkeep` | Subdiretórios vazios sem scripts internos | 0 referências |
| `docs/assets/.gitkeep` | `.gitkeep` | Diretório vazio sem uso | 0 referências |

## 2. Recursos Preservados após Auditoria
- `apps/desktop/src/app/features/spikes/`: **preservado** — importado por `ShellComponent` (`/diagnostics`) e validado no E2E `exp00-smoke.spec.ts`.
- `assets/generated/.gitkeep` e `assets/manifests/.gitkeep`: diretórios de saída gerados/sincronizados por `tools/sync-runtime-assets.mjs`.
- `docs/research/.gitkeep` e `research/{benchmarks,datasets,experiments,models}/.gitkeep`: áreas opcionais de pesquisa offline previstas no `AGENTS.md`.
