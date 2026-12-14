# AUX-04 — Matriz de Validação Funcional
| Requisito | Status | Evidência |
|---|---|---|
| Isolamento MediaPipe em Web Worker (`vision.worker.ts`) | **PASS** | `ng build` (`worker-Q5ZOQSCW.js`), `vision-runtime.service.ts` |
| Backpressure (`inFlight <= 1`, `RVFC`, `bitmap.close()`) | **PASS** | Revisão + build produção |
| Movimentação natural (`wander`) e direções 8 setores | **PASS** | `ecosystem.spec.ts` (4/4) |
| Animações sem reinício e baseadas em movimento real | **PASS** | `animation-engine.spec.ts` (2/2), `PhaserHostComponent` |
| Testes Web e E2E completos | **PASS** | `npm run ci` (37/37) + `npm run test:e2e` (5/5) |
| Validação de captura contínua com webcam física real | **NÃO VERIFICADO** | Pendente de execução manual em `AUX-04-manual-webcam-validation.md` |
