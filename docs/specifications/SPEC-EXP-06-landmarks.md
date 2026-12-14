# SPEC-EXP-06 — MediaPipe Local e Rastreamento de Mãos

- **Fase**: EXP-06
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
- `HandTracker` em `@pokemotion/vision-engine` com continuidade de IDs (até 2 mãos), transform único de espelho horizontal, métricas de latência p50/p95 e detecção explícita de perda de tracking.
- `MediaPipeHandLandmarkerAdapter` usando WASM local (`/assets/wasm/mediapipe`) e timestamp estritamente crescente para `detectForVideo`.
- Fixtures de 21 landmarks para testes automatizados.
