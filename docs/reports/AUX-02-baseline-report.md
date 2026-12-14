# AUX-02.00 — Relatório de Baseline (Auditoria Inicial)

- **Data**: 2026-12-14
- **Escopo**: Auditoria técnica do ecossistema Pokémon, combate em tempo real e gestos avançados antes da implementação de AUX-02.01 a AUX-02.29.

## 1. Achados Críticos da Auditoria
1. **Ações no HUD (`Space / Fist`, `E / Pinch`, `Shift / Peace`)**:
   - **Estado real**: Os contratos `InputIntent.actions` (`attack`, `interact`, `dash`), `KeyboardInputAdapter` e `classifyHandPose` já produzem bordas de evento (`edge-triggered`). Contudo, `PhaserHostComponent` apenas anima movimento no mapa *Floresta Verdejante* e **não** instancia inimigos selvagens, **não** dispara hitboxes/projéteis, **não** aplica dano nem executa esquiva com invulnerabilidade.
   - **Classificação**: Contrato de input conectado à simulação, porém **sem mecânica de combate/esquiva/interação conectada na cena**.
2. **Catálogo Pokémon (`@pokemotion/pokemon-domain`)**:
   - Possui 5 starters e 7 selvagens (12 espécies). Precisa expandir para incluir todas as 26 espécies selvagens iniciais listadas na AUX-02.01 com sincronização SpriteCollab + PokéAPI.
3. **Combate (`@pokemotion/battle-engine`)**:
   - Possui apenas `applyMoveHit` simples com 5 tipos elementais. Faltam tabela completa dos 18 tipos, categorias físico/especial, STAB, crítico, `MoveRegistry` orientado a dados, estratégias (corpo a corpo, direcional, investida, projétil, área/cone, status), e efeitos (`Burn`, `Poison`, `Paralysis`, `Sleep`, `Freeze`, `Confusion`, `Slow`, `Stun`, `Flinch`).
4. **Spawn, Entidades, IA e Navegação (`@pokemotion/game-domain`, `@pokemotion/world-engine`)**:
   - Existem protótipos de `spawnWildEntities`, `stepWildAi` e BFS de validação de mapa, mas não estão integrados à cena *Floresta Verdejante* nem possuem A*, perfis comportamentais completos, percepção por obstáculos ou pooling/ativação por distância.
5. **Gestos Avançados & Gesture Lab (`@pokemotion/gesture-engine`)**:
   - `classifyHandPose` detecta `pinch`, `fist`, `peace`, `open_palm`; faltam `PointingUp`, `ThumbUp`, `ThumbDown`, buffer temporal para gestos dinâmicos (`SwipeLeft/Right/Up/Down`, `CircleClockwise/CounterClockwise`), máquina de estados explícita (`Neutral -> Candidate -> Holding -> Confirmed -> Triggered -> Released -> Cooldown`) e a ferramenta dedicada **Gesture Lab**.
