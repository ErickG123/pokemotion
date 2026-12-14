# SPEC-AUX-24 — PokéMotion 3D: Spatial Audio & Sound Engine

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-21 a AUX-23

## 1. Escopo e Objetivo
Adicionar áudio espacial 3D com atenuação por distância, pan estéreo relativo à câmera/ouvinte, limite de vozes simultâneas, passos por superfície (`grass | dirt | stone | water | wood | snow`) com cadência controlada e desbloqueio seguro de `AudioContext` sem solicitar microfone.

## 2. Requisitos Funcionais (24.01 a 24.05)
- **Planejador Espacial (`packages/renderer-3d/src/audio/spatial-audio.ts`)**: `SpatialAudioPlanner` com `maxActiveVoices = 12`, atenuação `computeSpatialMix(...)` e `resolveFootstepSurface(...)`.
- **`AudioMixerService` (`apps/desktop/src/app/core/audio/audio-mixer.service.ts`)**: `AudioContext` único, `StereoPannerNode`, `playSpatialSfx(...)`, `playFootstep(...)`, mute/volume e tolerância a `suspended`.
- **Integração 3D (`three-host.component.ts`)**: passos espaciais apenas quando em movimento no solo (cooldown `320ms`) e SFX posicionais em ataques/impactos.

## 3. Critérios de Aceite
1. Testes unitários cobrindo 20 emissores simultâneos (teto 12 vozes), atenuação por distância, pan estéreo e mapeamento de superfícies.
2. `npm run ci` aprovado sem regressões.
