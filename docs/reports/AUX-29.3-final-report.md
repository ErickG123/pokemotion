# AUX-29.3 — Relatório Final: Main Menu 3D Cinematic Scene & Visual Fidelity

- **Branch**: `experiment/3d-engine`
- **Status**: **PASS (Web/Vitest/E2E PASS; Webcam física pendente)**
- **Data**: 2026-12-14

## 1. Entregas
- **Cena 3D Dedicada (`apps/desktop/src/app/features/home/scene/main-menu-scene.component.ts` + `.html` + `.scss` + `.model.ts`)**:
  - Carregada via `@defer (on idle)` no `HomeComponent`, preservando o bundle inicial em `1.92 MB` (`< 2.50 MB`).
  - Renderiza terreno 3D real (`createRegionMap('floresta-verdejante', 4242)` + `buildWorld3D`), modelos ambientais KayKit CC0 pré-carregados (`preloadEnvironmentModels3D()`), iluminação (`HemisphereLight` + `DirectionalLight` com sombras suaves + `Fog` + `ACESFilmicToneMapping`) e 4 Pokémon 3D animados (`0001`, `0004`, `0007`, `0025`) com destaque automático para o líder salvo no slot 3D.
  - Câmera cinematográfica suave na região centro-direita, respeitando `reducedMotion` e encerrando todos os recursos WebGL (`renderer`, `world3d`, `rigs`, `AnimationMixer`, `RAF`) ao sair do menu.
- **Refinamento da Interface (`apps/desktop/src/app/features/home/home.component.{ts,html,scss}`)**:
  - Mantida a leitura lateral com gradiente escuro, logotipo `PokéMotion` / `3D ADVENTURE`, destaque dourado na opção ativa, resumo real do save 3D (`Nv. · Região`), remoção do rótulo técnico `Navegador Web (Fallback)` e agrupamento das ferramentas de desenvolvimento em `Modo Dev` (`menu-dev-toggle`).

## 2. Evidências
- `npm run ci`: **PASS** (`40/40` arquivos, `101/101` testes Vitest, `eslint`, `prettier`, `tsc`, `ng build`).
- `npx playwright test apps/desktop/e2e/aux29-3-main-menu-3d.spec.ts`: **PASS** (`1/1` em `27.9s`, `0` erros de console).
- `npx playwright test apps/desktop/e2e/aux29-ui-hud-overhaul.spec.ts`: **PASS** (`1/1`, sem regressões).
- Screenshots validados em `docs/reports/assets/aux-29.3/` nas resoluções `1024x768`, `1280x720`, `1366x768` (com e sem save) e `1920x1080`.
