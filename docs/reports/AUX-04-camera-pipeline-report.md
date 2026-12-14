# AUX-04 — Relatório do Pipeline da Câmera
- **Data**: 2026-12-14 | **Estado**: **PASS** (código) / **NÃO VERIFICADO** (webcam física)
- `VisionRuntimeService` usa `requestVideoFrameCallback` (fallback `rAF`), descarta frames duplicados (`currentTime === lastVideoTime`) e limita inferência a `inFlight === false` + intervalo mínimo `33ms` (~30 FPS cap).
