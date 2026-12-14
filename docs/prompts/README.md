# PokéMotion — pacote de prompts Pokémon Exploration

## Como usar
1. Crie/abra um repositório `pokemotion` no Codex e extraia este pacote, por exemplo em `prompts/`.
2. Envie o conteúdo de `00-INSTRUCOES-GLOBAIS.md` e `EXP-00-fundacao.md` juntos na primeira execução. Peça ao agente para incorporar as regras em AGENTS.md.
3. Execute cada EXP em ordem, uma por vez; revise o relatório e corrija bloqueios críticos. Se usar o executor mestre, autorize apenas as fases desejadas e mantenha os gates.
4. Primeira fatia jogável: EXP-04 (teclado). Primeira experiência webcam: EXP-08 (sandbox). Primeira exploração completa: EXP-13 (mundo, combate, missões e party). EXP-15 estabiliza save/offline. EXP-18 é pesquisa opcional após a experiência principal estar funcionando. EXP-19 consolida a release local.

## Fases
| Fase | Entrega |
|---|---|
| EXP-00 | Fundação, SDD e prova de compatibilidade |
| EXP-01 | Shell desktop, design system e fluxo inicial |
| EXP-02 | Importador automático SpriteCollab |
| EXP-03 | Catálogo Pokémon offline e seleção de personagem |
| EXP-04 | Engine 2D, animações e sandbox jogável |
| EXP-05 | Captura real da webcam e diagnóstico |
| EXP-06 | MediaPipe local e rastreamento de mãos |
| EXP-07 | Calibração e motor de gestos |
| EXP-08 | Integração webcam → exploração e tutorial |
| EXP-09 | Arte original, mapas e colisões |
| EXP-10 | Pokémon selvagens, NPCs e IA de mundo |
| EXP-11 | Batalha em tempo real integrada à exploração |
| EXP-12 | Itens, coleta, inventário e progressão |
| EXP-13 | Missões, companheiros e ciclo de exploração |
| EXP-14 | Geração procedural de dungeons e biomas |
| EXP-15 | SQLite, saves e funcionamento offline |
| EXP-16 | Polimento visual, usabilidade e áudio |
| EXP-17 | Observatory, logs e métricas de visão/jogo |
| EXP-18 | Gesture Studio e treinamento personalizado opcional |
| EXP-19 | Auditoria global, performance e primeira versão |

## Referências técnicas
- https://github.com/PMDCollab/SpriteCollab — assets, README, licença e créditos.
- https://github.com/PMDCollab/SpriteCollab/blob/master/sprite/0001/AnimData.xml — exemplo real de metadados.
- https://developers.google.com/edge/api/mediapipe/js/tasks-vision.handlandmarker — API de rastreamento.
- https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer — gestos.
- https://docs.phaser.io/ — engine 2D; selecionar versão no spike.
- https://v2.tauri.app/reference/webview-versions/ — WebView2 e runtime.
- https://pokeapi.co/ — catálogo.

Os prompts são especificações de execução, não código implementado ou testado. O funcionamento com webcam física, a licença de distribuição, versões compatíveis e métricas reais devem ser verificados no repositório e hardware do usuário.
