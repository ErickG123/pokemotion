# AUX-21 — Relatório Final: Dynamic World, Weather & Time 3D

**Branch:** `experiment/3d-engine`  
**Estado:** `PASS (Web / Vitest / Playwright E2E)` | `PENDENTE FISICO (Webcam / WebView2)`

## 1. Entregas
- **21.01–21.02 Relógio e Clima Determinístico (`packages/world-engine/src/dynamic-world.ts`)**:
  - `WorldClockState` (`morning | day | evening | night`), pausa, `timeScale` configurável e wrap diário determinístico.
  - `WEATHER_PROFILES` (`clear`, `rain`, `storm`, `fog`, `snow`, `wind`, `sandstorm`), `resolveDeterministicWeather(...)` e `applyWeatherOverride(...)` com restauração automática via `stepWeatherState(...)`.
- **21.03–21.05 Atmosfera 3D (`sampleAtmosphere3D`, `three-host.component.ts`)**:
  - Interpolação suave de `scene.background`, `scene.fog`, `dirLight.intensity` e `hemi.intensity` sem estrobos rápidos.

## 2. Verificação
- `npm run ci`: **PASS** (`34` arquivos / `88` testes — incluindo `2/2` em `packages/world-engine/src/dynamic-world.spec.ts` — `eslint`, `prettier`, `tsc` e `ng build`).
- `npx playwright test apps/desktop/e2e/aux21-3d-dynamic-world.spec.ts`: **PASS** (`1/1` em `28.2s`, `0` erros de console).
- Evidência visual: `docs/reports/assets/aux-21/vale-nevado-atmo.png`.
