# AUX-04 — Relatório de Arquitetura do Vision Worker
- **Data**: 2026-12-14 | **Estado**: **PASS**
- `apps/desktop/src/app/core/vision/vision.worker.ts` com contratos tipados em `vision-worker.model.ts` (`InitializeVision`, `ProcessFrame`, `ShutdownVision`, `VisionResult`, `VisionError`).
- Transferência de `ImageBitmap` com `bitmap.close()` garantido em `finally` e fallback automático para `main-cpu` caso o ambiente não suporte Worker.
