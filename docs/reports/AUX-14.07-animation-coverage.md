# AUX-14.07 — Cobertura de Animações por Espécie

- **Clipes reais completos**: `0001` Bulbasaur (`9` clipes: `001aidle`, `001walk`, `001run`, `001fight_b`, `001fight_d`, `001jump_e`, `001jump_l`, `001jump_s`, `001ko`).
- **Clipes parciais mapeados com segurança**: `0006` Charizard (`Chariard_dizzy` -> `hurt`, `idle`/`walk` procedurais), `0025` Pikachu (`Impactrueno` -> `special_attack`), `0041` Zubat (`Take 001` -> `fly`), `0133..0471` Eevee/Eeveelutions (`Armature|ArmatureAction`), `0015` Beedrill (`ArmatureAction.001`).
- **GLBs estáticos (`33/46` regulares)**: utilizam animação procedural suave sincronizada por `LocomotionAnimationController3D` sobre o pivô normalizado (`Box3.min.y = 0`).
