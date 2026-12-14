# ADR-0003: Persistência SQLite e Estratégia de Câmera no Tauri 2 (Windows WebView2)

- **Status**: Aceito
- **Data**: 2026-12-14
- **Contexto**: O PokéMotion precisa persistir saves offline no desktop Windows 11 (Tauri 2 + WebView2) e acessar a webcam via `getUserMedia` somente após consentimento explícito. Em ambientes WebView2 corporativos ou sem hardware de câmera, o acesso à webcam ou a compilação nativa pode enfrentar restrições.
- **Decisão**:
  - **Persistência SQLite**: utilizar **`rusqlite` (com `bundled` feature)** diretamente na camada Rust (`apps/desktop/src-tauri/src/persistence/`) em vez de `tauri-plugin-sql`, garantindo migrations SQL versionadas, transações explícitas, queries parametrizadas, tipagem forte de domínio em Rust e zero exposição de SQL arbitrário ao frontend via IPC.
  - **Câmera no Tauri 2 / WebView2**:
    - Acesso via `navigator.mediaDevices.getUserMedia({ video: ..., audio: false })` disparado exclusivamente por ação do usuário.
    - CSP restritiva em `tauri.conf.json` permitindo `media-src 'self' mediastream: blob:` e `script-src 'self' 'wasm-unsafe-eval'` para MediaPipe WASM local, sem remote IPC.
    - **Plano de Fallback**: caso o WebView2 bloqueie permissão, não haja webcam física ou ocorra erro de driver, o aplicativo registra o diagnóstico estruturado, exibe instruções claras ao usuário e mantém o **modo teclado/mouse** 100% funcional como alternativa equivalente.
- **Consequências**:
  - Banco SQLite encapsulado por comandos Tauri finos e seguros.
  - Nenhuma dependência de rede para SQLite ou para o fallback de entrada.
