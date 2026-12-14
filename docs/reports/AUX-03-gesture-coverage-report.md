# AUX-03.00 — Relatório de Cobertura de Gestos

| Movimento / Gesto | Estado Atual | Classificador | Lacuna AUX-03 |
|---|---|---|---|
| 8 Direções + Neutro (palma relativa) | **Implementado e validado** | `computeJoystickVector` + `EmaSmoother2D` | Documentar no `GestureRegistry` + demonstração animada. |
| Punho fechado (`fist`) -> Ataque | **Implementado** | `classifyHandPose` | Card visual, prática interativa e feedback no HUD. |
| Palma aberta (`open_palm`) -> Especial | **Implementado** | `classifyHandPose` | Card visual, prática interativa e feedback no HUD. |
| Dois dedos (`peace`) -> Esquiva | **Implementado** | `classifyHandPose` | Card visual, prática interativa e feedback no HUD. |
| Pinça (`pinch`) -> Interagir | **Implementado** | `classifyHandPose` | Card visual, prática interativa e feedback no HUD. |
| Apontamento (`pointing_up`) -> Alvo | **Implementado** | `classifyHandPose` | Card visual e prática interativa. |
| Polegar cima/baixo (`thumbs_up`/`down`) | **Implementado** | `classifyHandPose` | Card visual e prática interativa. |
| Movimento circular / Emissão frontal | **Parcial (`DynamicGestureBuffer` swipes)** | Próprio temporal | Adicionar `circle_cw`/`circle_ccw` + aviso de limitação Z monocular. |
