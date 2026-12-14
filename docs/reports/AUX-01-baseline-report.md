# AUX-01.00 — Relatório de Baseline (Auditoria Inicial)

- **Data**: 2026-12-14
- **Escopo**: Auditoria técnica e funcional completa do estado atual do PokéMotion antes das evoluções AUX-01.01 a AUX-01.18.

## 1. Resumo Executivo
O repositório possui uma fundação sólida em monorepo (`npm workspaces`, Angular 22 zoneless, Tauri 2 + Rust + `rusqlite`, Phaser 3.90.0, MediaPipe WASM local, ESLint com fronteiras e suíte Vitest/Playwright verde). Contudo, a auditoria revelou que diversas entregas ainda operam em nível de **protótipo técnico** ou **diagnóstico isolado**, sem integração completa no fluxo principal de exploração:

1. **Spritesheets na Seleção (`StarterSelectComponent`)**: O card exibe `<img src=".../Idle-Anim.png">` diretamente, mostrando a spritesheet inteira (todas as direções e frames) em vez de um personagem individual animado.
2. **Importador PMDCollab (`spritecollab-cli.mjs`)**: Baixa apenas `AnimData.xml`, `Idle-Anim.png` e `Walk-Anim.png`. Não baixa `*-Offsets.png`, `*-Shadow.png`, `Attack-Anim.png`, `Hurt-Anim.png`, `Sleep-Anim.png` nem portraits (`portrait.png` / `Normal.png` do tracker).
3. **Cenário de Exploração (`PhaserHostComponent`)**: Usa um retângulo verde sólido com linhas de grid e obstáculos retangulares cinzas em vez de tilemaps pixel-art (`Floresta Verdejante`) com camadas e oclusão de copas/troncos.
4. **Visão Computacional na Exploração**: A webcam e o MediaPipe `FilesetResolver` existem apenas na tela `/diagnostics` (`CameraVisionSpikeComponent`). O `PhaserHostComponent` lê exclusivamente `KeyboardInputAdapter`, ignorando `SettingsService.preferredInputMode` (`webcam` / `hybrid`), `CalibrationService`, `HandTracker` e `InputRouter`.
5. **Modelo MediaPipe Local**: Os binários WASM de `@mediapipe/tasks-vision` estão sincronizados em `/assets/wasm/mediapipe/`, mas o arquivo de modelo `hand_landmarker.task` ainda não foi provisionado localmente para execução offline de `HandLandmarker.createFromOptions`.
6. **HUD e Identidade Visual**: O HUD de exploração atual exibe 4 pílulas técnicas (entrada, posição X/Y, direção) em vez de um HUD de jogo (retrato, nome, HP, XP, região/objetivo, habilidades, preview opcional da webcam).

## 2. Conclusão da Auditoria
A arquitetura de pacotes (`@pokemotion/*`) está bem separada e pronta para receber a integração real sem reescrever o projeto. O foco das fases **AUX-01.01 a AUX-01.18** será conectar esses blocos ponta a ponta, corrigir a renderização de sprites, gerar o cenário natural *Floresta Verdejante*, integrar o pipeline Webcam → MediaPipe → Landmarks → Gestos → `InputRouter` → Pokémon, e elevar a interface para identidade visual de jogo.
