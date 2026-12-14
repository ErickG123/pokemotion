# SPEC-EXP-05 — Captura Real da Webcam e Diagnóstico

- **Fase**: EXP-05
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
- Abstração `CameraPort` e `CameraDiagnostics` em `@pokemotion/vision-engine` com estados `idle/requesting/active/denied/unavailable/error/stopped`, `audio: false`, 640×480 @ 30 FPS alvo, contador de FPS real e frames descartados.
- `FakeCameraPort` para testes determinísticos sem hardware.
- `CameraConsentService` com seleção de dispositivo pós-permissão, tratamento de `track.ended`, `devicechange` e fallback para teclado.
