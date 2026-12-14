# AUX-08 Baseline & Audit Report

## 1. Auditoria de Repositório Irmão (`PokeExpedition`)
- Verificado `C:\Users\erick.alves\Documents\GitHub\PokeExpedition`: **não encontrado** no ambiente local.
- Seguindo a política da etapa, utilizamos fontes autorizadas/originais e referências técnicas públicas documentadas.

## 2. Inventário Inicial de VFX (Antes da Refatoração)
- Atlas atual: `assets/generated/world/vfx-library.png` (3.601 bytes, 12 linhas × 4 frames, 32×32 px).
- Duplicação encontrada: `VFX_ROW_BY_MOVE` declarado separadamente em `phaser-host.component.ts` e `move-dex.component.ts`.
- Lacunas visuais identificadas:
  - `Tackle`, `Scratch` e `Quick Attack` compartilhavam a mesma linha 0 (`physical_impact`).
  - `Ember` e `Flamethrower` compartilhavam a linha 3; `Thunder Shock` e `Thunderbolt` compartilhavam a linha 7.
  - `spawnVfx()` não aplicava rotação direcional nem fase de cast/impacto separada.
  - Ausência de cobertura para os 18 tipos elementais no manifesto de VFX.

## 3. Baseline de Performance (Handoff AUX-07)
- **1366×768**: `60.9 FPS` (`P50 = 16.7 ms`, `P95 = 16.7 ms`, `P99 = 16.8 ms`)
- **1920×1080**: `60.8 FPS` (`P50 = 16.7 ms`, `P95 = 16.8 ms`, `P99 = 16.8 ms`)
