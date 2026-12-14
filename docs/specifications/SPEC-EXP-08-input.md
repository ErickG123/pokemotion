# SPEC-EXP-08 — Integração Webcam → Exploração e Tutorial

- **Fase**: EXP-08
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
- `InputRouter` e `ReplayInputAdapter` em `@pokemotion/input-engine` com arbitragem explícita (`keyboard` / `webcam` / `hybrid`) sem somar vetores, TTL de tracking e neutralização em pausa/modal/blur.
- Tutorial interativo integrado em `GameShellComponent` (calibrar, mover, parar, interagir, atacar/gesto) + HUD compacto.
