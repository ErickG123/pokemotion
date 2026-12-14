# AUX-24 — Handoff Técnico: Áudio Espacial

## 1. API e Contratos
- `SpatialAudioPlanner`, `resolveFootstepSurface`, `resolveFootstepTone` (`packages/renderer-3d/src/audio/spatial-audio.ts`).
- `AudioMixerService.playSpatialSfx` e `playFootstep` (`apps/desktop/src/app/core/audio/audio-mixer.service.ts`).

## 2. Próxima Etapa
- **AUX-25 (Advanced Gesture & Spatial Input Engine)**: mira espacial 3D calibrada com câmera, projeção de joystick na base da câmera X/Z, máquina de contexto de gestos (exploração/combate/menu/cutscene), rearme após perda de tracking e preservação total de teclado/mouse.
