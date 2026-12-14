# ADR-0001: Arquitetura Monorepo, Fronteiras e Desacoplamento

- **Status**: Aceito
- **Data**: 2026-12-14
- **Contexto**: O PokéMotion combina UI desktop/web (Angular 22 zoneless), renderização 2D (Phaser), visão computacional (MediaPipe Tasks Vision), camada nativa Windows (Tauri 2 + Rust + SQLite) e lógica pura de jogo Pokémon Exploration. Sem fronteiras rígidas, regras de jogo tendem a vazar para componentes Angular, cenas Phaser ou comandos Tauri.
- **Decisão**:
  - Adotar **npm workspaces** com lockfile único (`package-lock.json` na raiz).
  - Separar pacotes em `packages/*` com aliases `@pokemotion/*` e grafo de dependências acíclico:
    - `@pokemotion/contracts`: tipos e interfaces compartilhadas (`InputIntent`, `VisionFrame`, `GameEvent`, `AssetManifest`, `SaveSnapshot`). Zero dependências internas.
    - `@pokemotion/pokemon-domain` e `@pokemotion/game-domain`: regras puras, RNG determinístico com seed, entidades e estado. Dependem apenas de `@pokemotion/contracts`.
    - `@pokemotion/vision-engine`, `gesture-engine`, `input-engine`, `game-engine`, `asset-engine`, `world-engine`, `battle-engine`: adaptadores e motores puros em TypeScript, sem dependência de Angular ou Tauri.
    - `apps/desktop`: shell Angular 22 feature-based (`core`, `shared`, `features`) e runtime Tauri 2 (`src-tauri`).
  - Proibir importações cruzadas entre `features/*` no Angular via regras de ESLint (`no-restricted-imports` / boundaries).
- **Consequências**:
  - Testes unitários de domínio e motores executam em milissegundos no Node/Vitest sem DOM, WebGL ou câmera.
  - A troca ou atualização de Phaser, MediaPipe ou Tauri fica isolada nos respectivos adaptadores.
