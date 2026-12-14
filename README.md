# PokéMotion — Exploration

Fangame experimental não comercial de exploração Pokémon 2D top-down (inspirado em Mystery Dungeon), jogável com a webcam convencional de um notebook via visão computacional local (MediaPipe Tasks Vision) ou com teclado/mouse como alternativa equivalente.

## Stack Técnica
- **Desktop**: Tauri 2 + Rust + SQLite (`rusqlite`)
- **Frontend**: Angular 22 (zoneless, standalone, Signals, SCSS com design tokens, Transloco `pt-BR`/`en`)
- **Engine 2D**: Phaser `3.90.0` (adaptador de simulação fixed-step 60Hz)
- **Visão Computacional**: MediaPipe Tasks Vision (`@mediapipe/tasks-vision`) com WASM local

## Comandos Principais
- `npm install` — instala dependências do monorepo
- `npm run dev` — inicia o app web em `http://127.0.0.1:4200`
- `npm run dev:desktop` — inicia o app desktop Tauri 2
- `npm run ci` — executa `lint`, `format:check`, `typecheck`, `test` e `build`
- `npm run test:e2e` — executa testes E2E com Playwright

## Documentação
- [Índice Documental](docs/INDEX.md)
- [Roadmap](docs/ROADMAP.md)
- [Prompts das Fases (EXP-00 a EXP-19)](docs/prompts/README.md)
- [Governança e Regras](AGENTS.md)
