# AUX-17 — Handoff Técnico: Câmera e Cinematografia 3D

## 1. API e Contratos
- `CameraController3D` (`packages/renderer-3d/src/camera/camera-controller-3d.ts`):
  - `setProfile(profileId, transitionDurationSec)` e `cancelTransition()`.
  - `followTarget(targetX, targetY, targetZ, dtSec, zoom, mapWidthTiles?, mapHeightTiles?)`.
  - `clientToNdc(clientX, clientY, rect)`, `screenToWorldXZ(ndcX, ndcY, planeY)`, `worldToNdc(x, y, z)`.
  - `updateOcclusion(occluders, targetX, targetY, targetZ)`.
  - `getDebugSnapshot()`.

## 2. Próxima Etapa Solicitada
- **AUX-15.1 (`docs/prompts/AUX-15.01.md`)**: Aquisição, normalização, registry e integração runtime de pacotes ambientais 3D (substituindo primitivas por modelos GLB reais/autorizados e melhorando materiais de terreno), seguida de **AUX-18+**.
