# AUX-03.00 — Relatório de Baseline (Auditoria Funcional e Visual)

- **Data**: 2026-12-14
- **Escopo**: Auditoria de gestos, animações PMDCollab e efeitos visuais antes das implementações AUX-03.01 a AUX-03.38.

## Achados Principais
1. **Manual de Gestos**: Não existe ainda uma central unificada (`GestureRegistry`) nem o *Guia do Treinador* com demonstrações articuladas de mãos, prática interativa, centro de treinamento ou persistência de aprendizado.
2. **Animações de Combate na Exploração**: `PhaserHostComponent` carrega `Idle-Anim.png` e `Walk-Anim.png` para todas as espécies, mas ainda **não** reproduz `Attack-Anim.png` / `Hurt-Anim.png` durante ataques e impactos, nem possui máquina de prioridades impedindo que `Walk` sobrescreva `Attack`.
3. **Efeitos Visuais (VFX)**: `vfx-v1.png` possui 8 ícones estáticos 32x32 (1 frame por elemento), sem variação específica entre habilidades (ex.: `Vine Whip` vs `Razor Leaf` vs `Ember` vs `Thunderbolt` vs `Water Pulse`), sem rotação direcional, sem animação multi-frame e sem `VfxRegistry`/`VfxStudio`/`MoveDex`.
4. **HUD**: Exibe o último estado técnico em `<pm-webcam-overlay>` (`no_hand`, `neutral`), precisando de feedback localizado e breve de gesto reconhecido -> habilidade executada.
