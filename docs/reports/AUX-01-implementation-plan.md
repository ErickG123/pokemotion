# AUX-01.00 — Plano de Implementação Incremental

1. **AUX-01.01 (Sprites & Inspector)**:
   - Atualizar `spritecollab-cli.mjs` para baixar `Attack-Anim.png`, `Hurt-Anim.png`, `Sleep-Anim.png`, `*-Offsets.png`, `*-Shadow.png` e portraits quando disponíveis.
   - Atualizar `@pokemotion/asset-engine` com resolução completa de frames, durações em ms, offsets de sombra/âncora e regras explícitas de fallback.
   - Criar componente reutilizável `<pm-sprite-preview>` (renderização `<canvas>` nearest-neighbor de frame individual animado) e `<pm-sprite-inspector>` acessível em `/assets-viewer` / `/observatory`.
   - Adicionar testes unitários para os 5 starters e espécies com sheets de dimensões diferentes (`0025` Pikachu `80x80` Attack vs `0074` Geodude vs `0010` Caterpie).
2. **AUX-01.02 & AUX-01.03 (Seleção de Pokémon & Design System)**:
   - Criar tokens de tema RPG natural (verde/marrom/bege/azul), separando visual de jogo das telas técnicas (`Observatory`, `Diagnostics`).
   - Redesenhar `StarterSelectComponent` com cards individuais animados (`<pm-sprite-preview>`), painel de detalhes (idle/walk, stats base vs balanceados, tipos, habilidades, cenário elemental dinâmico, busca/filtros e navegação por teclado).
3. **AUX-01.04 a AUX-01.06 (Cenário Procedural, Floresta Verdejante & Câmera/Colisões)**:
   - Evoluir `tools/world-art/generate-tileset.mjs` para gerar atlas pixel-art rico (grama, grama alta, caminhos, margens, água animada 2 frames, árvores multi-tile com copa/tronco separados, arbustos, flores, pedras, ponte).
   - Criar mapa `Floresta Verdejante` em `@pokemotion/world-engine` com 10 camadas lógicas, y-sort pelos pés, colisão apenas na base/tronco das árvores, ponte transitável sobre o rio, zoom configurável e debug overlay (`F3`).
4. **AUX-01.07 a AUX-01.12 (Visão Computacional Ponta a Ponta)**:
   - Provisionar `hand_landmarker.task` local via script reproduzível (`tools/sync-runtime-assets.mjs` / download cacheado) mantendo fallback gracioso se offline sem modelo.
   - Criar `VisionRuntimeService` (`core/vision/`) orquestrando `CameraPort` -> `HandLandmarker` -> `HandTracker` -> `RelativeJoystick` -> `classifyHandPose` -> `GestureDebouncer`, com estados explícitos (10 estados), overlay de 21 landmarks + centro da palma + zona neutra + vetor, e joystick diagnóstico.
   - Transformar `CalibrationWizardComponent` em fluxo guiado com etapas reais e opção de pular para teclado.
   - Integrar `InputRouter` no `PhaserHostComponent` respeitando `keyboard` / `webcam` / `hybrid` sem somar vetores e sem retorno silencioso ao teclado quando `webcam` falhar.
5. **AUX-01.13 a AUX-01.18 (HUD de Jogo, Settings, Observatory, Performance, Testes & Relatórios)**:
   - Substituir HUD técnico por HUD de exploração (retrato/sprite, nome, nível, HP, XP, região *Floresta Verdejante*, objetivo, barra de habilidades/cooldowns, preview recolhível da webcam).
   - Reorganizar `SettingsComponent` por categorias (Geral, Gráficos/Zoom, Áudio, Controles, Webcam, Calibração, Acessibilidade, Dados).
   - Conectar `ObservatoryComponent` ao `VisionRuntimeService` e simulação real (timeline de eventos + métricas reais + export JSON sem imagens).
   - Ampliar testes Vitest e Playwright (com fake media/replay e screenshots reais antes/depois) e gerar todos os relatórios `AUX-01-*`.
