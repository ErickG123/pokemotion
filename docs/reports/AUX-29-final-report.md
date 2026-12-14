# AUX-29 — Relatório Final: Game UI/UX, Immersive HUD & Presentation Profiles

**Branch:** `experiment/3d-engine`  
**Estado:** `PASS (Web / Vitest / Playwright E2E)` | `PENDENTE FISICO (Webcam / WebView2)`

## 1. Entregas
- **Menu Principal (`home.component.*`)**:
  - Layout em tela cheia (`100dvh`) com gradiente verde floresta à esquerda, logotipo `PokéMotion · 3D ADVENTURE`, item primário destacado em dourado/pergaminho, cenário ilustrado com trilha e preview animado de Bulbasaur e rodapé `Versão experimental 3D`.
- **HUD Modular (`hud-presentation.model.ts`, `game-shell.component.*`)**:
  - 4 perfis modulares derivados da mesma infraestrutura (`Minimalista`, `Contextual` padrão, `Completa`, `Debug`), alternáveis via botão ou atalho `H`.
  - Superior esquerdo: retrato circular, nome, nível, HP, XP, missão atual e alvo de combate.
  - Superior centro: pílula discreta da região (e telemetria técnica visível apenas no perfil `Debug`).
  - Inferior esquerdo/centro/direito: estado de controle, barra horizontal de 4 slots de habilidades/ações e acesso rápido ao menu de pausa.
- **Menu de Pausa (`game-shell.component.html`, `.scss`)**:
  - Cabeçalho `Aventura` + região, card do Pokémon com retrato e HP, grade de ações reais (`Equipe & Perfil`, `Golpes`, `HUD`, `Guia de gestos`, `Calibração`, `Configurações`) e botão `Continuar`.

## 2. Verificação
- `npm run ci`: **PASS** (`40` arquivos / `100` testes, `eslint`, `prettier`, `tsc`, `ng build`).
- `npx playwright test apps/desktop/e2e/aux29-ui-hud-overhaul.spec.ts`: **PASS** (`1/1` em `20.6s`, `0` erros de console).
- Evidências visuais inspecionadas em `docs/reports/assets/aux-29/` (`main-menu.png`, `hud-contextual.png`, `hud-debug.png`, `pause-menu.png`).
