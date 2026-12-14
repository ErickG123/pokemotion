# SPEC-AUX-17 — PokéMotion 3D: Advanced Camera & Cinematic Engine

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-16

## 1. Escopo e Objetivo
Consolidar `CameraController3D` em `@pokemotion/renderer-3d` com perfis de câmera contextualizados, acompanhamento suavizado independente de FPS, limites de mapa, oclusão contextual de copas sem alterar materiais globais, projeção centralizada CSS/NDC/mundo e máquina de estados de transição.

## 2. Requisitos Funcionais (17.01 a 17.05)

### 17.01 — Contratos e Projeção
- Perfis: `'exploration' | 'third_person' | 'combat' | 'dialogue' | 'evolution' | 'boss_intro' | 'photo'`.
- `CameraPreset3D`: `id`, `distance`, `pitchDeg`, `yawDeg`, `fov`, `damping`, `deadzoneRadius`, `minZoom`, `maxZoom`, `inputPolicy` (`allowed | queued | blocked`).
- Conversões centralizadas em `CameraController3D`: `clientToNdc(...)`, `screenToWorldXZ(...)`, `worldToNdc(...)`, `raycastAimPoint(...)` considerando `zoom`, `yaw`, `resize` e altura do terreno.

### 17.02 — Acompanhamento e Oclusão
- `followTarget(...)` acompanha `groundAnchorY` com suavização exponencial `1 - Math.exp(-damping * dtSec)`, dead zone configurável e clamping aos limites do mapa.
- `updateOcclusion(occluderObjects, targetPos)`: consulta interseções entre câmera e alvo, aplicando transparência apenas nas instâncias oclusoras sem mutar materiais compartilhados globais, restaurando quando desobstruído.

### 17.03 & 17.04 — Perfis e Máquina de Estados
- `setProfile(profileId, options)` e `cancelTransition()` com retorno limpo à exploração ao perder alvo, trocar mapa, redimensionar ou pausar.
- Direção de câmera/movimento recalculada com segurança apenas fora de gestos de ataque ativos.

### 17.05 — Diagnóstico
- `getDebugSnapshot()` expõe `profile`, `state`, `inputPolicy`, `target`, `yawDeg`, `pitchDeg`, `zoom`, `occludedCount` e `lastAimHit`.

## 3. Critérios de Aceite
1. Testes unitários cobrindo conversões com zoom/yaw/resize/terreno elevado, dead zone, limites de mapa, troca/cancelamento de perfis e oclusão contextual sem mutação global.
2. Exploração 3D normal sem inversão de controles, sem perda de alvo e com enquadramento estável em troca de região e combate.
