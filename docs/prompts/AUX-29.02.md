# AUX-29.2 — PokéMotion 3D: Modular HUD, Presentation Profiles & Contextual Interface

## 1. Contexto

O AUX-29 estabelece a reformulação completa da interface do PokéMotion 3D.

O complemento AUX-29.01 estabelece a fidelidade visual aos mockups aprovados pelo usuário.

O usuário disponibilizou no repositório uma imagem de referência da HUD completa.

Essa imagem deverá ser utilizada como referência principal para:

- Identidade visual.
- Composição.
- Distribuição dos elementos.
- Proporções.
- Espaçamentos.
- Hierarquia visual.
- Bordas.
- Tipografia.
- Cores.
- Transparências.
- Organização dos indicadores.

A partir dessa única referência, deverão ser implementados quatro modos de apresentação da HUD:

1. Minimalista.
2. Contextual.
3. Completa.
4. Desenvolvedor.

Não é necessário possuir uma imagem de referência individual para cada modo.

Os demais modos deverão ser derivados da HUD completa através da modularização e das políticas de visibilidade dos componentes.

Executar exclusivamente na branch `experiment/3d-engine`.

---

## 2. Objetivo principal

Implementar uma HUD modular, configurável, responsiva e orientada ao contexto do gameplay.

Não criar quatro HUDs independentes.

Criar uma única infraestrutura de apresentação, capaz de ativar, ocultar, reorganizar ou simplificar seus módulos conforme:

- Perfil visual selecionado.
- Estado do gameplay.
- Estado do combate.
- Interações disponíveis.
- Configurações do jogador.
- Resolução da tela.
- Modo de entrada.
- Disponibilidade das funcionalidades.
- Prioridade das informações.

Preservar integralmente a identidade visual aprovada no AUX-29 e AUX-29.01.

---

# ETAPA A — AUDITORIA E ARQUITETURA

## FASE AUX-29.2.00 — Auditoria da HUD existente

Antes de implementar:

- Ler AGENTS.md.
- Ler regras e skills em `.agents`.
- Ler os SPECs e ADRs relacionados.
- Ler AUX-29 e AUX-29.01.
- Localizar a imagem da HUD completa disponibilizada pelo usuário.
- Inspecionar visualmente a imagem.
- Executar o jogo.
- Auditar os componentes atuais.
- Identificar informações redundantes.
- Identificar elementos técnicos.
- Identificar problemas de posicionamento.
- Identificar dependências entre HUD e gameplay.
- Identificar atualizações excessivas de estado.

Mapear todos os componentes existentes e determinar quais podem ser reutilizados.

Não reconstruir componentes funcionais sem necessidade.

---

## FASE AUX-29.2.01 — HUD Shell

Criar ou consolidar um componente central responsável pela composição da HUD.

Responsabilidades:

- Organizar as regiões da interface.
- Resolver os módulos disponíveis.
- Aplicar o perfil selecionado.
- Aplicar regras contextuais.
- Gerenciar prioridades.
- Resolver conflitos de posicionamento.
- Aplicar escala.
- Respeitar os limites da viewport.
- Integrar overlays.
- Controlar transições visuais.

A HUD Shell não deverá implementar regras de combate, física, evolução ou progressão.

Consumir exclusivamente os estados e eventos disponibilizados pelas engines existentes.

Não criar uma segunda fonte de verdade para o estado do jogador.

---

## FASE AUX-29.2.02 — Modularização dos componentes

Separar a HUD em módulos independentes.

### Identidade do jogador

- PlayerStatus.
- PokemonPortrait.
- HealthBar.
- ExperienceBar.
- LevelIndicator.
- StatusEffects.

### Exploração

- RegionIndicator.
- Minimap.
- QuestTracker.
- ExplorationObjectives.
- InteractionPrompt.
- CompanionStatus.

### Combate

- BasicAttackIndicator.
- MoveSlots.
- MoveCooldown.
- MovePP.
- TargetIndicator.
- EnemyHealthBar.
- CombatNotifications.
- DamageIndicators.
- BossHealthBar.

### Controles

- InputModeIndicator.
- WebcamStatus.
- WebcamPreview.
- GestureFeedback.
- ControlHints.
- RadialMenu.

### Navegação

- QuickActions.
- InventoryShortcut.
- PauseMenuShortcut.
- MapShortcut.

### Diagnóstico

- PerformanceOverlay.
- PhysicsOverlay.
- AnimationOverlay.
- NavigationOverlay.
- CombatDebugOverlay.
- VisionMetricsOverlay.
- AssetDebugOverlay.

Adaptar os nomes à arquitetura existente.

Cada módulo deverá possuir responsabilidade bem definida.

Não duplicar a implementação de um componente apenas porque ele aparece em diferentes modos da HUD.

---

## FASE AUX-29.2.03 — Contratos de apresentação

Criar modelos tipados para representar:

- HudMode.
- HudModuleId.
- HudModuleDefinition.
- HudModuleVisibility.
- HudModulePriority.
- HudRegion.
- HudContext.
- HudLayoutProfile.
- HudPreferences.
- HudOverride.
- HudTransition.

Exemplo conceitual:

```typescript
export type HudMode =
  | 'minimal'
  | 'contextual'
  | 'full'
  | 'developer';

export type HudContext =
  | 'exploration'
  | 'combat'
  | 'boss-combat'
  | 'interaction'
  | 'dialogue'
  | 'menu'
  | 'cinematic'
  | 'loading'
  | 'evolution';
```

Manter os contratos em arquivos `.model.ts`.

Não definir interfaces e tipos diretamente em componentes ou serviços.

Os exemplos deverão ser adaptados aos padrões reais do projeto.

---

## FASE AUX-29.2.04 — HUD Registry

Criar um registro centralizado dos módulos da HUD.

Cada módulo deverá possuir, quando aplicável:

- Identificador.
- Região preferencial.
- Prioridade.
- Modos compatíveis.
- Contextos compatíveis.
- Estado de disponibilidade.
- Dimensões mínimas.
- Comportamento responsivo.
- Política de atualização.
- Política de visibilidade.
- Estratégia de transição.
- Permissão de interação.
- Dependências.

O registro deverá permitir adicionar novos módulos sem modificar manualmente quatro layouts diferentes.

Não utilizar o registry para armazenar regras de negócio.

---

# ETAPA B — PERFIS DE APRESENTAÇÃO

## FASE AUX-29.2.05 — HUD Minimalista

Objetivo: máxima imersão durante exploração.

Exibir permanentemente apenas:

- Identificação compacta do Pokémon.
- Nível.
- Barra de HP.

Permitir exibição temporária de:

- HP crítico.
- Status relevantes.
- Interações próximas.
- Notificações importantes.
- Nome de uma nova região.
- Informações indispensáveis durante combate.
- Avisos de perda de rastreamento.

Ocultar por padrão:

- Minimapa.
- Lista de missões.
- Prévia da webcam.
- Informações detalhadas de habilidades.
- Indicadores de companheiros não relevantes.
- Acessos rápidos permanentes.
- Métricas técnicas.

Durante combate, apresentar os indicadores necessários para que o jogador consiga selecionar e executar habilidades com segurança.

Não comprometer a jogabilidade em nome da imersão.

---

## FASE AUX-29.2.06 — HUD Contextual

Este deverá ser o modo padrão do jogo.

Objetivo: apresentar informações somente quando forem relevantes.

### Durante exploração

Exibir:

- Identificação do Pokémon.
- HP.
- Nível.
- Minimapa.
- Objetivo atual, quando relevante.
- Estado compacto da webcam.

### Durante combate

Expandir ou apresentar:

- Slots de habilidades.
- PP.
- Cooldowns.
- Alvo selecionado.
- HP do adversário.
- Status relevantes.
- Indicadores de preparação.
- Informações de impacto.

### Durante interação

Apresentar:

- Nome do objeto ou NPC.
- Ação disponível.
- Atalho ou gesto correspondente.

### Após combate

Apresentar temporariamente:

- Experiência adquirida.
- Maestria.
- Itens.
- Recompensas.
- Level up.

Retornar gradualmente ao estado de exploração.

Utilizar histerese e temporizadores configuráveis para evitar que os elementos apareçam e desapareçam continuamente.

---

## FASE AUX-29.2.07 — HUD Completa

Utilizar como referência principal a imagem fornecida pelo usuário.

Preservar sua composição visual.

Apresentar:

### Superior esquerdo

- Retrato do Pokémon.
- Nome.
- Nível.
- HP.
- Experiência.
- Status importantes.

### Superior central

- Nome da região.
- Informações contextuais de eventos.

### Superior direito

- Minimapa.

### Lateral esquerda

- Objetivo atual.
- Progresso resumido da missão.

### Inferior central

- Ataque básico, quando aplicável.
- Quatro habilidades equipadas.
- Ícones.
- Atalhos.
- PP.
- Cooldowns.
- Habilidade selecionada.

### Inferior esquerdo

- Modo de entrada.
- Estado da webcam.
- Feedback compacto de gestos.

### Inferior direito

- Inventário.
- Menu.
- Acessos rápidos.

### Sobre as entidades

- Barras de HP contextuais.
- Indicadores de alvo.
- Status relevantes.

A prévia da webcam deverá continuar opcional.

HUD Completa não significa exibir informações técnicas.

Preservar a região central livre para exploração e combate.

---

## FASE AUX-29.2.08 — HUD Desenvolvedor

Utilizar a HUD Completa como base.

Adicionar módulos de diagnóstico conforme seleção explícita.

Disponibilizar:

- FPS.
- Frame time.
- Draw calls.
- Triângulos.
- Entidades ativas.
- Física.
- Colliders.
- Hitboxes.
- Hurtboxes.
- Raycasts.
- Navmesh.
- Estado da IA.
- Estado da animação.
- Nome do clipe atual.
- Playback speed.
- Ground contact.
- Coordenadas.
- Velocidade efetiva.
- Partículas.
- VFX ativos.
- Frequência de inferência.
- Latência de gestos.
- Estado dos workers.
- Métricas do MediaPipe.

Organizar os diagnósticos em módulos independentes.

Permitir ativar ou desativar individualmente:

- Performance.
- Física.
- Animações.
- Navegação.
- Combate.
- Visão computacional.
- Assets.

Não apresentar todos os diagnósticos simultaneamente por padrão.

Não ativar Developer Mode automaticamente em uma sessão normal.

Não permitir que o modo desenvolvedor altere saves ou conceda vantagens sem mecanismos explícitos e isolados.

---

# ETAPA C — APRESENTAÇÃO CONTEXTUAL

## FASE AUX-29.2.09 — HUD Context Resolver

Criar uma infraestrutura centralizada para identificar o contexto atual.

Consumir eventos reais relacionados a:

- Início de exploração.
- Seleção de alvo.
- Início de combate.
- Fim de combate.
- Recebimento de dano.
- Execução de habilidade.
- Coleta de item.
- Proximidade de interação.
- Início de diálogo.
- Abertura de menu.
- Pausa.
- Evolução.
- Mudança de região.
- Cinemática.
- Carregamento.
- Perda de rastreamento.

Não inferir o contexto apenas com base em elementos visíveis na tela.

O estado do domínio deverá ser a fonte de verdade.

---

## FASE AUX-29.2.10 — Políticas de visibilidade

Cada módulo deverá possuir uma política de visibilidade explícita.

Considerar:

1. Disponibilidade da funcionalidade.
2. Perfil de HUD selecionado.
3. Contexto atual.
4. Prioridade da informação.
5. Preferências do jogador.
6. Espaço disponível.
7. Restrições de segurança e jogabilidade.

Uma informação crítica poderá aparecer temporariamente mesmo quando não fizer parte da apresentação permanente do modo selecionado.

Exemplos:

- HP crítico.
- Ataque de chefe.
- Perda de rastreamento.
- Falta de PP.
- Alerta de interação.
- Falha de carregamento.

A HUD deverá ocultar informações desnecessárias sem ocultar informações indispensáveis.

---

## FASE AUX-29.2.11 — Transições visuais

Implementar transições discretas entre estados.

Avaliar:

- Fade in.
- Fade out.
- Slide curto.
- Alteração de opacidade.
- Expansão de componentes.
- Recolhimento de componentes.

Evitar reposicionamentos bruscos durante combate.

Preservar posições estáveis para:

- Barra de HP.
- Slots de habilidades.
- Indicadores de alvo.
- Controles essenciais.

Respeitar a configuração de movimento reduzido.

Não utilizar animações que prejudiquem a resposta dos controles.

---

## FASE AUX-29.2.12 — Prioridade das informações

Definir prioridades de apresentação.

### Crítica

- HP crítico.
- Ataques perigosos.
- Derrota iminente.
- Falhas de controle.
- Alertas essenciais.

### Alta

- Habilidades.
- Cooldowns.
- Alvo.
- Status.
- Interações.

### Normal

- Experiência.
- Missões.
- Minimapa.
- Companheiros.

### Baixa

- Nome da região.
- Dicas.
- Informações complementares.

### Técnica

- Métricas.
- Diagnósticos.
- Informações internas.

Informações de baixa prioridade não deverão bloquear informações de combate.

Informações técnicas deverão permanecer restritas ao modo desenvolvedor.

---

# ETAPA D — CONFIGURAÇÕES E PERSONALIZAÇÃO

## FASE AUX-29.2.13 — Configurações de interface

Adicionar uma seção específica em:

Configurações → Interface → HUD.

Permitir selecionar:

- Minimalista.
- Contextual.
- Completa.
- Desenvolvedor, quando habilitado.

Disponibilizar descrição resumida de cada modo.

Adicionar uma pequena visualização demonstrativa utilizando a identidade visual real do jogo.

Permitir aplicar alterações imediatamente, sem reiniciar a aplicação.

Persistir a preferência através da infraestrutura existente.

---

## FASE AUX-29.2.14 — Personalização dos módulos

Permitir configurar individualmente, dentro das regras de cada perfil:

- Minimapa.
- Missão atual.
- Experiência.
- Indicadores de dano.
- Indicadores de efetividade.
- Nomes dos Pokémon.
- Barras de HP dos adversários.
- Informações de companheiros.
- Dicas de controles.
- Indicadores de gestos.
- Prévia da webcam.
- Notificações.

Permitir restaurar as configurações padrão.

Não permitir combinações que tornem ações essenciais inacessíveis.

---

## FASE AUX-29.2.15 — Escala e opacidade

Permitir ajustar:

- Escala geral da HUD.
- Escala dos textos, quando apropriado.
- Opacidade dos painéis.
- Tamanho do minimapa.
- Tamanho da prévia da webcam.

Avaliar escalas entre 75% e 125%.

A alteração da HUD não deverá interferir na câmera, resolução lógica, física ou mira tridimensional.

Validar o raycasting após alterações de escala.

---

## FASE AUX-29.2.16 — Modo fotografia

Implementar, caso já exista infraestrutura apropriada, uma opção temporária para ocultar a HUD.

O modo fotografia não constitui um quinto perfil permanente.

Deverá funcionar como uma política temporária de visibilidade.

Preservar uma forma clara de retornar à interface normal.

Não perder a preferência de HUD selecionada anteriormente.

---

# ETAPA E — WEBCAM E INPUT

## FASE AUX-29.2.17 — Webcam independente da HUD

Garantir que a captura e a inferência não dependam da existência do componente visual de preview.

Diferenciar:

- Webcam ativa com preview.
- Webcam ativa sem preview.
- Webcam minimizada.
- Webcam desativada.
- Webcam indisponível.
- Webcam aguardando calibração.

Ocultar a prévia não deverá:

- Encerrar a captura.
- Reiniciar o MediaPipe.
- Destruir o Vision Worker.
- Interromper o reconhecimento.
- Perder a calibração.

Desativar a webcam deverá liberar os recursos corretamente.

A interface deverá representar fielmente o estado real da captura.

---

## FASE AUX-29.2.18 — Troca rápida do perfil

Permitir alternar os modos de HUD durante o gameplay através de atalho configurável, quando apropriado.

Investigar conflitos com os atalhos existentes.

O modo desenvolvedor deverá exigir habilitação explícita.

Não disparar ataques, movimentos ou esquivas ao alterar a apresentação.

Não reiniciar:

- Game loop.
- Three.js Renderer.
- Rapier.
- MediaPipe.
- Sessão atual.
- Estado do combate.

A alteração deverá ser exclusivamente de apresentação.

---

# ETAPA F — ORGANIZAÇÃO ANGULAR

## FASE AUX-29.2.19 — Estrutura feature-based

Avaliar uma organização equivalente a:

```text
features/
  gameplay/
    hud/
      shell/
      components/
        player-status/
        health-bar/
        experience-bar/
        region-indicator/
        minimap/
        quest-tracker/
        move-bar/
        target-indicator/
        webcam-status/
        webcam-preview/
        quick-actions/
        combat-feedback/
      profiles/
      models/
      policies/
      services/
      utils/

  settings/
    interface-settings/

  developer-tools/
    hud-debugger/
    overlays/
```

Adaptar à estrutura real.

Não duplicar componentes existentes.

Não criar diretórios vazios.

Manter:

- Angular Signals.
- Zoneless.
- Feature-based.
- TypeScript, HTML e SCSS separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Funções auxiliares reutilizáveis.
- Internacionalização PT-BR e EN.

---

## FASE AUX-29.2.20 — Estado reativo

Utilizar Signals e estados derivados para controlar a apresentação.

Avaliar:

- Perfil selecionado.
- Contexto atual.
- Preferências.
- Módulos disponíveis.
- Visibilidade efetiva.
- Prioridades.
- Layout responsivo.

Evitar assinaturas duplicadas e cálculos desnecessários.

Não utilizar `effect()` para propagar estados que podem ser derivados com `computed()`.

Não atualizar toda a HUD a cada frame do Three.js.

Utilizar eventos e frequências apropriadas para cada módulo.

---

## FASE AUX-29.2.21 — Design system compartilhado

Todos os modos deverão utilizar os mesmos tokens visuais:

- Cores.
- Bordas.
- Tipografia.
- Opacidade.
- Sombras.
- Espaçamento.
- Escala.
- Animações.
- Ícones.

Preservar a identidade da imagem aprovada pelo usuário.

Não criar folhas de estilo completas e independentes para cada modo.

As diferenças deverão ser predominantemente de composição e visibilidade.

---

# ETAPA G — VALIDAÇÃO

## FASE AUX-29.2.22 — Testes automatizados

Implementar testes para:

- Resolução dos perfis.
- Políticas de visibilidade.
- Contextos.
- Prioridades.
- Preferências.
- Persistência.
- Troca de modo.
- Responsividade.
- Escala.
- Opacidade.
- Webcam independente do preview.
- Visibilidade durante combate.
- Isolamento do Developer Mode.
- Retorno após menus.
- Prevenção de inputs involuntários.

Utilizar Vitest e Playwright.

Não utilizar dados fictícios na validação final da HUD em gameplay.

---

## FASE AUX-29.2.23 — Validação visual dos quatro modos

Utilizar a mesma sessão de gameplay, região, câmera, resolução e Pokémon.

Capturar:

1. HUD Minimalista durante exploração.
2. HUD Minimalista durante combate.
3. HUD Contextual durante exploração.
4. HUD Contextual durante combate.
5. HUD Contextual após combate.
6. HUD Completa durante exploração.
7. HUD Completa durante combate.
8. HUD Desenvolvedor.
9. Webcam ativa sem preview.
10. HUD temporariamente oculta.

Priorizar as resoluções:

- 1024 × 768.
- 1280 × 720.
- 1366 × 768.
- 1920 × 1080.
- 2560 × 1440.

Comparar a HUD Completa implementada com a imagem de referência fornecida pelo usuário.

Inspecionar visualmente as capturas.

Não considerar a validação concluída apenas porque screenshots foram gerados.

Não incluir imagens pessoais da webcam nas evidências.

Salvar em:

`docs/reports/assets/aux-29.2/`

---

## FASE AUX-29.2.24 — Validação de performance

Comparar os quatro perfis.

Medir, quando possível:

- FPS.
- Frame time.
- Atualizações de componentes.
- Recalculo de layout.
- Consumo de memória.
- Latência dos controles.
- Frequência de inferência.
- Impacto dos overlays.

Verificar se módulos ocultos continuam executando atualizações desnecessárias.

Interromper apenas o processamento relacionado à apresentação visual quando apropriado.

Não interromper funcionalidades de gameplay ou visão computacional necessárias.

---

# ETAPA H — DOCUMENTAÇÃO

## FASE AUX-29.2.25 — Documentação obrigatória

Produzir:

- `docs/reports/AUX-29.2-hud-architecture-report.md`
- `docs/reports/AUX-29.2-hud-module-inventory.md`
- `docs/reports/AUX-29.2-visibility-matrix.md`
- `docs/reports/AUX-29.2-contextual-hud-report.md`
- `docs/reports/AUX-29.2-visual-fidelity-report.md`
- `docs/reports/AUX-29.2-webcam-validation-report.md`
- `docs/reports/AUX-29.2-performance-report.md`
- `docs/reports/AUX-29.2-regression-report.md`
- `docs/reports/AUX-29.2-final-report.md`

Atualizar:

- AGENTS.md.
- Regras e skills.
- SPECs.
- ADRs relevantes.
- Design system.
- README.md.

Documentar como adicionar novos módulos sem duplicar os quatro perfis.

Criar uma matriz de visibilidade contendo todos os módulos e respectivos comportamentos por perfil e contexto.

---

# 3. Critérios obrigatórios de aceite

- Existe uma única infraestrutura de HUD.
- Existem quatro perfis efetivamente funcionais.
- O modo Contextual é o padrão inicial.
- A HUD Completa respeita a imagem aprovada.
- Todos os perfis compartilham a mesma identidade visual.
- Os componentes não estão duplicados.
- O jogador consegue trocar de modo durante a sessão.
- As preferências são persistidas.
- A HUD responde aos eventos reais de gameplay.
- As informações técnicas permanecem no Developer Mode.
- O preview da webcam pode ser ocultado sem interromper o reconhecimento.
- A região central permanece livre.
- Os módulos possuem comportamento responsivo.
- Informações essenciais permanecem acessíveis.
- Não existem regressões na mira.
- Não existem ataques involuntários ao navegar pelos menus.
- Não existem regressões na física, combate ou evolução.
- Os testes foram executados.
- Existem evidências visuais dos quatro formatos.
- A performance foi avaliada.

---

# 4. Instrução final

Utilize a imagem da HUD Completa fornecida pelo usuário como referência visual principal.

Não exija imagens adicionais dos outros perfis.

Derive os demais formatos através da modularização dos componentes existentes.

Não implemente quatro HUDs independentes.

Não duplique layouts, estilos, serviços ou regras de apresentação.

Não transforme a HUD Completa em um dashboard técnico.

Não utilize imagens estáticas como substituição de componentes funcionais.

Não invente informações de gameplay.

Execute efetivamente o jogo e valide todos os modos.

Preserve o visual aprovado no AUX-29 e AUX-29.01.

Mantenha a webcam, a renderização, a física, o combate e a progressão funcionando independentemente da apresentação selecionada.

Não realizar merge automático com a branch principal.

O objetivo final é disponibilizar uma HUD modular, elegante, configurável, contextual e expansível, proporcionando tanto uma experiência imersiva de jogo quanto um ambiente completo de diagnóstico para desenvolvimento.