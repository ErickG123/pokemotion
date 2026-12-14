# AUX-06 Unused Resources Report

| Recurso | Localização | Referências Encontradas | Classificação | Ação |
| :--- | :--- | :--- | :--- | :--- |
| `features/spikes/*` | `apps/desktop/src/app/features/spikes/` | 0 referências em `app.routes.ts` ou outros módulos | Obsoleto | Remover na etapa de limpeza controlada |
| `tools/asset-import/.gitkeep`, `tools/model-training/.gitkeep`, `tools/world-art/.gitkeep` | `tools/*/` | 0 scripts internos (scripts ficam na raiz de `tools/`) | Redundante | Remover `.gitkeep` vazios sem scripts |
| `docs/assets/.gitkeep` | `docs/assets/` | 0 arquivos | Redundante | Remover `.gitkeep` |
| `content/*/.gitkeep` (4) | `content/*/` | Substituídos por arquivos JSON/manifests reais | Redundante após preenchimento | Remover após popular `content/` |
