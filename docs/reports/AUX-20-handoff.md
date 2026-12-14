# AUX-20 — Handoff Técnico: VFX 3D

## 1. API e Contratos
- `VfxPreset3D`, `ELEMENTAL_VFX_PRESETS_3D`, `MOVE_VFX_PRESETS_3D`, `validateVfxPreset3D()` (`packages/renderer-3d/src/vfx/vfx-3d.model.ts`).
- `VfxEngine3D.spawnMoveEffect(moveId, elementType, phase, x, y, z)` e `clearAll()` (`packages/renderer-3d/src/vfx/vfx-3d-engine.ts`).

## 2. Próxima Etapa
- **AUX-21 (Dynamic World, Weather & Time)**: relógio de mundo determinístico (manhã/dia/tarde/noite), registro de clima (`clear`, `rain`, `storm`, `fog`, `snow`, `wind`, `sandstorm`), iluminação/fog 3D interpolados e volumes de chuva/neve/areia próximos à câmera.
