# AUX-04 — PokéMotion: Correção de Animações, Inteligência Artificial, Combate e Performance Web

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, desenvolvido com Angular, TypeScript, Phaser e MediaPipe.

O projeto possui suporte previsto para Tauri e Rust, mas atualmente o usuário está realizando todos os testes exclusivamente na versão Web, executada pelo navegador.

Os sprites e animações são provenientes de:

https://github.com/PMDCollab/SpriteCollab

https://sprites.pmdcollab.org/

As fases anteriores implementaram ou estabeleceram requisitos para movimentação pela webcam, Pokémon selvagens, combate, reconhecimento de gestos, animações, efeitos visuais e ferramentas de diagnóstico.

O usuário identificou os seguintes problemas durante os testes:

- Animações estranhas dos Pokémon selvagens.
- Movimentação pouco natural dos Pokémon selvagens.
- Travamento da captura ou do reconhecimento da webcam durante a execução de ataques.
- Necessidade de melhorar a estabilidade geral do jogo.

Também existem indícios visuais de desalinhamento entre sprites e sombras, problemas de escala e elementos da interface parcialmente cortados.

O objetivo desta etapa é corrigir a implementação existente, identificar as causas reais dos problemas e estabilizar a versão Web.

Não adicionar grandes funcionalidades antes de resolver os problemas relatados.

Não recriar o projeto do zero.

---

# 2. Regras obrigatórias

- Ler AGENTS.md e todos os documentos relevantes em `.agents`.
- Ler SPECs, ADRs e relatórios das fases EXP, AUX-01, AUX-02 e AUX-03.
- Identificar as versões efetivamente instaladas das bibliotecas.
- Preservar a movimentação pela webcam já validada pelo usuário.
- Priorizar exclusivamente a execução Web nesta etapa.
- Não exigir Tauri ou Rust para executar os testes.
- Não criar implementações paralelas desnecessárias.
- Manter Angular feature-based, Signals e Zoneless.
- Manter arquivos TypeScript, HTML e SCSS separados.
- Manter interfaces e tipos em arquivos `.model.ts`.
- Organizar funções auxiliares por responsabilidade.
- Manter a separação entre visão computacional, input, simulação, IA, combate e renderização.
- Não inventar resultados de testes ou métricas.
- Não substituir funcionalidades reais por mocks em produção.
- Não desabilitar a webcam ou os efeitos dos ataques como solução definitiva.
- Não reduzir indiscriminadamente a quantidade de Pokémon para esconder problemas de performance.
- Não alterar dependências principais sem justificativa técnica e evidências.
- Documentar todas as causas identificadas e correções realizadas.

---

# FASE AUX-04.00 — Reprodução dos problemas e baseline

Antes de modificar o código, reproduzir os problemas relatados.

Executar a aplicação Web utilizando os comandos existentes no projeto.

Realizar os seguintes cenários:

1. Exploração sem webcam.
2. Exploração com webcam.
3. Exploração com Pokémon selvagens.
4. Ataques por teclado sem webcam.
5. Ataques por teclado com webcam ativa.
6. Ataques reconhecidos pela webcam.
7. Ataques consecutivos.
8. Ataques enquanto o jogador se movimenta.
9. Ataques enquanto Pokémon selvagens se movimentam.
10. Combates com múltiplas entidades.

Registrar diferenças entre os cenários.

Investigar se o problema ocorre em:

- Captura física da câmera.
- Reprodução do elemento de vídeo.
- Processamento de frames.
- Inferência MediaPipe.
- Renderização dos landmarks.
- Reconhecimento de gestos.
- Emissão de comandos.
- Engine de combate.
- Renderização do Phaser.
- Atualização da interface Angular.

Diferenciar explicitamente:

- Webcam realmente congelada.
- Preview visual congelado.
- Frames capturados, mas não processados.
- Inferência bloqueada.
- Reconhecimento funcionando, mas comandos não executados.
- Gameplay congelado.
- Perda de rastreamento.

Criar:

- `docs/reports/AUX-04-baseline-report.md`
- `docs/reports/AUX-04-bug-reproduction-report.md`
- `docs/reports/AUX-04-root-cause-analysis.md`

Caso a webcam física esteja indisponível para o agente, reproduzir os caminhos possíveis com fixtures e registrar a limitação.

---

# FASE AUX-04.01 — Profiling da versão Web

Utilizar ferramentas de profiling do navegador, incluindo Chrome DevTools, Performance API e recursos equivalentes disponíveis.

Analisar:

- Main thread.
- Web Workers.
- JavaScript.
- WebAssembly.
- Renderização.
- GPU.
- Garbage collection.
- Long tasks.
- Layout e repaint.
- Memória.
- Event listeners.
- Timers.
- Callbacks de vídeo.
- Atualizações Angular.

Adicionar instrumentação temporária ou permanente para medir:

- Tempo de captura.
- Tempo de preparação do frame.
- Tempo de transferência do frame.
- Tempo de inferência.
- Tempo de reconhecimento do gesto.
- Tempo de emissão do comando.
- Tempo de processamento do combate.
- Tempo de atualização da IA.
- Tempo de atualização da física.
- Tempo de pathfinding.
- Tempo de atualização das animações.
- Tempo de processamento dos efeitos.
- Tempo total de cada frame do jogo.

Utilizar identificadores de correlação entre gestos e ataques.

Registrar métricas antes, durante e depois da execução de habilidades.

Identificar operações síncronas demoradas.

Não presumir que o MediaPipe é necessariamente a causa principal.

---

# FASE AUX-04.02 — Revisão dos loops de execução

Mapear todos os mecanismos responsáveis por atualizações contínuas.

Investigar:

- requestAnimationFrame.
- requestVideoFrameCallback.
- setInterval.
- setTimeout.
- Phaser update.
- Phaser preUpdate.
- Fixed timestep.
- RxJS subscriptions.
- Signals e effects.
- Mensagens de Web Workers.
- Callbacks de animação.
- Eventos de combate.

Verificar se existem loops duplicados.

Investigar especialmente se:

- Iniciar um ataque cria outro loop.
- Alterar o modo de entrada reinicia a captura indevidamente.
- Abrir e fechar menus cria novos listeners.
- Iniciar uma exploração duplica o processamento da webcam.
- Cada Pokémon cria seu próprio loop desnecessário.
- Cada efeito visual cria timers que permanecem ativos.
- A engine física está sendo atualizada duas vezes.
- O combate está executando múltiplas atualizações por frame.

Definir claramente a responsabilidade de cada loop.

A engine de simulação deverá possuir controle temporal consistente.

Não combinar atualizações manuais e automáticas da física sem uma política explícita.

Limitar a quantidade de substeps após frames demorados para evitar ciclos de sobrecarga acumulativa.

---

# FASE AUX-04.03 — Revisão do pipeline da webcam

Mapear o fluxo completo:

MediaStream → Video Frame → Inferência → Landmarks → Gesture Engine → Input Engine.

Verificar:

- Existência de múltiplos MediaStreams.
- Existência de múltiplas instâncias do MediaPipe.
- Processamento repetido do mesmo frame.
- Conversões desnecessárias.
- Redimensionamentos excessivos.
- Cópias de imagens.
- Alocação excessiva de buffers.
- Uso de canvas intermediários.
- Chamadas síncronas demoradas.
- Frames processados fora de ordem.
- Timestamps inconsistentes.
- Filas crescentes.
- Ausência de controle de concorrência.

Implementar ou revisar o agendamento de captura utilizando requestVideoFrameCallback quando disponível, com fallback compatível.

Não processar novamente frames idênticos apenas porque o Phaser atualizou sua renderização.

Utilizar timestamps monotônicos e respeitar os requisitos da API MediaPipe instalada.

Separar a frequência de captura da frequência de inferência.

A webcam deverá permanecer ativa durante:

- Movimentação.
- Ataques.
- Esquivas.
- Seleção de alvos.
- Recebimento de dano.
- Reprodução de efeitos.
- Atualização dos Pokémon selvagens.

Não interromper a captura para aguardar a conclusão de uma habilidade.

---

# FASE AUX-04.04 — Isolamento do MediaPipe em Web Worker

Investigar como o MediaPipe está sendo executado atualmente.

Se a inferência estiver bloqueando a thread principal, implementar ou aprimorar um Vision Worker dedicado.

Validar a compatibilidade com:

- Versão instalada do `@mediapipe/tasks-vision`.
- WebAssembly.
- Modelos locais.
- Web Workers.
- OffscreenCanvas, quando necessário.
- ImageBitmap.
- VideoFrame, quando compatível.
- Configuração CPU.
- Configuração GPU.
- Chrome.
- Edge.
- Build Angular de produção.

Não transferir elementos HTML de vídeo diretamente para o Worker.

Utilizar formatos suportados pela implementação efetivamente instalada.

Avaliar transferência de frames utilizando objetos transferíveis para reduzir cópias.

Garantir liberação adequada de ImageBitmap, VideoFrame e demais recursos temporários.

Utilizar a estratégia mais eficiente demonstrada pelos benchmarks.

Não presumir que GPU sempre será mais rápida, pois ela poderá disputar recursos com a renderização WebGL do Phaser.

Se determinado delegate não funcionar dentro do Worker, implementar fallback explícito e documentado.

Não utilizar APIs inexistentes ou incompatíveis com a versão instalada.

Manter os modelos e arquivos WASM disponíveis localmente.

---

# FASE AUX-04.05 — Controle de concorrência e backpressure

Implementar uma política de processamento de frames baseada em:

- No máximo uma inferência ativa por instância.
- Fila limitada.
- Preferência pelo frame mais recente.
- Descarte de frames antigos.
- Identificação sequencial.
- Timeout.
- Cancelamento lógico de resultados obsoletos.
- Recuperação após erros.
- Encerramento correto.

Não acumular frames enquanto uma inferência estiver sendo executada.

Se o processamento estiver ocupado, descartar frames intermediários ou manter somente o frame mais recente pendente.

Liberar os recursos associados aos frames descartados.

Não utilizar Promise.all para iniciar inferências concorrentes indiscriminadamente.

O resultado mais recente deverá atualizar o estado de visão computacional sem bloquear o loop de gameplay.

Utilizar uma estrutura de comunicação tipada entre Worker e aplicação.

Criar contratos equivalentes a:

- InitializeVision.
- ProcessFrame.
- VisionResult.
- VisionError.
- VisionMetrics.
- UpdateConfiguration.
- ShutdownVision.

Adaptar os nomes à arquitetura existente.

---

# FASE AUX-04.06 — Frequência adaptativa de inferência

Separar as seguintes métricas:

- FPS físico da câmera.
- FPS do preview.
- Inferências por segundo.
- FPS do jogo.
- Frequência de atualização do HUD.

Não tratar todas essas métricas como equivalentes.

Criar perfis configuráveis de visão computacional.

Avaliar inicialmente:

- Resolução de captura de 320 × 240.
- Resolução de captura de 640 × 480.
- Resoluções superiores somente quando justificadas.
- Inferência limitada a 15 FPS.
- Inferência limitada a 20 FPS.
- Inferência limitada a 24 FPS.
- Inferência limitada a 30 FPS.

Comparar qualidade de reconhecimento e latência.

Implementar adaptação de frequência quando necessário, com histerese para evitar oscilações constantes.

Não reduzir a frequência a ponto de tornar gestos dinâmicos inutilizáveis.

O jogo deverá consumir o último estado válido de movimentação independentemente da frequência da inferência.

Implementar timeout para interromper movimentos quando os resultados se tornarem obsoletos.

---

# FASE AUX-04.07 — Revisão da engine de comandos

Investigar se um gesto mantido está gerando comandos a cada frame.

Exemplo de comportamento incorreto:

Punho fechado detectado em 20 frames consecutivos, gerando 20 ataques.

Comportamento esperado:

Punho fechado confirmado gera um ataque.

A mão precisa retornar ao estado de liberação previsto antes de gerar outro ataque, salvo quando uma regra explícita de repetição estiver configurada.

Separar:

- Comandos contínuos.
- Comandos discretos.
- Comandos de menu.
- Comandos de movimentação.
- Comandos de combate.
- Comandos de interação.

Implementar:

- Detecção de transição.
- Identificador único de comando.
- Debounce.
- Rearme.
- Cooldown.
- Deduplicação.
- Expiração.
- Priorização.
- Cancelamento.
- Fila limitada.

Investigar também repetição automática de eventos de teclado.

Garantir que um gesto confirmado não crie múltiplas instâncias de uma mesma habilidade.

Não bloquear o processamento de novos frames enquanto o comando estiver sendo executado.

---

# FASE AUX-04.08 — Desacoplamento entre visão e combate

A engine de visão computacional não deverá executar diretamente operações de combate demoradas.

Revisar o fluxo:

Gesture Recognizer → Command Dispatcher → Input Queue → Game Simulation → Combat Engine.

O reconhecimento do gesto deverá publicar um comando e liberar imediatamente seu fluxo de processamento.

Não aguardar:

- Finalização da animação.
- Impacto do projétil.
- Encerramento de partículas.
- Cooldown.
- Reprodução de áudio.
- Derrota do alvo.
- Atualização da interface.
- Persistência.
- Operações de rede.

Investigar callbacks assíncronos cujo resultado esteja sendo aguardado indevidamente pelo loop de captura.

O combate deverá avançar através do relógio da simulação.

Evitar cadeias de eventos recursivas que disparem novos comandos involuntariamente.

Implementar testes comprovando que a captura continua enquanto uma habilidade permanece em execução.

---

# FASE AUX-04.09 — Auditoria dos sprites PMDCollab

Revisar os assets efetivamente utilizados pelos Pokémon jogadores e selvagens.

Validar:

- AnimData.xml.
- FrameWidth.
- FrameHeight.
- Durações individuais.
- Ordem dos frames.
- Ordem das direções.
- Offsets.
- Sombras.
- Referências entre animações.
- Animações compartilhadas.
- Frames transparentes.
- Dimensões reais das spritesheets.

Não presumir que todas as spritesheets utilizam as mesmas dimensões ou quantidade de frames.

Validar espécies presentes no cenário atual.

Priorizar também:

- Bulbasaur.
- Charmander.
- Squirtle.
- Pikachu.
- Eevee.
- Oddish.
- Caterpie.
- Weedle.
- Pidgey.
- Rattata.
- Psyduck.
- Demais espécies disponíveis no catálogo.

Inspecionar visualmente cada direção.

Comparar o resultado processado com a animação original disponibilizada pelo SpriteCollab.

Investigar erros de interpretação temporal das durações.

Não presumir que os valores dos metadados são diretamente equivalentes a milissegundos.

Utilizar a especificação real do formato para realizar a conversão.

---

# FASE AUX-04.10 — Correção da engine de animações

Investigar se as animações são reiniciadas a cada atualização.

Exemplo de problema:

O estado Walk permanece ativo, mas a função responsável pela animação reinicia sua reprodução continuamente.

Garantir que uma animação seja alterada somente quando necessário.

Utilizar os mecanismos equivalentes a ignoreIfPlaying do Phaser quando adequados.

Validar:

- Chave da animação.
- Espécie.
- Forma.
- Direção.
- Estado semântico.
- Frame.
- Tempo de reprodução.
- Loop.
- Prioridade.
- Velocidade.

Evitar criação dinâmica e repetida de definições de animações.

Registrar as animações uma vez por conjunto de assets.

Reutilizar texturas e definições entre entidades da mesma espécie, sem compartilhar indevidamente o estado individual de reprodução.

Implementar transições coerentes entre:

- Idle.
- Walk.
- Run.
- Attack.
- SpecialAttack.
- Hurt.
- Dodge.
- Sleep.
- Faint.

Não permitir que a movimentação sobrescreva indevidamente uma animação de ataque.

Garantir retorno correto para Idle ou Walk após a execução de uma habilidade.

Não usar Walk como fallback universal.

---

# FASE AUX-04.11 — Correção das direções

Validar as oito direções:

- Norte.
- Nordeste.
- Leste.
- Sudeste.
- Sul.
- Sudoeste.
- Oeste.
- Noroeste.

Investigar:

- Inversão de coordenadas Y.
- Espelhamento indevido.
- Ordem incorreta das linhas da spritesheet.
- Ângulos inconsistentes.
- Direção calculada pelo destino em vez do deslocamento real.
- Alterações constantes entre direções próximas.
- Direção alterada quando a entidade está parada.

Implementar histerese angular.

Manter a última direção válida quando a velocidade estiver próxima de zero.

Não atualizar a orientação a partir de vetores instáveis.

Criar testes determinísticos para os oito setores direcionais.

Quando determinada animação não possuir todas as direções, aplicar fallback explícito e visualmente validado.

---

# FASE AUX-04.12 — Origem, offsets, sombras e escala

A imagem atual apresenta indícios de sombras afastadas dos personagens.

Investigar a causa real.

Definir um ponto de referência consistente para os pés de cada entidade.

Separar:

- Posição lógica.
- Posição física.
- Posição visual.
- Origem do frame.
- Offset da animação.
- Posição dos pés.
- Sombra.
- Hitbox.
- Hurtbox.
- Ponto de emissão de ataques.

Garantir que alterações entre frames não causem:

- Tremulação.
- Saltos involuntários.
- Flutuação.
- Mudança de escala.
- Deslocamento lateral.
- Sombra desconectada.
- Alteração indevida da profundidade.

Respeitar animações que realmente representam salto ou voo.

Não corrigir todas as espécies através de um offset global arbitrário.

Validar as informações de origem e offsets disponibilizadas pelo PMDCollab.

Utilizar configuração específica somente quando necessária.

Garantir renderização nearest-neighbor.

Evitar aplicar escalas duplicadas através do sprite, container e câmera.

---

# FASE AUX-04.13 — Movimentação dos Pokémon selvagens

Revisar integralmente a movimentação autônoma.

Investigar se os Pokémon:

- Escolhem novos destinos a cada frame.
- Alteram a direção constantemente.
- Utilizam velocidades inconsistentes.
- Movimentam-se sem animação.
- Continuam animando enquanto estão bloqueados.
- Atravessam obstáculos.
- Andam em círculos sem intenção.
- Oscilam entre duas posições.
- Teletransportam-se.
- Colidem repetidamente com outras entidades.

Separar a lógica de decisão da execução do movimento.

A IA não precisa escolher um novo comportamento a cada frame.

Implementar:

- Destinos persistentes.
- Distância mínima para novos destinos.
- Tolerância de chegada.
- Tempo de permanência.
- Pausas naturais.
- Velocidade por espécie.
- Aceleração e desaceleração, quando apropriado.
- Normalização diagonal.
- Limites territoriais.
- Tempo mínimo entre mudanças de comportamento.
- Replanejamento de caminhos somente quando necessário.

Utilizar delta time ou fixed timestep de maneira consistente.

Não aplicar delta time duas vezes.

Investigar incompatibilidades entre velocidade em pixels por segundo e deslocamento por frame.

---

# FASE AUX-04.14 — Inteligência artificial dos Pokémon selvagens

Auditar a máquina de estados ou abordagem de IA utilizada.

Criar transições claras entre:

- Idle.
- Wander.
- Patrol.
- Observe.
- Investigate.
- Chase.
- Attack.
- Recover.
- Flee.
- ReturnToTerritory.
- Sleep.
- Fainted.

Cada estado deverá possuir:

- Condições de entrada.
- Condições de saída.
- Duração mínima, quando aplicável.
- Prioridade.
- Política de movimentação.
- Política de animação.
- Regras de interrupção.

Evitar alternância contínua entre Wander e Idle.

Evitar que todos os Pokémon escolham novos destinos simultaneamente.

Distribuir as atualizações de IA entre ciclos da simulação.

Avaliar frequências iniciais:

- Decisões comportamentais: 4 a 10 vezes por segundo.
- Percepção: frequência configurável.
- Movimentação física: frequência da simulação.
- Renderização: frequência do jogo.

Ajustar com base em benchmarks.

Não reduzir a frequência de decisões a ponto de tornar os Pokémon incapazes de reagir adequadamente.

Utilizar seeds e parâmetros controlados em testes.

---

# FASE AUX-04.15 — Pathfinding, navegação e colisões

Investigar o custo e comportamento do pathfinding.

Verificar:

- Quantidade de solicitações por segundo.
- Caminhos recalculados desnecessariamente.
- Busca repetida para o mesmo destino.
- Caminhos inválidos.
- Destinos inacessíveis.
- Ausência de timeout.
- Entidades permanentemente presas.
- Corte de cantos em movimentos diagonais.

Implementar ou aprimorar:

- Grid de navegação.
- Validação de destinos.
- Cache de caminhos quando adequado.
- Limite de solicitações por ciclo.
- Replanejamento controlado.
- Detecção de entidades presas.
- Recuperação de navegação.
- Separação entre entidades.

Evitar recalcular A* para todos os Pokémon a cada frame.

Avaliar processamento em Worker somente se o profiling demonstrar necessidade.

Não transferir toda a engine de IA para Workers sem justificativa.

Garantir que os Pokémon possam navegar por caminhos e pontes, respeitando árvores, pedras, margens e terrenos bloqueados.

---

# FASE AUX-04.16 — Animações baseadas no movimento real

A animação deverá refletir o deslocamento efetivo da entidade.

Não depender somente da intenção de movimento.

Exemplos:

- Entidade recebeu comando para andar, mas está bloqueada: não reproduzir caminhada indefinidamente.
- Entidade chegou ao destino: transicionar para Idle.
- Entidade iniciou ataque: respeitar a prioridade do combate.
- Entidade foi derrotada: interromper navegação e movimentação.

Utilizar a velocidade física ou deslocamento efetivo conforme a arquitetura existente.

Implementar limiares e histerese para evitar alternância constante entre Idle e Walk.

A velocidade de reprodução deverá possuir limites coerentes.

Não acelerar excessivamente as animações quando o FPS diminuir.

---

# FASE AUX-04.17 — Revisão da engine de combate

Investigar todas as operações executadas no momento de um ataque.

Mapear:

- Validação do comando.
- Seleção de alvo.
- Busca de entidades próximas.
- Cálculo de alcance.
- Cálculo de dano.
- Criação da hitbox.
- Criação de projétil.
- Carregamento de assets.
- Criação de animação.
- Criação de efeitos.
- Reprodução de áudio.
- Atualização do HUD.
- Registro de logs.
- Persistência.

Investigar operações particularmente custosas.

Não realizar buscas globais em todos os Pokémon a cada frame sem necessidade.

Utilizar estruturas espaciais quando apropriado.

Evitar que o início de um ataque provoque carregamentos de recursos síncronos.

Evitar loops sem limite durante cálculos de colisão ou aplicação de dano.

Garantir que cada impacto seja processado somente conforme as regras da habilidade.

Utilizar identificadores de instância de ataque.

---

# FASE AUX-04.18 — Pré-carregamento de animações e efeitos

Verificar se os assets são carregados ou gerados somente quando o jogador executa um ataque pela primeira vez.

Caso isso esteja ocorrendo, revisar o ciclo de vida.

Realizar provisionamento antecipado dos recursos necessários ao mapa atual.

Pré-carregar:

- Sprites de ataque.
- Texturas de projéteis.
- Texture atlases.
- Efeitos elementais.
- Partículas.
- Efeitos de impacto.
- Efeitos sonoros.
- Definições de animações.

A geração procedural de assets não deverá ocorrer dentro do caminho crítico de execução de um ataque.

Realizar geração durante build, provisionamento ou etapas explicitamente preparadas.

Não executar chamadas HTTP à PokéAPI ou ao GitHub durante uma habilidade.

Evitar registrar a mesma textura diversas vezes.

Criar uma política de warm-up quando necessário, sem aplicar dano ou recompensas ao jogador.

---

# FASE AUX-04.19 — Otimização dos efeitos visuais

Auditar todos os efeitos implementados.

Investigar:

- Criação excessiva de partículas.
- Criação e destruição contínua de objetos.
- Graphics recriados a cada frame.
- Geometrias recalculadas desnecessariamente.
- Texturas geradas durante ataques.
- Render textures.
- Filtros e shaders.
- Blending.
- Overdraw.
- Objetos invisíveis permanecendo ativos.
- Efeitos que não encerram corretamente.

Implementar object pooling quando demonstrar benefício.

Definir limites para:

- Partículas simultâneas.
- Projéteis visuais.
- Efeitos persistentes.
- Rastros.
- Números flutuantes de dano.
- Objetos temporários.

Criar presets gráficos:

- Baixo.
- Médio.
- Alto.

Reduzir custos visuais sem alterar:

- Dano.
- Alcance.
- Hitbox.
- Cooldown.
- Tempo de impacto.
- Regras de combate.

Os ataques deverão continuar visualmente identificáveis mesmo na configuração baixa.

Não remover os efeitos visuais como solução definitiva para travamentos.

---

# FASE AUX-04.20 — Integração Phaser e Angular

Revisar a comunicação entre o jogo e a interface Angular.

Investigar:

- Signals atualizados a cada frame.
- Signals atualizados para cada landmark.
- Arrays completos recriados continuamente.
- Effects com dependências excessivas.
- Atualizações repetitivas de métricas.
- Componentes renderizados desnecessariamente.
- Eventos de combate disparando múltiplas atualizações.
- Logs em console a cada frame.

A engine de gameplay deverá permanecer independente do ciclo de atualização da interface.

Publicar para o Angular somente estados necessários.

Separar:

- Eventos críticos e imediatos.
- Métricas agregadas.
- Atualizações contínuas.
- Estado de apresentação.

Limitar a frequência de atualização dos painéis de diagnóstico.

O HUD não precisa receber todos os landmarks ou todos os detalhes da simulação a cada frame.

Preservar Angular Signals e Zoneless.

Utilizar profiling para confirmar a redução de atualizações desnecessárias.

---

# FASE AUX-04.21 — Gerenciamento de recursos e memória

Revisar a criação e destruição de:

- MediaStreams.
- Workers.
- Instâncias MediaPipe.
- ImageBitmap.
- VideoFrame.
- Buffers.
- Sprites.
- Texturas.
- Containers.
- Partículas.
- Projéteis.
- Timers.
- Event listeners.
- Subscriptions.
- Objetos de IA.

Garantir limpeza adequada ao:

- Pausar.
- Reiniciar exploração.
- Trocar Pokémon.
- Retornar ao menu.
- Alterar modo de entrada.
- Desativar a câmera.
- Abrir o manual.
- Alterar de mapa.
- Destruir uma cena.

Definir quais recursos devem permanecer ativos durante uma pausa e quais devem ser encerrados.

Não reinicializar o MediaPipe durante cada ataque.

Não criar um novo Worker para cada frame.

Não manter referências a entidades derrotadas.

Realizar testes prolongados para identificar crescimento contínuo de memória.

---

# FASE AUX-04.22 — Melhorias pontuais na qualidade visual

Sem desviar o foco principal da estabilidade, corrigir problemas visuais observados.

Revisar:

- Flores desproporcionais.
- Texturas de grama excessivamente repetitivas.
- Transições entre grama e caminhos.
- Escala das árvores.
- Escala das pedras.
- Sombras.
- Profundidade das entidades.
- Indicadores de alvo.
- Barras de HP.
- Efeitos de impacto.
- HUD cortado nas bordas.

Implementar melhorias incrementais na direção artística existente.

Adicionar variações procedurais de terreno com composição consistente.

Evitar padrões de ruído visual excessivamente densos.

Garantir que a aparência dos Pokémon permaneça coerente com o estilo do cenário.

Não realizar uma reformulação completa dos mapas antes de corrigir as regressões principais.

---

# FASE AUX-04.23 — Observatory e diagnóstico de gargalos

Aprimorar o Observatory para mostrar métricas reais e independentes.

## Webcam

- Estado do MediaStream.
- FPS da câmera.
- FPS do preview.
- Frames recebidos.
- Frames descartados.
- Frames processados.
- Inferências por segundo.
- Tempo médio de inferência.
- Latência P50, P95 e P99.
- Idade do último resultado.
- Profundidade da fila.
- Inferências simultâneas.
- Erros.
- Delegate ativo.

## Gameplay

- FPS.
- Frame time.
- Simulation step time.
- Substeps por frame.
- Entidades ativas.
- Tempo de atualização da IA.
- Tempo de pathfinding.
- Tempo de física.
- Tempo de combate.
- Tempo de animações.
- Tempo de renderização.

## Combate e efeitos

- Comandos recebidos.
- Comandos duplicados descartados.
- Ataques iniciados.
- Ataques finalizados.
- Projéteis ativos.
- Partículas ativas.
- Efeitos ativos.
- Impactos processados.
- Texturas carregadas.

## Recursos

- Memória disponível para medição.
- Workers ativos.
- Instâncias do modelo.
- Streams ativos.
- Long tasks.
- Recursos não liberados identificados.

Adicionar histórico temporal.

Permitir comparar métricas antes, durante e depois de um ataque.

Não registrar cada evento em disco de forma síncrona.

Não armazenar frames da webcam.

---

# FASE AUX-04.24 — Painel de isolamento de subsistemas

Criar uma ferramenta de diagnóstico que permita habilitar e desabilitar temporariamente subsistemas de forma independente.

Opções:

- Webcam.
- Inferência.
- Overlay de landmarks.
- Reconhecimento de gestos.
- IA dos Pokémon selvagens.
- Pathfinding.
- Animações.
- Combate.
- Projéteis.
- Partículas.
- Efeitos visuais.
- Áudio.
- HUD.
- Logs detalhados.

Permitir configurar:

- Quantidade de Pokémon.
- Quantidade de inimigos atacando.
- Frequência da inferência.
- Resolução da webcam.
- Delegate CPU ou GPU, quando suportado.
- Limite de partículas.
- Frequência de decisões da IA.
- Limite de FPS.

Essas opções deverão existir para diagnóstico e comparação de desempenho.

Não alterar silenciosamente o comportamento padrão do jogo.

O objetivo é identificar qual subsistema provoca a degradação durante os ataques.

---

# FASE AUX-04.25 — Benchmarks controlados

Criar uma matriz de benchmarks.

Executar cada cenário em condições reproduzíveis, mantendo navegador, hardware, mapa, seed e configurações registrados.

## Cenário A

- 1 Pokémon.
- Webcam desativada.
- Sem combate.

## Cenário B

- 1 Pokémon.
- Webcam ativa.
- Sem combate.

## Cenário C

- 10 Pokémon.
- Webcam ativa.
- IA ativa.
- Sem combate.

## Cenário D

- 10 Pokémon.
- Webcam ativa.
- Ataques por teclado.

## Cenário E

- 10 Pokémon.
- Webcam ativa.
- Ataques por gestos.

## Cenário F

- 25 Pokémon.
- Webcam ativa.
- IA e combate ativos.

## Cenário G

- 50 Pokémon.
- Webcam ativa.
- Múltiplas habilidades simultâneas.

## Cenário H

- 100 Pokémon.
- Teste de estresse controlado.

## Cenário I

- Sessão prolongada de exploração e combate.

Comparar:

- FPS.
- Frame time.
- Latência de inferência.
- Latência de comando.
- Idade dos resultados.
- Frames descartados.
- Long tasks.
- Memória.
- Tempo de processamento de ataques.
- Estabilidade dos loops.

Repetir os cenários relevantes antes e depois das correções.

Não declarar que todos os cenários devem manter 60 FPS independentemente do hardware.

Definir o limite recomendado de entidades com base nos resultados.

---

# FASE AUX-04.26 — Testes específicos de animações

Criar testes unitários, integração e validações visuais.

Validar:

- Frame inicial.
- Ordem dos frames.
- Duração.
- Loop.
- Direções.
- Mudanças de direção.
- Frames transparentes.
- Offsets.
- Sombras.
- Origem.
- Escala.
- Prioridade.
- Transições.
- Encerramento de ataques.
- Retorno à movimentação.

Criar fixtures reais de metadados de diferentes espécies, respeitando as condições de uso.

Gerar GIFs ou sequências de frames dos Pokémon selvagens.

Comparar visualmente:

- Idle.
- Walk.
- Ataque.
- Dano.
- Derrota.

Validar todas as direções disponíveis.

Inspecionar se os pés permanecem coerentemente posicionados entre frames.

Não considerar a animação aprovada somente porque uma textura foi carregada.

---

# FASE AUX-04.27 — Testes específicos de movimentação e IA

Validar:

- Movimento em oito direções.
- Velocidade diagonal.
- Chegada ao destino.
- Permanência em Idle.
- Mudança de direção.
- Desvio de obstáculos.
- Colisão entre entidades.
- Navegação por pontes.
- Fuga.
- Perseguição.
- Ataque.
- Retorno ao território.
- Recuperação de entidades presas.

Criar cenários determinísticos com seeds.

Verificar comportamento com diferentes frequências de renderização.

Testar simulação em condições equivalentes a:

- 30 FPS.
- 60 FPS.
- 120 FPS.
- Frames irregulares.
- Frame spikes.

O deslocamento ao longo do tempo deverá permanecer consistente dentro das tolerâncias estabelecidas.

Não permitir aceleração indevida em computadores mais rápidos.

---

# FASE AUX-04.28 — Testes específicos da webcam durante combate

Criar testes de regressão para o problema relatado pelo usuário.

Utilizar fixtures de vídeo ou landmarks sintéticos e adaptadores exclusivos para testes.

Validar:

1. Inicializar captura.
2. Reconhecer movimento.
3. Movimentar jogador.
4. Reconhecer punho fechado.
5. Executar ataque.
6. Continuar recebendo frames.
7. Continuar realizando inferências.
8. Atualizar movimentação.
9. Reproduzir efeitos.
10. Encerrar ataque.
11. Retornar ao estado normal.
12. Executar novo ataque.

Testar também:

- Palma aberta.
- Ataques consecutivos.
- Ataques por teclado com webcam ativa.
- Esquiva.
- Duas mãos.
- Perda de rastreamento.
- Recuperação.
- Baixa confiança.
- Comandos duplicados.
- Troca de alvo.
- Múltiplos Pokémon em combate.
- Abertura e fechamento de menus.

Durante a execução dos ataques, verificar que os contadores de captura e inferência continuam avançando.

Não considerar o preview visual como única evidência de que o processamento está funcionando.

Utilizar eventos e métricas reais.

---

# FASE AUX-04.29 — Validação no navegador

Executar:

- ESLint.
- Prettier check.
- TypeScript check.
- Vitest.
- Playwright.
- Build Angular de produção.

Validar a aplicação executada a partir do build de produção, além do servidor de desenvolvimento.

Priorizar Chrome e Edge no Windows.

Quando disponível, validar:

- Permissões da webcam.
- Web Workers.
- WebAssembly.
- WebGL.
- OffscreenCanvas.
- Modelos locais.
- Carregamento de assets.
- Mudança de resolução.
- Tela cheia.
- Minimização.
- Retorno de foco.
- Navegação entre telas.

Não depender da instalação do Tauri.

Separar resultados automatizados dos resultados obtidos com hardware físico.

---

# FASE AUX-04.30 — Metas de desempenho e critérios de aceite

Utilizar como metas iniciais, ajustáveis após a baseline:

- Gameplay próximo de 60 FPS em condições normais.
- Frame time mediano próximo de 16,7 ms quando executado a 60 FPS.
- Captura e inferência contínuas durante ataques.
- Inferência sem filas crescentes.
- No máximo uma inferência ativa por instância.
- Latência P95 entre reconhecimento confirmado e consumo do comando de até 100 ms em condições normais, quando viável.
- Nenhum ataque duplicado causado por gesto mantido.
- Nenhum congelamento prolongado do preview durante ataques em condições normais.
- Ausência de crescimento contínuo de recursos em sessões prolongadas.
- Animações sem reinicializações indevidas.
- Movimentação coerente dos Pokémon selvagens.
- Sombras e pontos de origem alinhados.

Registrar as tolerâncias efetivamente adotadas.

Comparar com a baseline.

Não declarar metas cumpridas sem medições.

Se houver limitações de hardware, apresentar configurações recomendadas e explicar os compromissos.

---

# FASE AUX-04.31 — Validação manual com webcam física

Preparar um roteiro para o usuário executar na versão Web.

## Teste 1 — Movimentação

Movimentar o Pokémon nas oito direções.

Verificar estabilidade e retorno à posição neutra.

## Teste 2 — Ataque básico

Executar punho fechado dez vezes, liberando o gesto entre tentativas.

Verificar se ocorre um ataque por ativação.

## Teste 3 — Habilidade especial

Executar palma aberta dez vezes.

Verificar animações, efeitos e continuidade da captura.

## Teste 4 — Movimento e combate

Movimentar o Pokémon com uma mão enquanto executa ataques com a outra.

Verificar continuidade da movimentação.

## Teste 5 — Pokémon selvagens

Observar Pokémon selvagens durante pelo menos dois minutos.

Verificar mudanças de direção, caminhada, pausas, colisões e sombras.

## Teste 6 — Combate prolongado

Executar ataques repetidamente durante vários minutos.

Verificar FPS, latência, memória e estabilidade.

## Teste 7 — Recuperação

Remover as mãos do campo de visão e retornar.

Verificar recuperação sem ataques involuntários.

Disponibilizar exportação das métricas da sessão para diagnóstico.

Não incluir imagens pessoais no relatório exportado.

---

# FASE AUX-04.32 — Revisão arquitetural final

Após as correções, revisar a organização do código modificado.

Garantir:

- Ausência de HTML e SCSS inline em TypeScript.
- Interfaces e tipos em arquivos `.model.ts`.
- Workers em arquivos específicos.
- Contratos de comunicação tipados.
- Funções matemáticas em módulos auxiliares.
- Funções de direções e coordenadas reutilizáveis.
- Serviços com responsabilidades bem definidas.
- Ausência de componentes excessivamente grandes.
- Ausência de código duplicado.
- Engines independentes da interface Angular.
- Ausência de dependência direta entre MediaPipe e combate.

Não transformar a correção em uma refatoração desnecessária de todo o projeto.

Refatorar as áreas afetadas quando isso melhorar manutenção, estabilidade e testabilidade.

---

# FASE AUX-04.33 — Documentação obrigatória

Produzir:

- `docs/reports/AUX-04-baseline-report.md`
- `docs/reports/AUX-04-root-cause-analysis.md`
- `docs/reports/AUX-04-web-performance-report.md`
- `docs/reports/AUX-04-camera-pipeline-report.md`
- `docs/reports/AUX-04-worker-architecture-report.md`
- `docs/reports/AUX-04-animation-validation-report.md`
- `docs/reports/AUX-04-wild-pokemon-movement-report.md`
- `docs/reports/AUX-04-pokemon-ai-report.md`
- `docs/reports/AUX-04-combat-performance-report.md`
- `docs/reports/AUX-04-vfx-optimization-report.md`
- `docs/reports/AUX-04-memory-analysis-report.md`
- `docs/reports/AUX-04-benchmark-comparison.md`
- `docs/reports/AUX-04-visual-validation-report.md`
- `docs/reports/AUX-04-regression-report.md`
- `docs/reports/AUX-04-manual-webcam-validation.md`
- `docs/reports/AUX-04-functional-validation-matrix.md`
- `docs/reports/AUX-04-final-report.md`

Criar ou atualizar SPECs e ADRs relacionados a:

- Webcam Processing.
- Vision Worker.
- Frame Scheduling.
- Backpressure.
- Input Commands.
- Animation Engine.
- Pokémon AI.
- Navigation.
- Combat Performance.
- VFX Lifecycle.
- Angular Integration.
- Resource Management.

Atualizar AGENTS.md, regras e skills em `.agents`, ROADMAP.md e CHANGELOG.md quando necessário.

Documentar os comandos para:

- Executar a versão Web.
- Executar os benchmarks.
- Executar os testes.
- Abrir ferramentas de diagnóstico.
- Exportar métricas.
- Validar animações.
- Reproduzir os problemas originais.

---

# 3. Ordem obrigatória de execução

Executar por ordem de prioridade:

1. Reproduzir e medir os travamentos.
2. Identificar a causa da interrupção da captura.
3. Corrigir concorrência, loops e filas.
4. Desacoplar captura e combate.
5. Corrigir duplicação de comandos.
6. Otimizar animações e efeitos.
7. Corrigir movimentação e IA dos Pokémon selvagens.
8. Corrigir offsets, sombras e direções.
9. Validar desempenho e memória.
10. Executar testes de regressão.
11. Aplicar melhorias visuais pontuais.
12. Consolidar documentação.

Não iniciar uma nova expansão de funcionalidades antes de estabilizar os problemas críticos.

---

# 4. Critérios globais de aceite

A etapa deverá garantir:

- Pokémon selvagens com animações coerentes.
- Pokémon selvagens com movimentação natural.
- Direções corretas.
- Transições adequadas entre Idle e Walk.
- Ausência de reinicialização contínua das animações.
- Sombras alinhadas.
- Navegação estável.
- Captura da webcam independente da execução de ataques.
- Inferência contínua durante combate.
- Ataques sem duplicação involuntária.
- Efeitos visuais preservados.
- Movimentação e combate simultâneos.
- Ausência de filas crescentes de frames.
- Recursos liberados corretamente.
- HUD responsivo.
- Diagnósticos baseados em dados reais.
- Testes de regressão aprovados.
- Funcionamento na versão Web.

---

# 5. Instrução final

Não se limite a realizar uma análise ou sugerir melhorias.

Identifique as causas reais dos problemas, implemente as correções necessárias, execute testes e benchmarks, valide visualmente as animações e documente os resultados.

Não desabilite funcionalidades para esconder problemas de desempenho.

Preserve os ataques, efeitos visuais, Pokémon selvagens e controles pela webcam.

Ao finalizar, apresente uma tabela contendo:

- Problema identificado.
- Causa comprovada.
- Arquivos envolvidos.
- Correção implementada.
- Métrica anterior.
- Métrica posterior.
- Evidências.
- Resultado dos testes.
- Status.

Diferencie explicitamente validações automatizadas de validações físicas.

Caso não seja possível acessar uma webcam real, não declare o problema de captura definitivamente resolvido até que o roteiro de validação manual seja executado.

O objetivo desta etapa é estabilizar o PokéMotion Web antes da expansão do jogo.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T10:48:14-03:00.
</ADDITIONAL_METADATA>
