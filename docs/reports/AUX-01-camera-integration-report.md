# AUX-01 — Relatório de Integração de Câmera e Visão

- **Data**: 2026-12-14
- **Pipeline Implementado**: `Webcam (getUserMedia, audio: false)` → `MediaPipe HandLandmarker` (WASM + `hand_landmarker.task` locais) → `HandTracker` (até 2 mãos, espelho único) → `EmaSmoother2D` + `computeJoystickVector` → `classifyHandPose` + `GestureDebouncer` → `InputRouter` → `FixedStepExplorerSimulation`.
- **Comportamento de Modo Webcam**: Quando `preferredInputMode === 'webcam'` e a câmera não está autorizada/ativa, o jogo exibe o aviso explícito `webcam-required-prompt` sem retornar silenciosamente ao teclado.
- **Limitação**: Testes com webcam física real e WebView2 empacotado marcados como **NÃO VERIFICADO** nesta máquina automatizada.
