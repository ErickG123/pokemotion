# AUX-03.00 — Inventário de Animações PMDCollab

- **Espécies provisionadas**: 30 espécies (`0001` a `0133`) em `assets/generated/spritecollab/`.
- **Arquivos disponíveis**: `AnimData.xml`, `Idle-Anim.png`, `Walk-Anim.png`, `Attack-Anim.png`, `Hurt-Anim.png`, `Sleep-Anim.png`, sombras e portraits (conforme disponibilidade real de cada espécie).
- **Lacuna**: Falta `AnimationEngine` com prioridades explícitas (`Faint > Stunned > Hurt > SpecialAttack > BasicAttack > Dodge > Walk > Idle`), timeline de eventos (`prep`, `hit_window`, `recover`) e reprodução real de `Attack`/`Hurt` no `PhaserHostComponent`.
