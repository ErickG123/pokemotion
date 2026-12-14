# SPEC-AUX-25 — PokéMotion 3D: Advanced Gesture & Spatial Input Engine

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-17 a AUX-24

## 1. Escopo e Objetivo
Consolidar a projeção do joystick normalizado para a base da câmera no plano X/Z, suavização contra tremor, rearme explícito após perda de tracking, máquina de contexto de gestos (`exploration | combat | menu | cutscene | calibration`) e assistência de mira por cone, preservando integralmente teclado/mouse.

## 2. Requisitos Funcionais (25.01 a 25.06)
- **`projectJoystickToCameraXZ(moveX, moveY, yawDeg)`** (`packages/input-engine/src/spatial-input-3d.ts`): projeta entrada analógica na base da câmera sem espelhamento duplicado.
- **`SpatialCursor3DFilter`**: damping contra tremor, reset neutro e `rearmRequired` após perda de tracking.
- **`GestureContextGate`**: bloqueio de comandos inválidos por contexto e proteção contra repetição de gesto mantido.
- **`selectConeAssistedTarget`**: seleção por cone/distância a partir do cursor/mira.

## 3. Critérios de Aceite
1. Testes unitários cobrindo rotação de câmera, tremor, perda de tracking + rearme, conflito de contexto e mira por cone.
2. `npm run ci` aprovado sem regressões.
