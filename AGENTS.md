# AGENTS.md — PokéMotion

Este arquivo incorpora as instruções permanentes de implementação, arquitetura, privacidade, qualidade e processo SDD do projeto **PokéMotion** (Pokémon Exploration 2D top-down controlado por visão computacional via webcam de notebook).

## 1. Escopo e Visão do Produto
- Fangame experimental não comercial de exploração Pokémon 2D top-down, inspirado em Mystery Dungeon, jogável com a webcam convencional de um notebook.
- Priorizar uma experiência sentada, de baixa exigência física, com teclado e mouse como alternativas equivalentes.
- **Fora de escopo neste ciclo**: modos independentes (Companion independente, arena independente, realidade aumentada ou Capture independente). A captura/recrutamento dentro da exploração poderá existir como mecânica própria.
- Não depender de ROM, servidor ou serviços pagos.
- Implementar código real, não apenas planos, mockups ou pseudocódigo.

## 2. Contrato Técnico Obrigatório
- **Plataforma inicial**: Windows 11 desktop (Tauri 2 + WebView2) com suporte a build web para testes e diagnóstico.
- **Frontend**: Angular 22+, Signals, zoneless (`provideZonelessChangeDetection()`), standalone components, TypeScript `strict`, SCSS com design tokens, Transloco (`pt-BR` padrão e `en`).
- **Engine 2D**: Phaser (versão estável selecionada e fixada via spike no lockfile; documentar APIs utilizadas em ADR; não misturar APIs entre versões).
- **Desktop / Backend**: Tauri 2 + Rust estável; SQLite para persistência desktop.
- **Visão**: MediaPipe Tasks Vision local (modelos e WASM locais versionados ou em cache preparado).
- **Métricas / Pesquisa**: ECharts para métricas se necessário. Python/scikit-learn apenas para pesquisa opcional (`research/`, `tools/model-training/`), nunca para executar o jogo.
- **Workspace**: npm workspaces com lockfile único (`package-lock.json` na raiz). Não atualizar dependências indiscriminadamente.

## 3. Regras de Arquitetura e Código
- **Angular feature-based**: `apps/desktop/src/app/{core,shared,features}/`.
- **Arquivos separados**: cada componente tem `.ts`, `.html`, `.scss` separados, com `templateUrl` e `styleUrl` quando aplicável. **Proibidos HTML e SCSS inline em TS**, inclusive em templates de teste de componentes.
- **Modelos e tipos**: interfaces e tipos de domínio/DTO em `*.model.ts`; não declarar em componentes ou serviços. Usar `*.utils.ts`, `*.mapper.ts`, `*.adapter.ts`, `*.constants.ts` ou módulos específicos quando coesão justificar; evitar `shared` genérico.
- **UI**: CSS com tokens, **sem emojis na UI**; apenas ícones gratuitos com licença verificada.
- **Reatividade**: Angular Signals para UI e estado de baixa frequência; frame loop, landmarks e física **fora da reatividade por frame**. Limitar eventos de UI; **não usar `setInterval` para simulação**.
- **Domínio puro**: TypeScript puro em `packages/*` desacoplado de Angular, Phaser, câmera e SQLite; dependências apontam para contratos/domínio (`@pokemotion/contracts`).
- **Phaser como adaptador**: runtime Phaser é adaptador da simulação; apenas **uma autoridade** para posição/colisão/dano. Passos fixos (`fixedDelta`), interpolação e replay seguem o ADR de simulação.
- **Rust / Tauri**: modular por feature (`commands`, `domain`, `persistence`, `services`), comandos Tauri finos, structs de domínio/DTO separados quando reutilizáveis, erros tipados, migrations SQL versionadas, transações e queries parametrizadas.
- **Segurança**: permissões mínimas e CSP restritiva; sem remote IPC ou execução de comandos arbitrários. Nunca desabilitar segurança globalmente para contornar Tauri.
- **Fronteiras**: usar aliases/exports públicos (`@pokemotion/*`) e dependências acíclicas. Feature Angular não importa internals de outra feature.

## 4. Desempenho, Câmera e Privacidade
- Webcam **somente após ação explícita** do usuário (consentimento claro).
- Indicador visual ativo sempre que a câmera estiver ligada.
- Nenhum upload de vídeo, microfone desativado (`audio: false`), nenhum frame salvo por padrão.
- Parar tracks, workers e recursos em saída, suspensão ou revogação de permissão; perda de tracking neutraliza input imediatamente.
- Frames em fila limitada (**latest-only**), timestamps monotônicos, descarte de frames antigos.
- Modelos e WASM locais; se não houver rede, jogar com cache preparado / modo teclado.
- Testar WebView2 empacotado e navegador; tratar falhas de permissão com instruções claras e fallback para modo teclado.

## 5. Assets e Propriedade Intelectual
- Assets Pokémon: usar `https://github.com/PMDCollab/SpriteCollab` e `https://sprites.pmdcollab.org/`; ler README, licença e metadados reais; registrar commit, caminho, hash, autores/créditos por asset, condições e origem.
- Contribuições CC BY-NC 4.0 não garantem direitos sobre IP Pokémon/arte oficial. Não vender, nem publicar assets sem revisão de direitos.
- Não copiar ROMs, tilesets ou músicas oficiais.
- Criar assets de cenário originais via ferramentas versionadas (`tools/world-art`) ou usar fontes compatíveis com atribuição; não exigir trabalho manual do usuário.
- Não fabricar créditos. Conteúdo ausente deve ser relatado; não usar retângulos como sprites finais nem mascarar ausência.
- Catálogo PokéAPI com cache e versão do dataset; balanceamento próprio separado dos dados de referência.

## 6. Ferramentas de Qualidade e Git
- ESLint, Prettier, Husky, conventional commits, Vitest, Playwright, `cargo fmt`, `cargo clippy`, `cargo test`.
- CI com lint, typecheck, testes e build (Windows desktop e web), sem publicar automaticamente.
- Não instalar hooks globais ou alterar configurações pessoais sem necessidade.
- Não fazer push, publicar release ou sobrescrever trabalho existente sem autorização.
- Ignorar caches, saves, frames, modelos grandes e datasets privados no `.gitignore`; versionar scripts, schemas, pequenos fixtures permitidos e manifests reproduzíveis.

## 7. Processo Obrigatório por Fase (SDD)
1. Ler `AGENTS.md`, `.agents/rules/`, SPECs, ADRs, relatórios anteriores e `git status`; preservar mudanças existentes. Se fase anterior estiver incompleta, corrigir dependências antes de avançar.
2. Criar/atualizar `docs/specifications/SPEC-EXP-NN-<slug>.md` **antes** da implementação (escopo, contratos, requisitos funcionais/não funcionais, cenários de erro, critérios verificáveis, fora de escopo, matriz de rastreabilidade). Criar ADRs para decisões relevantes.
3. Implementar verticalmente (domínio, adaptador, UI, integração); sem botão sem ação, mock em produção, TODO crítico ou resultado artificial. Mocks apenas em fixtures/testes e modo diagnóstico claramente identificado.
4. Executar checks aplicáveis com comandos reais e registrar saída resumida, versões, duração, status e arquivos alterados. Playwright: teclado, vídeo sintético/permitido quando aplicável, screenshots reais. Câmera física e build desktop exigem validação real ou marcação explícita de **NÃO VERIFICADO** / **BLOCKED** (nunca inventar aprovação).
5. Salvar `docs/reports/EXP-NN-<slug>-report.md` com escopo, entregas, decisões, problemas, evidências, métricas reais, riscos, pendências, comandos, como rodar, estado `PASS`/`PARTIAL`/`BLOCKED` e próximos passos. Atualizar `docs/ROADMAP.md` e `docs/INDEX.md`.
6. Entregar resumo curto no chat com entregas, resultados de testes, arquivos criados, problemas encontrados e critérios de aceite. Não avançar para a próxima fase sem concluir/validar a atual.

## 8. Contratos de Referência
- `InputIntent`: tick/timestamp, source, moveX/moveY normalizados, facing, action edges, confidence/quality opcional. Movimento contínuo e ações discretas são separados; nenhum gesto mantido dispara ataque a cada frame.
- `VisionFrame`: timestamp, mão identificada/trackedId, handedness/confiança, landmarks normalizados, qualidade e versão do modelo; coordenadas espelhadas transformadas uma única vez.
- `GameEvent`: tipo, tick, entityId, payload validado; RNG com seed e estado serializável.
- `AssetManifest`: versão, espécie/forma/shiny, origem/hash, frames/direção/duração/anchor/shadow, fallback explícito, créditos e licença.
- `SaveSnapshot`: schemaVersion, seed/RNG, mapa, jogador, time, inventário, quests, configurações, versão de conteúdo.

## 9. Definition of Done para Assets
Um asset não é considerado integrado somente por existir no repositório, possuir manifest, importador ou preview em ferramenta de diagnóstico. Um asset somente é considerado integrado quando:
1. Sua origem e autorização/licença estiverem identificadas.
2. O arquivo estiver disponível, com formato e dimensões validados.
3. Estiver incluído no build e carregado em runtime pelo Phaser (`TextureManager`) com chave de proveniência explícita.
4. Possuir consumidor real e evidência visual renderizada no gameplay normal.
5. Possuir validação automatizada ou manual registrada (distinguindo explicitamente `ExternalAssetLoaded`, `OriginalAssetLoaded` e `ProceduralFallback`).
