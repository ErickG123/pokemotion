# AUX-01 — Relatório de Validação de Gestos e Calibração

- **Data**: 2026-12-14
- **Gestos Suportados**: `fist` (ataque básico), `open_palm` (habilidade especial / neutro), `pinch` (interação), `peace` (esquiva/dash), além de `KnnGestureModel` personalizável em JSON numérico seguro.
- **Evidências**: `packages/gesture-engine/src/index.spec.ts` (2/2) e `knn.spec.ts` (2/2) validam dead zone, normalização diagonal, supressão durante calibração, disparo único por transição e gate de amostras mínimas.
