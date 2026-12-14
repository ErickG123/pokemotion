# AUX-01 — Checklist de Validação Manual em Hardware

Itens que dependem de webcam física e interação GUI no Windows 11 WebView2 (não simulados automaticamente):

1. Executar `npm run dev:desktop` (ou `apps/desktop/src-tauri/target/release/pokemotion-desktop.exe`).
2. Na exploração, alternar modo de entrada para `webcam` e clicar em *"Autorizar e Testar Webcam"*.
3. Confirmar abertura do stream de vídeo no WebView2, detecção de 21 landmarks e movimento do Pokémon sentado em frente ao notebook.
4. Cobrir a câmera / retirar a mão do enquadramento e confirmar parada imediata do Pokémon dentro do `trackingTimeoutMs` (250 ms).
5. Testar punho fechado (ataque) e pinça (interação) em iluminação normal e fraca.
