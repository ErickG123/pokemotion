# AUX-06 — PokéMotion: Auditoria Global de Completude, Implementação de Conteúdo, Funcionalidades Pendentes e Limpeza Estrutural

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, utilizando Angular, TypeScript, Phaser, MediaPipe, Tauri, Rust e SQLite.

O projeto possui controle por visão computacional através da webcam, utilizando sprites e animações provenientes do PMDCollab/SpriteCollab.

Fontes principais:

- https://github.com/PMDCollab/SpriteCollab
- https://sprites.pmdcollab.org/
- https://pokeapi.co/

Durante a evolução do projeto, foram criadas diversas estruturas de diretórios para funcionalidades planejadas. Entretanto, algumas dessas pastas ainda possuem somente arquivos `.gitkeep`, conteúdos incompletos ou estruturas cuja integração com o jogo precisa ser investigada.

Entre os diretórios inicialmente identificados estão:

- `content/encounters/`
- `content/moves/`
- `content/quests/`
- `content/worlds/`

Também existem arquivos como `tileset-v1.json` e `vfx-manifest.json` cuja responsabilidade, localização e utilização deverão ser revisadas.

O objetivo desta etapa é realizar uma auditoria global de completude do PokéMotion, identificar funcionalidades planejadas e não implementadas, preencher as lacunas existentes, implementar conteúdo inicial funcional e remover estruturas comprovadamente desnecessárias.

A revisão não deverá se limitar aos diretórios apresentados.

Auditar o projeto inteiro.

Mesmo funcionalidades novas deverão receber uma implementação inicial funcional quando fizerem parte do escopo de exploração do PokéMotion.

Não recriar o projeto do zero.

---

# 2. Objetivos principais

1. Identificar todos os diretórios vazios ou parcialmente preenchidos.
2. Identificar todos os arquivos `.gitkeep`.
3. Revisar a responsabilidade de cada diretório.
4. Comparar a arquitetura planejada com a arquitetura implementada.
5. Identificar funcionalidades ausentes ou incompletas.
6. Implementar a base funcional das funcionalidades pendentes.
7. Consolidar uma arquitetura orientada a conteúdo.
8. Adicionar conteúdo inicial suficiente para utilização real.
9. Integrar o conteúdo às engines existentes.
10. Remover arquivos, diretórios e implementações comprovadamente obsoletos.
11. Garantir consistência entre Web e Desktop.
12. Preservar todas as funcionalidades atualmente válidas.
13. Atualizar documentação, especificações e regras.
14. Executar testes e produzir evidências.

---

# 3. Regras obrigatórias

Antes de realizar alterações:

- Ler AGENTS.md.
- Ler regras e skills em `.agents`.
- Ler README.md, ROADMAP.md e CHANGELOG.md.
- Ler todos os SPECs e ADRs.
- Ler os relatórios de implementação existentes.
- Recuperar os requisitos das fases EXP-00 até EXP-19.
- Recuperar os requisitos das fases AUX-01 até AUX-05.
- Identificar os prompts originais disponíveis no repositório.
- Comparar requisitos planejados com implementações reais.

Caso algum prompt ou relatório não esteja disponível, registrar essa limitação.

Manter:

- Angular feature-based.
- Signals e Zoneless.
- Arquivos TypeScript, HTML e SCSS separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Funções auxiliares reutilizáveis e organizadas por responsabilidade.
- Rust modularizado.
- Separação entre domínio, infraestrutura, aplicação e apresentação.
- Internacionalização PT-BR e EN.
- ESLint, Prettier, Husky, Vitest e Playwright.
- Testes Rust.
- Conventional Commits.
- SDD.
- SPECs.
- ADRs.
- Documentação contínua.

Não:

- Criar diretórios vazios somente para representar uma arquitetura ideal.
- Criar arquivos JSON que não sejam consumidos pelo sistema.
- Criar serviços sem integração.
- Criar telas com botões sem comportamento.
- Considerar interfaces TypeScript como funcionalidades concluídas.
- Utilizar mocks como implementação definitiva.
- Remover funcionalidades apenas porque não estão sendo utilizadas pela tela atual.
- Apagar saves, configurações ou dados do usuário.
- Apagar alterações locais não relacionadas.
- Inventar resultados de testes.
- Duplicar engines existentes.

---

# FASE AUX-06.00 — Auditoria completa do repositório

Mapear todos os diretórios e arquivos relevantes do projeto.

Auditar:

- `apps/`
- `packages/`
- `content/`
- `assets/`
- `tools/`
- `research/`
- `docs/`
- `.agents/`
- `src-tauri/`
- Configurações.
- Scripts.
- Workflows.
- Testes.
- Recursos estáticos.
- Arquivos de build.

Adaptar a auditoria à estrutura real encontrada.

Identificar:

- Diretórios vazios.
- Arquivos `.gitkeep`.
- Arquivos sem conteúdo significativo.
- Placeholders.
- TODOs.
- FIXMEs.
- Funções vazias.
- Componentes não utilizados.
- Serviços não utilizados.
- Rotas inacessíveis.
- Engines parcialmente implementadas.
- Recursos não carregados.
- Assets duplicados.
- Configurações obsoletas.
- Dependências sem uso.
- Testes desativados.
- Funcionalidades documentadas, mas não implementadas.

Não analisar dependências externas, caches ou diretórios gerados como se fossem código-fonte do projeto.

Inspecionar o estado Git antes de iniciar.

Preservar alterações locais existentes.

Criar um inventário contendo:

- Caminho.
- Tipo de recurso.
- Responsabilidade esperada.
- Responsabilidade atual.
- Referências encontradas.
- Estado.
- Problema identificado.
- Ação recomendada.

Classificar cada item como:

- Funcional.
- Parcialmente funcional.
- Não integrado.
- Planejado.
- Ausente.
- Duplicado.
- Obsoleto.
- Necessário para geração automática.
- Necessário para testes.
- Candidato à remoção.
- Dependente de validação adicional.

Entregar:

- `docs/reports/AUX-06-repository-inventory.md`
- `docs/reports/AUX-06-empty-directories-report.md`
- `docs/reports/AUX-06-unused-resources-report.md`
- `docs/reports/AUX-06-baseline-report.md`

---

# FASE AUX-06.01 — Auditoria dos requisitos anteriores

Construir uma matriz de rastreabilidade de todos os requisitos disponíveis.

Comparar os prompts, SPECs, ADRs e ROADMAP com o código real.

Mapear principalmente:

- Seleção de Pokémon.
- Catálogo.
- Importação de sprites.
- Animações.
- Visão computacional.
- Calibração.
- Gestos.
- Exploração.
- Mapas.
- Biomas.
- Pokémon selvagens.
- Spawn.
- Inteligência artificial.
- Navegação.
- Combate.
- Habilidades.
- Efeitos visuais.
- Áudio.
- Inventário.
- Itens.
- Missões.
- Diálogos.
- NPCs.
- Companheiros.
- Experiência.
- Evolução.
- Dungeons procedurais.
- Saves.
- Configurações.
- Backups.
- Guia do Treinador.
- Gesture Lab.
- Move Dex.
- Animation Studio.
- VFX Studio.
- Observatory.
- Treinamento de gestos.
- Funcionamento offline.
- Versão Desktop.

Para cada requisito, registrar:

- Identificador.
- Fonte original.
- Descrição.
- Arquivos relacionados.
- Dependências.
- Estado de implementação.
- Estado de integração.
- Estado de validação.
- Testes existentes.
- Pendências.
- Prioridade.

Classificar os estados como:

- Implementado e validado.
- Implementado sem validação suficiente.
- Parcialmente implementado.
- Estrutura criada sem comportamento.
- Implementado, mas não integrado.
- Não implementado.
- Bloqueado.
- Substituído por outra solução.
- Removido com justificativa.

Não considerar um requisito concluído somente porque existe uma pasta ou arquivo com seu nome.

Produzir:

- `docs/reports/AUX-06-requirements-coverage-matrix.md`
- `docs/reports/AUX-06-feature-gap-analysis.md`
- `docs/reports/AUX-06-implementation-plan.md`

---

# FASE AUX-06.02 — Revisão dos diretórios com `.gitkeep`

Localizar todos os arquivos `.gitkeep` versionados no projeto.

Para cada diretório, investigar:

1. Por que ele foi criado.
2. Qual funcionalidade deveria representar.
3. Se existe alguma implementação correspondente.
4. Se o conteúdo foi armazenado em outro diretório.
5. Se a funcionalidade continua prevista.
6. Se existe duplicação de responsabilidades.
7. Se deve ser preenchido, consolidado ou removido.

Aplicar as seguintes regras:

## Diretório necessário com funcionalidade ausente

Implementar a funcionalidade correspondente e adicionar conteúdo inicial válido.

## Diretório necessário com implementação em outro local

Avaliar a consolidação estrutural sem duplicar conteúdo.

## Diretório utilizado para geração automática

Preservar somente quando realmente necessário.

Documentar o comando responsável por gerar seu conteúdo.

## Diretório obsoleto

Remover após comprovar que não possui referências, responsabilidades ou requisitos pendentes.

## Diretório necessário em runtime

Preferir criação automática durante inicialização ou provisionamento quando não for necessário versioná-lo.

## Diretório preenchido

Remover o `.gitkeep` quando sua presença não for mais necessária.

Não preencher pastas com arquivos fictícios apenas para eliminar `.gitkeep`.

---

# FASE AUX-06.03 — Arquitetura orientada a conteúdo

Consolidar uma arquitetura data-driven para o PokéMotion.

Separar claramente:

- Código das engines.
- Dados de conteúdo.
- Assets visuais.
- Metadados.
- Dados persistidos do jogador.
- Dados gerados.
- Dados de desenvolvimento.

Definir uma estrutura de referência para `content/`:

```text
content/
├── catalog.manifest.json
├── pokemon/
├── encounters/
├── moves/
├── quests/
├── worlds/
├── items/
├── progression/
├── dialogues/
├── achievements/
├── gestures/
├── training/
├── balancing/
└── schemas/
```

Adaptar os diretórios à arquitetura existente.

Não criar estruturas sem consumidores reais.

Cada categoria de conteúdo deverá possuir, quando aplicável:

- Identificador estável.
- Versão do formato.
- Schema.
- Metadados.
- Referências.
- Regras de validação.
- Loader.
- Registry.
- Testes.
- Documentação.
- Conteúdo inicial funcional.

Separar conteúdo autoral do jogo dos dados importados da PokéAPI e PMDCollab.

Não duplicar dados de origem sem necessidade.

---

# FASE AUX-06.04 — Content Engine

Criar ou consolidar um mecanismo centralizado de carregamento e validação de conteúdo.

Avaliar a necessidade de um pacote como:

```text
packages/content-engine/
├── src/
│   ├── loaders/
│   ├── registries/
│   ├── validators/
│   ├── resolvers/
│   ├── manifests/
│   ├── models/
│   └── utils/
└── tests/
```

Adaptar à estrutura existente.

Responsabilidades:

- Descobrir conteúdo.
- Carregar manifests.
- Validar schemas.
- Resolver referências.
- Detectar IDs duplicados.
- Detectar dependências ausentes.
- Resolver versões.
- Criar índices.
- Disponibilizar conteúdo às engines.
- Registrar erros.
- Gerenciar cache.

Avaliar JSON Schema, Zod, Ajv ou ferramentas já existentes.

Não introduzir bibliotecas redundantes.

Implementar registries tipados para as categorias realmente utilizadas.

Exemplos:

- Pokémon Registry.
- Move Registry.
- Encounter Registry.
- Quest Registry.
- World Registry.
- Item Registry.
- Dialogue Registry.
- Gesture Registry.
- VFX Registry.

Não realizar carregamento de arquivos a cada frame.

Carregar e validar conteúdo durante inicialização, preparação de mapas ou provisionamento.

A versão Web deverá consumir recursos empacotados ou publicados adequadamente pelo build Angular.

A versão Desktop deverá utilizar os mesmos contratos, com suporte a recursos locais quando necessário.

Não criar implementações divergentes de conteúdo entre as plataformas.

---

# FASE AUX-06.05 — Schemas, manifests e validação cruzada

Criar schemas para os formatos de conteúdo utilizados.

Exemplos:

- `pokemon.schema.json`
- `move.schema.json`
- `encounter.schema.json`
- `quest.schema.json`
- `world.schema.json`
- `biome.schema.json`
- `item.schema.json`
- `dialogue.schema.json`
- `progression.schema.json`
- `gesture.schema.json`
- `vfx.schema.json`

Adaptar os nomes e formatos ao padrão adotado.

Implementar validação de referências cruzadas.

Exemplos:

- Uma missão referencia um Pokémon existente.
- Um Pokémon referencia habilidades existentes.
- Uma habilidade referencia um efeito disponível.
- Um encontro referencia um bioma válido.
- Um mapa referencia tilesets válidos.
- Um NPC referencia diálogos existentes.
- Uma recompensa referencia um item existente.
- Um gesto referencia um comando reconhecido.
- Uma evolução referencia uma espécie disponível.

Detectar:

- IDs duplicados.
- Referências circulares inválidas.
- Referências inexistentes.
- Valores incompatíveis.
- Campos obrigatórios ausentes.
- Versões incompatíveis.
- Assets indisponíveis.
- Conteúdo não utilizado.
- Conteúdo impossível de alcançar durante o jogo.

Criar comandos equivalentes a:

```bash
npm run content:validate
npm run content:build
npm run content:report
npm run content:check-references
```

Utilizar os comandos e o gerenciador de pacotes adotados pelo projeto.

Integrar a validação ao CI.

Impedir que conteúdo inválido essencial seja empacotado silenciosamente.

---

# FASE AUX-06.06 — Consolidação de `content/encounters/`

Investigar o conteúdo existente, incluindo os dados importados da PokéAPI.

Organizar as definições de encontros.

Estrutura sugerida:

```text
content/encounters/
├── biomes/
├── spawn-tables/
├── behaviors/
├── special-encounters/
└── manifest.json
```

Cada encontro deverá possuir informações como:

- Identificador.
- Espécie.
- Forma.
- Bioma.
- Região.
- Peso de spawn.
- Raridade.
- Nível mínimo.
- Nível máximo.
- Quantidade máxima.
- Tempo de respawn.
- Restrições de terreno.
- Perfil comportamental.
- Habilidades.
- Condições especiais.
- Horário, quando disponível.
- Recompensas.

Criar tabelas de encontros para:

- Floresta.
- Clareira.
- Margens de rios.
- Cavernas.
- Regiões rochosas.
- Regiões noturnas, quando suportadas.

Implementar a integração real dessas definições com o Spawn System.

Migrar regras hardcoded quando isso beneficiar a manutenção.

Preservar o sistema de navegação e colisão.

Não gerar Pokémon em posições inacessíveis.

Adicionar encontros raros e especiais configuráveis.

Criar testes determinísticos de distribuição utilizando seeds.

---

# FASE AUX-06.07 — Consolidação de `content/moves/`

Auditar todos os ataques existentes.

Identificar habilidades:

- Hardcoded.
- Implementadas.
- Parcialmente implementadas.
- Sem animação.
- Sem efeito visual.
- Sem dano.
- Sem cooldown.
- Sem integração com gestos.
- Sem integração com Pokémon selvagens.

Consolidar as definições de ataques em conteúdo orientado a dados.

Cada habilidade deverá possuir, conforme aplicável:

- ID.
- Nome localizado.
- Descrição.
- Tipo.
- Categoria física ou especial.
- Poder.
- Precisão.
- Alcance.
- Área de efeito.
- Cooldown.
- Tempo de preparação.
- Tempo de recuperação.
- Custo.
- Estratégia de ataque.
- Estratégia de targeting.
- Animação.
- Efeito visual.
- Efeito sonoro.
- Projétil.
- Status aplicado.
- Nível necessário.
- Regras de cancelamento.

Exemplo conceitual de uma definição:

```json
{
  "schemaVersion": 1,
  "id": "vine-whip",
  "type": "grass",
  "category": "physical",
  "power": 45,
  "rangeTiles": 3,
  "cooldownMs": 1200,
  "windupMs": 180,
  "recoveryMs": 250,
  "strategy": "directional-hitbox",
  "animation": "attack",
  "vfx": "grass-vine-whip",
  "targeting": "directional"
}
```

Os valores acima são exemplos de balanceamento, não requisitos definitivos.

Reutilizar os contratos e valores já definidos quando válidos.

Implementar inicialmente todos os ataques previstos para os cinco Pokémon jogáveis.

Garantir também habilidades funcionais para todas as espécies selvagens efetivamente presentes.

Cobrir estratégias reutilizáveis:

- Corpo a corpo.
- Investida.
- Projétil.
- Ataque em área.
- Ataque direcional.
- Ataque em cone.
- Dano contínuo.
- Cura.
- Buff.
- Debuff.
- Efeitos de status.

O Move Dex deverá consumir as mesmas definições utilizadas pelo combate.

Não manter informações conflitantes entre catálogo, HUD e engine.

Não executar scripts arbitrários definidos nos arquivos JSON.

As estratégias deverão ser resolvidas por implementações previamente registradas.

---

# FASE AUX-06.08 — Conteúdo Pokémon e progressão por espécie

Auditar a estrutura utilizada para representar Pokémon.

Separar:

- Dados oficiais importados.
- Dados derivados.
- Balanceamento específico do jogo.
- Configuração visual.
- Habilidades.
- Comportamento.
- Progressão.
- Evolução.

Criar ou consolidar definições contendo:

- Identificador da PokéAPI.
- Nome.
- Forma.
- Tipos.
- Atributos base.
- Atributos balanceados.
- Perfil de movimentação.
- Animações disponíveis.
- Perfil de IA.
- Habilidades iniciais.
- Habilidades aprendidas por nível.
- Evoluções.
- Restrições ambientais.
- Referências de sprites e retratos.

Não duplicar integralmente a PokéAPI em arquivos manuais.

Utilizar o importador existente.

Adicionar conteúdo suficiente para todos os Pokémon iniciais e selvagens disponíveis.

Não importar indiscriminadamente todas as espécies antes de validar a cobertura de assets e habilidades.

Permitir expansão automática do catálogo.

---

# FASE AUX-06.09 — Consolidação de `content/worlds/`

Revisar todos os mapas e recursos ambientais existentes.

Investigar os arquivos:

- `tileset-v1.json`
- `vfx-manifest.json`

Determinar se estão corretamente localizados.

O manifesto de efeitos visuais deverá ficar junto da responsabilidade de assets ou VFX caso essa organização seja mais adequada.

Não mover arquivos sem atualizar todos os consumidores.

Organizar, quando aplicável:

```text
content/worlds/
├── regions/
├── maps/
├── biomes/
├── dungeons/
├── transitions/
├── points-of-interest/
└── manifest.json
```

Cada mapa deverá possuir:

- ID.
- Nome localizado.
- Descrição.
- Região.
- Bioma.
- Dimensões.
- Seed, quando aplicável.
- Tileset.
- Camadas.
- Colisões.
- Regiões navegáveis.
- Pontos de spawn.
- Pontos de entrada.
- Pontos de saída.
- NPCs.
- Encontros.
- Itens coletáveis.
- Pontos de interesse.
- Conexões.
- Música ambiente.
- Efeitos ambientais.

Separar a definição do mapa dos assets gráficos utilizados para renderizá-lo.

Implementar um World Registry.

Garantir que o jogo carregue mapas por identificadores e não apenas por cenas hardcoded.

---

# FASE AUX-06.10 — Expansão do mundo inicial

Implementar uma base de mundo interconectado.

Criar ou consolidar pelo menos cinco regiões jogáveis.

## Vila Inicial

- Área segura.
- NPCs.
- Centro de treinamento.
- Ponto de recuperação.
- Painel de missões.
- Acesso às demais regiões.

## Floresta Verdejante

- Pokémon selvagens.
- Vegetação.
- Caminhos.
- Clareiras.
- Itens coletáveis.
- Encontros territoriais.
- Missões iniciais.

## Clareira dos Ventos

- Área aberta.
- Pokémon voadores.
- Desafios de movimentação.
- Recursos coletáveis.

## Rio Cristalino

- Margens.
- Pontes.
- Pokémon aquáticos.
- Restrições de terreno.
- Pontos de interesse.

## Caverna Rochosa

- Corredores.
- Paredes.
- Obstáculos.
- Pokémon de caverna.
- Recursos minerais.
- Entrada para dungeons.

Os nomes são sugestões e podem ser adaptados à identidade existente.

Preservar o mapa atual sempre que funcional.

Implementar conexões reais entre regiões.

Não apresentar regiões no menu que ainda não possam ser acessadas.

Cada região deverá possuir conteúdo próprio, mesmo que inicial.

---

# FASE AUX-06.11 — Sistema de biomas

Criar ou aprimorar definições de biomas.

Cada bioma deverá estabelecer:

- Paleta.
- Terrenos.
- Tilesets.
- Vegetação.
- Obstáculos.
- Decorações.
- Pokémon disponíveis.
- Recursos coletáveis.
- Efeitos ambientais.
- Regras de navegação.
- Música, quando disponível.

Biomas iniciais:

- Floresta.
- Campo.
- Rio.
- Caverna.
- Vila.

Utilizar conteúdo orientado a dados.

Integrar biomas à geração de mapas, encontros e distribuição de recursos.

Não manter definições independentes e conflitantes entre o World Engine e o Spawn System.

---

# FASE AUX-06.12 — Geração procedural de dungeons

Investigar o estado da funcionalidade prevista na EXP-14.

Caso ainda não exista, implementar sua base funcional.

Suportar:

- Seed.
- Quantidade de salas.
- Corredores.
- Entradas.
- Saídas.
- Obstáculos.
- Inimigos.
- Recompensas.
- Pontos de interesse.
- Andares.
- Dificuldade progressiva.

Garantir conectividade entre as áreas necessárias.

Validar acessibilidade das saídas.

Evitar mapas impossíveis de completar.

Implementar inicialmente uma dungeon com pelo menos três andares jogáveis.

Criar transições entre andares.

Persistir a seed e o progresso quando necessário.

Adicionar uma opção de entrada na dungeon através do mundo normal.

A geração procedural não deverá ocorrer repetidamente durante o loop de gameplay.

Criar testes com múltiplas seeds.

---

# FASE AUX-06.13 — Consolidação de `content/quests/`

Esta é uma das prioridades identificadas na estrutura atual.

Caso ainda não exista um sistema funcional de missões, implementar sua base completa.

Criar definições para:

- Missões de tutorial.
- Missões de exploração.
- Missões de combate.
- Missões de coleta.
- Missões de resgate.
- Missões de progressão.

Cada missão deverá possuir:

- ID.
- Nome localizado.
- Descrição.
- Categoria.
- NPC responsável, quando aplicável.
- Pré-requisitos.
- Objetivos.
- Condições de progresso.
- Recompensas.
- Condições de conclusão.
- Condições de falha, quando aplicável.
- Possibilidade de repetição.
- Próxima missão.

Exemplo conceitual:

```json
{
  "schemaVersion": 1,
  "id": "first-forest-battle",
  "category": "tutorial",
  "objectives": [
    {
      "id": "defeat-wild-pokemon",
      "type": "defeat-pokemon",
      "quantity": 3
    }
  ],
  "rewards": {
    "experience": 100,
    "items": [
      {
        "itemId": "oran-berry",
        "quantity": 2
      }
    ]
  }
}
```

Adaptar à arquitetura e ao balanceamento existentes.

Criar ou consolidar um Quest Engine.

Estados mínimos:

- Available.
- Active.
- Completed.
- Claimed.
- Failed.
- Abandoned.

Garantir persistência do progresso.

Impedir recebimento duplicado de recompensas.

---

# FASE AUX-06.14 — Missões iniciais jogáveis

Adicionar pelo menos doze missões iniciais distribuídas entre as categorias disponíveis.

Exemplos:

1. Calibrar os controles.
2. Aprender a movimentação.
3. Aprender o ataque básico.
4. Aprender uma habilidade especial.
5. Explorar a Floresta Verdejante.
6. Encontrar três espécies diferentes.
7. Derrotar três Pokémon selvagens.
8. Coletar berries.
9. Atravessar uma ponte.
10. Encontrar um Pokémon perdido.
11. Explorar uma caverna.
12. Concluir o primeiro andar de uma dungeon.

Cada missão deverá ser acessível por um fluxo real.

Implementar:

- Aceitação.
- Atualização de progresso.
- Exibição dos objetivos.
- Conclusão.
- Entrega.
- Recompensa.

Não marcar uma missão como concluída somente porque uma tela foi aberta.

Utilizar eventos reais de gameplay.

---

# FASE AUX-06.15 — Event System de gameplay

Criar ou consolidar um mecanismo tipado de eventos de domínio.

Exemplos:

- PokemonEncountered.
- PokemonDefeated.
- PokemonRecruited.
- PlayerDamaged.
- MoveExecuted.
- GestureRecognized.
- ItemCollected.
- ItemConsumed.
- RegionEntered.
- PointOfInterestDiscovered.
- QuestAccepted.
- QuestCompleted.
- LevelIncreased.
- EvolutionCompleted.
- DungeonFloorCompleted.
- TrainingExerciseCompleted.

Adaptar aos contratos existentes.

Utilizar esses eventos para integrar:

- Missões.
- Conquistas.
- Progressão.
- Inventário.
- Pokédex.
- Observatory.
- Tutorial.
- Estatísticas.

Garantir que eventos importantes sejam processados de maneira idempotente quando necessário.

Não criar ciclos recursivos de eventos.

Não transformar o Event System em um mecanismo de execução assíncrona ilimitada.

Não publicar eventos desnecessários a cada frame.

---

# FASE AUX-06.16 — Sistema de itens

Caso ainda não exista conteúdo estruturado de itens, implementar sua base.

Organizar categorias:

- Berries.
- Consumíveis.
- Materiais.
- Equipamentos, quando previstos.
- Itens de evolução.
- Itens especiais.
- Recompensas.

Cada item deverá possuir:

- ID.
- Nome localizado.
- Descrição.
- Categoria.
- Ícone.
- Raridade.
- Quantidade máxima por pilha.
- Estratégia de uso.
- Efeitos.
- Restrições.
- Origem.

Adicionar conteúdo inicial funcional.

Exemplos:

- Oran Berry.
- Sitrus Berry.
- Pecha Berry.
- Cheri Berry.
- Rawst Berry.
- Reviver Seed.
- Materiais vegetais.
- Fragmentos de pedra.
- Recursos de exploração.

Definir os efeitos conforme as regras de balanceamento do PokéMotion.

Implementar ícones originais e consistentes.

Não criar itens sem finalidade de gameplay.

---

# FASE AUX-06.17 — Inventário e coleta

Implementar ou consolidar:

- Inventário.
- Pilhas.
- Adição de itens.
- Remoção.
- Consumo.
- Organização.
- Limite configurável.
- Descarte.
- Recompensas.
- Coleta no mapa.

Integrar a coleta ao gesto de pinça e à alternativa por teclado.

Criar feedback visual e sonoro.

Garantir que os itens coletados desapareçam corretamente do cenário.

Validar colisões e distâncias de interação.

Impedir duplicação causada por múltiplos eventos de coleta.

Persistir os dados.

Criar uma interface funcional de inventário.

---

# FASE AUX-06.18 — NPCs e diálogos

Implementar ou consolidar uma base de NPCs.

Cada NPC deverá possuir:

- Identificador.
- Espécie.
- Nome.
- Retrato.
- Sprite.
- Localização.
- Comportamento.
- Diálogos.
- Interações.
- Missões relacionadas.

Criar um sistema de diálogos orientado a dados.

Suportar inicialmente:

- Diálogos lineares.
- Escolhas simples.
- Condições.
- Requisitos.
- Início de missões.
- Entrega de recompensas.
- Informações de tutorial.

Criar pelo menos cinco NPCs funcionais.

Exemplos:

- Instrutor.
- Guia da vila.
- Responsável por missões.
- Explorador.
- Pokémon responsável pela recuperação.

Utilizar sprites PMDCollab.

Garantir animações de idle e movimentação quando aplicáveis.

Integrar o sistema aos comandos de interação existentes.

---

# FASE AUX-06.19 — Companheiros e recrutamento

Investigar as funcionalidades previstas anteriormente.

Caso ainda não exista um sistema de companheiros, implementar sua base funcional.

Suportar:

- Recrutamento.
- Formação de equipe.
- Seleção de companheiros.
- Limite de equipe.
- Seguimento do jogador.
- Navegação.
- Combate assistido.
- Estado de saúde.
- Persistência.

O companheiro deverá seguir o jogador sem:

- Teletransportar-se constantemente.
- Sobrepor-se continuamente ao jogador.
- Bloquear caminhos.
- Recalcular caminhos a cada frame.

Implementar estratégias simples:

- Seguir.
- Aguardar.
- Defender.
- Atacar alvo.
- Retornar ao jogador.

Permitir recrutar pelo menos uma espécie através de uma missão.

Preservar a arquitetura de IA existente.

---

# FASE AUX-06.20 — Progressão, níveis e evolução

Consolidar regras orientadas a dados para progressão.

Implementar ou validar:

- Experiência.
- Níveis.
- Crescimento dos atributos.
- Aprendizado de habilidades.
- Desbloqueios.
- Evoluções.

Utilizar a PokéAPI como fonte de referência para as cadeias evolutivas.

Adaptar as condições ao gameplay quando necessário.

Não permitir evoluções para espécies sem os assets essenciais provisionados.

A interface deverá informar requisitos indisponíveis.

Criar um fluxo funcional de evolução para pelo menos uma cadeia evolutiva inicialmente disponível.

Garantir que a evolução preserve corretamente:

- Identidade da instância.
- Nível.
- Experiência.
- Histórico.
- Progressão.
- Configurações.
- Habilidades compatíveis.

Adicionar feedback visual de evolução.

Documentar diferenças em relação às regras dos jogos tradicionais.

---

# FASE AUX-06.21 — Pokédex e descobertas

Criar ou consolidar uma Pokédex integrada ao mundo.

Registrar:

- Espécies encontradas.
- Espécies derrotadas.
- Espécies recrutadas.
- Formas descobertas.
- Biomas conhecidos.
- Informações disponíveis.
- Quantidade de encontros.
- Histórico de descobertas.

Diferenciar:

- Espécie existente no catálogo.
- Espécie encontrada pelo jogador.
- Espécie recrutada.
- Espécie efetivamente jogável.

Adicionar busca, filtros e paginação quando necessário.

Apresentar sprites individuais animados.

Não apresentar spritesheets completas.

Utilizar o catálogo existente como fonte de dados.

---

# FASE AUX-06.22 — Sistema de conquistas

Implementar uma base de conquistas orientada a dados.

Categorias:

- Exploração.
- Combate.
- Visão computacional.
- Coleta.
- Missões.
- Progressão.
- Dungeons.
- Descobertas.

Criar pelo menos quinze conquistas iniciais.

Exemplos:

- Primeiro encontro.
- Primeiro ataque.
- Primeira vitória.
- Primeiro item coletado.
- Primeira missão concluída.
- Primeira evolução.
- Primeiro companheiro.
- Primeira dungeon concluída.
- Primeira sequência de gestos validada.

Integrar aos eventos de domínio.

Persistir desbloqueios.

Impedir notificações duplicadas.

Não criar condições que dependam de funcionalidades ainda indisponíveis sem identificá-las explicitamente.

---

# FASE AUX-06.23 — Conteúdo de treinamento e gestos

Revisar o Gesture Registry e o Guia do Treinador.

Organizar as definições utilizadas por:

- Manual.
- Tutorial.
- Gesture Lab.
- Training Center.
- HUD.
- Configurações.
- Engine de reconhecimento.

Cada gesto deverá possuir uma fonte única de configuração.

Criar conteúdo estruturado para exercícios de:

- Movimentação.
- Ataque básico.
- Habilidade especial.
- Esquiva.
- Seleção de alvo.
- Interação.
- Coleta.
- Movimento simultâneo ao ataque.

Cada exercício deverá possuir:

- Objetivo.
- Gesto esperado.
- Condições de sucesso.
- Demonstração.
- Instruções localizadas.
- Dificuldade.
- Requisitos.
- Feedback.

Utilizar o pipeline real de gameplay.

Não duplicar o reconhecedor para cada exercício.

Preservar a movimentação pela webcam validada anteriormente.

---

# FASE AUX-06.24 — Balanceamento centralizado

Identificar valores hardcoded espalhados pelo projeto.

Investigar:

- Velocidade.
- HP.
- Dano.
- Cooldown.
- Alcance.
- Experiência.
- Raridade.
- Spawn.
- Respawn.
- Quantidade de entidades.
- Recompensas.
- Dificuldade.
- Consumo de itens.
- Progressão.

Migrar para conteúdo configurável quando apropriado.

Separar:

- Constantes técnicas.
- Configurações de ambiente.
- Preferências do jogador.
- Regras de gameplay.
- Valores de balanceamento.

Não transformar constantes internas de implementação em configurações de conteúdo sem necessidade.

Criar presets iniciais de dificuldade:

- Assistida.
- Normal.
- Desafiadora.

Avaliar o impacto da dificuldade sobre:

- Vida dos adversários.
- Dano.
- Agressividade.
- Tempo de reação.
- Recompensas.

Não alterar silenciosamente a sensibilidade da webcam conforme a dificuldade do jogo.

---

# FASE AUX-06.25 — Assets ambientais

Auditar todos os recursos visuais.

Identificar assets:

- Ausentes.
- Duplicados.
- Obsoletos.
- Provisórios.
- Não referenciados.
- Com problemas de escala.
- Com baixa consistência visual.

Aprimorar o pipeline automatizado de geração de pixel art original.

Gerar ou consolidar:

- Tiles de grama.
- Grama alta.
- Terra.
- Caminhos.
- Água.
- Margens.
- Árvores.
- Pedras.
- Arbustos.
- Flores.
- Pontes.
- Cercas.
- Troncos.
- Cavernas.
- Recursos coletáveis.
- Construções.
- Elementos da vila.

Garantir consistência entre o tamanho dos Pokémon e os elementos do cenário.

Aprimorar transições de terrenos.

Evitar aparência de quadrados isolados e padrões excessivamente repetitivos.

Preservar a geometria da água durante as animações.

Gerar manifests, previews e relatórios de cobertura.

Não depender de edição manual de centenas de imagens.

---

# FASE AUX-06.26 — Animações e efeitos visuais

Consolidar referências entre conteúdo, animações PMDCollab e VFX.

Cada habilidade funcional deverá possuir:

- Animação de execução.
- Efeito de preparação, quando necessário.
- Efeito principal.
- Efeito de impacto.
- Reação do alvo.
- Encerramento.

Verificar a cobertura dos ataques definidos em `content/moves/`.

Garantir que efeitos e animações sejam realmente consumidos pela engine.

Revisar:

- Idle.
- Walk.
- Run.
- Attack.
- Hurt.
- Dodge.
- Faint.
- Sleep.
- Interact.

Utilizar apenas animações disponíveis ou fallbacks documentados.

Não gerar efeitos durante a execução de cada ataque.

Preparar os recursos antecipadamente.

Preservar as otimizações do AUX-04 para evitar travamentos da webcam.

Não reintroduzir gargalos corrigidos anteriormente.

---

# FASE AUX-06.27 — Áudio e recursos sonoros

Investigar se o projeto possui uma estrutura funcional de áudio.

Caso esteja ausente, implementar sua base.

Suportar:

- Música ambiente.
- Sons de movimentação, quando apropriados.
- Ataques.
- Impactos.
- Coleta.
- Interface.
- Missões.
- Subida de nível.
- Derrota.
- Evolução.
- Feedback opcional de gestos.

Utilizar recursos originais, procedurais ou com licença compatível.

Registrar origem e atribuições.

Não distribuir recursos protegidos sem autorização.

Implementar controle de volume.

Garantir compatibilidade com as restrições de reprodução automática dos navegadores.

Não bloquear o gameplay durante carregamento ou reprodução de áudio.

---

# FASE AUX-06.28 — Persistência das novas funcionalidades

Revisar a persistência existente no Web e Desktop.

Adicionar suporte, conforme aplicável, para:

- Missões.
- Inventário.
- Itens.
- Companheiros.
- Evoluções.
- Conquistas.
- Pokédex.
- Regiões descobertas.
- Dungeons.
- Exercícios de treinamento.
- Configurações.
- Habilidades equipadas.

Utilizar os adaptadores de plataforma existentes.

Garantir:

- Persistência Web.
- Persistência SQLite Desktop.
- Versionamento.
- Migrations.
- Integridade.
- Compatibilidade com saves anteriores.
- Exportação.
- Restauração.

Não persistir objetos de renderização.

Não gravar dados a cada frame.

Não apagar bancos ou saves existentes para resolver incompatibilidades.

Criar migrations corretivas quando necessário.

---

# FASE AUX-06.29 — Integração com a interface

Garantir que as funcionalidades implementadas sejam acessíveis ao jogador.

Revisar o menu principal, menu de pausa e HUD.

Adicionar ou consolidar acesso a:

- Inventário.
- Missões.
- Pokédex.
- Equipe.
- Habilidades.
- Conquistas.
- Guia do Treinador.
- Treinamento.
- Mapa.
- Configurações.
- Observatory.

Cada tela deverá utilizar dados reais.

Não criar páginas compostas apenas por placeholders.

Implementar estados de:

- Carregamento.
- Conteúdo disponível.
- Ausência de conteúdo.
- Erro.
- Recurso indisponível.

Garantir acessibilidade e navegação por teclado.

Preservar suporte aos gestos de menu quando funcional.

Completar traduções PT-BR e EN.

Manter identidade visual de jogo nas áreas destinadas aos jogadores.

---

# FASE AUX-06.30 — Content Studio

Avaliar a criação de uma ferramenta interna para inspeção do conteúdo.

Caso já existam ferramentas equivalentes, consolidá-las.

Permitir consultar:

- Pokémon.
- Habilidades.
- Encontros.
- Mapas.
- Biomas.
- Missões.
- Itens.
- Diálogos.
- Conquistas.
- Gestos.
- Exercícios.
- Efeitos visuais.

Apresentar:

- Quantidade de registros.
- IDs.
- Versões.
- Origem.
- Referências.
- Consumidores.
- Erros de validação.
- Assets relacionados.
- Conteúdo sem uso.
- Conteúdo inacessível.
- Estado de integração.

Adicionar filtros e pesquisa.

Permitir preview dos elementos visuais.

Utilizar essa ferramenta para auditoria e desenvolvimento.

Não criar um editor completo de conteúdo nesta etapa caso isso desvie o foco da implementação das funcionalidades principais.

---

# FASE AUX-06.31 — Revisão dos scripts e ferramentas

Auditar todos os diretórios de ferramentas.

Investigar scripts para:

- Download de sprites.
- Importação da PokéAPI.
- Processamento de spritesheets.
- Geração de tilesets.
- Geração de mapas.
- Geração de VFX.
- Validação de conteúdo.
- Treinamento de gestos.
- Benchmarks.
- Build.
- Provisionamento.
- Exportação.

Verificar:

- Duplicação.
- Scripts obsoletos.
- Caminhos hardcoded.
- Dependências ausentes.
- Scripts não documentados.
- Scripts que não funcionam.
- Ferramentas que geram conteúdo não consumido.

Consolidar comandos.

Documentar suas responsabilidades.

Garantir execução reproduzível.

Utilizar seeds quando aplicável.

Não exigir Python ou ferramentas de geração para jogar quando os recursos já estiverem provisionados.

---

# FASE AUX-06.32 — Revisão de assets e referências

Construir uma análise de referências entre:

- Conteúdo.
- Código.
- Assets.
- Manifests.
- Templates.
- Estilos.
- Imports.
- Rotas.
- Scripts.
- Recursos dinâmicos.
- Testes.

Identificar:

- Assets sem consumidores.
- Conteúdo com referências quebradas.
- Assets utilizados por carregamento dinâmico.
- Arquivos duplicados.
- Versões antigas.
- Recursos gerados.
- Arquivos temporários.

Não considerar um asset inutilizado apenas porque não aparece em imports estáticos.

Investigar registros dinâmicos, manifests e carregadores.

Classificar cada recurso candidato à remoção.

Preservar:

- Licenças.
- Créditos.
- Dados de origem necessários.
- Fixtures.
- Evidências relevantes.
- Arquivos necessários à geração.
- Recursos exigidos por funcionalidades planejadas e aprovadas.

---

# FASE AUX-06.33 — Limpeza estrutural controlada

Executar a remoção de arquivos e diretórios comprovadamente desnecessários.

Remover, quando justificado:

- `.gitkeep` redundantes.
- Diretórios obsoletos.
- Código morto.
- Funções sem utilização.
- Componentes substituídos.
- Serviços duplicados.
- Rotas obsoletas.
- Assets duplicados.
- Scripts descontinuados.
- Configurações antigas.
- Dependências sem uso.
- Protótipos substituídos.
- Mocks indevidos.
- Documentos redundantes, preservando o histórico necessário.

Antes de remover:

1. Verificar referências estáticas.
2. Verificar referências dinâmicas.
3. Verificar manifests.
4. Verificar testes.
5. Verificar scripts.
6. Verificar workflows.
7. Verificar documentação.
8. Verificar requisitos planejados.
9. Identificar possíveis impactos.
10. Registrar justificativa.

Não utilizar comandos destrutivos indiscriminados.

Não executar `git clean -fdx` como mecanismo de limpeza do projeto.

Não excluir arquivos não relacionados do usuário.

Não apagar datasets, saves, bancos locais ou assets únicos sem autorização específica.

Após cada conjunto de remoções, executar validações relevantes.

Criar:

- `docs/reports/AUX-06-removal-inventory.md`
- `docs/reports/AUX-06-cleanup-report.md`

---

# FASE AUX-06.34 — Revisão arquitetural Angular

Revisar a organização após a expansão.

Garantir:

- Feature-based.
- Componentes com responsabilidades claras.
- Templates em HTML.
- Estilos em SCSS.
- Ausência de HTML e SCSS inline em TypeScript.
- Interfaces e tipos em `.model.ts`.
- Contratos compartilhados corretamente.
- Serviços especializados.
- Funções genéricas em módulos auxiliares.
- Ausência de duplicação.
- Imports consistentes.
- Dependências coerentes.

Não mover código de domínio para componentes Angular.

Preservar independência das engines.

Não introduzir dependências circulares entre features.

Revisar carregamento sob demanda quando apropriado.

---

# FASE AUX-06.35 — Revisão arquitetural Rust

Auditar os impactos das novas funcionalidades sobre a camada nativa.

Preservar as decisões do AUX-05.

Garantir:

- Modularização.
- Structs e enums organizados.
- DTOs.
- Contratos IPC.
- Serviços.
- Repositórios.
- Migrations.
- Tratamento de erros.
- Segurança.
- Logs.
- Testes.

Não duplicar as engines de conteúdo e gameplay em Rust sem justificativa técnica.

Utilizar a camada nativa principalmente para:

- Persistência.
- Gerenciamento de arquivos.
- Backups.
- Logs.
- Provisionamento.
- Operações específicas da plataforma.

Validar que a versão Web continue independente da execução Rust.

---

# FASE AUX-06.36 — Diagnóstico de cobertura no Observatory

Integrar métricas de conteúdo ao Observatory.

Apresentar informações reais sobre:

- Pokémon disponíveis.
- Pokémon jogáveis.
- Pokémon selvagens.
- Habilidades registradas.
- Habilidades funcionais.
- Habilidades sem animação.
- Habilidades sem VFX.
- Mapas.
- Biomas.
- Encontros.
- Missões.
- Itens.
- NPCs.
- Diálogos.
- Conquistas.
- Gestos.
- Exercícios.
- Assets.
- Referências inválidas.
- Conteúdo sem uso.
- Funcionalidades pendentes.

Diferenciar quantidade de registros cadastrados de quantidade de funcionalidades validadas.

Permitir exportação do relatório de cobertura.

Não utilizar valores fixos ou fictícios.

---

# FASE AUX-06.37 — Performance da expansão

Garantir que a adição de conteúdo não prejudique a experiência existente.

Revisar:

- Inicialização.
- Carregamento de manifests.
- Consumo de memória.
- Cache.
- Texturas.
- Animações.
- Spawn.
- IA.
- Eventos.
- Persistência.
- Atualização de missões.
- Atualização de conquistas.
- Renderização.
- Inferência da webcam.

Não carregar todos os mapas e assets simultaneamente sem necessidade.

Utilizar preparação por região quando apropriado.

Não consultar missões, conquistas ou Pokédex integralmente a cada frame.

Atualizar progressão através de eventos relevantes.

Executar benchmarks comparativos antes e depois.

Preservar a estabilidade durante ataques controlados por gestos.

---

# FASE AUX-06.38 — Testes de conteúdo

Implementar testes automatizados para:

- Schemas.
- Manifests.
- IDs.
- Referências.
- Registries.
- Loaders.
- Versionamento.
- Conteúdo inválido.
- Assets ausentes.
- Conteúdo duplicado.
- Compatibilidade.
- Carregamento Web.
- Carregamento Desktop.

Validar todos os arquivos versionados em `content/`.

Garantir que os arquivos obrigatórios sejam incluídos no build de produção.

Criar testes que detectem definições válidas isoladamente, mas inválidas quando integradas.

Exemplo:

Uma missão com schema válido que referencia um item inexistente deverá falhar na validação cruzada.

---

# FASE AUX-06.39 — Testes funcionais das novas features

Implementar testes para:

## Mundo

- Carregamento de mapas.
- Transições.
- Colisões.
- Biomas.
- Pontos de interesse.

## Pokémon

- Spawn.
- Encontros.
- Navegação.
- Combate.
- Recrutamento.
- Evolução.

## Missões

- Aceitação.
- Progresso.
- Conclusão.
- Entrega.
- Recompensas.
- Persistência.
- Prevenção de duplicação.

## Inventário

- Coleta.
- Consumo.
- Remoção.
- Limites.
- Persistência.

## Dungeons

- Seeds.
- Conectividade.
- Andares.
- Entradas.
- Saídas.
- Recompensas.

## Progressão

- Experiência.
- Níveis.
- Desbloqueios.
- Evolução.

## Interface

- Rotas.
- Menus.
- Navegação.
- Traduções.
- Estados de erro.
- Responsividade.

## Visão computacional

- Movimentação.
- Ataques.
- Interações.
- Coleta.
- Perda de rastreamento.
- Continuidade da captura durante combate.

Não comprometer a funcionalidade já validada pelo usuário.

---

# FASE AUX-06.40 — Fluxo vertical completo obrigatório

Validar uma sessão de gameplay completa.

O fluxo mínimo esperado será:

1. Abrir o jogo.
2. Selecionar um Pokémon inicial.
3. Calibrar a webcam ou selecionar teclado.
4. Entrar na Vila Inicial.
5. Interagir com um NPC.
6. Aceitar uma missão.
7. Entrar na Floresta Verdejante.
8. Encontrar Pokémon selvagens.
9. Executar ataques.
10. Visualizar animações e VFX.
11. Derrotar um adversário.
12. Receber experiência.
13. Coletar um item.
14. Consultar o inventário.
15. Atualizar o progresso da missão.
16. Encontrar um ponto de interesse.
17. Acessar outra região.
18. Retornar à vila.
19. Entregar a missão.
20. Receber a recompensa.
21. Salvar o jogo.
22. Reiniciar a aplicação.
23. Restaurar o progresso.
24. Acessar uma dungeon.
25. Concluir pelo menos um andar.

Cada etapa deverá possuir comportamento real e consequência verificável.

Utilizar fixtures exclusivamente nos ambientes de testes.

A validação física da webcam deverá ser registrada separadamente.

---

# FASE AUX-06.41 — CI/CD e prevenção de novas lacunas

Atualizar os workflows existentes.

Adicionar verificações apropriadas para:

- Validação de conteúdo.
- Referências cruzadas.
- Assets.
- Schemas.
- Testes Angular.
- Testes Rust.
- Build Web.
- Build Desktop.
- Formatação.
- Lint.
- Contratos.
- Recursos necessários.
- Traduções.

Criar uma política para impedir a introdução de novas estruturas abandonadas.

Não falhar automaticamente por qualquer `.gitkeep`.

Falhar quando houver inconsistências comprovadas com requisitos obrigatórios ou conteúdo necessário.

Criar um relatório automatizado de:

- Novos diretórios vazios.
- Funcionalidades incompletas.
- Recursos sem integração.
- Referências inválidas.
- Cobertura de conteúdo.
- Pendências introduzidas.

Integrar o relatório ao fluxo de desenvolvimento.

---

# FASE AUX-06.42 — Atualização do SDD e regras dos agentes

Revisar:

- AGENTS.md.
- `.agents/rules/`.
- `.agents/skills/`.
- SPECs.
- ADRs.
- ROADMAP.md.
- CHANGELOG.md.
- README.md.

Adicionar regras sobre:

- Conteúdo orientado a dados.
- Schemas.
- Manifests.
- Registries.
- IDs.
- Referências cruzadas.
- Versionamento.
- Migração de conteúdo.
- Assets.
- Remoção segura.
- Critérios de completude.
- Integração Web/Desktop.
- Testes obrigatórios.

Definir que uma funcionalidade não poderá ser considerada concluída somente por possuir:

- Pasta.
- Interface.
- Serviço.
- Arquivo JSON.
- Tela.
- Documentação.
- Teste de carregamento.

Exigir um fluxo funcional integrado, conteúdo real e evidências.

Criar skills específicas quando agregarem conhecimento reutilizável.

Exemplos:

- content-authoring.
- content-validation.
- pokemon-move-definition.
- encounter-design.
- quest-design.
- world-generation.
- asset-provisioning.
- repository-cleanup.
- feature-completeness.

Evitar duplicar regras.

---

# FASE AUX-06.43 — Documentação de expansão

Criar documentação prática explicando como adicionar:

- Um Pokémon.
- Uma espécie selvagem.
- Um ataque.
- Um efeito visual.
- Uma animação.
- Um encontro.
- Um bioma.
- Um mapa.
- Uma dungeon.
- Uma missão.
- Um item.
- Um NPC.
- Um diálogo.
- Uma conquista.
- Um gesto.
- Um exercício de treinamento.

Para cada operação, apresentar:

- Arquivos necessários.
- Schema.
- Identificadores.
- Referências.
- Assets.
- Comandos de validação.
- Integração.
- Testes.
- Exemplo funcional.

O objetivo é permitir expansão futura sem necessidade de modificar as engines centrais para cada novo conteúdo.

---

# FASE AUX-06.44 — Auditoria final de completude

Reexecutar a auditoria inicial após as implementações.

Comparar:

- Diretórios vazios antes e depois.
- Arquivos `.gitkeep` antes e depois.
- Funcionalidades ausentes antes e depois.
- Funcionalidades incompletas antes e depois.
- Conteúdos disponíveis.
- Conteúdos integrados.
- Assets inválidos.
- Referências quebradas.
- Código sem uso.
- Testes.
- Builds.
- Desempenho.

Não utilizar apenas a redução de arquivos `.gitkeep` como indicador de sucesso.

O indicador principal deverá ser a cobertura funcional dos requisitos.

Classificar as pendências restantes por prioridade:

- P0: impede funcionamento essencial ou compromete segurança e integridade.
- P1: funcionalidade importante ausente ou incompleta.
- P2: manutenção, expansão, performance ou qualidade.
- P3: melhoria futura.

Resolver P0 e P1 pertinentes ao escopo.

Implementar a base funcional dos requisitos previstos que ainda não existam.

Registrar explicitamente bloqueios reais.

Não iniciar expansão para outros modos de jogo que não façam parte do escopo de Pokémon Exploration, salvo se forem requisitos expressamente aprovados anteriormente.

---

# FASE AUX-06.45 — Relatórios finais obrigatórios

Produzir:

- `docs/reports/AUX-06-final-report.md`
- `docs/reports/AUX-06-repository-inventory.md`
- `docs/reports/AUX-06-empty-directories-report.md`
- `docs/reports/AUX-06-feature-gap-analysis.md`
- `docs/reports/AUX-06-content-architecture-report.md`
- `docs/reports/AUX-06-content-validation-report.md`
- `docs/reports/AUX-06-encounters-coverage-report.md`
- `docs/reports/AUX-06-moves-coverage-report.md`
- `docs/reports/AUX-06-worlds-coverage-report.md`
- `docs/reports/AUX-06-quests-coverage-report.md`
- `docs/reports/AUX-06-items-inventory-report.md`
- `docs/reports/AUX-06-progression-report.md`
- `docs/reports/AUX-06-companion-system-report.md`
- `docs/reports/AUX-06-dungeon-generation-report.md`
- `docs/reports/AUX-06-assets-coverage-report.md`
- `docs/reports/AUX-06-unused-resources-report.md`
- `docs/reports/AUX-06-cleanup-report.md`
- `docs/reports/AUX-06-removal-inventory.md`
- `docs/reports/AUX-06-persistence-report.md`
- `docs/reports/AUX-06-performance-report.md`
- `docs/reports/AUX-06-regression-report.md`
- `docs/reports/AUX-06-functional-validation-matrix.md`
- `docs/reports/AUX-06-requirements-coverage-matrix.md`
- `docs/reports/AUX-06-remaining-backlog.md`

Relatórios relacionados podem ser consolidados quando isso evitar duplicação, desde que todas as informações exigidas permaneçam disponíveis.

Criar ou atualizar SPECs e ADRs correspondentes às funcionalidades implementadas.

---

# 4. Estratégia obrigatória de implementação

Executar na seguinte ordem:

1. Auditoria do repositório.
2. Inventário dos diretórios vazios.
3. Rastreabilidade dos requisitos.
4. Identificação de funcionalidades pendentes.
5. Arquitetura de conteúdo.
6. Schemas e registries.
7. Encontros.
8. Ataques.
9. Mundos.
10. Missões.
11. Itens e inventário.
12. NPCs e diálogos.
13. Progressão.
14. Companheiros.
15. Dungeons.
16. Conquistas.
17. Treinamento.
18. Assets e integração visual.
19. Persistência.
20. Interface.
21. Testes.
22. Limpeza.
23. Auditoria final.

Adaptar a ordem quando dependências técnicas comprovadas exigirem.

Não implementar dezenas de estruturas isoladas antes de validar um fluxo completo.

Priorizar primeiro uma experiência vertical funcional.

Depois ampliar a cobertura de conteúdo e funcionalidades.

---

# 5. Definição de base funcional

Para esta etapa, uma funcionalidade nova será considerada minimamente funcional somente quando possuir, conforme aplicável:

- Contratos.
- Implementação.
- Conteúdo inicial.
- Integração com a engine.
- Interface acessível.
- Persistência.
- Tratamento de erros.
- Testes.
- Documentação.
- Evidência de execução.

Exemplo:

Um sistema de missões não será considerado funcional quando possuir somente `quest.model.ts` e arquivos JSON.

Deverá ser possível aceitar uma missão, executar seus objetivos, atualizar seu progresso, concluí-la e receber sua recompensa.

Aplicar o mesmo princípio a todas as funcionalidades.

Caso o escopo completo de uma feature seja muito amplo, implementar uma versão inicial de ponta a ponta e documentar o backlog de expansão.

---

# 6. Critérios globais de aceite

- Todos os diretórios com `.gitkeep` foram investigados.
- Diretórios necessários possuem conteúdo ou justificativa documentada.
- Diretórios obsoletos foram removidos com segurança.
- Não existem novos diretórios vazios sem finalidade.
- Conteúdo possui schemas e validação.
- Referências cruzadas são verificadas.
- Ataques utilizam definições integradas ao combate.
- Encontros utilizam regras configuráveis.
- Mapas possuem conteúdo estruturado.
- Missões estão funcionalmente integradas.
- Inventário funciona.
- Itens possuem efeitos reais.
- NPCs permitem interações.
- Diálogos funcionam.
- Progressão funciona.
- Evolução possui uma implementação inicial.
- Companheiros possuem uma implementação inicial.
- Dungeons possuem uma implementação inicial jogável.
- Pokédex e conquistas estão integradas.
- Manual e treinamento permanecem funcionais.
- Conteúdo visual e efeitos estão integrados.
- Saves preservam as novas funcionalidades.
- Web permanece funcional.
- Desktop possui integração compatível.
- Webcam não sofre regressões.
- Código morto comprovado foi removido.
- Testes foram executados.
- Builds foram validados dentro das possibilidades do ambiente.
- Documentação foi atualizada.
- Pendências restantes estão justificadas.

---

# 7. Instrução final

Execute efetivamente todas as etapas aplicáveis.

Não se limite a listar diretórios vazios ou produzir um relatório de recomendações.

Implemente as funcionalidades ausentes, adicione conteúdo real, integre as definições às engines, corrija inconsistências e remova estruturas obsoletas comprovadamente sem uso.

Preserve as funcionalidades atualmente válidas.

Não reduza artificialmente o escopo removendo pastas que representam requisitos ainda pendentes.

Não declare como concluída uma funcionalidade que possua apenas uma estrutura inicial sem comportamento.

Ao finalizar, apresentar uma tabela consolidada contendo:

- Funcionalidade.
- Requisito original.
- Estado anterior.
- Estado posterior.
- Conteúdo adicionado.
- Arquivos modificados.
- Integração realizada.
- Testes.
- Evidências.
- Pendências.

Apresentar também:

1. Estrutura anterior e posterior do repositório.
2. Diretórios preenchidos.
3. Diretórios removidos.
4. Arquivos `.gitkeep` removidos.
5. Arquivos `.gitkeep` preservados e justificativas.
6. Funcionalidades novas implementadas.
7. Funcionalidades existentes corrigidas.
8. Conteúdo adicionado por categoria.
9. Código e recursos removidos.
10. Resultados dos testes.
11. Resultados dos builds.
12. Limitações.
13. Backlog restante.

O objetivo final desta etapa é transformar o PokéMotion em um projeto com fundação funcional completa para o modo Pokémon Exploration, conteúdo expansível, arquitetura organizada e ausência de estruturas abandonadas sem justificativa.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T11:07:27-03:00.
</ADDITIONAL_METADATA>
