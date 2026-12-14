# AUX-02 — PokéMotion: Ecossistema Pokémon, Combate em Tempo Real e Gestos Avançados

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, desenvolvido com Angular, Phaser, TypeScript, Tauri, Rust e MediaPipe.

O projeto utiliza sprites e animações provenientes do PMDCollab/SpriteCollab:

https://github.com/PMDCollab/SpriteCollab

https://sprites.pmdcollab.org/

Os dados das espécies são complementados pela PokéAPI:

https://pokeapi.co/

A movimentação do Pokémon através da webcam já foi validada manualmente pelo usuário.

Agora precisamos evoluir a experiência de exploração, adicionando Pokémon selvagens, inteligência artificial, encontros, combate em tempo real, ataques específicos por espécie e reconhecimento de gestos de combate.

O objetivo é permitir que o jogador explore o cenário, encontre outros Pokémon, selecione alvos, ataque, utilize habilidades, esquive, receba dano e progrida utilizando a webcam.

Não recrie o projeto. Preserve as funcionalidades existentes e implemente melhorias incrementais.

---

# 2. Regras arquiteturais obrigatórias

Antes de iniciar:

- Ler AGENTS.md, regras e skills em `.agents`, SPECs, ADRs e relatórios anteriores.
- Auditar as fases EXP e AUX já executadas.
- Identificar funcionalidades existentes que possam ser reaproveitadas.
- Não duplicar engines, serviços ou contratos.
- Preservar a movimentação pela webcam já validada.

Manter:

- Angular feature-based.
- Signals e Zoneless.
- TypeScript, HTML e SCSS em arquivos separados.
- Interfaces e tipos de domínio em arquivos `.model.ts`.
- Funções genéricas em arquivos auxiliares apropriados.
- Separação entre domínio, aplicação, infraestrutura e apresentação.
- Rust modularizado por responsabilidades.
- Internacionalização PT-BR e EN.
- ESLint, Prettier, Vitest, Playwright e Husky.
- Conventional commits.
- SDD e documentação contínua.

Não acoplar diretamente o MediaPipe à engine de combate.

Não adicionar funcionalidades fictícias, botões sem comportamento ou métricas inventadas.

---

# FASE AUX-02.00 — Auditoria da implementação atual

Mapear:

- Engine de exploração.
- Mundo e tilemaps.
- Sistema de entidades.
- Importador de sprites.
- Registro de animações.
- Engine de input.
- Rastreamento das mãos.
- Reconhecimento de gestos.
- Configurações de controle.
- HUD.
- Domínio Pokémon.
- Sistema de combate, caso exista.
- Persistência.
- Testes.

Investigar os comandos que já aparecem no HUD, especialmente:

- Space / Fist.
- E / Pinch.
- Shift / Peace.

Determinar se representam funcionalidades completas, contratos de integração ou apenas elementos visuais.

Registrar o estado atual e as evidências disponíveis.

Criar:

- `docs/reports/AUX-02-baseline-report.md`
- `docs/reports/AUX-02-functional-inventory.md`
- `docs/reports/AUX-02-implementation-plan.md`

---

# FASE AUX-02.01 — Expansão automática do catálogo Pokémon

Aprimorar o importador existente para adicionar novas espécies sem intervenção manual.

## Pokémon iniciais jogáveis

- Bulbasaur.
- Charmander.
- Squirtle.
- Pikachu.
- Eevee.

## Pokémon selvagens iniciais

- Caterpie.
- Metapod.
- Butterfree.
- Weedle.
- Kakuna.
- Beedrill.
- Pidgey.
- Pidgeotto.
- Rattata.
- Raticate.
- Spearow.
- Oddish.
- Gloom.
- Paras.
- Parasect.
- Psyduck.
- Bellsprout.
- Poliwag.
- Nidoran♀.
- Nidoran♂.
- Geodude.
- Zubat.
- Gastly.
- Diglett.
- Sandshrew.
- Pikachu.

Utilizar o pipeline existente para download e processamento automático.

Importar, quando disponíveis:

- Sprites.
- Retratos.
- AnimData.xml.
- Animações.
- Direções.
- Offsets.
- Sombras.
- Formas.
- Créditos.
- Metadados.

Complementar os dados com:

- Identificador da Pokédex.
- Tipos.
- Atributos base.
- Habilidades.
- Ataques.
- Evoluções.
- Altura.
- Peso.

Separar os atributos oficiais da PokéAPI dos atributos balanceados para o jogo.

Não realizar requisições à PokéAPI durante o loop de gameplay.

Persistir os dados localmente.

Criar validação automatizada de cobertura dos assets.

Espécies indisponíveis ou incompatíveis devem ser registradas, sem causar falha global no jogo.

Preservar os créditos, condições de uso e origem dos assets.

---

# FASE AUX-02.02 — Sistema de entidades Pokémon

Criar ou aprimorar uma arquitetura unificada de entidades.

Tipos de entidades:

- Pokémon jogador.
- Pokémon selvagem.
- Pokémon aliado.
- Pokémon companheiro.
- Pokémon NPC.
- Pokémon chefe.
- Projétil.
- Item coletável.
- Efeito temporário.

Cada Pokémon deverá possuir um identificador de instância independente da espécie.

Separar:

- Definição da espécie.
- Instância da entidade.
- Atributos.
- Estado de combate.
- Estado de movimentação.
- Estado de animação.
- Estado de inteligência artificial.
- Estado de progressão.
- Estado de persistência.

Atributos iniciais:

- HP atual e máximo.
- Ataque.
- Defesa.
- Ataque especial.
- Defesa especial.
- Velocidade.
- Precisão.
- Esquiva.
- Energia, quando aplicável.
- Nível.
- Experiência.
- Tipos elementais.

Implementar mecanismos para criação, atualização, remoção e reutilização de entidades.

Evitar referências órfãs, sprites duplicados e entidades que permaneçam na simulação após serem removidas.

---

# FASE AUX-02.03 — Sistema de spawn

Implementar um sistema de geração de Pokémon selvagens baseado em bioma, região e regras configuráveis.

## Biomas iniciais

### Floresta

- Caterpie.
- Weedle.
- Pidgey.
- Spearow.
- Oddish.
- Paras.
- Bellsprout.

### Clareiras

- Rattata.
- Pikachu.
- Nidoran.
- Pidgey.

### Margens de rios

- Psyduck.
- Poliwag.
- Oddish.

### Cavernas

- Geodude.
- Zubat.
- Diglett.
- Sandshrew.

### Regiões noturnas

- Gastly.
- Zubat.
- Paras.

As listas representam regras iniciais de design e deverão ser configuráveis.

## Regras de spawn

- Limite por região.
- Limite global.
- Distância mínima do jogador.
- Distância máxima.
- Peso por espécie.
- Raridade.
- Faixa de nível.
- Tempo de respawn.
- Tipo de terreno.
- Horário, quando implementado.
- Estado da região.
- Disponibilidade dos assets.
- Seed reproduzível.

Não gerar Pokémon:

- Dentro de árvores.
- Dentro de pedras.
- Dentro de regiões bloqueadas.
- Em coordenadas inacessíveis.
- Sobre outros Pokémon.
- Diretamente sobre o jogador.
- Em água quando não possuírem permissão para aquele terreno.

Utilizar o mapa de navegação e os dados de colisão para validar posições.

Evitar desaparecimento abrupto de entidades visíveis.

Implementar ativação e desativação de entidades conforme a distância, preservando estados relevantes.

## Critério de aceite

Ao iniciar uma exploração na Floresta Verdejante, devem existir múltiplos Pokémon selvagens reais, animados e distribuídos pelo cenário.

Não depender de comandos manuais de debug para realizar o spawn.

---

# FASE AUX-02.04 — Inteligência artificial dos Pokémon selvagens

Implementar um motor de comportamento autônomo.

Avaliar máquinas de estados, Utility AI e Behavior Trees, escolhendo a abordagem proporcional à complexidade atual.

Não utilizar LLM para decisões que precisam ocorrer a cada frame.

## Estados

- Idle.
- Wander.
- Patrol.
- Investigate.
- Observe.
- Sleep.
- Eat.
- Alert.
- Chase.
- Attack.
- Retreat.
- Flee.
- ReturnToTerritory.
- Hurt.
- Stunned.
- Fainted.

## Perfis comportamentais

### Pacífico

Explora o cenário e evita confrontos.

### Curioso

Investiga a aproximação do jogador.

### Cauteloso

Mantém distância e pode fugir.

### Territorial

Defende determinada região.

### Agressivo

Persegue e ataca alvos válidos.

### Defensivo

Reage principalmente após ser atacado.

### Social

Interage ou permanece próximo a outros Pokémon compatíveis.

Permitir configurar comportamentos por espécie e por instância.

## Percepção

Implementar:

- Raio de percepção.
- Distância de ataque.
- Distância de fuga.
- Raio territorial.
- Tempo de reação.
- Memória temporária do alvo.
- Verificação de obstáculos.
- Linha de visão, quando aplicável.
- Priorização de ameaças.

Não permitir que Pokémon detectem o jogador através de todo o mapa.

Implementar mecanismos para interromper perseguições prolongadas.

---

# FASE AUX-02.05 — Navegação e movimentação dos Pokémon

Implementar ou aprimorar navegação autônoma.

Avaliar A*, grids de navegação e outros algoritmos compatíveis com os tilemaps existentes.

Requisitos:

- Movimentação em oito direções.
- Prevenção de colisões.
- Desvio de obstáculos.
- Respeito ao terreno.
- Navegação por pontes.
- Travessia de regiões permitidas.
- Retorno ao território.
- Replanejamento de caminhos.
- Separação entre entidades.
- Normalização diagonal.
- Prevenção de entidades presas.
- Atualização coerente das animações.

Evitar recalcular caminhos para todos os Pokémon a cada frame.

Distribuir o processamento ao longo dos ciclos de simulação.

Criar ferramentas de debug para:

- Destino.
- Caminho calculado.
- Área territorial.
- Área de percepção.
- Estado atual.
- Colisões.
- Alvo selecionado.

Essas informações não devem aparecer por padrão durante o jogo.

---

# FASE AUX-02.06 — Engine de combate em tempo real

Implementar um sistema de combate independente da renderização.

## Componentes

- CombatSystem.
- DamageCalculator.
- MoveRegistry.
- TargetingSystem.
- HitboxSystem.
- HurtboxSystem.
- ProjectileSystem.
- CooldownSystem.
- StatusEffectSystem.
- CombatEventDispatcher.

Adaptar os nomes à arquitetura existente, sem criar duplicações.

## Fluxo de execução

1. Comando de ataque recebido.
2. Validação do atacante.
3. Validação da habilidade.
4. Validação do cooldown.
5. Validação de recursos.
6. Resolução do alvo ou direção.
7. Início da animação.
8. Preparação do ataque.
9. Ativação da hitbox ou projétil.
10. Detecção de impacto.
11. Cálculo de dano.
12. Aplicação de efeitos.
13. Feedback visual e sonoro.
14. Recuperação.
15. Finalização do ataque.

## Estados de combate

- Idle.
- Preparing.
- Casting.
- Attacking.
- Recovering.
- Dodging.
- Hit.
- Stunned.
- Fainted.

Separar os tempos de:

- Preparação.
- Execução.
- Janela de impacto.
- Recuperação.
- Cooldown.

Não aplicar dano continuamente em todos os frames de uma mesma hitbox, salvo quando previsto explicitamente pela habilidade.

Implementar identificadores de ataque para impedir impactos duplicados indevidos.

---

# FASE AUX-02.07 — Sistema orientado a dados para habilidades

Não implementar cada habilidade como um conjunto isolado de condições espalhadas pelo código.

Criar um registro orientado a dados.

Cada habilidade deverá possuir uma definição contendo, conforme aplicável:

- ID.
- Nome localizado.
- Descrição.
- Tipo elemental.
- Categoria física ou especial.
- Poder.
- Precisão.
- Alcance.
- Área de efeito.
- Velocidade do projétil.
- Tempo de preparação.
- Tempo de recuperação.
- Cooldown.
- Custo.
- Animação.
- Efeito visual.
- Efeito sonoro.
- Estratégia de targeting.
- Status aplicáveis.
- Duração.
- Regras de colisão.
- Nível necessário.
- Regras de cancelamento.

Criar estratégias reutilizáveis para:

- Ataque corpo a corpo.
- Ataque direcional.
- Investida.
- Projétil.
- Múltiplos projéteis.
- Ataque em área.
- Ataque em cone.
- Ataque radial.
- Ataque contínuo.
- Cura.
- Aplicação de status.
- Alteração temporária de atributos.

Permitir adicionar novas habilidades principalmente por configuração e composição dessas estratégias.

Implementar validação dos arquivos de definição.

---

# FASE AUX-02.08 — Habilidades dos Pokémon iniciais

Implementar habilidades reais para os cinco Pokémon jogáveis.

## Bulbasaur

- Tackle.
- Vine Whip.
- Razor Leaf.
- Leech Seed.

Vine Whip deverá gerar uma área de impacto direcional de médio alcance.

Razor Leaf deverá disparar projéteis.

Leech Seed deverá aplicar efeito persistente com duração definida.

## Charmander

- Scratch.
- Ember.
- Flamethrower.
- Fire Spin.

Ember deverá disparar um projétil de fogo.

Flamethrower deverá produzir um ataque direcional.

Fire Spin deverá criar uma região temporária de dano.

## Squirtle

- Tackle.
- Water Gun.
- Bubble.
- Water Pulse.

Water Gun deverá produzir um ataque aquático direcional.

Bubble deverá utilizar projéteis.

Water Pulse deverá possuir área de impacto.

## Pikachu

- Quick Attack.
- Thunder Shock.
- Thunderbolt.
- Electro Ball.

Quick Attack deverá utilizar uma investida controlada.

Thunderbolt deverá produzir um impacto elétrico.

Electro Ball deverá utilizar projétil.

## Eevee

- Tackle.
- Quick Attack.
- Swift.
- Sand Attack.

Swift deverá lançar projéteis.

Sand Attack deverá aplicar um efeito temporário de redução de precisão.

## Regras

As habilidades deverão possuir comportamento, aparência e efeitos distintos.

Não representar todos os ataques utilizando o mesmo círculo, projétil ou animação genérica.

A implementação deverá priorizar uma habilidade básica e uma habilidade especial por espécie, consolidando as demais em seguida.

Definir níveis de desbloqueio e balanceamento inicial.

---

# FASE AUX-02.09 — Ataques dos Pokémon selvagens

Os Pokémon selvagens também deverão possuir habilidades reais.

Exemplos iniciais:

- Caterpie: Tackle e String Shot.
- Weedle: Poison Sting e String Shot.
- Pidgey: Gust e Quick Attack.
- Rattata: Tackle e Bite.
- Oddish: Absorb e Acid.
- Psyduck: Scratch e Water Gun.
- Bellsprout: Vine Whip e Wrap.
- Spearow: Peck e Fury Attack.
- Paras: Scratch e Stun Spore.
- Geodude: Tackle e Rock Throw.
- Zubat: Bite e Supersonic.
- Gastly: Lick e Night Shade.

Reutilizar as estratégias de combate implementadas anteriormente.

A IA deverá escolher habilidades considerando:

- Distância.
- Cooldown.
- Estado do alvo.
- Recursos disponíveis.
- Tipo elemental.
- Obstáculos.
- Estado comportamental.

Não permitir que Pokémon selvagens utilizem ataques continuamente sem preparação ou recuperação.

Criar sinais visuais de antecipação de ataques inimigos.

O jogador deve ter oportunidade de reagir e esquivar.

---

# FASE AUX-02.10 — Dano, tipos e efeitos de status

Implementar uma fórmula de dano própria, documentada e testável.

Considerar:

- Poder da habilidade.
- Ataque físico ou especial.
- Defesa correspondente.
- Nível.
- Vantagem elemental.
- Resistência.
- Imunidade.
- STAB.
- Precisão.
- Acerto crítico.
- Modificadores temporários.
- Variação aleatória controlada.

Utilizar um gerador pseudoaleatório reproduzível para testes.

Criar uma tabela de relações elementais cobrindo os 18 tipos Pokémon.

## Efeitos iniciais

- Burn.
- Poison.
- Paralysis.
- Sleep.
- Freeze.
- Confusion.
- Slow.
- Stun.
- Flinch.

Definir:

- Duração.
- Frequência de aplicação.
- Condições de remoção.
- Regras de acumulação.
- Imunidades.
- Resistências.
- Feedback visual.

Os efeitos não precisam reproduzir exatamente as regras dos jogos tradicionais, pois o PokéMotion utiliza combate em tempo real.

Documentar todas as diferenças de balanceamento.

---

# FASE AUX-02.11 — Integração das animações PMDCollab com combate

Revisar o Animation Registry existente.

Resolver automaticamente as animações disponíveis por espécie.

Considerar:

- Idle.
- Walk.
- Attack.
- Shoot.
- Strike.
- Swing.
- Charge.
- Hurt.
- Sleep.
- Faint.
- Outras animações realmente disponíveis nos metadados.

Não assumir que todas as espécies possuem as mesmas animações.

Implementar uma tabela de associação entre:

- Estado de combate.
- Habilidade.
- Animação preferencial.
- Animações alternativas.
- Fallback permitido.

Sincronizar eventos de combate com as janelas temporais das animações.

Preservar:

- Direção.
- Ancoragem.
- Escala.
- Sombras.
- Offsets.
- Nitidez da pixel art.

Impedir que a animação de caminhada sobrescreva indevidamente animações de ataque.

Criar um Move Inspector que permita visualizar cada habilidade e sua animação sem precisar encontrar um inimigo no mapa.

---

# FASE AUX-02.12 — Efeitos visuais e partículas

Criar um pipeline automatizado de geração de efeitos originais em pixel art.

## Categorias

- Fogo.
- Água.
- Eletricidade.
- Grama.
- Veneno.
- Terra.
- Pedra.
- Gelo.
- Vento.
- Psíquico.
- Fantasma.
- Impacto físico.
- Cura.
- Buff.
- Debuff.

Implementar:

- Spritesheets de efeitos.
- Texture atlases.
- Partículas.
- Projéteis.
- Rastros.
- Impactos.
- Explosões.
- Ondas.
- Folhas.
- Raios.
- Gotas.
- Fumaça.

Os efeitos deverão ser gerados por ferramentas e scripts reproduzíveis, utilizando paletas e regras consistentes.

Não utilizar emojis como efeitos ou representações de ataques.

Utilizar object pooling quando apropriado.

Remover efeitos finalizados.

Evitar excesso de partículas que prejudique a leitura do cenário ou o processamento da webcam.

Adicionar configurações de intensidade gráfica e redução de efeitos.

---

# FASE AUX-02.13 — Evolução do reconhecimento de gestos

Preservar integralmente a movimentação pela webcam já funcional.

Revisar o pipeline:

Webcam → MediaPipe → Landmarks → Motion Analysis → Gesture Recognition → Input Engine → Combat Command.

Separar:

- Gestos estáticos.
- Gestos dinâmicos.
- Sequências.
- Gestos com uma mão.
- Gestos com duas mãos.
- Comandos contínuos.
- Comandos discretos.

Validar quais gestos são fornecidos pelo modelo existente e quais precisam de classificadores próprios.

Não considerar um gesto implementado somente porque existe um nome associado ao comando.

## Gestos estáticos iniciais

- ClosedFist.
- OpenPalm.
- PointingUp ou apontamento direcional próprio.
- Victory.
- ThumbUp.
- ThumbDown.
- Pinch.

## Gestos dinâmicos

- SwipeLeft.
- SwipeRight.
- SwipeUp.
- SwipeDown.
- CircleClockwise.
- CircleCounterClockwise.
- ForwardPush, quando tecnicamente confiável.
- PullBack.
- HandClap, opcional.

Gestos dinâmicos deverão utilizar buffers temporais de landmarks, trajetórias, velocidades e duração.

Considerar as limitações de estimativa de profundidade de uma webcam monocular.

Não utilizar movimentos em profundidade como comandos obrigatórios sem validar sua confiabilidade.

---

# FASE AUX-02.14 — Mapeamento de gestos para combate

Implementar um sistema configurável de associações.

## Perfil inicial de duas mãos

### Mão de movimentação

- Joystick virtual.
- Oito direções.
- Intensidade proporcional.
- Zona neutra.

### Mão de combate

- Punho fechado: ataque básico.
- Palma aberta: habilidade equipada.
- Victory: esquiva.
- Pinça: interação.
- Apontamento: seleção de alvo.
- Polegar para cima: confirmar.
- Polegar para baixo: cancelar.
- Movimento circular: preparação de habilidade especial.
- Movimento de lançamento validado: execução da habilidade preparada.

A associação de comandos deverá respeitar configurações existentes e permitir personalização.

## Modo de uma mão

Criar um perfil alternativo com arbitragem de movimento e ataque.

Permitir uma transição explícita entre:

- Movimento.
- Seleção de habilidade.
- Ataque.
- Interação.

Oferecer assistência de alvo e direção.

Não exigir o uso simultâneo de duas mãos.

## Modo híbrido

Permitir movimentação por webcam e ataques por teclado, ou o contrário.

Definir prioridades claras entre fontes de entrada.

---

# FASE AUX-02.15 — Estabilidade e prevenção de gestos involuntários

Criar uma máquina de estados para reconhecimento de gestos.

Estados sugeridos:

- Neutral.
- Candidate.
- Holding.
- Confirmed.
- Triggered.
- Released.
- Cooldown.

Implementar:

- Confiança mínima configurável.
- Tempo mínimo de estabilidade.
- Debounce.
- Histerese.
- Cooldown.
- Rearme após liberação.
- Timeout.
- Cancelamento.
- Rejeição de baixa confiança.
- Priorização entre gestos conflitantes.
- Tratamento de perda de rastreamento.

Um punho fechado mantido não deverá disparar um ataque a cada frame.

Um novo ataque deverá depender de nova ativação ou de uma regra explícita de repetição.

Não confundir a palma utilizada na movimentação com a palma utilizada para atacar.

Ao perder rastreamento:

- Interromper comandos contínuos.
- Cancelar gestos ainda não confirmados.
- Limpar comandos obsoletos.
- Preservar ataques já executados conforme suas regras.
- Informar o estado no HUD.

Impedir que a retomada da câmera dispare comandos antigos.

---

# FASE AUX-02.16 — Sistema de mira e seleção de alvos

Implementar estratégias de targeting.

## Modos

- Direção atual do Pokémon.
- Alvo mais próximo.
- Alvo selecionado manualmente.
- Mira por mão.
- Assistência automática.
- Seleção por teclado ou mouse.

Para a mira por webcam, utilizar uma região calibrada da imagem e um indicador virtual.

Não assumir que apontar fisicamente para o monitor fornece automaticamente coordenadas precisas do mundo.

Converter coordenadas por meio dos sistemas de câmera, viewport e mundo.

## Feedback

- Indicador de alvo.
- Contorno discreto.
- Distância.
- Nome.
- Nível.
- HP.
- Tipo.
- Estado de combate.
- Indicador de alcance da habilidade.

Permitir alternar alvos.

Evitar selecionar entidades derrotadas, invisíveis ou inválidas.

Quando não houver alvo, permitir ataques direcionais conforme a habilidade.

---

# FASE AUX-02.17 — Gesture Lab

Criar uma área específica para testar os controles por visão computacional.

A ferramenta deverá funcionar independentemente da exploração.

## Visualização

- Preview da webcam.
- Landmarks.
- Mão identificada.
- Gesto candidato.
- Gesto confirmado.
- Confiança.
- Duração.
- Trajetória.
- Velocidade.
- Estado atual.
- Comando gerado.
- Comando rejeitado.
- Motivo de rejeição.

## Testes interativos

- Ataque básico.
- Habilidade.
- Esquiva.
- Pinça.
- Seleção de alvo.
- Confirmação.
- Cancelamento.
- Movimentos circulares.
- Movimentos direcionais.

Adicionar um Pokémon animado e um alvo de treinamento.

Cada gesto deverá produzir o mesmo comando utilizado no jogo real.

Não criar um pipeline paralelo que funcione apenas dentro do Gesture Lab.

Permitir:

- Configurar confiança mínima.
- Configurar tempo de estabilidade.
- Configurar cooldown de reconhecimento.
- Alterar mão dominante.
- Ajustar sensibilidade.
- Testar espelhamento.
- Restaurar padrões.
- Salvar perfis.

Exibir histórico das tentativas e resultados efetivamente observados.

---

# FASE AUX-02.18 — Tutorial de combate

Criar uma área de treinamento integrada à exploração.

Introduzir um tutorial progressivo.

## Etapa 1

Movimentar o Pokémon.

## Etapa 2

Aproximar-se de um alvo de treinamento.

## Etapa 3

Executar ataque básico com punho fechado.

## Etapa 4

Executar habilidade especial.

## Etapa 5

Selecionar alvo.

## Etapa 6

Esquivar de um ataque anunciado.

## Etapa 7

Movimentar-se e atacar simultaneamente.

## Etapa 8

Derrotar um Pokémon selvagem de treinamento.

## Etapa 9

Coletar uma recompensa.

O tutorial deverá avançar somente quando a ação correspondente for executada corretamente.

Não considerar a simples exibição de instruções como conclusão da etapa.

Permitir repetir qualquer exercício.

Adicionar alternativas para teclado e modo de uma mão.

---

# FASE AUX-02.19 — HUD de combate

Aprimorar o HUD existente.

## Informações do jogador

- Retrato.
- Nome.
- Nível.
- HP atual e máximo.
- Experiência.
- Energia, quando aplicável.
- Efeitos ativos.

## Barra de habilidades

Disponibilizar até quatro slots configuráveis.

Cada slot deverá apresentar:

- Ícone original da habilidade.
- Nome.
- Tipo elemental.
- Gesto associado.
- Tecla alternativa.
- Cooldown.
- Estado de disponibilidade.
- Custo.
- Indicador de habilidade selecionada.

## Informações do inimigo

- Nome.
- Nível.
- HP.
- Indicador de alvo.
- Estado.
- Efeitos ativos.

## Webcam

- Estado da câmera.
- Mãos detectadas.
- Gesto reconhecido.
- Último comando.
- Feedback de sucesso ou falha.
- Indicador de calibração.
- Preview recolhível.

Substituir rótulos técnicos como `no_hand`, `neutral` e outros estados internos por mensagens localizadas e compreensíveis no modo normal.

Preservar os valores técnicos somente no modo de diagnóstico.

Corrigir elementos cortados nas bordas da tela.

Garantir que a webcam não cubra informações essenciais do combate.

---

# FASE AUX-02.20 — Feedback de combate

Implementar feedback visual e sonoro coerente.

## Feedback visual

- Números de dano.
- Acerto crítico.
- Ataque super efetivo.
- Ataque pouco efetivo.
- Imunidade.
- Erro.
- Cura.
- Aplicação de status.
- Ganho de experiência.
- Cooldown disponível.
- Indicador de alvo derrotado.
- Animação de impacto.
- Tremor de câmera opcional.
- Flash de dano moderado.

## Feedback sonoro

- Preparação.
- Ataque.
- Projétil.
- Impacto.
- Esquiva.
- Cura.
- Derrota.
- Ganho de experiência.
- Reconhecimento de comando, opcional.

Utilizar efeitos originais ou assets com origem e condições de uso documentadas.

Disponibilizar controles separados de volume.

Evitar efeitos excessivos que dificultem a leitura do jogo.

---

# FASE AUX-02.21 — Esquiva e movimentação durante combate

Implementar mecânica de esquiva.

Requisitos:

- Direção baseada no movimento atual ou direção selecionada.
- Distância configurável.
- Duração.
- Cooldown.
- Janela de invulnerabilidade, quando balanceada.
- Animação correspondente.
- Interrupções válidas.
- Respeito às colisões.

Não permitir atravessar paredes, árvores, pedras ou regiões bloqueadas.

Permitir que o jogador continue movimentando o Pokémon durante ataques que suportem movimentação.

Ataques que exigem imobilização deverão possuir regras claras.

Validar o uso simultâneo das duas mãos.

Não bloquear permanentemente a movimentação após o término de uma habilidade.

---

# FASE AUX-02.22 — Derrota, experiência e recompensas

Implementar consequências reais do combate.

## Pokémon selvagem derrotado

- Interromper IA.
- Executar animação de derrota.
- Desabilitar hitboxes.
- Conceder experiência uma única vez.
- Gerar recompensas conforme configuração.
- Remover a entidade corretamente.
- Agendar respawn, quando permitido.

## Jogador derrotado

- Interromper comandos.
- Executar animação.
- Exibir interface de recuperação.
- Permitir retornar à clareira.
- Aplicar regras de penalidade balanceadas.
- Preservar o save de forma consistente.

## Progressão

- Experiência.
- Níveis.
- Crescimento de atributos.
- Desbloqueio de habilidades.
- Histórico de batalhas.
- Contagem de espécies derrotadas.
- Estatísticas de combate.

Não permitir obtenção duplicada de experiência por uma mesma derrota.

---

# FASE AUX-02.23 — Arena de testes e bestiário

Criar uma ferramenta de testes de combate.

Permitir:

- Escolher Pokémon jogador.
- Escolher espécie inimiga.
- Definir quantidade de inimigos.
- Selecionar nível.
- Definir HP.
- Escolher comportamento.
- Ativar ou desativar IA.
- Testar habilidades.
- Alterar cooldown para diagnóstico.
- Testar efeitos elementais.
- Testar gestos.
- Reiniciar simulação.

Criar também um bestiário de desenvolvimento.

Exibir:

- Espécie.
- Sprite animado.
- Retrato.
- Tipos.
- Atributos.
- Habilidades disponíveis.
- Animações disponíveis.
- Perfil de IA.
- Biomas.
- Regras de spawn.
- Cobertura de assets.

Ferramentas de debug não devem alterar indevidamente a progressão do save normal.

---

# FASE AUX-02.24 — Aprimoramento do cenário de exploração

Preservar o mapa atualmente existente.

Melhorar sua composição para acomodar o novo ecossistema Pokémon.

Adicionar:

- Árvores.
- Arbustos.
- Pedras.
- Vegetação alta.
- Clareiras.
- Regiões territoriais.
- Áreas de descanso.
- Pontos de spawn.
- Caminhos alternativos.
- Pequenas regiões de combate.
- Áreas próximas à água.
- Pontos de coleta.

Revisar a aparência repetitiva dos tiles de grama, água e terra.

Criar variações naturais.

Melhorar a ponte e suas transições com as margens.

Corrigir diferenças de escala entre Pokémon, flores, árvores, caminhos e outros elementos.

Implementar profundidade e oclusão corretas.

Não transformar a floresta em uma arena vazia.

As entidades deverão utilizar o cenário de maneira coerente.

---

# FASE AUX-02.25 — Observatory e métricas

Expandir o Observatory para acompanhar visão computacional e combate.

## Métricas de visão computacional

- FPS da câmera.
- Frequência de inferência.
- Latência média.
- Latência P50, P95 e P99.
- Mãos detectadas.
- Gestos candidatos.
- Gestos confirmados.
- Gestos rejeitados.
- Perdas de rastreamento.
- Comandos disparados.
- Motivos de rejeição.

## Métricas do jogo

- FPS.
- Tempo de simulação.
- Entidades ativas.
- Pokémon selvagens.
- Entidades em combate.
- Projéteis.
- Partículas.
- Requisições de pathfinding.
- Tempo de atualização da IA.
- Ataques executados.
- Impactos.
- Dano causado.
- Dano recebido.
- Derrotas.

## Rastreabilidade

Associar identificadores de correlação aos eventos.

Permitir acompanhar o fluxo:

- Gesto detectado.
- Gesto validado.
- Comando gerado.
- Comando recebido.
- Habilidade validada.
- Animação iniciada.
- Hitbox ativada.
- Impacto.
- Dano aplicado.
- Resultado.

Registrar timestamps compatíveis ao medir latência entre processos e engines.

Não inventar métricas.

Permitir exportar diagnósticos sem imagens pessoais.

---

# FASE AUX-02.26 — Dataset e pesquisa de reconhecimento de gestos

Preparar uma infraestrutura para aprimoramento futuro do reconhecimento.

Permitir coleta voluntária de amostras de landmarks.

Não armazenar imagens da webcam por padrão.

Registrar:

- Gesto esperado.
- Gesto reconhecido.
- Sequência temporal.
- Landmarks normalizados.
- Mão utilizada.
- Confiança.
- Duração.
- Configuração de calibração.
- Versão do modelo.
- Resultado da tentativa.

Permitir revisar e excluir amostras.

Separar datasets de treinamento, validação e teste por sessão ou usuário, quando aplicável, evitando vazamento entre conjuntos.

Criar experimentos para comparar:

- Regras geométricas.
- Classificadores tradicionais.
- Dynamic Time Warping.
- Modelos temporais.
- Modelos treináveis personalizados.

Não tornar o treinamento experimental obrigatório para executar o jogo.

Documentar:

- Experimentos.
- Hipóteses.
- Metodologia.
- Datasets.
- Métricas.
- Falsos positivos.
- Falsos negativos.
- Limitações.
- Resultados.
- Versões.

Caso não existam amostras suficientes, preparar a infraestrutura e registrar a limitação, sem inventar treinamentos.

---

# FASE AUX-02.27 — Performance e gerenciamento de recursos

Revisar o desempenho com webcam, combate e múltiplas entidades simultâneas.

Implementar ou validar:

- Fixed timestep.
- Separação entre renderização e simulação.
- Separação entre inferência e gameplay.
- Object pooling.
- Spatial partitioning.
- Reutilização de texturas.
- Atualizações escalonadas de IA.
- Limites de partículas.
- Limites de projéteis.
- Otimização de pathfinding.
- Ativação de entidades por distância.
- Descarte de frames antigos da webcam.
- Encerramento correto de workers.
- Remoção de listeners.
- Liberação de recursos Phaser.

Executar cenários de benchmark com:

- 10 Pokémon.
- 25 Pokémon.
- 50 Pokémon.
- 100 Pokémon.

Medir os resultados, sem pressupor que todas as quantidades sejam adequadas ao hardware.

Ajustar o limite padrão de entidades com base nas evidências.

A visão computacional não deve travar durante ataques com efeitos visuais.

Metas iniciais:

- Gameplay próximo de 60 FPS quando suportado.
- Captura próxima de 30 FPS quando suportada.
- Latência de controle baixa e estável.
- Ausência de filas crescentes de frames.
- Ausência de vazamentos relevantes.
- Perda de rastreamento tratada corretamente.

---

# FASE AUX-02.28 — Testes automatizados e validação real

Implementar testes unitários, integração, contratos, E2E e regressão visual.

## Testes de spawn

- Distribuição de espécies.
- Limites de entidades.
- Posições válidas.
- Restrições de terreno.
- Respawn.
- Seeds reproduzíveis.

## Testes de IA

- Movimentação.
- Perseguição.
- Ataque.
- Fuga.
- Retorno ao território.
- Colisões.
- Entidades derrotadas.

## Testes de combate

- Dano.
- Tipos.
- Resistências.
- Imunidades.
- Cooldown.
- Ataques físicos.
- Ataques especiais.
- Projéteis.
- Hitboxes.
- Efeitos.
- Esquiva.
- Derrota.
- Experiência.
- Recompensas duplicadas.

## Testes de visão computacional

- Punho fechado.
- Palma aberta.
- Pinça.
- Victory.
- Apontamento.
- Gestos dinâmicos.
- Gestos mantidos.
- Gestos repetidos.
- Baixa confiança.
- Perda de rastreamento.
- Troca de mão.
- Espelhamento.
- Comandos conflitantes.
- Modo híbrido.
- Modo de uma mão.

Utilizar fixtures de landmarks para testes automatizados.

Separar testes simulados de validações realizadas com webcam física.

## Validação manual obrigatória

O usuário deverá conseguir:

1. Iniciar a exploração.
2. Encontrar múltiplos Pokémon selvagens.
3. Aproximar-se de um inimigo.
4. Selecioná-lo.
5. Executar um ataque pela webcam.
6. Visualizar animação e efeito.
7. Verificar redução de HP.
8. Receber um ataque.
9. Esquivar.
10. Derrotar o inimigo.
11. Receber experiência.
12. Continuar explorando.

Caso o ambiente do agente não permita acessar uma webcam física, fornecer instruções claras para essa validação e registrar o estado como pendente.

---

# FASE AUX-02.29 — Documentação e auditoria final

Criar:

- `docs/reports/AUX-02-final-report.md`
- `docs/reports/AUX-02-pokemon-catalog-report.md`
- `docs/reports/AUX-02-spawn-system-report.md`
- `docs/reports/AUX-02-pokemon-ai-report.md`
- `docs/reports/AUX-02-combat-engine-report.md`
- `docs/reports/AUX-02-move-coverage-report.md`
- `docs/reports/AUX-02-animation-report.md`
- `docs/reports/AUX-02-gesture-recognition-report.md`
- `docs/reports/AUX-02-gesture-validation-report.md`
- `docs/reports/AUX-02-performance-report.md`
- `docs/reports/AUX-02-visual-quality-report.md`
- `docs/reports/AUX-02-functional-validation-matrix.md`
- `docs/reports/AUX-02-regression-report.md`
- `docs/reports/AUX-02-manual-hardware-validation.md`

Criar ou atualizar SPECs para:

- Pokémon Entity System.
- Wild Pokémon.
- Spawn System.
- Pokémon AI.
- Combat Engine.
- Move Registry.
- Damage System.
- Status Effects.
- Gesture Recognition.
- Gesture Combat.
- Targeting.
- Progression.
- Observatory.

Atualizar ADRs, ROADMAP.md, CHANGELOG.md, AGENTS.md e regras de desenvolvimento.

## Critérios globais de aceite

- Pokémon selvagens presentes no cenário.
- Comportamento autônomo funcional.
- Navegação e colisões coerentes.
- Ataques reais para os cinco Pokémon iniciais.
- Pokémon selvagens capazes de atacar.
- Dano e HP funcionais.
- Animações de combate.
- Efeitos visuais distintos.
- Reconhecimento de gestos de combate.
- Movimentação e ataque simultâneos.
- Seleção de alvos.
- Esquiva.
- Cooldowns.
- Efeitos elementais.
- Derrota e experiência.
- HUD funcional.
- Tutorial de combate.
- Gesture Lab.
- Observatory com métricas reais.
- Ausência de regressão na movimentação pela webcam.

## Instruções finais

Execute as fases em ordem de dependência.

Não se limite a criar arquivos vazios, contratos ou documentação.

Priorize uma experiência vertical funcional:

Bulbasaur → exploração → Pokémon selvagem → gesto de ataque → animação → impacto → dano → derrota → experiência.

Valide essa experiência antes de expandir para dezenas de habilidades e espécies.

Ao finalizar, apresente:

- Funcionalidades implementadas.
- Pokémon disponíveis.
- Ataques disponíveis.
- Gestos disponíveis.
- Testes executados.
- Resultados medidos.
- Evidências visuais.
- Limitações.
- Pendências.
- Instruções para validação com webcam física.

Não avance silenciosamente sobre falhas críticas.

O resultado esperado é transformar o PokéMotion em um jogo de exploração Pokémon com ecossistema autônomo e batalhas reais controladas por visão computacional.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T10:16:18-03:00.
</ADDITIONAL_METADATA>
