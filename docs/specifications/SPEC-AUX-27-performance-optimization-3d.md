# SPEC-AUX-27 — PokéMotion 3D: 3D Performance & Resource Optimization

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-26

## 1. Escopo e Objetivo
Instrumentar frame time (`p50/p95/p99`), adicionar controle adaptativo de qualidade gráfica (`low | medium | high`) com histerese sem alterar física ou hitboxes, tratar `webglcontextlost`/`webglcontextrestored` e garantir descarte completo em trocas repetidas de região.

## 2. Requisitos Funcionais (27.01 a 27.05)
- **`FrameTelemetryTracker`** (`packages/renderer-3d/src/performance/performance-monitor-3d.ts`): buffer circular de `180` amostras calculando `p50Ms`, `p95Ms`, `p99Ms`, `avgFps` e `longTasks`.
- **`AdaptiveQualityController3D`**: troca entre `high | medium | low` com histerese mínima de `4000ms` (reduz `pixelRatioCap` e orçamento de sombras/VFX mantendo hitboxes intactos).
- **Lifecycle & Context Recovery (`three-host.component.ts`)**: tratamento de `webglcontextlost`/`webglcontextrestored` e `dispose()` completo de `world3d`, `vfx3d`, `camCtrl`, `rapierWorld` e `renderer`.

## 3. Critérios de Aceite
1. Testes unitários cobrindo `p50/p95/p99`, histerese anti-oscilação e ciclo de 20 builds/disposes de `buildWorld3D`.
2. E2E trocando regiões rapidamente sem erros de console.
