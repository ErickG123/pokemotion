# AUX-17 — Relatório Final: Advanced Camera & Cinematic Engine 3D

**Branch:** `experiment/3d-engine`  
**Estado:** `PASS (Web / Vitest / Playwright E2E)` | `PENDENTE FISICO (Webcam / WebView2)`

## 1. Entregas
- **17.01 Contratos e Projeção (`camera-controller-3d.model.ts`, `camera-controller-3d.ts`)**:
  - Perfis de câmera tipados (`exploration`, `third_person`, `combat`, `dialogue`, `evolution`, `boss_intro`, `photo`) com `CAMERA_PRESETS`, `distance`, `pitchDeg`, `yawDeg`, `fov`, `damping`, `deadzoneRadius`, `minZoom`, `maxZoom` e `inputPolicy`.
  - Conversões centralizadas `clientToNdc(...)`, `screenToWorldXZ(ndcX, ndcY, planeY)` e `worldToNdc(...)`.
- **17.02 Acompanhamento e Oclusão Contextual**:
  - `followTarget(...)` com suavização exponencial independente de FPS (`1 - Math.exp(-damping * dtSec)`), dead zone, acompanhamento pelo `groundAnchorY` e clamping nos limites do mapa.
  - `updateOcclusion(...)` com clonagem de material apenas na instância oclusora (sem alterar materiais compartilhados globais) e restauração automática ao desobstruir.
- **17.03–17.05 Máquina de Estados, Diagnóstico e Integração (`three-host.component.ts`)**:
  - Troca contextual entre `exploration`, `combat` (quando há alvo válido) e `evolution`, mais `cancelTransition()` e `getDebugSnapshot()`.

## 2. Verificação
- `npm run ci`: **PASS** (`29` arquivos / `77` testes — incluindo `3/3` em `packages/renderer-3d/src/camera/camera-controller-3d.spec.ts` — `eslint`, `prettier`, `tsc` e `ng build`).
- `npx playwright test apps/desktop/e2e/aux17-3d-camera.spec.ts`: **PASS** (`1/1` em `28.4s`, `0` erros de console).
- Evidências visuais: `docs/reports/assets/aux-17/charmander-combat-camera.png` e `docs/reports/assets/aux-17/deserto-resized-camera.png`.
