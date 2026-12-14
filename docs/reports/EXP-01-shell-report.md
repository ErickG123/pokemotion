# Relatório de Fase — EXP-01: Shell Desktop, Design System e Fluxo Inicial

- **Fase**: EXP-01
- **Data**: 2026-12-14
- **Estado**: **PASS**

## 1. Entregas
- Tela inicial (`HomeComponent`): Novo Jogo, Continuar (desabilitado com motivo explícito enquanto sem save), Configurações, Diagnóstico, Créditos e Sair (`exit_app` em Tauri / aviso em Web).
- Configurações (`SettingsComponent` + `SettingsService` + contrato `AppSettings` em `@pokemotion/contracts`): idioma PT-BR/EN, tema (`dark-pixel`/`high-contrast`), modo de entrada preferencial, `reducedMotion`, espelho de câmera e fullscreen.
- Créditos (`CreditsComponent`) e retorno no Diagnóstico (`ShellComponent`).
- Feature `exploration` (`GameShellComponent` + `PhaserHostComponent`): canvas pixel-perfect (`pm-pixel-canvas`, `pixelArt: true`, `roundPixels: true`), `ResizeObserver`, pausa via `Escape`, cleanup sem duplicação de `<canvas>`.

## 2. Evidências Reais
- `npm run ci` (`lint`, `format:check`, `typecheck`, `test` 7/7, `ng build`): **PASS** (exit 0).
- `npm run test:e2e` (Playwright): **2 passed** (`exp00-smoke.spec.ts` + `exp01-shell.spec.ts` em `1024x768` e `1920x1080`, verificando ausência de `<canvas>` duplicado ao sair e reentrar e 0 erros de console).
