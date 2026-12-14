# AUX-12 — Comparacao de Performance e Ambiente

- **Ambiente**: Windows 11, Chromium Playwright headless (`1366x768`, `LOGICAL_WIDTH = 800`, `LOGICAL_HEIGHT = 450`, `cameraZoom = 1.0`).
- **Custos adicionados no loop**:
  - `computeDeterministicDepth()`: O(1) aritmetico por entidade.
  - `evaluateCanopyOcclusion()`: iteracao simples sobre lista estatica de copas/pilares sem alocacao por frame alem de `Set<string>` pequeno (`< 20` itens).
  - Atmosfera (`resolveBiomeAtmosphere`): `1` retangulo estatico criado no `create()` (`0` custo por frame).
- **Limitacao**: Telemetria fisica de webcam / 15 min interativo em GPU real nao executada em ambiente headless (`NÃO VERIFICADO` fisicamente).
