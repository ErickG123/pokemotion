# AUX-02.00 — Plano de Implementação Incremental

1. **AUX-02.01 (Catálogo 30 Espécies)**: Expandir `spritecollab-cli.mjs`, `pokeapi-sync.mjs` e `@pokemotion/pokemon-domain` com todas as 26 espécies selvagens solicitadas; sincronizar sprites/portraits/AnimData e cache PokéAPI.
2. **AUX-02.02 a AUX-02.05 (Entidades, Spawn, IA e Navegação A*)**: Criar motor unificado de ecossistema em `@pokemotion/world-engine` / `@pokemotion/game-domain` com A* grid pathfinding, spawn por bioma/terreno seguro, 7 perfis de IA, percepção e telegraph de ataque.
3. **AUX-02.06 a AUX-02.12 (Combate, 18 Tipos, Habilidades, Animações e VFX Pixel-Art)**:
   - Implementar `@pokemotion/battle-engine` completo (`CombatSystem`, `MoveRegistry` orientado a dados, tabela 18 tipos, fórmula física/especial + STAB + crítico, 9 status effects, projéteis, AoE, investida/esquiva).
   - Implementar moves reais para Bulbasaur, Charmander, Squirtle, Pikachu, Eevee e espécies selvagens.
   - Criar gerador procedural de VFX pixel-art (`tools/world-art/generate-vfx.mjs`) para fogo, água, raio, folha, veneno, fantasma, impacto físico, cura e status.
4. **AUX-02.13 a AUX-02.18 (Gestos Avançados, Estabilidade, Mira, Gesture Lab & Tutorial)**:
   - Expandir `@pokemotion/gesture-engine` com `PointingUp`, `ThumbUp`, `ThumbDown`, buffer temporal (`SwipeLeft/Right/Up/Down`, `CircleClockwise/CounterClockwise`), `GestureStateMachine` (Neutral -> Candidate -> Holding -> Confirmed -> Triggered -> Released -> Cooldown).
   - Criar `TargetingSystem` (mais próximo, direção, manual/Tab/apontamento) e **Gesture Lab** (`/gesture-lab`) + **Tutorial de Combate** integrado na *Floresta Verdejante*.
5. **AUX-02.19 a AUX-02.24 (HUD de Combate, Feedback, Esquiva, Derrota/XP, Arena & Bestiário)**:
   - Atualizar `GameShellComponent` e `PhaserHostComponent` com combate real vertical ponta a ponta (Bulbasaur/Starters → selvagens → ataque por tecla/gesto → animação + VFX → dano flutuante → derrota → XP/level up).
   - Criar **Arena de Testes & Bestiário** (`/arena`).
6. **AUX-02.25 a AUX-02.29 (Observatory, Dataset, Benchmark 10/25/50/100, Testes, Screenshots & Relatórios)**.
