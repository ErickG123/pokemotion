# SPEC-EXP-01 — Shell Desktop, Design System e Fluxo Inicial

- **Fase**: EXP-01
- **Status**: Em execução
- **Data**: 2026-12-14

## 1. Escopo
Implementar o shell completo do aplicativo PokéMotion com navegação real:
- Tela inicial (`HomeComponent`): Novo Jogo, Continuar (desabilitado com motivo explícito enquanto sem save), Configurações, Diagnóstico, Créditos e Sair.
- Tela de Configurações (`SettingsComponent`): idioma (`pt-BR`/`en`), tema (`dark-pixel`/`high-contrast`), movimento reduzido (`reducedMotion`), modo de entrada preferencial (`keyboard`/`webcam`/`hybrid`), espelho de câmera e fullscreen opcional, persistidos via `SettingsService`.
- Tela de Créditos (`CreditsComponent`): atribuições técnicas e política de assets.
- Feature `exploration` (`GameShellComponent` + `PhaserHostComponent`): host Phaser pixel-perfect criado e destruído uma única vez por sessão, resize responsivo (`1024x768` e `1920x1080`), overlay HUD independente e cleanup garantido ao sair e reentrar.
- Diagnóstico (`DiagnosticsComponent`): preserva os spikes funcionais da EXP-00 com botão de retorno.

## 2. Contratos (`@pokemotion/contracts`)
- `AppSettings`: `{ language, theme, reducedMotion, fullscreen, preferredInputMode, mirrorCamera, masterVolume, musicVolume, sfxVolume }`.

## 3. Critérios de Aceite
- Navegação/voltar/resize funcionam em `1024x768` e `1920x1080`.
- Nenhum texto de UI fora do i18n (salvo nomes próprios).
- Zero templates/estilos inline em `.ts`; zero emojis na UI.
- Sair e reentrar em `exploration` não duplica `<canvas>` nem vaza listeners.
- Playwright E2E smoke valida fluxo completo.
