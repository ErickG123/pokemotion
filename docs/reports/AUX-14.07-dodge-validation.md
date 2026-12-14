# AUX-14.07 — Validação de Esquivas (Dodge)

- `triggerDodge(nowMs, 360)` sincroniza a janela de invulnerabilidade (`380 ms`), `playbackSpeed = 1.65`, elevação transitória de esquiva (`0.12` no `visualPivot`) e burst de partículas `Three.Quarks` no `ThreeHostComponent`.
- Validado em `locomotion-sync.spec.ts` (`triggerDodge` + `update`).
