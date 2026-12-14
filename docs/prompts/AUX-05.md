# AUX-05 — PokéMotion: Auditoria, Refatoração, Correções e Consolidação do Rust e Tauri

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, com controles por visão computacional através da webcam.

O projeto utiliza:

- Angular.
- TypeScript.
- Signals e Zoneless.
- Phaser.
- MediaPipe.
- Web Workers.
- Tauri 2.
- Rust.
- SQLite.
- PMDCollab/SpriteCollab.
- PokéAPI.

As fases anteriores foram direcionadas principalmente à implementação e validação da versão Web.

O usuário já conseguiu controlar o Pokémon através da webcam no navegador. Também foram desenvolvidas ou especificadas funcionalidades de exploração, Pokémon selvagens, combate, gestos, animações, efeitos visuais, treinamento e diagnóstico.

Entretanto, ainda não existe confirmação de que todas essas funcionalidades estejam corretamente integradas à versão desktop.

Esta etapa deverá revisar integralmente a camada Rust e Tauri, corrigir problemas existentes, implementar funcionalidades pendentes pertinentes ao desktop e garantir compatibilidade com a evolução do frontend.

Não recrie o projeto do zero.

Não substitua funcionalidades que já estejam corretamente implementadas.

Não prejudique o funcionamento da versão Web.

---

# FASE AUX-05.00 — Auditoria inicial e levantamento de pendências

Antes de modificar o código, realizar uma auditoria completa do projeto.

Ler:

- AGENTS.md.
- Regras e skills em `.agents`.
- README.md.
- ROADMAP.md.
- CHANGELOG.md.
- SPECs.
- ADRs.
- Relatórios das fases EXP.
- Relatórios AUX-01, AUX-02, AUX-03 e AUX-04.
- Configurações Angular.
- Configurações Tauri.
- Cargo.toml.
- Cargo.lock.

Mapear:

- Todos os arquivos Rust.
- Módulos.
- Structs.
- Enums.
- Traits.
- Funções.
- Comandos Tauri.
- Eventos.
- Estados compartilhados.
- Serviços.
- Repositórios.
- Dependências.
- Migrations.
- Plugins.
- Integrações com o frontend.
- Testes.
- Funcionalidades pendentes.

Investigar também:

- TODO.
- FIXME.
- HACK.
- Código comentado.
- Implementações provisórias.
- Funções vazias.
- `todo!()`.
- `unimplemented!()`.
- Mocks utilizados indevidamente em produção.
- Comandos registrados, mas nunca utilizados.
- Funcionalidades do frontend sem implementação desktop correspondente.
- Implementações incompletas identificadas em relatórios anteriores.

Não implementar automaticamente todos os TODOs sem compreender seu contexto.

Classificar cada pendência por impacto, dependência, prioridade e esforço.

Criar:

- `docs/reports/AUX-05-baseline-report.md`
- `docs/reports/AUX-05-rust-inventory.md`
- `docs/reports/AUX-05-pending-features-report.md`
- `docs/reports/AUX-05-implementation-plan.md`

---

# FASE AUX-05.01 — Revisão da arquitetura Rust

Analisar a estrutura atual do diretório `src-tauri`.

Identificar arquivos com responsabilidades excessivas, especialmente:

- main.rs.
- lib.rs.
- Arquivos de comandos.
- Arquivos de persistência.
- Serviços centralizados.
- Arquivos contendo diversas structs e enums sem relação direta.

Propor uma estrutura modular proporcional à complexidade real do projeto.

Estrutura de referência:

```text
src-tauri/
├── capabilities/
├── icons/
├── resources/
├── migrations/
├── tests/
├── src/
│   ├── main.rs
│   ├── lib.rs
│   ├── app/
│   ├── core/
│   │   ├── config/
│   │   ├── error/
│   │   ├── state/
│   │   ├── logging/
│   │   └── runtime/
│   ├── features/
│   │   ├── assets/
│   │   ├── pokemon/
│   │   ├── persistence/
│   │   ├── saves/
│   │   ├── settings/
│   │   ├── calibration/
│   │   ├── gestures/
│   │   ├── diagnostics/
│   │   ├── backup/
│   │   └── system/
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── filesystem/
│   │   ├── http/
│   │   └── platform/
│   └── shared/
│       ├── models/
│       ├── traits/
│       ├── constants/
│       └── utils/
├── Cargo.toml
├── Cargo.lock
├── build.rs
└── tauri.conf.json
```

A estrutura acima é uma referência, não uma obrigação de criar diretórios vazios.

Adaptar conforme as responsabilidades existentes.

Evitar:

- Modularização excessiva.
- Arquivos com apenas uma função trivial sem justificativa.
- Dependências circulares.
- Camadas artificiais.
- Abstrações sem utilização real.
- Duplicação do domínio implementado em TypeScript.

O `main.rs` deverá ser preferencialmente um ponto de entrada mínimo.

O `lib.rs` deverá concentrar o bootstrap e a composição da aplicação, delegando responsabilidades aos módulos apropriados.

---

# FASE AUX-05.02 — Organização de structs, enums e traits

Mapear todas as structs, enums e traits existentes.

Classificar por responsabilidade:

- Modelos de domínio.
- DTOs.
- Contratos IPC.
- Configurações.
- Entidades persistidas.
- Erros.
- Estados.
- Eventos.
- Resultados de operações.
- Traits de abstração.

Avaliar arquivos específicos, como:

- `models.rs`
- `dto.rs`
- `types.rs`
- `enums.rs`
- `traits.rs`
- `errors.rs`
- `constants.rs`
- `events.rs`

Para módulos maiores, considerar arquivos com nomes específicos:

- `pokemon_asset.rs`
- `animation_metadata.rs`
- `save_game.rs`
- `calibration_profile.rs`
- `gesture_binding.rs`
- `diagnostic_session.rs`
- `app_settings.rs`

Não centralizar indiscriminadamente todas as structs do sistema em um único arquivo.

Modelos específicos devem permanecer próximos de suas funcionalidades.

Extrair para módulos compartilhados somente tipos realmente reutilizáveis.

Revisar:

- Derives.
- Serialize e Deserialize.
- Clone e Copy.
- Debug.
- Default.
- PartialEq e Eq.
- Visibilidade.
- Ownership.
- Lifetimes.
- Conversões entre tipos.
- Implementações From e TryFrom.

Evitar exposição pública desnecessária de estruturas internas.

Não utilizar `Clone` indiscriminadamente para contornar problemas de ownership.

---

# FASE AUX-05.03 — Funções auxiliares e reutilização

Mapear funções repetidas ou potencialmente reutilizáveis.

Investigar operações relacionadas a:

- Manipulação de caminhos.
- Criação de diretórios.
- Leitura e escrita de arquivos.
- Serialização JSON.
- Validação de dados.
- Checksums.
- Hashes.
- Identificadores.
- Datas e horários.
- Conversão de tipos.
- Downloads.
- Tratamento de erros.
- Logs.
- Backups.
- Operações SQLite.
- Resolução de assets.
- Normalização de nomes.
- Validação de manifests.

Extrair funções genéricas para módulos coerentes.

Exemplos:

- `path_utils.rs`
- `filesystem_utils.rs`
- `checksum_utils.rs`
- `validation_utils.rs`
- `serialization_utils.rs`
- `datetime_utils.rs`

Evitar transformar `utils.rs` em um arquivo genérico contendo funcionalidades sem relação entre si.

Funções específicas do domínio devem permanecer dentro de suas features.

Criar testes para os utilitários extraídos.

---

# FASE AUX-05.04 — Revisão do Cargo e dependências

Auditar Cargo.toml e Cargo.lock.

Identificar:

- Dependências não utilizadas.
- Dependências redundantes.
- Features habilitadas sem necessidade.
- Dependências de desenvolvimento utilizadas em produção.
- Incompatibilidades.
- Vulnerabilidades conhecidas.
- Dependências descontinuadas.
- Aumento desnecessário do tamanho do binário.

Executar ferramentas apropriadas, quando disponíveis:

```bash
cargo metadata
cargo tree
cargo tree --duplicates
cargo check
cargo fmt --all -- --check
cargo clippy --all-targets
cargo test --all-targets
```

Avaliar ferramentas complementares:

- cargo-audit.
- cargo-deny.
- cargo-machete.

Não adicionar ferramentas ou dependências sem justificar sua necessidade.

Não atualizar indiscriminadamente todas as bibliotecas para suas versões mais recentes.

Validar compatibilidade com a versão efetivamente instalada do Tauri.

Documentar alterações de dependências, vulnerabilidades e eventuais exceções.

---

# FASE AUX-05.05 — Revisão dos comandos Tauri

Mapear todos os comandos registrados através de `#[tauri::command]`.

Para cada comando, documentar:

- Nome.
- Responsabilidade.
- Parâmetros.
- Retorno.
- Erros possíveis.
- Feature proprietária.
- Serviço utilizado.
- Permissões.
- Local de utilização no Angular.
- Testes existentes.

Separar comandos por funcionalidade.

Os comandos devem atuar como adaptadores entre o frontend e a camada de aplicação.

Evitar comandos contendo simultaneamente:

- Validação extensa.
- Regras de negócio.
- Queries SQL.
- Manipulação de arquivos.
- Downloads.
- Conversões complexas.
- Geração de assets.

Delegar essas operações aos módulos apropriados.

Padronizar assinaturas e retornos.

Avaliar comandos síncronos e assíncronos conforme a natureza das operações.

Não tornar todas as funções assíncronas sem necessidade.

Garantir que operações demoradas não bloqueiem a interface.

---

# FASE AUX-05.06 — Contratos IPC e integração Angular/Rust

Auditar todos os pontos em que o Angular utiliza `invoke`, eventos ou APIs do Tauri.

Criar uma matriz contendo:

- Comando Rust.
- Contrato TypeScript.
- Parâmetros.
- Retorno.
- Possíveis erros.
- Feature consumidora.
- Compatibilidade Web.
- Compatibilidade Desktop.

Verificar:

- Nomes dos comandos.
- Serialização.
- Convenções camelCase e snake_case.
- Campos opcionais.
- Valores nulos.
- Enums.
- Datas.
- Identificadores.
- Tipos numéricos.
- Payloads grandes.
- Tratamento de erros.

Avaliar a utilização de ferramentas de geração de contratos TypeScript a partir dos tipos Rust, desde que compatíveis com o projeto.

Não introduzir uma ferramenta de geração automática sem avaliar seu custo de manutenção.

O objetivo é evitar divergências entre os contratos Rust e TypeScript.

Não duplicar manualmente contratos em vários componentes Angular.

Centralizar o acesso nativo em adaptadores ou serviços de infraestrutura.

---

# FASE AUX-05.07 — Compatibilidade Web e Desktop

Esta fase é crítica.

A versão Web já está sendo utilizada pelo usuário e não pode sofrer regressões.

Criar ou consolidar uma abstração de plataforma.

Exemplo conceitual:

```text
Angular
    |
    v
Contratos de plataforma
    |
    +-- Web Adapter
    |
    +-- Tauri Desktop Adapter
```

Separar implementações de:

- Persistência.
- Configurações.
- Saves.
- Backups.
- Gerenciamento de arquivos.
- Download de recursos.
- Cache.
- Diagnóstico.
- Informações do sistema.
- Operações de janela.

A versão Web deverá utilizar APIs compatíveis com o navegador.

A versão desktop poderá utilizar comandos Rust e recursos nativos.

Não chamar diretamente comandos Tauri a partir de componentes de apresentação.

Não utilizar verificações de ambiente espalhadas por todo o código.

Centralizar a resolução da implementação ativa.

Não utilizar um fallback silencioso para armazenamento Web quando uma operação desktop falhar.

Apresentar erros claros e permitir diagnóstico.

Preservar comportamento funcional equivalente entre as plataformas, respeitando suas diferenças técnicas.

---

# FASE AUX-05.08 — Revisão de estados compartilhados

Auditar o uso de:

- tauri::State.
- AppHandle.
- Arc.
- Mutex.
- RwLock.
- Canais de comunicação.
- Estados globais.
- Pools de conexão.
- Caches.

Investigar:

- Locks mantidos por tempo excessivo.
- Locks durante operações de I/O.
- Locks mantidos através de await indevidamente.
- Possíveis deadlocks.
- Contenção.
- Estados duplicados.
- Inicializações repetidas.
- Estados inconsistentes.
- Recursos não liberados.

Utilizar sincronização adequada à natureza de cada recurso.

Evitar um AppState monolítico contendo todas as dependências quando isso gerar acoplamento excessivo.

Documentar o ciclo de vida dos serviços compartilhados.

Garantir encerramento apropriado de tarefas e recursos.

---

# FASE AUX-05.09 — Tratamento padronizado de erros

Criar ou revisar uma arquitetura consistente de erros Rust.

Avaliar o uso de `thiserror` para erros tipados e `anyhow` em contextos internos apropriados, conforme as dependências existentes.

Definir categorias de erros:

- Configuração.
- Validação.
- Banco de dados.
- Arquivos.
- Download.
- Cache.
- Assets.
- Permissão.
- Integridade.
- Backup.
- Migração.
- Sistema operacional.
- Operação cancelada.
- Recurso indisponível.
- Erro inesperado.

Criar um contrato serializável para erros enviados ao Angular.

Exemplo conceitual:

```json
{
  "code": "ASSET_NOT_FOUND",
  "message": "O recurso solicitado não está disponível.",
  "recoverable": true,
  "correlationId": "..."
}
```

Não retornar apenas strings genéricas em todas as falhas.

Não expor stack traces, caminhos sensíveis ou detalhes internos desnecessários ao usuário.

Preservar detalhes técnicos nos logs locais.

Auditar:

- unwrap().
- expect().
- panic!().
- Indexações potencialmente inválidas.
- Conversões não verificadas.
- Erros ignorados.

Substituir usos inadequados por tratamento explícito.

Não remover usos legítimos em testes ou invariantes comprovadas sem necessidade.

---

# FASE AUX-05.10 — Operações assíncronas e performance

Mapear operações potencialmente demoradas:

- Downloads.
- Extração de arquivos.
- Leitura de grandes manifests.
- Processamento de spritesheets.
- Cálculo de checksums.
- Consultas SQLite.
- Importações.
- Exportações.
- Backups.
- Geração de assets.
- Análises de diagnóstico.

Garantir execução apropriada para operações de I/O e tarefas intensivas em CPU.

Avaliar:

- Runtime assíncrono existente.
- Tokio.
- spawn_blocking.
- Canais.
- Filas limitadas.
- Semáforos.
- Cancelamento.
- Timeouts.
- Controle de concorrência.

Não executar processamento intensivo diretamente na interface ou em caminhos críticos do gameplay.

Não enviar frames da webcam através do IPC a cada inferência.

Não transferir continuamente landmarks, animações ou estados de gameplay para Rust sem necessidade comprovada.

Manter Phaser e MediaPipe no frontend enquanto essa arquitetura demonstrar funcionamento adequado.

---

# FASE AUX-05.11 — Sistema de tarefas em background

Criar ou consolidar um gerenciador de tarefas para operações nativas prolongadas.

Exemplos:

- Importação do catálogo Pokémon.
- Download de sprites.
- Processamento de manifests.
- Verificação de integridade.
- Download de modelos.
- Backup.
- Restauração.
- Limpeza de cache.

Cada tarefa deverá possuir:

- Identificador.
- Tipo.
- Estado.
- Data de início.
- Progresso real, quando mensurável.
- Resultado.
- Erro.
- Possibilidade de cancelamento, quando aplicável.

Estados:

- Pending.
- Running.
- Completed.
- Failed.
- Cancelled.

Emitir eventos de progresso ao Angular com frequência limitada.

Não criar tarefas ilimitadas.

Garantir que operações canceladas não deixem arquivos parciais tratados como válidos.

---

# FASE AUX-05.12 — Persistência SQLite

Auditar toda a estratégia de persistência local.

Identificar se o projeto utiliza:

- rusqlite.
- SQLx.
- Plugin SQL do Tauri.
- Outra implementação.

Evitar manter múltiplas bibliotecas de acesso ao mesmo banco sem justificativa.

Revisar:

- Localização do banco.
- Inicialização.
- Criação de conexões.
- Pooling, quando aplicável.
- Transações.
- Migrations.
- Índices.
- Constraints.
- Foreign keys.
- Versionamento.
- Concorrência.
- Tratamento de banco bloqueado.
- Corrupção.
- Encerramento.
- Recuperação.

Avaliar configurações como:

- Foreign keys.
- Busy timeout.
- WAL.
- Estratégia de checkpoint.

Aplicar somente configurações apropriadas ao ambiente e ao mecanismo utilizado.

Não alterar configurações do SQLite indiscriminadamente.

Criar testes com bancos temporários isolados.

Nunca executar testes destrutivos contra os dados reais do usuário.

---

# FASE AUX-05.13 — Repositórios e operações de persistência

Separar consultas SQL dos comandos Tauri.

Organizar persistência por feature.

Avaliar repositórios para:

- Configurações.
- Perfis de calibração.
- Gestos personalizados.
- Saves.
- Pokémon conhecidos.
- Catálogo de espécies.
- Inventário.
- Progressão.
- Missões.
- Histórico de combate.
- Progresso de treinamento.
- Manifests de assets.
- Diagnósticos.

Não criar tabelas ou repositórios para funcionalidades inexistentes sem necessidade comprovada.

Garantir que operações relacionadas sejam executadas em transações quando necessário.

Exemplos:

- Atualização de um save.
- Registro de recompensas.
- Alteração de inventário.
- Importação de catálogo.
- Restauração de backup.

Evitar persistência a cada frame do jogo.

Definir políticas de autosave, checkpoints e gravações agrupadas.

Documentar claramente quais dados possuem autoridade no frontend e quais são persistidos pelo Rust.

---

# FASE AUX-05.14 — Migrations e integridade dos dados

Revisar todas as migrations existentes.

Verificar:

- Ordem.
- Identificação.
- Duplicações.
- Dependências.
- Compatibilidade.
- Preservação dos dados.
- Tratamento de falhas.
- Reexecução segura.
- Atualização entre versões.

Não apagar automaticamente o banco existente para resolver incompatibilidades.

Implementar migrations corretivas quando necessário.

Criar testes para:

- Banco vazio.
- Banco de versão anterior.
- Banco parcialmente inicializado.
- Falha durante atualização.
- Restrições de integridade.
- Preservação de saves.

Registrar a versão do schema.

---

# FASE AUX-05.15 — Sistema de saves

Validar a integração entre o estado do jogo e a persistência desktop.

Garantir suporte, conforme funcionalidades disponíveis, para:

- Pokémon selecionado.
- Nível.
- Experiência.
- HP.
- Habilidades equipadas.
- Posição.
- Mapa atual.
- Inventário.
- Missões.
- Companheiros.
- Descobertas.
- Configurações.
- Progresso de treinamento.

Implementar ou corrigir:

- Novo jogo.
- Continuar jogo.
- Slots de save, quando previstos.
- Autosave.
- Salvamento manual.
- Exclusão com confirmação.
- Recuperação de falhas.
- Versionamento do formato.

Não persistir referências a objetos Phaser.

Salvar estruturas de dados serializáveis e versionadas.

Garantir que alterações futuras nos modelos possam ser migradas.

Validar a retomada da exploração após fechar e reabrir a aplicação desktop.

---

# FASE AUX-05.16 — Backup, restauração e gerenciamento de dados

Criar ou revisar funcionalidades para:

- Exportar backup.
- Importar backup.
- Validar backup.
- Restaurar configurações.
- Restaurar saves.
- Limpar cache.
- Limpar logs.
- Limpar dados de treinamento.
- Recriar índices ou catálogos, quando seguro.

O backup deverá possuir manifesto com:

- Versão do aplicativo.
- Versão do schema.
- Data de criação.
- Conteúdo incluído.
- Checksums, quando apropriado.

Validar a compatibilidade antes de restaurar.

Criar uma cópia de segurança antes de substituir dados existentes.

Não copiar um banco SQLite ativo de maneira que comprometa sua consistência, especialmente quando estiver utilizando WAL.

Utilizar mecanismos adequados de backup ou exportação.

Operações destrutivas devem exigir confirmação explícita.

Separar limpeza de cache de exclusão do progresso do jogador.

---

# FASE AUX-05.17 — Gerenciamento de diretórios e arquivos

Auditar todos os caminhos utilizados pelo Rust.

Identificar:

- Diretórios de desenvolvimento.
- Diretórios absolutos.
- Caminhos hardcoded.
- Dependência do diretório de execução.
- Arquivos gravados dentro da instalação.
- Caminhos específicos do computador do desenvolvedor.

Utilizar os mecanismos de resolução de caminhos do Tauri e do sistema operacional.

Separar:

- Recursos embarcados.
- Dados do usuário.
- Configurações.
- Banco de dados.
- Cache.
- Assets baixados.
- Modelos.
- Logs.
- Backups.
- Arquivos temporários.
- Relatórios.

Estrutura conceitual:

```text
PokemotionData/
├── database/
├── saves/
├── settings/
├── calibration/
├── assets/
│   ├── pokemon/
│   ├── portraits/
│   ├── worlds/
│   └── vfx/
├── models/
├── datasets/
├── cache/
├── logs/
├── backups/
└── diagnostics/
```

Resolver a localização real através das APIs apropriadas.

Não utilizar caminhos absolutos específicos do usuário.

Validar permissões, criação de diretórios, arquivos ausentes e falta de espaço.

---

# FASE AUX-05.18 — Importação dos assets PMDCollab

Revisar a participação do Rust no pipeline de assets.

Fontes:

https://github.com/PMDCollab/SpriteCollab

https://sprites.pmdcollab.org/

Validar operações relacionadas a:

- Download.
- Cache.
- Versionamento.
- Manifests.
- Verificação de integridade.
- Extração.
- Organização.
- Atualização.
- Créditos.
- Metadados.
- Spritesheets.
- Retratos.
- Animações.
- Formas alternativas.

Preservar o importador existente quando funcional.

Não reimplementar em Rust um pipeline TypeScript ou Python estável apenas por preferência de linguagem.

Determinar claramente quais responsabilidades pertencem a cada ferramenta.

Garantir que o aplicativo desktop consiga localizar os assets provisionados.

Não realizar downloads durante o loop de gameplay ou no início de cada ataque.

Utilizar downloads temporários e promoção para o cache válido somente após validação.

Impedir atualizações incompletas de comprometer os assets existentes.

Respeitar as condições de uso e atribuição do SpriteCollab.

---

# FASE AUX-05.19 — PokéAPI e cache local

Revisar a integração existente com a PokéAPI.

Validar:

- Timeouts.
- Tratamento de erros HTTP.
- Cache.
- Reutilização dos dados.
- Limites de concorrência.
- Estratégia de atualização.
- Compatibilidade offline.
- Dados inválidos.
- Requisições duplicadas.

Não criar um segundo cliente HTTP completo caso o existente possa ser reutilizado adequadamente.

Avaliar se o Rust deve centralizar operações de provisionamento na versão desktop.

Preservar a implementação Web.

Separar os dados originais das espécies dos atributos balanceados especificamente para o PokéMotion.

Não depender da PokéAPI durante a exploração ou combate.

---

# FASE AUX-05.20 — Modelos MediaPipe, WASM e recursos locais

Auditar o provisionamento dos recursos de visão computacional.

Mapear:

- Modelos `.task`.
- Arquivos WASM.
- Loaders.
- Web Workers.
- Dependências JavaScript.
- Versões.
- Caminhos.
- URLs utilizadas.
- Recursos embarcados.
- Recursos baixados.

Verificar se existem dependências de CDN durante a execução.

Garantir funcionamento offline após o provisionamento necessário.

Validar resolução dos caminhos no build desktop.

Investigar:

- MIME types.
- Origem dos recursos.
- CSP.
- Carregamento de Workers.
- URLs relativas.
- Protocolos de assets.
- Carregamento de WASM.
- Compatibilidade com WebView2.
- Delegates CPU e GPU, quando suportados.

Não habilitar permissões amplas ou desabilitar mecanismos de segurança apenas para fazer o modelo carregar.

Criar um verificador de integridade dos recursos de visão computacional.

---

# FASE AUX-05.21 — Webcam na versão desktop

Esta é uma das prioridades da etapa.

A webcam já foi validada pelo usuário no navegador, mas isso não comprova que funcionará da mesma maneira no aplicativo Tauri.

Validar no desktop:

- Disponibilidade de `navigator.mediaDevices`.
- getUserMedia.
- Contexto seguro.
- Permissões.
- Seleção de dispositivos.
- Acesso à webcam.
- Preview.
- Rastreamento das mãos.
- MediaPipe.
- Web Workers.
- Carregamento de modelos.
- Espelhamento.
- Calibração.
- Alternância de dispositivos.
- Encerramento da captura.
- Recuperação após erros.

Investigar particularidades do WebView2 utilizado no Windows.

Validar o comportamento em desenvolvimento e no aplicativo empacotado.

Não presumir que a webcam precisa ser capturada diretamente pelo Rust.

Priorizar a reutilização do pipeline Web existente.

Somente avaliar captura nativa em Rust caso exista uma incompatibilidade comprovada que não possa ser solucionada adequadamente pelo WebView.

Se uma alternativa nativa for necessária, produzir um ADR antes da implementação.

Não enviar vídeo para serviços externos.

Não capturar áudio.

Não armazenar imagens sem consentimento específico.

---

# FASE AUX-05.22 — Integração com Vision Worker e Gesture Engine

Validar o funcionamento desktop das melhorias desenvolvidas no AUX-04.

Verificar:

- Inicialização do Worker.
- Transferência de frames.
- ImageBitmap.
- VideoFrame, quando suportado.
- OffscreenCanvas, quando necessário.
- Inferência.
- Backpressure.
- Liberação de recursos.
- Frequência adaptativa.
- Encerramento.
- Recuperação.

Garantir que:

- A webcam continue funcionando durante ataques.
- Os gestos não sejam duplicados.
- A inferência não seja interrompida pelo combate.
- Os efeitos visuais permaneçam funcionais.
- A movimentação pela webcam continue responsiva.
- Os modelos sejam carregados corretamente no desktop.

Não criar um segundo pipeline de reconhecimento exclusivo do desktop sem necessidade comprovada.

Preservar uma implementação compartilhada sempre que possível.

---

# FASE AUX-05.23 — Configurações e perfis de calibração

Revisar a persistência desktop das configurações.

Validar:

- Idioma.
- Tema.
- Volume.
- Qualidade gráfica.
- Resolução.
- Tela cheia.
- Modo de entrada.
- Mão dominante.
- Espelhamento.
- Sensibilidade.
- Dead zone.
- Confiança mínima.
- Frequência de inferência.
- Gestos personalizados.
- Preview.
- Landmarks.
- Preferências de acessibilidade.

Garantir que os perfis permaneçam disponíveis após reiniciar a aplicação.

Não armazenar preferências simultaneamente em múltiplos mecanismos sem uma política de sincronização.

Caso existam configurações Web que precisem ser transportadas para o desktop, oferecer importação e exportação explícitas.

Não presumir que o armazenamento do navegador possa ser acessado diretamente pelo aplicativo desktop.

---

# FASE AUX-05.24 — Gesture Studio, datasets e modelos personalizados

Revisar o suporte desktop às funcionalidades de treinamento de gestos, quando disponíveis.

Validar:

- Criação de datasets.
- Armazenamento de landmarks.
- Versionamento.
- Importação.
- Exportação.
- Exclusão de amostras.
- Manifestos.
- Configurações dos modelos.
- Resultados de treinamento.
- Métricas.
- Histórico de experimentos.

Separar:

- Modelos utilizados em produção.
- Modelos experimentais.
- Datasets.
- Relatórios.
- Configurações de reconhecimento.

Caso existam ferramentas Python de treinamento, avaliar sua integração sem tornar Python obrigatório para jogar.

Se houver execução de processos externos, utilizar executáveis conhecidos, argumentos validados, diretórios controlados e tratamento de cancelamento.

Não executar comandos arbitrários recebidos do frontend.

Não declarar treinamento de IA realizado quando somente a infraestrutura estiver disponível.

---

# FASE AUX-05.25 — Camada de logs Rust

Criar ou aprimorar uma camada estruturada de logs.

Avaliar `tracing`, `tracing-subscriber`, `tauri-plugin-log` ou a solução existente.

Evitar múltiplos sistemas de logging concorrentes sem necessidade.

Suportar níveis:

- TRACE.
- DEBUG.
- INFO.
- WARN.
- ERROR.

Registrar eventos relevantes de:

- Inicialização.
- Encerramento.
- Configuração.
- Banco de dados.
- Migrations.
- Comandos IPC.
- Downloads.
- Assets.
- Modelos.
- Backups.
- Saves.
- Permissões.
- Erros.
- Tarefas em background.

Utilizar identificadores de correlação entre Angular e Rust.

Não registrar informações de diagnóstico a cada frame sem controle.

Implementar, quando apropriado:

- Rotação de arquivos.
- Limites de tamanho.
- Retenção configurável.
- Exportação.
- Limpeza.
- Filtragem por nível.
- Filtragem por feature.

Não registrar imagens da webcam, dados pessoais desnecessários ou conteúdo sensível.

---

# FASE AUX-05.26 — Integração com o Observatory

Integrar diagnósticos nativos ao Observatory existente.

Disponibilizar informações reais sobre:

- Versão do aplicativo.
- Plataforma.
- Arquitetura.
- Sistema operacional.
- Estado do banco.
- Versão do schema.
- Quantidade de migrations.
- Tarefas em execução.
- Downloads.
- Cache.
- Assets provisionados.
- Modelos disponíveis.
- Erros Rust.
- Latência dos comandos IPC.
- Recursos locais.
- Consumo de memória, quando mensurável.

Permitir exportação de um pacote de diagnóstico contendo informações técnicas relevantes.

Separar métricas do navegador das métricas do processo nativo.

Não apresentar estimativas como medições reais.

Não coletar informações do sistema sem finalidade técnica.

---

# FASE AUX-05.27 — Segurança Tauri

Realizar uma auditoria completa de segurança.

Revisar:

- tauri.conf.json.
- Capabilities.
- Permissions.
- Content Security Policy.
- Plugins.
- Comandos disponíveis.
- Eventos.
- Protocolos.
- Acesso ao filesystem.
- Acesso HTTP.
- Shell.
- Abertura de arquivos.
- Abertura de URLs externas.
- Recursos locais.

Aplicar o princípio do menor privilégio.

Não utilizar permissões globais quando escopos limitados forem suficientes.

Investigar:

- Path traversal.
- Escrita fora dos diretórios permitidos.
- Leitura arbitrária de arquivos.
- URLs não validadas.
- Extração insegura de arquivos compactados.
- Argumentos de shell.
- Payloads IPC excessivamente grandes.
- Dados de entrada inválidos.
- Downloads sem limites.
- Deserialização de conteúdo não confiável.

Não desabilitar CSP como solução definitiva para problemas de carregamento do MediaPipe.

Consultar a documentação oficial da versão instalada do Tauri antes de alterar permissões.

Registrar exceções e justificativas.

---

# FASE AUX-05.28 — Janelas e experiência desktop

Revisar:

- Tamanho inicial da janela.
- Tamanho mínimo.
- Redimensionamento.
- Maximização.
- Tela cheia.
- Alt + Tab.
- Minimização.
- Restauração.
- Perda de foco.
- Fechamento.
- Escala DPI.
- Múltiplos monitores.

Garantir compatibilidade entre o dimensionamento do WebView, Angular e canvas Phaser.

Evitar:

- Canvas cortado.
- HUD fora da área visível.
- Preview da webcam sobreposto indevidamente.
- Barras de rolagem desnecessárias.
- Proporções distorcidas.
- Controles inacessíveis em resoluções menores.

Ao perder o foco, limpar comandos contínuos conforme a política do jogo.

Ao retornar, impedir execução de gestos ou ataques obsoletos.

Validar o comportamento da câmera durante minimização e restauração.

---

# FASE AUX-05.29 — Ciclo de vida da aplicação

Mapear:

1. Inicialização.
2. Resolução de diretórios.
3. Configuração dos logs.
4. Inicialização do banco.
5. Execução de migrations.
6. Validação dos assets.
7. Inicialização do frontend.
8. Carregamento das configurações.
9. Execução do jogo.
10. Encerramento.

Garantir que erros de inicialização apresentem mensagens úteis.

Não deixar a aplicação indefinidamente em uma tela vazia.

Revisar o encerramento para:

- Finalizar tarefas.
- Cancelar downloads.
- Encerrar processos externos.
- Liberar conexões.
- Salvar dados pendentes de forma controlada.
- Liberar recursos.
- Finalizar logs.

Garantir integridade mesmo em encerramentos inesperados, dentro das limitações do sistema.

---

# FASE AUX-05.30 — Build e empacotamento Windows

Validar o ambiente Windows utilizado pelo projeto.

Verificar:

- Rust toolchain.
- Cargo.
- Visual Studio Build Tools.
- Windows SDK.
- WebView2.
- Node.js.
- Gerenciador de pacotes.
- Angular CLI.
- Tauri CLI.

Utilizar as versões e ferramentas efetivamente adotadas no repositório.

Validar:

- Build Angular.
- Execução Tauri em desenvolvimento.
- Build Rust.
- Build Tauri de produção.
- Recursos embarcados.
- Ícones.
- Metadados.
- Nome do aplicativo.
- Identificador.
- Versão.
- Instalador configurado.

Garantir que o build não dependa de caminhos locais específicos do desenvolvedor.

Investigar se modelos, WASM, spritesheets e efeitos estão sendo corretamente incluídos ou provisionados.

Validar o aplicativo empacotado, não somente `tauri dev`.

Caso o ambiente não permita gerar ou instalar o executável Windows, registrar a limitação sem declarar sucesso.

---

# FASE AUX-05.31 — Otimização de tamanho e inicialização

Medir, quando possível:

- Tamanho do executável.
- Tamanho dos recursos.
- Tamanho do instalador.
- Tempo de inicialização.
- Uso inicial de memória.
- Tempo de inicialização do SQLite.
- Tempo de verificação dos assets.
- Tempo de carregamento dos modelos.

Investigar:

- Recursos duplicados.
- Spritesheets desnecessariamente embarcadas.
- Dependências excessivas.
- Símbolos de debug em produção.
- Inicializações repetidas.
- Carregamento antecipado de recursos não utilizados.

Avaliar perfis Cargo de release.

Não aplicar otimizações agressivas sem comparar seus impactos.

Preservar informações suficientes para diagnóstico.

Não comprometer funcionamento offline para reduzir artificialmente o instalador.

---

# FASE AUX-05.32 — Testes Rust

Implementar ou aprimorar testes unitários.

Cobrir:

- Validações.
- Serialização.
- Conversões.
- Erros.
- Configurações.
- Manipulação de caminhos.
- Checksums.
- Manifests.
- Repositórios.
- Saves.
- Migrations.
- Cache.
- Backups.
- Tarefas.
- Cancelamento.
- Integridade.
- Permissões.

Criar testes de integração utilizando:

- Diretórios temporários.
- Bancos temporários.
- Fixtures.
- Servidores HTTP locais de teste, quando apropriado.
- Dados de assets representativos.

Testar também:

- Arquivo ausente.
- Arquivo inválido.
- Download interrompido.
- Banco indisponível.
- Backup incompatível.
- Falta de permissão.
- Tarefas concorrentes.
- Payload IPC inválido.
- Tentativas de acesso fora dos diretórios autorizados.

Não depender de serviços externos instáveis para executar a suíte padrão.

---

# FASE AUX-05.33 — Testes de integração Angular/Rust

Validar os fluxos completos:

Angular → Adaptador de plataforma → IPC → Comando Rust → Serviço → Resultado.

Testar:

- Carregamento das configurações.
- Alteração de preferências.
- Criação de save.
- Carregamento de save.
- Persistência de calibração.
- Importação de assets.
- Verificação de recursos.
- Exportação de backup.
- Restauração.
- Limpeza de cache.
- Exportação de logs.
- Tratamento de erros.

Utilizar testes de contrato para identificar divergências de serialização.

Preservar os testes Playwright existentes para Web.

Não presumir que os testes Playwright no Chrome validam automaticamente o comportamento do WebView2.

Adotar ferramentas compatíveis com testes desktop quando disponíveis.

Caso não exista suporte adequado para automação, documentar um roteiro manual reproduzível.

---

# FASE AUX-05.34 — Matriz de paridade Web e Desktop

Criar uma matriz de funcionalidades contemplando:

- Menu principal.
- Seleção de Pokémon.
- Exploração.
- Pokémon selvagens.
- Inteligência artificial.
- Movimentação.
- Animações.
- Combate.
- Efeitos visuais.
- Áudio.
- Webcam.
- Calibração.
- Gestos.
- Modo híbrido.
- Guia do Treinador.
- Gesture Lab.
- Move Dex.
- Animation Studio.
- VFX Studio.
- Observatory.
- Configurações.
- Saves.
- Backups.
- Cache.
- Funcionamento offline.

Para cada funcionalidade, registrar:

- Estado Web.
- Estado Desktop.
- Implementação compartilhada.
- Implementação específica.
- Teste automatizado.
- Validação manual.
- Evidência.
- Pendências.

Não considerar uma funcionalidade desktop concluída apenas porque ela funciona no navegador.

Diferenciar funcionalidades intencionalmente específicas de cada plataforma.

---

# FASE AUX-05.35 — Validação manual da versão desktop

Preparar um roteiro executável pelo usuário.

## Teste 1 — Inicialização

- Abrir o aplicativo.
- Verificar inicialização.
- Verificar banco e configurações.
- Confirmar ausência de erros críticos.

## Teste 2 — Assets

- Abrir a seleção de Pokémon.
- Verificar retratos.
- Verificar sprites individuais.
- Iniciar exploração.
- Validar animações.

## Teste 3 — Webcam

- Autorizar acesso.
- Selecionar dispositivo.
- Visualizar preview.
- Verificar landmarks.
- Calibrar.
- Movimentar o Pokémon.

## Teste 4 — Combate

- Encontrar Pokémon selvagens.
- Executar ataques básicos.
- Executar habilidades.
- Verificar efeitos.
- Verificar continuidade da captura.
- Movimentar e atacar simultaneamente.

## Teste 5 — Manual

- Abrir Guia do Treinador.
- Consultar os gestos.
- Praticar movimentos.
- Retornar à exploração.

## Teste 6 — Persistência

- Alterar configurações.
- Salvar jogo.
- Fechar aplicação.
- Reabrir.
- Continuar exploração.

## Teste 7 — Funcionamento offline

- Provisionar todos os recursos necessários.
- Desconectar a rede.
- Abrir o aplicativo.
- Executar a exploração.
- Utilizar webcam.
- Executar ataques.
- Salvar o progresso.

## Teste 8 — Aplicativo empacotado

- Instalar o build Windows.
- Repetir os testes essenciais.
- Verificar caminhos, permissões e recursos.

Não declarar validação física da webcam como concluída sem executá-la efetivamente.

---

# FASE AUX-05.36 — CI/CD Rust e Tauri

Revisar os workflows existentes.

Garantir etapas apropriadas para:

- Formatação Rust.
- Clippy.
- Testes Rust.
- Testes Angular.
- Build Web.
- Build Desktop.
- Auditoria de dependências.
- Validação de recursos.
- Empacotamento Windows.

Avaliar cache de:

- Cargo registry.
- Git dependencies.
- Artefatos de compilação.
- Dependências Node.js.

Utilizar chaves de cache compatíveis com lockfiles e ambientes.

Evitar downloads e builds repetitivos desnecessários.

Não publicar releases automaticamente quando os critérios obrigatórios não estiverem satisfeitos.

Preservar Conventional Commits e a estratégia de versionamento existente.

---

# FASE AUX-05.37 — Revisão das regras e skills dos agentes

Revisar AGENTS.md e `.agents`.

Adicionar ou aprimorar regras relacionadas a:

- Organização Rust.
- Modularização.
- Structs.
- Enums.
- Traits.
- DTOs.
- Ownership.
- Tratamento de erros.
- Operações assíncronas.
- Concorrência.
- Comandos Tauri.
- Segurança IPC.
- SQLite.
- Migrations.
- Logs.
- Recursos locais.
- Assets.
- Webcam.
- Compatibilidade Web/Desktop.
- Testes.
- Build Windows.

Criar skills específicas somente quando agregarem conhecimento reutilizável.

Exemplos:

- rust-architecture.
- tauri-ipc.
- sqlite-persistence.
- desktop-security.
- asset-management.
- desktop-validation.
- rust-testing.

Evitar duplicar instruções entre AGENTS.md, rules e skills.

As regras deverão refletir a arquitetura realmente adotada.

---

# FASE AUX-05.38 — Correção consolidada das pendências

Retomar todas as pendências identificadas na auditoria inicial.

Classificar:

- P0: impede inicialização, segurança ou funcionamento essencial.
- P1: compromete funcionalidade importante.
- P2: manutenção, performance ou usabilidade.
- P3: melhoria futura.

Resolver prioritariamente P0 e P1.

Resolver P2 quando fizer parte do escopo e não introduzir riscos desnecessários.

Documentar pendências que dependam de:

- Hardware.
- Validação manual.
- Recursos indisponíveis.
- Decisão arquitetural adicional.
- Funcionalidades ainda não implementadas no domínio.

Não ocultar pendências.

Não remover testes, funcionalidades ou validações para declarar a etapa concluída.

---

# FASE AUX-05.39 — Auditoria e documentação final

Produzir:

- `docs/reports/AUX-05-final-report.md`
- `docs/reports/AUX-05-rust-architecture-report.md`
- `docs/reports/AUX-05-rust-refactoring-report.md`
- `docs/reports/AUX-05-dependency-audit.md`
- `docs/reports/AUX-05-ipc-contracts-report.md`
- `docs/reports/AUX-05-persistence-report.md`
- `docs/reports/AUX-05-migration-report.md`
- `docs/reports/AUX-05-save-system-report.md`
- `docs/reports/AUX-05-asset-management-report.md`
- `docs/reports/AUX-05-mediapipe-desktop-report.md`
- `docs/reports/AUX-05-webcam-compatibility-report.md`
- `docs/reports/AUX-05-security-audit.md`
- `docs/reports/AUX-05-performance-report.md`
- `docs/reports/AUX-05-logging-report.md`
- `docs/reports/AUX-05-windows-build-report.md`
- `docs/reports/AUX-05-web-desktop-parity-matrix.md`
- `docs/reports/AUX-05-pending-features-report.md`
- `docs/reports/AUX-05-regression-report.md`
- `docs/reports/AUX-05-manual-desktop-validation.md`

Criar ou atualizar SPECs e ADRs sobre:

- Rust Architecture.
- Tauri Integration.
- IPC Contracts.
- Platform Abstraction.
- Database Architecture.
- Save System.
- Backup and Restore.
- Asset Provisioning.
- Offline Operation.
- Desktop Vision Computing.
- Logging.
- Security.
- Background Tasks.
- Application Lifecycle.
- Windows Distribution.

Atualizar:

- README.md.
- AGENTS.md.
- ROADMAP.md.
- CHANGELOG.md.
- Rules.
- Skills.

Documentar todos os comandos necessários para:

- Executar Web.
- Executar Desktop.
- Testar Rust.
- Testar Angular.
- Validar dependências.
- Executar migrations.
- Gerar build.
- Gerar instalador.
- Exportar diagnóstico.

---

# 3. Critérios globais de aceite

- Arquitetura Rust modularizada e consistente.
- Structs, enums e traits organizados.
- Funções auxiliares reutilizáveis.
- Ausência de duplicações desnecessárias.
- Comandos Tauri padronizados.
- Contratos IPC compatíveis.
- Tratamento de erros estruturado.
- Persistência SQLite validada.
- Migrations seguras.
- Saves funcionais.
- Backups consistentes.
- Assets localizados corretamente.
- Modelos MediaPipe disponíveis.
- Recursos WASM carregados corretamente.
- Compatibilidade desktop investigada e validada dentro das possibilidades reais.
- Operações demoradas sem bloqueio indevido da interface.
- Logs estruturados.
- Permissões restritas ao necessário.
- Build Rust validado.
- Build Angular validado.
- Build Tauri validado quando o ambiente permitir.
- Ausência de regressões na versão Web.
- Pendências documentadas.
- Testes e evidências disponíveis.

---

# 4. Ordem prioritária de execução

1. Auditar Rust e Tauri.
2. Mapear pendências.
3. Validar compilação existente.
4. Corrigir erros críticos.
5. Revisar arquitetura e modularização.
6. Revisar IPC.
7. Consolidar compatibilidade Web/Desktop.
8. Corrigir persistência.
9. Validar assets e modelos.
10. Validar webcam e MediaPipe no desktop.
11. Revisar segurança e performance.
12. Validar saves e backups.
13. Executar testes.
14. Validar build Windows.
15. Consolidar documentação.

Não iniciar grandes expansões de funcionalidades antes de garantir que a fundação desktop esteja funcional.

---

# 5. Instrução final

Execute efetivamente a auditoria e as implementações.

Não se limite a produzir recomendações ou documentação.

Corrija os problemas encontrados, reorganize os arquivos quando necessário, implemente as pendências pertinentes, execute testes e valide o comportamento da aplicação.

Preserve a versão Web e todas as funcionalidades de exploração, combate, animações, efeitos visuais e visão computacional já implementadas.

Não migre funcionalidades para Rust sem justificativa técnica.

Ao finalizar, apresentar uma tabela contendo:

- Problema identificado.
- Causa.
- Prioridade.
- Arquivos envolvidos.
- Correção realizada.
- Testes executados.
- Evidências.
- Status.
- Pendências restantes.

Apresentar também a estrutura Rust anterior e posterior à refatoração, justificando as principais mudanças.

Não declarar que a versão desktop está completamente funcional caso existam validações físicas ou de empacotamento pendentes.

O resultado esperado é consolidar uma camada Rust e Tauri estável, segura, organizada, testável e compatível com toda a evolução do PokéMotion Web.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T10:58:04-03:00.
</ADDITIONAL_METADATA>
