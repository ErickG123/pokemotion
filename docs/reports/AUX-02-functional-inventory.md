# AUX-02.00 — Inventário Funcional

| Módulo / Funcionalidade | Estado Atual | O que Reaproveitar | Lacuna para AUX-02 |
|---|---|---|---|
| Exploração (`PhaserHostComponent`) | **Implementada e validada** | Mapa *Floresta Verdejante*, sprites 8 direções, `InputRouter`, `FixedStepExplorerSimulation` | Integrar entidades selvagens, combate, projéteis, VFX, esquiva, alvo e tutorial. |
| Catálogo & Importador | **Implementada e validada (12 espécies)** | `spritecollab-cli.mjs`, `pokeapi-sync.mjs`, `parseAnimDataXml`, `STARTER_CATALOG` | Expandir para 30 espécies únicas (5 starters + 26 selvagens, Pikachu em ambas listas). |
| Entidades & Spawn | **Protótipo em domínio** | `WildNpcEntity`, `SeededRng`, `validateWorldMap` | Unificar modelo de entidade, biomas, spawn seguro em *Floresta Verdejante* e ativação por distância. |
| IA & Navegação | **Protótipo em domínio** | `stepWildAi` básico | Perfis (Pacífico, Curioso, Cauteloso, Territorial, Agressivo, Defensivo, Social), A* escalonado e telegraph de ataque. |
| Combate & Habilidades | **Protótipo mínimo** | `applyMoveHit` | `CombatSystem`, `MoveRegistry` orientado a dados, 18 tipos, status, habilidades dos 5 starters e 12+ selvagens. |
| Gestos & Calibração | **Implementada (básica)** | `VisionRuntimeService`, `HandTracker`, `EmaSmoother2D`, `computeJoystickVector`, `KnnGestureModel` | `PointingUp`, `ThumbUp`, `ThumbDown`, swipes/círculos temporais, `GestureStateMachine`, Gesture Lab e Arena. |
| HUD & Feedback | **Implementada (exploração)** | Top-left portrait/HP/XP, modo input, webcam overlay | Slots de habilidades com cooldown, alvo selecionado, números de dano, barra de status, SFX de combate. |
| Observatory | **Implementada (visão)** | `MetricsRingBuffer`, `ObservatoryComponent` | Métricas de combate, correlação evento→dano e benchmark 10/25/50/100 entidades. |
