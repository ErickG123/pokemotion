# SPEC-AUX-21 — PokéMotion 3D: Dynamic World, Weather & Time

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-20

## 1. Escopo e Objetivo
Implementar relógio lógico determinístico (`morning | day | evening | night`) e registro de clima por bioma (`clear | rain | storm | fog | snow | wind | sandstorm`) com interpolação suave de iluminação/fog 3D e suporte a override temporário de combate, sem bloquear renderização ou webcam.

## 2. Requisitos Funcionais (21.01 a 21.05)
- **`WorldClockState` (`packages/world-engine/src/dynamic-world.ts`)**: tempo lógico em `worldMinutes`, pausa, `timeScale`, transição de períodos e persistência serializável.
- **`WeatherState` & `WEATHER_PROFILES`**: seleção determinística por `(seed, region, dayCount, period)` + `applyWeatherOverride` com restauração automática do clima natural.
- **Apresentação 3D (`sampleAtmosphere3D`)**: interpolação suave de cor do céu/fog e luz direcional/hemisférica integrada ao `three-host.component.ts` (sem estrobos rápidos).

## 3. Critérios de Aceite
1. Testes unitários cobrindo fronteiras de período, pausa, restauração de clima após override e determinismo por seed.
2. Exploração 3D normal sem erros de console.
