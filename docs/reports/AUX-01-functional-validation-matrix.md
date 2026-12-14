# AUX-01 — Matriz de Validação Funcional

| Requisito | Status | Evidência |
|---|---|---|
| Sprites individuais animados na seleção | **PASS** | `aux01-visual-regression.spec.ts` + `aux01-starter-select.png` |
| Sprite Inspector com BBox/Origin/8 direções | **PASS** | `aux01-sprite-inspector.png` + `AssetsViewerComponent` |
| Cenário pixel-art *Floresta Verdejante* | **PASS** | `world-engine/src/index.spec.ts` + `aux01-floresta-verdejante.png` |
| Câmera follow, zoom configurável e colisões | **PASS** | `PhaserHostComponent` + `game-domain/src/index.spec.ts` |
| Integração `InputRouter` (`keyboard`/`webcam`/`hybrid`) | **PASS** | `input-engine/src/index.spec.ts` + `aux01-visual-regression.spec.ts` |
| HUD de exploração e troca de idioma PT/EN | **PASS** | `exp01-shell.spec.ts` + `aux01-floresta-verdejante.png` |
| Webcam física + MediaPipe em hardware real | **NÃO VERIFICADO** | Pendente de execução manual em máquina com webcam |
