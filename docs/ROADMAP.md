# Roadmap — PokéMotion

| Fase | Título | Status | Relatório |
|---|---|---|---|
| EXP-00 | Fundação, SDD e prova de compatibilidade | PARTIAL (Web/Build PASS; Câmera física pendente) | [EXP-00-fundacao-report.md](reports/EXP-00-fundacao-report.md) |
| EXP-01 | Shell desktop, design system e fluxo inicial | PASS | [EXP-01-shell-report.md](reports/EXP-01-shell-report.md) |
| EXP-02 | Importador automático SpriteCollab | PASS | [EXP-02-assets-pmd-report.md](reports/EXP-02-assets-pmd-report.md) |
| EXP-03 | Catálogo Pokémon offline e seleção de personagem | PASS | [EXP-03-catalogo-report.md](reports/EXP-03-catalogo-report.md) |
| EXP-04 | Engine 2D, animações e sandbox jogável | PASS | [EXP-04-engine-2d-report.md](reports/EXP-04-engine-2d-report.md) |
| EXP-05 | Captura real da webcam e diagnóstico | PARTIAL (Hardware físico pendente) | [EXP-05-camera-report.md](reports/EXP-05-camera-report.md) |
| EXP-06 | MediaPipe local e rastreamento de mãos | PARTIAL (Modelo físico pendente) | [EXP-06-landmarks-report.md](reports/EXP-06-landmarks-report.md) |
| EXP-07 | Calibração e motor de gestos | PASS | [EXP-07-calibracao-report.md](reports/EXP-07-calibracao-report.md) |
| EXP-08 | Integração webcam → exploração e tutorial | PASS | [EXP-08-input-report.md](reports/EXP-08-input-report.md) |
| EXP-09 | Arte original, mapas e colisões | PASS | [EXP-09-mundo-report.md](reports/EXP-09-mundo-report.md) |
| EXP-10 | Pokémon selvagens, NPCs e IA de mundo | PASS | [EXP-10-selvagens-report.md](reports/EXP-10-selvagens-report.md) |
| EXP-11 | Batalha em tempo real integrada à exploração | PASS | [EXP-11-combate-report.md](reports/EXP-11-combate-report.md) |
| EXP-12 | Itens, coleta, inventário e progressão | PASS | [EXP-12-inventario-report.md](reports/EXP-12-inventario-report.md) |
| EXP-13 | Missões, companheiros e ciclo de exploração | PASS | [EXP-13-missoes-report.md](reports/EXP-13-missoes-report.md) |
| EXP-14 | Geração procedural de dungeons e biomas | PASS | [EXP-14-dungeons-report.md](reports/EXP-14-dungeons-report.md) |
| EXP-15 | SQLite, saves e funcionamento offline | PASS | [EXP-15-persistencia-report.md](reports/EXP-15-persistencia-report.md) |
| EXP-16 | Polimento visual, usabilidade e áudio | PASS | [EXP-16-visual-audio-report.md](reports/EXP-16-visual-audio-report.md) |
| EXP-17 | Observatory, logs e métricas de visão/jogo | PASS | [EXP-17-observatory-report.md](reports/EXP-17-observatory-report.md) |
| EXP-18 | Gesture Studio e treinamento personalizado opcional | PASS | [EXP-18-gestos-ia-report.md](reports/EXP-18-gestos-ia-report.md) |
| EXP-19 | Auditoria global, performance e primeira versão | PARTIAL (Hardware webcam pendente) | [EXP-19-auditoria-report.md](reports/EXP-19-auditoria-report.md) |
| AUX-05 | Auditoria, refatoração modular Rust/Tauri, SQLite, CSP e PlatformService | PARTIAL (GUI WebView2 interativa pendente) | [AUX-05-final-report.md](reports/AUX-05-final-report.md) |
| AUX-06 | Auditoria global, arquitetura orientada a conteúdo, sistemas pendentes e limpeza | PARTIAL (Hardware webcam / GUI WebView2 pendentes) | [AUX-06-final-report.md](reports/AUX-06-final-report.md) |
| AUX-07 | Environment & World Visual Overhaul (Atlas PMD, Autotiling, Floresta Verdejante) | PARTIAL (Webcam física pendente) | [AUX-07-final-report.md](reports/AUX-07-final-report.md) |
| AUX-08 | Pokémon Battle VFX Overhaul (Atlas 24×6, MOVE_VFX_REGISTRY, Bulbasaur slice) | PARTIAL (Webcam física pendente) | [AUX-08-final-report.md](reports/AUX-08-final-report.md) |
| AUX-09 | Auditoria de Assets, PixelHole Overworld, Inspector F8 e Consolidação Visual | PARTIAL (Webcam física pendente) | [AUX-09-final-report.md](reports/AUX-09-final-report.md) |
| AUX-10 | Correção de Ancoragem, Mira, Ponte/Água, Evolução, Learnsets e Maestria | PARTIAL (Webcam física pendente) | [AUX-10-final-report.md](reports/AUX-10-final-report.md) |
| AUX-11 | Expansão da Biblioteca de Assets, DTEF Clean-Room e Reconstrução Multi-Bioma | PASS (Web/Build/E2E PASS; Itch.io manual / Webcam física fora de escopo) | [AUX-11-final-report.md](reports/AUX-11-final-report.md) |
| AUX-12.01 | Auditoria de Perspectiva 2.5D, Baseline de Ancoragem e Região de Referência A/B | PASS (Web/Visual/E2E PASS; Webcam física pendente) | [AUX-12.01-report.md](reports/AUX-12.01-report.md) |
| AUX-12.02..08 | 2.5D Overhaul: Ancoragem por Espécie, Y-Sorting, Oclusão, Penhascos, Atmosfera e Validação | PARTIAL (Web/Visual/E2E PASS; Webcam física & Desktop pendentes) | [AUX-12-final-report.md](reports/AUX-12-final-report.md) |
| AUX-13 | Experimento Full 3D (`Three.js` + `Rapier3D` + `Three.Quarks` + Pokémon 3D API) | PARTIAL / EXPERIMENTAL PASS (`experiment/3d-engine`; Web/GLBs/E2E PASS; Webcam física pendente) | [AUX-13-final-report.md](reports/AUX-13-final-report.md) |
| AUX-14 + 14.07 | Modelos 3D Pokémon, Anatomia, Sockets, Evolução ao Vivo e Locomotion Sync | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-14-final-report.md](reports/AUX-14-final-report.md) |
| AUX-15 | Terrenos 3D Suaves, Rios/Pontes, Vegetação Poisson + `InstancedMesh` e 30 Seeds | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-15-final-report.md](reports/AUX-15-final-report.md) |

| AUX-16 | Autoridade Física Rapier3D, Timestep Fixo, Perfis de Locomoção e Estados de Combate | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-16-final-report.md](reports/AUX-16-final-report.md) |

| AUX-17 | Câmera Avançada, Perfis Contextuais, Oclusão por Instância e Projeção Centralizada | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-17-final-report.md](reports/AUX-17-final-report.md) |

| AUX-15.01 | Aquisição KayKit CC0 (Medieval Hexagon + Dungeon Remastered), Cache/Normalizer e Textura de Terreno 3D | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-15.01-final-report.md](reports/AUX-15.01-final-report.md) |

| AUX-18 | Navegação A* por Superfície, Linha de Visão, Separação de Agentes, Orçamento e Replay IA | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-18-final-report.md](reports/AUX-18-final-report.md) |

| AUX-19 | Máquina de Execução de Combate, Deduplicação, Estratégias Espaciais, Chefes e Log | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-19-final-report.md](reports/AUX-19-final-report.md) |

| AUX-20 | Schema VFX 3D, Biblioteca Elemental (18 Tipos + Golpes), Material Compartilhado e Orçamento | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-20-final-report.md](reports/AUX-20-final-report.md) |

| AUX-21 | Relógio Lógico, Registro de Clima Determinístico e Atmosfera/Fog 3D Interpolada | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-21-final-report.md](reports/AUX-21-final-report.md) |

| AUX-22 | Equipe (4 membros + reserva), Recrutamento Idempotente, Formação e Troca de Líder | PASS (Web/Vitest PASS; Webcam física pendente) | [AUX-22-final-report.md](reports/AUX-22-final-report.md) |

| AUX-23 | World Studio Content API (`StudioCommandStack`), Proteção Path Traversal e CLI JSON | PASS (Web/Vitest/CLI PASS; Webcam física pendente) | [AUX-23-final-report.md](reports/AUX-23-final-report.md) |

| AUX-24 | Planejador de Áudio Espacial (12 vozes, Pan/Distância) e Passos por Superfície 3D | PASS (Web/Vitest PASS; Webcam física pendente) | [AUX-24-final-report.md](reports/AUX-24-final-report.md) |

| AUX-25 | Projeção Joystick->Câmera X/Z, Filtro Cursor/Rearme, Gate de Contexto e Mira por Cone | PASS (Web/Vitest PASS; Webcam física pendente) | [AUX-25-final-report.md](reports/AUX-25-final-report.md) |

| AUX-26 | Grafo de Missões sem Ciclos, Recompensas Atômicas, Expedição e Pokédex Monotônica | PASS (Web/Vitest PASS; Webcam física pendente) | [AUX-26-final-report.md](reports/AUX-26-final-report.md) |

| AUX-27 | Telemetria p50/p95/p99, Qualidade Adaptativa com Histerese e Lifecycle/Context Recovery | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-27-final-report.md](reports/AUX-27-final-report.md) |

| AUX-28 | Auditoria Global RC Experimental 3D (`40` suítes Vitest, `9` testes Rust, E2E Web, Matriz 2D vs 3D) | PASS (Web/Vitest/Rust PASS; Webcam física & Tauri bundle NOT RUN) | [AUX-28-final-report.md](reports/AUX-28-final-report.md) |

| AUX-29 | Menu Principal Imersivo, HUD Modular (4 Perfis) e Menu de Pausa Fiel aos Mockups | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-29-final-report.md](reports/AUX-29-final-report.md) |
| AUX-30 | Auditoria Estrutural, Separação de Modelos/Utilitários e Consolidação da Arquitetura | PASS | [AUX-30-final-report.md](reports/AUX-30-final-report.md) |
| AUX-19.1 | Integração Real de Combate 3D, Hitboxes, Dano Bilateral, VFX, Barras Contextuais & Combat Inspector | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-19.1-final-report.md](reports/AUX-19.1-final-report.md) |
| AUX-29.3 | Cena 3D Cinematográfica no Menu Principal (Three.js + KayKit + GLB Animados) | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-29.3-final-report.md](reports/AUX-29.3-final-report.md) |
| AUX-15.2 | Expansão CC0 (29 Assets), Terreno/Caminhos Orgânicos & Overhaul Visual Multi-Bioma | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-15.2-final-report.md](reports/AUX-15.2-final-report.md) |
| AUX-14.08 | Perfis Anatômicos, Correção Esquelética do Pikachu & Locomoção Multi-Postura | PASS (Web/Vitest/E2E PASS; Webcam física pendente) | [AUX-14.08-final-report.md](reports/AUX-14.08-final-report.md) |
| WORLD-03 | PokéMotion World Engine V3 (Terreno FBM, Biomas Distintos, Dungeons 3F, Física de Superfície, 28 Golpes VFX, CLI & Handbooks) | PASS (Web/Vitest/E2E/Rust PASS; Webcam física & Desktop bundle NÃO VERIFICADO) | [WORLD-03-final-report.md](reports/world-03/WORLD-03-final-report.md) |