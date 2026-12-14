# SPEC-EXP-07 — Calibração e Motor de Gestos

- **Fase**: EXP-07
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
- Wizard de calibração (`CalibrationWizardComponent`) + `CalibrationService` persistido localmente.
- `RelativeJoystick` (dead zone, EMA smoothing, normalização, 8 direções) e `classifyHandPose` (`fist`, `open_palm`, `pinch`, `thumbs_up`, `peace`, `neutral`) com `GestureDebouncer` (edge-triggered, cooldown, neutralização por timeout ~250ms).
- Suporte a modo uma mão, inversão de mãos e replay determinístico de landmarks.
