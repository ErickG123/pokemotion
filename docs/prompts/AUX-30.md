# AUX-30 — PokéMotion: Angular Architecture, Modularization, Refactoring & Code Quality Overhaul

## 1. Contexto

O PokéMotion passou por diversas etapas de implementação, incluindo a migração experimental de Phaser para Three.js, integração com Rapier, Pokémon 3D API, PokéAPI, MediaPipe, geração procedural, combate, animações, efeitos especiais, progressão e interfaces.

Com o crescimento do projeto, torna-se necessário realizar uma revisão arquitetural completa do código Angular e TypeScript.

O objetivo é garantir uma arquitetura feature-based consistente, com responsabilidades bem definidas, arquivos especializados, código reutilizável e baixo acoplamento entre funcionalidades.

Esta etapa deverá realizar efetivamente as refatorações identificadas, não se limitando a produzir relatórios ou recomendações.

Executar exclusivamente na branch:

`experiment/3d-engine`

Preservar integralmente a versão original do projeto.

---

## 2. Objetivos principais

- Garantir organização Angular feature-based.
- Eliminar responsabilidades excessivas em componentes e serviços.
- Separar interfaces e tipos em arquivos `.model.ts`.
- Separar constantes em arquivos `.constants.ts`.
- Separar configurações em arquivos específicos.
- Extrair funções auxiliares reutilizáveis.
- Organizar validadores, mappers, factories e adapters.
- Eliminar duplicações.
- Simplificar métodos excessivamente complexos.
- Revisar dependências entre funcionalidades.
- Eliminar dependências circulares.
- Melhorar a organização das engines TypeScript.
- Garantir separação entre Angular, Three.js, Rapier e MediaPipe.
- Revisar gerenciamento de estado com Signals.
- Garantir TypeScript estrito.
- Revisar gerenciamento de recursos.
- Atualizar regras arquiteturais para evitar regressões futuras.
- Preservar integralmente o comportamento funcional do jogo.

---

# ETAPA A — AUDITORIA ARQUITETURAL

## FASE AUX-30.00 — Preparação

Antes de realizar alterações:

- Ler AGENTS.md.
- Ler todas as regras e skills em `.agents`.
- Ler SPECs e ADRs existentes.
- Ler os relatórios das fases anteriores.
- Inspecionar a estrutura atual do projeto.
- Confirmar a branch Git.
- Identificar alterações locais.
- Executar os testes existentes.
- Executar o build atual.
- Registrar a baseline arquitetural e funcional.

Identificar a versão efetivamente instalada do Angular e das demais dependências.

Preservar:

- Angular 22.
- Signals.
- Zoneless.
- Three.js.
- Rapier.
- MediaPipe.
- Web Workers.
- Tauri.
- Rust.
- SQLite.
- PokéAPI.
- Pokémon 3D API.
- Internacionalização PT-BR e EN.

Não atualizar dependências indiscriminadamente.

Não realizar alterações destrutivas no Git.

---

## FASE AUX-30.01 — Inventário completo dos arquivos

Mapear todos os arquivos TypeScript do frontend e dos pacotes relacionados.

Para cada arquivo, identificar:

- Caminho.
- Feature proprietária.
- Responsabilidade.
- Quantidade de linhas.
- Quantidade de métodos.
- Interfaces declaradas.
- Tipos declarados.
- Enums.
- Constantes.
- Funções auxiliares.
- Configurações.
- Dependências.
- Consumidores.
- Complexidade.
- Possíveis duplicações.
- Responsabilidades indevidas.

Identificar especialmente:

- Componentes monolíticos.
- Serviços monolíticos.
- Engines excessivamente grandes.
- Arquivos com múltiplas responsabilidades.
- Interfaces declaradas dentro de componentes.
- Tipos declarados dentro de serviços.
- Constantes espalhadas pelo código.
- Funções auxiliares duplicadas.
- HTML inline.
- SCSS inline.
- Dependências circulares.
- Arquivos sem consumidores.

Produzir um inventário arquitetural inicial.

---

## FASE AUX-30.02 — Identificação de responsabilidades

Classificar o código existente em:

- Apresentação.
- Estado de interface.
- Domínio.
- Regras de negócio.
- Aplicação.
- Infraestrutura.
- Renderização.
- Física.
- Visão computacional.
- Persistência.
- Comunicação externa.
- Configuração.
- Modelos.
- Validação.
- Conversão.
- Funções auxiliares.
- Diagnóstico.

Investigar arquivos que misturam várias dessas responsabilidades.

Exemplos de problemas:

- Componentes Angular calculando dano.
- Serviços de interface implementando física.
- Componentes manipulando diretamente arquivos GLB.
- Código de renderização controlando evolução.
- HUD realizando consultas diretamente à PokéAPI.
- Serviços de webcam responsáveis por navegação entre telas.
- Componentes executando cálculos de combate.
- Engines dependendo de componentes Angular.
- Modelos de domínio importando classes Three.js sem necessidade.

Corrigir essas situações de acordo com a arquitetura existente.

---

# ETAPA B — ARQUITETURA FEATURE-BASED

## FASE AUX-30.03 — Organização principal

Garantir que a aplicação Angular esteja organizada prioritariamente por funcionalidades.

Avaliar uma estrutura semelhante a:

```text
src/app/
├── core/
│   ├── configuration/
│   ├── platform/
│   ├── persistence/
│   ├── logging/
│   └── localization/
│
├── features/
│   ├── main-menu/
│   ├── character-selection/
│   ├── save-management/
│   ├── gameplay/
│   ├── pokemon/
│   ├── combat/
│   ├── inventory/
│   ├── progression/
│   ├── evolution/
│   ├── quests/
│   ├── team/
│   ├── pokedex/
│   ├── world-map/
│   ├── settings/
│   ├── trainer-guide/
│   └── developer-tools/
│
└── shared/
    ├── ui/
    ├── directives/
    ├── pipes/
    ├── models/
    ├── constants/
    └── utils/
```

Adaptar essa estrutura ao código efetivamente existente.

Não criar diretórios vazios.

Não criar funcionalidades artificiais.

Não reorganizar arquivos apenas para reproduzir literalmente a estrutura sugerida.

A responsabilidade funcional deverá determinar a localização de cada arquivo.

---

## FASE AUX-30.04 — Organização interna das features

Cada feature poderá possuir, conforme sua complexidade:

```text
features/
└── inventory/
    ├── components/
    ├── pages/
    ├── models/
    ├── constants/
    ├── services/
    ├── stores/
    ├── utils/
    ├── validators/
    ├── mappers/
    └── inventory.routes.ts
```

Features maiores poderão possuir subfeatures.

Exemplo:

```text
features/
└── gameplay/
    ├── hud/
    │   ├── components/
    │   ├── models/
    │   ├── profiles/
    │   ├── policies/
    │   └── utils/
    ├── camera/
    ├── interactions/
    ├── combat-ui/
    └── minimap/
```

Features pequenas não precisam possuir todas essas pastas.

Evitar estruturas excessivamente fragmentadas sem benefício real.

Não criar pastas apenas para armazenar um único arquivo quando a complexidade não justificar.

---

## FASE AUX-30.05 — Responsabilidades de Core, Shared e Features

### Core

Reservar para infraestruturas transversais, como:

- Configuração.
- Persistência.
- Plataforma Web/Desktop.
- Logging.
- Inicialização.
- Tratamento global de erros.
- Internacionalização.

Não transformar Core em um local genérico para todos os serviços.

### Shared

Reservar para elementos efetivamente reutilizáveis:

- Componentes visuais genéricos.
- Diretivas.
- Pipes.
- Modelos transversais.
- Constantes compartilhadas.
- Funções auxiliares genéricas.

Shared não deverá depender de features específicas.

### Features

Concentrar funcionalidades relacionadas ao domínio e à experiência do usuário.

Cada feature deverá possuir seus próprios modelos, serviços, constantes e funções auxiliares quando esses elementos forem exclusivos de sua responsabilidade.

Não mover um modelo para Shared apenas porque ele é importado por dois arquivos da mesma feature.

---

# ETAPA C — MODELOS, INTERFACES E TIPOS

## FASE AUX-30.06 — Regra obrigatória para arquivos `.model.ts`

Todas as interfaces, aliases de tipos e contratos de dados mantidos pelo projeto deverão ser declarados em arquivos especializados `.model.ts`.

Isso inclui:

- Interfaces.
- Type aliases.
- Union types.
- Intersection types.
- Tipos genéricos.
- Contratos.
- DTOs.
- View models.
- Estados.
- Eventos.
- Commands.
- Queries.
- Configurações tipadas.
- Resultados.
- Schemas representados por tipos.
- Tipos de identificação.
- Tipos de callbacks nomeados.
- Enums, quando sua utilização for justificada.

Não declarar interfaces ou aliases de tipos de domínio diretamente em:

- `.component.ts`
- `.service.ts`
- `.store.ts`
- `.engine.ts`
- `.util.ts`
- `.helper.ts`
- `.adapter.ts`
- `.factory.ts`
- `.guard.ts`
- `.directive.ts`
- `.pipe.ts`

Exemplo inadequado:

```typescript
interface PokemonState {
  id: number;
  health: number;
}

@Component({
  // ...
})
export class PokemonComponent {}
```

Exemplo esperado:

```typescript
// pokemon-state.model.ts

export interface PokemonState {
  id: number;
  health: number;
}
```

O componente deverá importar o contrato correspondente.

Anotações de tipos simples em parâmetros, retornos, propriedades e tipos genéricos continuam permitidas.

Não criar arquivos `.model.ts` para cada utilização trivial de `string`, `number`, `boolean` ou tipos nativos do TypeScript.

---

## FASE AUX-30.07 — Organização dos modelos por domínio

Organizar modelos de acordo com sua responsabilidade.

Exemplos:

```text
pokemon/
└── models/
    ├── pokemon.model.ts
    ├── pokemon-species.model.ts
    ├── pokemon-form.model.ts
    ├── pokemon-stats.model.ts
    └── pokemon-instance.model.ts

combat/
└── models/
    ├── combat-state.model.ts
    ├── combat-event.model.ts
    ├── attack-context.model.ts
    ├── damage-result.model.ts
    └── targeting.model.ts

animation/
└── models/
    ├── animation-state.model.ts
    ├── animation-clip.model.ts
    ├── animation-profile.model.ts
    └── animation-transition.model.ts
```

Agrupar contratos fortemente relacionados quando fizer sentido.

Não criar arquivos gigantes contendo todos os modelos do sistema.

Evitar nomes genéricos como:

- `types.ts`
- `interfaces.ts`
- `models.ts`
- `common.ts`
- `definitions.ts`

Preferir nomes que indiquem claramente a responsabilidade.

---

## FASE AUX-30.08 — Separação entre DTOs e modelos de domínio

Investigar os contratos provenientes de:

- PokéAPI.
- Pokémon 3D API.
- Tauri IPC.
- SQLite.
- Arquivos JSON.
- Manifests.
- Registries.
- Web Workers.
- Configurações externas.

Separar respostas externas dos modelos internos.

Exemplo:

```text
models/
├── pokeapi-pokemon-dto.model.ts
├── pokemon-species.model.ts
└── pokemon-instance.model.ts

mappers/
└── pokeapi-pokemon.mapper.ts
```

Não permitir que toda a aplicação dependa diretamente do formato de resposta de uma API externa.

Diferenciar:

- Dados externos.
- Dados persistidos.
- Entidades de domínio.
- Estado de gameplay.
- Modelos de apresentação.

Criar conversões explícitas quando necessário.

Não duplicar contratos idênticos sem justificativa.

---

## FASE AUX-30.09 — TypeScript estrito

Revisar:

- `any`.
- Type assertions.
- Non-null assertions.
- `@ts-ignore`.
- `@ts-nocheck`.
- Casts inseguros.
- Tipos excessivamente genéricos.
- Optional properties incorretas.
- Estados impossíveis.
- Valores nulos não tratados.

Preferir:

- Tipagem explícita nas fronteiras.
- Inferência quando suficientemente clara.
- `unknown` para valores externos não validados.
- Type guards.
- Discriminated unions.
- Readonly quando apropriado.
- Generics com restrições adequadas.
- Narrowing.

Não substituir indiscriminadamente todos os tipos por abstrações complexas.

Não utilizar `as unknown as` apenas para silenciar o compilador.

---

# ETAPA D — CONSTANTES, CONFIGURAÇÕES E DEFAULTS

## FASE AUX-30.10 — Extração de constantes

Identificar valores repetidos ou semanticamente importantes espalhados pelo código.

Extrair para arquivos `.constants.ts` quando apropriado.

Exemplos:

```text
combat/
└── constants/
    ├── combat.constants.ts
    └── targeting.constants.ts

animation/
└── constants/
    ├── animation.constants.ts
    └── animation-transition.constants.ts

gameplay/
└── hud/
    └── constants/
        ├── hud.constants.ts
        └── hud-layout.constants.ts
```

Priorizar constantes relacionadas a:

- Cooldowns.
- Timings.
- Limites.
- Thresholds.
- Dead zones.
- Distâncias.
- Velocidades.
- Identificadores.
- Categorias.
- Chaves de armazenamento.
- Nomes de eventos.
- Limites de partículas.
- Frequências de atualização.
- Configurações de animação.
- Dimensões de interface.

Não criar constantes globais para valores simples utilizados uma única vez sem significado de domínio.

Constantes privadas, pequenas e estritamente locais poderão permanecer próximas ao código quando isso melhorar a legibilidade.

---

## FASE AUX-30.11 — Constantes tipadas

Utilizar estruturas imutáveis quando apropriado.

Exemplo:

```typescript
export const HUD_MODES = {
  MINIMAL: 'minimal',
  CONTEXTUAL: 'contextual',
  FULL: 'full',
  DEVELOPER: 'developer',
} as const;
```

Manter o tipo correspondente em arquivo `.model.ts`.

Evitar duplicação manual entre listas de valores e union types.

Avaliar `as const` e `satisfies` quando melhorarem a segurança de tipos.

Não criar dependências circulares entre constantes e modelos.

---

## FASE AUX-30.12 — Configurações específicas

Separar configurações estruturadas das constantes simples.

Utilizar arquivos como:

```text
camera.config.ts
physics.config.ts
animation.config.ts
rendering.config.ts
world-generation.config.ts
gesture-recognition.config.ts
hud.config.ts
```

Separar:

- Valores padrão.
- Configurações do usuário.
- Configurações de ambiente.
- Configurações de execução.
- Presets gráficos.
- Configurações de desenvolvimento.

Não armazenar configurações mutáveis em objetos globais compartilhados sem controle.

Não duplicar valores já definidos em manifests ou arquivos de conteúdo.

Dados extensos de Pokémon, golpes, biomas e encontros deverão continuar na infraestrutura orientada a dados existente.

---

## FASE AUX-30.13 — Eliminação de magic numbers e magic strings

Investigar valores como:

```typescript
if (distance < 3.5) {
  // ...
}
```

Determinar se o valor possui significado de domínio.

Quando apropriado:

```typescript
if (distance < INTERACTION_RADIUS) {
  // ...
}
```

Aplicar especialmente em:

- Combate.
- Física.
- Animações.
- IA.
- Navegação.
- Câmera.
- Webcam.
- VFX.
- HUD.
- Geração procedural.

Não transformar todo número literal em uma constante.

O objetivo é expressar intenção e facilitar manutenção.

---

# ETAPA E — FUNÇÕES AUXILIARES E REUTILIZAÇÃO

## FASE AUX-30.14 — Mapeamento de funções reutilizáveis

Identificar funções existentes em componentes, serviços e engines que possam ser extraídas.

Investigar:

- Cálculos matemáticos.
- Conversões.
- Formatação.
- Normalização.
- Interpolação.
- Comparações.
- Ordenação.
- Filtros.
- Agrupamentos.
- Validações.
- Transformações.
- Construção de objetos.
- Processamento de manifests.
- Manipulação de coordenadas.
- Cálculos de vetores.
- Resolução de direções.
- Conversão de ângulos.
- Cálculos de distâncias.

Priorizar funções puras e determinísticas.

Não extrair operações que dependam fortemente do estado interno de uma classe apenas para reduzir sua quantidade de linhas.

---

## FASE AUX-30.15 — Arquivos `.util.ts`

Criar arquivos auxiliares especializados.

Exemplos:

```text
shared/utils/
├── math.util.ts
├── number.util.ts
├── string.util.ts
├── array.util.ts
└── date.util.ts

gameplay/utils/
├── coordinate-conversion.util.ts
├── direction.util.ts
└── spatial-query.util.ts

animation/utils/
├── animation-speed.util.ts
├── animation-blending.util.ts
└── root-motion.util.ts

world-generation/utils/
├── terrain-sampling.util.ts
├── biome-distribution.util.ts
└── procedural-seed.util.ts
```

Cada arquivo deverá possuir responsabilidade delimitada.

Evitar arquivos como:

- `utils.ts`
- `helpers.ts`
- `common-utils.ts`
- `misc.ts`
- `general.ts`

Não criar classes estáticas apenas para agrupar funções puras.

Não transformar funções auxiliares simples em serviços Angular sem necessidade de injeção de dependência.

---

## FASE AUX-30.16 — Eliminação de código duplicado

Pesquisar implementações repetidas.

Priorizar:

- Cálculos de distância.
- Normalização de vetores.
- Conversões de coordenadas.
- Cálculos de porcentagem.
- Clamp.
- Interpolação.
- Formatação de números.
- Resolução de modelos Pokémon.
- Conversão de nomes de golpes.
- Processamento de estados.
- Validação de configurações.
- Resolução de assets.
- Manipulação de cooldowns.

Consolidar duplicações que possuam a mesma responsabilidade e semântica.

Não unificar trechos semelhantes que representem regras de negócio diferentes.

Evitar abstrações prematuras.

Criar testes para as funções compartilhadas.

---

# ETAPA F — ARQUIVOS ESPECIALIZADOS

## FASE AUX-30.17 — Mappers

Criar arquivos `.mapper.ts` para conversões entre modelos.

Exemplos:

```text
pokeapi-pokemon.mapper.ts
pokemon-model.mapper.ts
combat-event.mapper.ts
save-game.mapper.ts
hud-state.mapper.ts
```

Utilizar mappers para:

- DTO para domínio.
- Domínio para persistência.
- Domínio para apresentação.
- Respostas IPC.
- Respostas de Workers.
- Manifests.
- Dados de APIs.

Não concentrar grandes conversões diretamente dentro de componentes.

Preferir funções puras quando possível.

---

## FASE AUX-30.18 — Validators e schemas

Separar validações reutilizáveis.

Utilizar:

- `.validator.ts`
- `.schema.ts`
- `.guard.ts`, quando representar efetivamente uma guarda apropriada.
- `.policy.ts`, para regras de decisão de domínio.

Exemplos:

```text
pokemon-manifest.schema.ts
world-definition.validator.ts
save-game.validator.ts
move-configuration.validator.ts
evolution-eligibility.policy.ts
```

Validar especialmente dados provenientes de:

- APIs.
- JSON.
- Arquivos GLB.
- Manifests.
- SQLite.
- Backups.
- Tauri IPC.
- Web Workers.

Manter os contratos TypeScript associados em `.model.ts`.

Não duplicar validações existentes.

---

## FASE AUX-30.19 — Factories e builders

Identificar construções complexas de objetos.

Avaliar extração para:

- `.factory.ts`
- `.builder.ts`

Exemplos:

```text
pokemon-instance.factory.ts
environment-object.factory.ts
collider.factory.ts
particle-emitter.factory.ts
combat-context.factory.ts
world-definition.builder.ts
```

Utilizar quando houver responsabilidade real de construção, configuração ou gerenciamento de recursos.

Não criar factories para simples objetos literais sem benefício.

---

## FASE AUX-30.20 — Strategies e policies

Investigar grandes estruturas condicionais.

Especialmente em:

- Tipos de ataques.
- Comportamentos de IA.
- Tipos de locomoção.
- Perfis de animação.
- Regras de evolução.
- Políticas de visibilidade da HUD.
- Geração por bioma.

Quando apropriado, utilizar:

```text
projectile-attack.strategy.ts
melee-attack.strategy.ts
area-attack.strategy.ts
ground-locomotion.strategy.ts
flying-locomotion.strategy.ts
hud-visibility.policy.ts
evolution-requirement.policy.ts
```

Evitar grandes switches em diversos arquivos para resolver a mesma responsabilidade.

Utilizar registries quando já fizerem parte da arquitetura.

Não aplicar Strategy Pattern indiscriminadamente.

---

# ETAPA G — COMPONENTES ANGULAR

## FASE AUX-30.21 — Separação obrigatória de arquivos

Todos os componentes Angular deverão manter seus recursos de apresentação separados.

Estrutura:

```text
pokemon-profile/
├── pokemon-profile.component.ts
├── pokemon-profile.component.html
├── pokemon-profile.component.scss
└── pokemon-profile.component.spec.ts
```

Não utilizar HTML inline nos arquivos TypeScript.

Não utilizar CSS ou SCSS inline nos arquivos TypeScript.

Utilizar referências externas:

```typescript
@Component({
  templateUrl: './pokemon-profile.component.html',
  styleUrl: './pokemon-profile.component.scss',
})
```

A regra se aplica aos componentes mantidos pelo projeto.

Não alterar código gerado ou dependências externas apenas para atender essa convenção.

---

## FASE AUX-30.22 — Componentes com responsabilidade limitada

Os componentes deverão concentrar responsabilidades de apresentação e interação.

Investigar componentes que possuam:

- Grandes métodos.
- Regras de negócio.
- Chamadas diretas a APIs.
- Cálculos de combate.
- Física.
- Processamento de webcam.
- Criação extensa de objetos Three.js.
- Persistência.
- Validações complexas.
- Conversões de dados.

Extrair responsabilidades para:

- Serviços.
- Stores.
- Facades, quando justificadas.
- Engines.
- Mappers.
- Utilities.
- Policies.
- Factories.

Não criar um serviço exclusivo para cada pequeno método.

Componentes podem possuir lógica de apresentação, estados locais e tratamento de eventos adequados à sua responsabilidade.

---

## FASE AUX-30.23 — Templates HTML

Revisar os templates existentes.

Identificar:

- Condições excessivamente complexas.
- Estruturas profundamente aninhadas.
- Duplicações.
- Chamadas repetitivas de funções.
- Cálculos complexos no template.
- Identificadores técnicos exibidos indevidamente.
- Falta de reutilização.
- Elementos inacessíveis.

Utilizar os recursos modernos do Angular compatíveis com a versão instalada.

Priorizar:

- `@if`
- `@for`
- `@switch`
- `@defer`, quando apropriado.

Utilizar identificadores estáveis no tracking das listas.

Extrair estados derivados para Signals computados quando necessário.

Não mover lógica de negócio para o HTML.

---

## FASE AUX-30.24 — Organização SCSS

Auditar:

- Estilos duplicados.
- Seletores excessivamente complexos.
- Uso desnecessário de `!important`.
- Valores de cores repetidos.
- Espaçamentos inconsistentes.
- Z-index desorganizado.
- Estilos globais indevidos.
- Seletores sem consumidores.
- Estilos inline.
- Componentes com estilos excessivamente grandes.

Consolidar:

- Design tokens.
- CSS custom properties.
- Mixins.
- Funções SCSS.
- Temas.
- Breakpoints.
- Escalas.
- Camadas de interface.

Preservar a direção visual estabelecida pelo AUX-29 e seus complementos.

Não descaracterizar os mockups aprovados.

---

# ETAPA H — SERVICES, STORES E SIGNALS

## FASE AUX-30.25 — Auditoria dos serviços

Investigar serviços que acumulam responsabilidades.

Classificar:

- Serviços de aplicação.
- Serviços de infraestrutura.
- Serviços de domínio.
- Serviços de integração.
- Serviços de apresentação.
- Serviços de persistência.
- Serviços de gerenciamento de recursos.

Identificar serviços utilizados como depósito genérico de funções.

Separar responsabilidades quando houver benefício arquitetural.

Evitar:

- God services.
- Serviços com dezenas de operações não relacionadas.
- Estado global desnecessário.
- Serviços que conhecem detalhes de muitas features.
- Dependências circulares.
- Duplicação de estado.

Não substituir serviços simples por arquiteturas excessivamente complexas.

---

## FASE AUX-30.26 — Revisão dos Signals

Garantir utilização adequada de:

- `signal()`.
- `computed()`.
- `effect()`.
- `input()`.
- `output()`.
- `model()`, quando apropriado.

Investigar:

- Estado duplicado.
- Signals utilizados apenas para copiar outros Signals.
- Effects desnecessários.
- Effects que propagam estados derivados.
- Mutações inseguras.
- Estado global que deveria ser local.
- Recomputações excessivas.
- Atualizações a cada frame.

Preferir `computed()` para estados derivados.

Reservar `effect()` para efeitos colaterais reais.

Não adicionar Effects apenas para sincronizar duas fontes de verdade.

Expor Signals readonly quando os consumidores não devam modificar diretamente o estado.

---

## FASE AUX-30.27 — Stores e estado de gameplay

Mapear todos os estados existentes.

Diferenciar:

- Estado de interface.
- Preferências.
- Estado persistido.
- Estado do jogador.
- Estado do combate.
- Estado do mundo.
- Estado de animação.
- Estado físico.
- Estado da webcam.
- Estado de diagnóstico.

Garantir uma única autoridade para cada estado.

A HUD deverá consumir informações do gameplay sem duplicar suas regras.

Não armazenar o mesmo HP, posição, nível ou cooldown em múltiplos serviços independentes.

Criar snapshots de apresentação quando necessário.

---

## FASE AUX-30.28 — RxJS e operações assíncronas

Investigar:

- Subscriptions sem encerramento.
- Subscriptions aninhadas.
- Conversões desnecessárias entre Signals e Observables.
- Promises não tratadas.
- Operações concorrentes.
- Race conditions.
- Event listeners duplicados.
- Timers não liberados.

Utilizar mecanismos de gerenciamento de ciclo de vida compatíveis com Angular.

Avaliar `DestroyRef`, `takeUntilDestroyed()` e cancellation tokens conforme aplicável.

Não substituir RxJS por Signals indiscriminadamente.

Utilizar a abordagem apropriada para cada fluxo.

---

# ETAPA I — ENGINES TYPESCRIPT E INTEGRAÇÕES 3D

## FASE AUX-30.29 — Organização das engines

Auditar os módulos relacionados a:

- Game Engine.
- Three.js Renderer.
- Physics Engine.
- Terrain Engine.
- World Generator.
- Navigation Engine.
- Pokémon AI.
- Combat Engine.
- Animation Engine.
- VFX Engine.
- Audio Engine.
- Input Engine.
- Gesture Engine.
- Evolution Engine.
- Progression Engine.

Investigar engines monolíticas.

Separar internamente:

- Contratos.
- Configurações.
- Estado.
- Algoritmos.
- Estratégias.
- Factories.
- Registries.
- Loaders.
- Controllers.
- Eventos.
- Diagnósticos.
- Funções matemáticas.

Preservar as engines em pacotes independentes quando essa já for a organização adotada.

Não mover automaticamente toda a engine para dentro das features Angular.

---

## FASE AUX-30.30 — Desacoplamento do Angular

As engines de gameplay deverão permanecer independentes do framework Angular sempre que possível.

Evitar dependências diretas de:

- Components.
- Templates.
- Router.
- Serviços de apresentação.
- APIs de interface.
- Stores exclusivamente visuais.

A integração Angular deverá acontecer através de fronteiras explícitas.

Separar:

- Motor de gameplay.
- Motor gráfico.
- Física.
- Estado de apresentação.
- Interface do jogador.

Não utilizar componentes Angular como autoridade sobre o Game Loop.

---

## FASE AUX-30.31 — Organização Three.js

Mapear código relacionado a:

- Scenes.
- Cameras.
- Renderers.
- Meshes.
- Geometries.
- Materials.
- Textures.
- GLTFLoader.
- AnimationMixer.
- SkeletonUtils.
- Raycasting.
- Lighting.
- Shadows.
- InstancedMesh.
- VFX.

Identificar operações reutilizáveis.

Avaliar arquivos especializados:

```text
renderer-3d/
├── assets/
├── animation/
├── camera/
├── entities/
├── environment/
├── lighting/
├── materials/
├── scene/
├── lifecycle/
├── models/
├── constants/
├── factories/
└── utils/
```

Preservar as fronteiras com o domínio.

Não fazer com que modelos de negócio dependam desnecessariamente de `THREE.Vector3`, `THREE.Mesh` ou `THREE.Object3D`.

As classes Three.js são apropriadas dentro da infraestrutura gráfica.

---

## FASE AUX-30.32 — Organização Rapier

Separar responsabilidades relacionadas a:

- Criação do mundo físico.
- Rigid bodies.
- Colliders.
- Character controllers.
- Collision groups.
- Sensores.
- Raycasts.
- Shape casts.
- Ground contact.
- Eventos físicos.
- Locomoção.

Investigar código físico duplicado entre jogador, Pokémon selvagens e companheiros.

Compartilhar infraestrutura quando semanticamente apropriado.

Preservar comportamentos específicos por espécie.

Não alterar resultados físicos apenas para reduzir a quantidade de código.

---

## FASE AUX-30.33 — Organização MediaPipe e Web Workers

Revisar:

- Captura de vídeo.
- Inferência.
- Reconhecimento.
- Calibração.
- Gestos.
- Comunicação com Workers.
- Conversão de comandos.
- Gerenciamento de recursos.
- Diagnóstico.

Extrair contratos de mensagens para arquivos `.model.ts`.

Extrair constantes de protocolo e limites.

Separar algoritmos de reconhecimento de gestos da apresentação visual.

Não fazer com que a captura dependa da existência de um componente de preview.

Preservar otimizações relacionadas a backpressure, debounce, rearme e deduplicação.

---

# ETAPA J — DEPENDÊNCIAS E IMPORTAÇÕES

## FASE AUX-30.34 — Dependências entre features

Criar um mapa de dependências.

Investigar:

- Features importando componentes internos de outras features.
- Serviços acessando diretamente detalhes privados de outros módulos.
- Shared dependendo de Features.
- Engines dependendo de componentes Angular.
- Dependências circulares.
- Imports atravessando várias camadas.

Estabelecer regras explícitas de dependência.

Avaliar APIs públicas para features e pacotes que realmente necessitem de fronteiras externas.

Não criar `index.ts` em todas as pastas indiscriminadamente.

Evitar barrel files que provoquem dependências circulares ou exports excessivos.

---

## FASE AUX-30.35 — Path aliases

Revisar aliases existentes no TypeScript.

Avaliar aliases coerentes, como:

```text
@core/*
@shared/*
@features/*
@game-core/*
@renderer-3d/*
@physics-3d/*
```

Adaptar aos pacotes reais.

Evitar imports como:

```typescript
import { PokemonState } from '../../../../../../pokemon/models/pokemon-state.model';
```

Não criar aliases excessivos para pequenas pastas.

Não utilizar aliases para mascarar dependências arquiteturalmente incorretas.

---

## FASE AUX-30.36 — Auditoria de dependências externas

Investigar:

- Dependências duplicadas.
- Bibliotecas sem consumidores.
- Dependências utilizadas apenas em testes.
- Bibliotecas redundantes.
- Imports de módulos excessivamente grandes.
- Dependências que poderiam permanecer isoladas em ferramentas de desenvolvimento.

Não remover dependências sem comprovar ausência de consumidores.

Validar build e testes após cada remoção relevante.

Preservar a compatibilidade com Three.js, Rapier, MediaPipe e os runtimes de VFX.

---

# ETAPA K — SIMPLIFICAÇÃO E QUALIDADE DE CÓDIGO

## FASE AUX-30.37 — Métodos excessivamente complexos

Identificar métodos com:

- Muitas responsabilidades.
- Grandes estruturas condicionais.
- Aninhamento excessivo.
- Muitos parâmetros.
- Código repetido.
- Efeitos colaterais não evidentes.
- Retornos inconsistentes.

Avaliar:

- Early returns.
- Guard clauses.
- Funções auxiliares.
- Estratégias.
- Objetos de parâmetros.
- Mappers.
- Policies.
- Separação de operações.

Utilizar métricas como indicadores, não como objetivos absolutos.

Não fragmentar métodos em dezenas de funções triviais apenas para reduzir sua complexidade medida.

---

## FASE AUX-30.38 — Auditoria de nomenclatura

Revisar:

- Nomes de arquivos.
- Classes.
- Componentes.
- Serviços.
- Interfaces.
- Tipos.
- Variáveis.
- Constantes.
- Métodos.
- Eventos.
- Signals.

Evitar nomes vagos como:

- `Manager`.
- `Helper`.
- `Handler`.
- `Data`.
- `Info`.
- `Temp`.
- `Common`.
- `Utils`.
- `Process`.
- `DoSomething`.

Esses nomes poderão ser utilizados quando acompanhados de contexto semântico adequado.

Padronizar nomes de acordo com a responsabilidade.

Não renomear APIs públicas sem avaliar consumidores.

---

## FASE AUX-30.39 — Código morto e legado

Identificar:

- Arquivos não importados.
- Funções sem consumidores.
- Métodos não utilizados.
- Constantes obsoletas.
- Modelos duplicados.
- Serviços substituídos.
- Componentes antigos.
- Imports desnecessários.
- Código comentado.
- TODOs ultrapassados.
- Implementações provisórias.
- Placeholders.
- Fallbacks obsoletos.

Utilizar ferramentas de análise estática quando apropriado.

Verificar também imports dinâmicos, registries, configurações e referências em templates.

Não considerar um arquivo morto apenas porque não existe importação estática direta.

Não remover componentes necessários à versão experimental ou ao Developer Mode.

---

## FASE AUX-30.40 — Tratamento de erros e logging

Padronizar:

- Erros de carregamento.
- Falhas de integração.
- Falhas de persistência.
- Falhas de renderização.
- Erros de APIs.
- Falhas de Workers.
- Assets indisponíveis.

Reutilizar a infraestrutura de logs existente.

Evitar:

- `catch` vazio.
- Erros ignorados silenciosamente.
- `console.log` indiscriminado.
- Fallbacks sem diagnóstico.
- Mensagens inconsistentes.

Utilizar erros tipados quando necessário.

Não exibir detalhes técnicos na HUD normal.

Preservar informações relevantes no Developer Mode.

---

# ETAPA L — PREVENÇÃO AUTOMATIZADA DE REGRESSÕES

## FASE AUX-30.41 — ESLint

Revisar a configuração do ESLint.

Avaliar regras para:

- Imports não utilizados.
- Variáveis não utilizadas.
- Explicit any.
- Complexidade.
- Dependências circulares.
- Imports restritos.
- Convenções de nomenclatura.
- Angular templates.
- Componentes.
- Separação de responsabilidades.

Utilizar plugins e regras compatíveis com a versão instalada.

Não introduzir regras excessivamente restritivas que prejudiquem a legibilidade.

Não desativar regras existentes apenas para concluir a refatoração.

---

## FASE AUX-30.42 — Validador arquitetural

Criar ou aprimorar uma ferramenta automatizada de validação arquitetural.

Avaliar TypeScript Compiler API ou mecanismos equivalentes para inspecionar a AST.

A ferramenta deverá identificar:

- Interfaces fora de arquivos `.model.ts`.
- Type aliases fora de arquivos `.model.ts`.
- Enums fora dos arquivos apropriados.
- Templates HTML inline.
- Estilos inline em componentes.
- Dependências proibidas.
- Dependências circulares.
- Código localizado em features incorretas.
- Violações das convenções estabelecidas.

Preferir análise estrutural em vez de buscas frágeis por expressões regulares.

Excluir adequadamente:

- Dependências externas.
- Arquivos gerados.
- Build.
- Coverage.
- Declarações ambientais necessárias.
- Fixtures específicas de testes, quando justificadas.

Avaliar comandos equivalentes a:

```bash
npm run architecture:check
npm run architecture:report
```

Adaptar ao gerenciador de pacotes existente.

O comando de validação deverá retornar código de erro quando identificar violações obrigatórias.

Documentar exceções explícitas.

Não permitir listas de exceções genéricas que neutralizem a validação.

---

## FASE AUX-30.43 — Integração ao CI

Integrar a validação arquitetural aos mecanismos existentes de qualidade.

Avaliar:

- ESLint.
- Prettier.
- TypeScript check.
- Architecture check.
- Unit tests.
- Build.
- Playwright.

Integrar ao Husky quando apropriado.

Evitar executar testes pesados desnecessariamente a cada commit.

Preservar tempos aceitáveis de CI.

Não criar releases oficiais a partir da branch experimental.

---

# ETAPA M — REGRAS, SKILLS E DOCUMENTAÇÃO

## FASE AUX-30.44 — Revisão do AGENTS.md

Atualizar o AGENTS.md para estabelecer regras claras.

Incluir:

- Arquitetura feature-based obrigatória.
- Separação TypeScript, HTML e SCSS.
- Interfaces e tipos em `.model.ts`.
- Constantes em `.constants.ts` quando apropriado.
- Configurações em arquivos especializados.
- Funções auxiliares reutilizáveis.
- Mappers.
- Validators.
- Factories.
- Strategies.
- Policies.
- Uso adequado de Signals.
- Zoneless.
- Separação entre domínio e apresentação.
- Fronteiras entre Angular, Three.js, Rapier e MediaPipe.
- Regras de dependência.
- Testes.
- Internacionalização.
- Documentação.

Não criar regras contraditórias com SPECs existentes.

---

## FASE AUX-30.45 — Revisão das regras e skills

Auditar `.agents`.

Identificar:

- Regras duplicadas.
- Instruções inconsistentes.
- Skills obsoletas.
- Referências a estruturas antigas.
- Regras referentes ao Phaser ainda aplicadas indevidamente à versão 3D.
- Ausência de instruções sobre Three.js, Rapier ou MediaPipe.
- Ausência de regras de modularização.

Consolidar instruções.

Avaliar skills específicas para:

- Angular feature-based.
- Angular Signals.
- TypeScript architecture.
- Model organization.
- Code refactoring.
- Three.js architecture.
- Rapier integration.
- MediaPipe integration.
- Testing.
- Asset management.
- Game UI architecture.

Não criar skills redundantes.

Atualizar skills existentes quando forem suficientes.

---

## FASE AUX-30.46 — SPECs e ADRs

Criar ou atualizar documentação relacionada a:

- Angular Architecture.
- Feature Organization.
- TypeScript File Conventions.
- Model and Contract Organization.
- Dependency Boundaries.
- State Management.
- Game Engine Integration.
- Utility Organization.
- Architecture Validation.
- Resource Lifecycle.

Registrar decisões relevantes através de ADRs.

Documentar exceções e justificativas.

---

# ETAPA N — TESTES E VALIDAÇÃO FUNCIONAL

## FASE AUX-30.47 — Testes automatizados

Executar os comandos equivalentes a:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run architecture:check
npm run test
npm run build
npm run e2e
```

Utilizar os scripts efetivamente disponíveis.

Criar testes adicionais para:

- Funções extraídas.
- Mappers.
- Validators.
- Factories.
- Policies.
- Strategies.
- Stores.
- Signals.
- Dependências arquiteturais.
- Ciclo de vida.
- Componentes reorganizados.

Não reduzir cobertura de testes.

Não modificar resultados esperados apenas para aprovar alterações.

---

## FASE AUX-30.48 — Regressão funcional

Validar todas as funcionalidades existentes no momento da execução.

Priorizar:

- Menu principal.
- Seleção de Pokémon.
- Carregamento de modelos GLB.
- Geração de cenários.
- Movimentação.
- Idle.
- Caminhada.
- Corrida.
- Esquiva.
- Colisões.
- Câmera.
- Pokémon selvagens.
- Combate.
- Mira.
- Ataques.
- VFX.
- Webcam.
- Calibração.
- Gestos.
- Evolução.
- Progressão.
- Inventário.
- Missões.
- Persistência.
- HUD.
- Developer Mode.
- Ferramentas internas.

Não alterar o comportamento esperado dessas funcionalidades durante a refatoração.

Registrar funcionalidades ainda não implementadas sem classificá-las como regressão.

---

## FASE AUX-30.49 — Performance e ciclo de vida

Comparar antes e depois:

- Tempo de build.
- Tamanho dos bundles.
- Tempo de carregamento.
- FPS.
- Frame time.
- Atualizações Angular.
- Consumo de memória mensurável.
- Quantidade de listeners.
- Quantidade de subscriptions.
- Desempenho da webcam.
- Tempo de inferência.

Validar destruição adequada de:

- Componentes.
- Observers.
- Workers.
- Timers.
- Event listeners.
- Three.js renderers.
- Geometrias.
- Materiais.
- Texturas.
- AnimationMixers.
- Recursos físicos.
- Emissores de partículas.

Não introduzir regressões de performance.

Não inventar métricas.

---

# ETAPA O — CONSOLIDAÇÃO

## FASE AUX-30.50 — Relatórios obrigatórios

Produzir:

- `docs/reports/AUX-30-baseline-report.md`
- `docs/reports/AUX-30-architecture-audit.md`
- `docs/reports/AUX-30-file-inventory.md`
- `docs/reports/AUX-30-feature-organization.md`
- `docs/reports/AUX-30-model-organization.md`
- `docs/reports/AUX-30-constants-config-report.md`
- `docs/reports/AUX-30-utilities-refactoring.md`
- `docs/reports/AUX-30-duplication-report.md`
- `docs/reports/AUX-30-dependency-report.md`
- `docs/reports/AUX-30-signals-review.md`
- `docs/reports/AUX-30-engine-organization.md`
- `docs/reports/AUX-30-dead-code-report.md`
- `docs/reports/AUX-30-architecture-validation.md`
- `docs/reports/AUX-30-performance-report.md`
- `docs/reports/AUX-30-regression-report.md`
- `docs/reports/AUX-30-final-report.md`
- `docs/reports/AUX-30-handoff.md`

Permitir consolidação de relatórios relacionados sem perda de informações.

Apresentar comparações antes e depois.

Registrar:

- Arquivos movimentados.
- Arquivos criados.
- Arquivos removidos.
- Interfaces extraídas.
- Tipos extraídos.
- Constantes extraídas.
- Funções auxiliares extraídas.
- Duplicações eliminadas.
- Componentes simplificados.
- Serviços simplificados.
- Engines modularizadas.
- Dependências circulares resolvidas.
- Violações arquiteturais restantes.
- Exceções justificadas.
- Testes executados.

Não utilizar métricas de quantidade de arquivos como único indicador de qualidade.

---

## FASE AUX-30.51 — Estratégia de commits

Organizar alterações em commits coerentes.

Exemplos:

```text
refactor(architecture): reorganize angular features
refactor(models): extract domain contracts
refactor(constants): centralize semantic constants
refactor(utils): consolidate reusable functions
refactor(renderer): modularize threejs responsibilities
refactor(physics): separate collision infrastructure
refactor(state): improve signal-based state management
chore(lint): enforce architectural conventions
test(architecture): add structural validation
docs(architecture): update agents and specifications
```

Adaptar às alterações efetivamente realizadas.

Não criar commits vazios.

Não incluir alterações pessoais ou arquivos não relacionados.

Não executar push automaticamente.

Não realizar merge com a branch principal.

---

# 3. Critérios obrigatórios de aceite

A etapa somente deverá ser considerada concluída quando:

- A organização feature-based estiver consistente.
- Interfaces estiverem em arquivos `.model.ts`.
- Type aliases estiverem em arquivos `.model.ts`.
- Enums estiverem organizados conforme a convenção.
- Não existirem interfaces de domínio declaradas dentro de componentes.
- Não existirem tipos de domínio declarados dentro de serviços.
- Componentes possuírem HTML e SCSS separados.
- Constantes relevantes estiverem centralizadas.
- Configurações possuírem responsabilidades claras.
- Funções auxiliares reutilizáveis estiverem organizadas.
- Duplicações relevantes tiverem sido eliminadas.
- Mappers e validators estiverem especializados quando necessário.
- Componentes não concentrarem regras indevidas de domínio.
- Serviços não acumularem responsabilidades não relacionadas.
- Engines possuírem organização coerente.
- Signals estiverem sendo utilizados corretamente.
- Dependências circulares identificadas tiverem sido resolvidas ou justificadas.
- Não existirem imports arquiteturalmente proibidos.
- Não existirem diretórios vazios criados artificialmente.
- Código morto tiver sido removido com segurança.
- A validação arquitetural estiver automatizada.
- AGENTS.md e `.agents` estiverem atualizados.
- SPECs e ADRs estiverem coerentes.
- Build e testes estiverem aprovados.
- Não existirem regressões funcionais.

---

# 4. Instrução final

Realize efetivamente a auditoria e a refatoração de todo o frontend Angular e dos pacotes TypeScript relacionados ao PokéMotion.

Não se limite a movimentar arquivos.

Não produza apenas recomendações.

Não crie abstrações desnecessárias.

Não fragmente excessivamente o código.

Não transforme Shared e Core em depósitos genéricos.

Não mantenha interfaces e tipos de domínio dentro de componentes ou serviços.

Não mantenha HTML e SCSS inline em arquivos TypeScript.

Não mantenha grandes coleções de constantes, funções auxiliares e configurações dentro de classes que não deveriam possuí-las.

Não duplique serviços, modelos ou engines.

Preserve o comportamento funcional.

Realize as alterações incrementalmente.

Execute testes durante a refatoração.

Atualize todas as referências e imports.

Garanta que as regras arquiteturais possam ser verificadas automaticamente.

Preserve a branch `experiment/3d-engine`.

O objetivo final é entregar um código Angular e TypeScript modular, organizado, escalável, tipado, reutilizável, consistente e preparado para receber as próximas etapas de desenvolvimento do PokéMotion 3D.