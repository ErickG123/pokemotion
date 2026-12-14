# Threat Model — PokéMotion (EXP-00)

## Ativos e Superfícies de Risco
1. **Fluxo de Vídeo da Webcam**:
   - *Ameaça*: captura silenciosa sem conhecimento do usuário, vazamento de frames em logs/rede ou retenção em disco.
   - *Mitigação*: `getUserMedia` acionado exclusivamente por clique explícito; `audio: false`; indicador visual persistente enquanto ativo; processamento 100% local via MediaPipe WASM; fila `latest-only` em memória; descarte imediato e `track.stop()` em saída/ocultação de aba.
2. **IPC Tauri e WebView2**:
   - *Ameaça*: execução arbitrária de comandos, acesso irrestrito ao sistema de arquivos ou injeção via scripts remotos.
   - *Mitigação*: CSP restritiva em `tauri.conf.json` (`default-src 'self'`, `connect-src 'self' ipc: http://ipc.localhost`, sem origens remotas); capabilities mínimas em `src-tauri/capabilities/default.json`; comandos Rust tipados e sem shell execution.
3. **Persistência SQLite**:
   - *Ameaça*: SQL injection ou corrupção de save.
   - *Mitigação*: queries parametrizadas exclusivamente no backend Rust (`rusqlite`), migrations versionadas e transações atômicas (EXP-15).
4. **Modelos e WASM de Visão**:
   - *Ameaça*: indisponibilidade offline ou adulteração de artefatos baixados em runtime.
   - *Mitigação*: WASM e modelos versionados localmente; fallback automático para modo teclado se ausentes.
