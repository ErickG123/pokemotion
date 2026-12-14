# SPEC-AUX-29 — PokéMotion 3D: Game UI/UX, Immersive HUD & Presentation Profiles

**Status:** Active  
**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-28

## 1. Escopo e Objetivo
Reformular a identidade visual do Menu Principal, da HUD de exploração/combate (com 4 perfis modulares derivados da mesma infraestrutura: `Minimalista`, `Contextual`, `Completa`, `Debug`) e do Menu de Pausa, seguindo fielmente os mockups aprovados em `docs/design/references/aux-29/` sem alterar regras de gameplay ou remover seletores usados pelos testes E2E.

## 2. Requisitos Funcionais
- **Menu Principal (`home.component.*`)**: fundo cênico em tela cheia (`100dvh`), logotipo `PokéMotion · 3D ADVENTURE` à esquerda, lista vertical com destaque dourado/pergaminho e indicação discreta `Versão experimental 3D`.
- **HUD Modular (`hud-presentation.model.ts`, `game-shell.component.*`)**:
  - Perfis: `minimal`, `contextual` (padrão), `complete`, `debug`.
  - Superior esquerdo: retrato circular, nome, nível, HP, XP e missão atual.
  - Superior centro: pílula discreta da região atual (e métricas técnicas apenas no modo `debug`).
  - Superior direito: minimapa/seletor de região e controles rápidos.
  - Inferior esquerdo: estado de controle/webcam e prévia minimizável.
  - Inferior centro: barra horizontal de 4 slots de habilidade/ação.
  - Inferior direito: acesso rápido a perfil/menu.
- **Menu de Pausa**: cabeçalho `Aventura`, card do Pokémon, grade 3x3 de ações reais e botão `Retomar aventura`.

## 3. Critérios de Aceite
1. `npm run ci` aprovado sem regressões.
2. E2E `aux29-ui-hud-overhaul.spec.ts` validando Menu Principal, troca entre os 4 perfis de HUD, Menu de Pausa e captura de screenshots em `docs/reports/assets/aux-29/`.
