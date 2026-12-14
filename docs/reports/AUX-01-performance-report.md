# AUX-01 — Relatório de Performance

- **Data**: 2026-12-14
- **Arquitetura de Baixa Latência**:
  - Simulação fixed-step (60Hz) desacoplada de Signals Angular (HUD atualizado a ~10Hz).
  - Inferência MediaPipe limitada a intervalo mínimo (~30ms) e fila `LatestOnlyFrameQueue` descartando frames antigos.
  - Métricas reais coletadas em `MetricsRingBuffer` (p50/p95) e expostas em `/observatory`.
- **Nota**: Medições de FPS/latência em hardware com webcam física permanecem pendentes de validação manual em `AUX-01-manual-hardware-validation.md`.
