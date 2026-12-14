# AUX-30 — Handoff Técnico Final (Encerramento da Trilha AUX-14..AUX-30)

- **Branch**: `experiment/3d-engine`
- **Status Geral**: Todas as fases `AUX-13` a `AUX-30` concluídas na branch experimental `experiment/3d-engine`, com `npm run ci` verde (`40` suítes / `100` testes Vitest + build Angular + validação de conteúdo).

## Estado do Projeto
- **Engine 3D (`experiment/3d-engine`)**: Renderização Three.js, física Rapier3D fixed-timestep (`1/60s`), modelos GLB via Pokémon 3D API + fallback articulado, ambientação 3D KayKit CC0, IA + navegação A*, combate + VFX (`three.quarks`), áudio espacial Web Audio, câmera e oclusão, controles híbridos (webcam/teclado/joystick), UX/HUD modular (AUX-29) e arquitetura limpa (AUX-30).
- **Engine 2D (Phaser)**: Preservada intacta na branch original (`main`) e sem acoplamento com os pacotes de domínio puro.
- **Pendências explícitas conhecidas**:
  - Validação manual com webcam física real e build desktop Tauri empacotado em hardware Windows 11 (não executáveis em ambiente headless).
  - Decisão de merge da branch `experiment/3d-engine` para `main` permanece sob controle explícito do usuário.
