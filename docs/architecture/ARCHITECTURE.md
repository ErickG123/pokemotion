# Arquitetura do PokéMotion

## Visão Geral
O PokéMotion é estruturado como um monorepo TypeScript + Rust (Tauri 2) orientado a domínio puro, onde a lógica de exploração, simulação e visão computacional permanece desacoplada dos frameworks de UI (Angular 22) e renderização (Phaser 3.90.0).

## Grafo de Dependências (Acíclico)
```
apps/desktop (Angular 22 zoneless + Tauri 2)
  ├── @pokemotion/game-engine  ──► @pokemotion/game-domain ──► @pokemotion/contracts
  ├── @pokemotion/world-engine ──► @pokemotion/game-domain
  ├── @pokemotion/battle-engine──► @pokemotion/pokemon-domain ──► @pokemotion/contracts
  ├── @pokemotion/asset-engine ──► @pokemotion/contracts
  ├── @pokemotion/input-engine ──► @pokemotion/contracts
  ├── @pokemotion/gesture-engine ─► @pokemotion/contracts
  └── @pokemotion/vision-engine  ─► @pokemotion/contracts
```

## Camadas
1. **Contratos (`@pokemotion/contracts`)**: interfaces puras (`InputIntent`, `VisionFrame`, `GameEvent`, `AssetManifest`, `SaveSnapshot`) sem dependências externas.
2. **Domínio (`pokemon-domain`, `game-domain`)**: regras determinísticas, RNG com seed, entidades, validação de limites.
3. **Motores (`*-engine`)**: adaptadores puros de simulação em passo fixo, processamento de entrada, gestos e visão.
4. **Aplicação (`apps/desktop`)**:
   - `core/`: serviços de infraestrutura (runtime Tauri, câmera/consentimento, i18n Transloco).
   - `shared/`: apenas componentes visuais atômicos reutilizáveis (ícones SVG licenciados, badges de status).
   - `features/`: módulos isolados por funcionalidade (`shell`, `spikes`). Features não importam internals de outras features.
5. **Backend Desktop (`apps/desktop/src-tauri`)**: módulos `commands`, `domain`, `persistence` (SQLite com `rusqlite`) e `services`.
