# AUX-03 — PokéMotion: Guia Interativo de Gestos, Animation Engine e Visual Effects Engine

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, desenvolvido com Angular, Phaser, TypeScript, Tauri, Rust e MediaPipe.

O projeto utiliza sprites e animações provenientes do PMDCollab/SpriteCollab:

https://github.com/PMDCollab/SpriteCollab

https://sprites.pmdcollab.org/

A movimentação do Pokémon por visão computacional já foi validada manualmente pelo usuário.

As fases anteriores estabeleceram requisitos para Pokémon selvagens, combate em tempo real, reconhecimento de gestos e habilidades específicas por espécie.

Agora precisamos garantir três funcionalidades fundamentais:

1. Um manual visual e interativo de todos os movimentos utilizados para controlar o jogo.
2. Animações completas e coerentes dos Pokémon durante exploração, combate e interações.
3. Efeitos visuais específicos para os ataques e habilidades.

O objetivo é elevar a qualidade visual, a compreensão dos controles, a responsividade e a experiência de combate do PokéMotion.

Não recrie o projeto do zero.

Preserve todas as funcionalidades existentes que estejam corretamente implementadas.

---

## 2. Regras obrigatórias

Antes de implementar:

- Ler AGENTS.md.
- Ler regras e skills em `.agents`.
- Ler SPECs, ADRs e relatórios anteriores.
- Revisar as fases EXP, AUX-01 e AUX-02.
- Identificar componentes existentes que possam ser reaproveitados.
- Auditar o estado real das animações, gestos, habilidades e efeitos.
- Não duplicar sistemas existentes.

Manter:

- Angular feature-based.
- Signals e Zoneless.
- TypeScript, HTML e SCSS em arquivos separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Funções genéricas organizadas em módulos auxiliares.
- Rust modularizado por responsabilidade.
- Internacionalização PT-BR e EN.
- ESLint, Prettier, Husky, Vitest e Playwright.
- SDD, SPECs e ADRs.
- Processamento local da webcam.
- Funcionamento offline após provisionamento dos assets e modelos.

Não utilizar emojis como representação de gestos, habilidades ou efeitos visuais.

Não utilizar placeholders como implementação visual definitiva.

Não apresentar funcionalidades indisponíveis como concluídas.

Não exigir criação manual de centenas de sprites ou efeitos.

---

# FASE AUX-03.00 — Auditoria funcional e visual

Realizar um levantamento completo de:

- Gestos disponíveis.
- Gestos efetivamente reconhecidos.
- Comandos disponíveis.
- Configurações dos controles.
- Perfis de calibração.
- Engine de input.
- Engine de combate.
- Animation Registry.
- Spritesheets importadas.
- Animações por espécie.
- Efeitos de ataques.
- Sistema de partículas.
- Projéteis.
- Hitboxes.
- HUD.
- Tutorial.
- Gesture Lab.
- Ferramentas de diagnóstico.

Identificar quais componentes estão:

- Implementados e validados.
- Implementados parcialmente.
- Implementados sem integração.
- Disponíveis apenas para diagnóstico.
- Não implementados.
- Implementados com problemas.

Verificar especialmente se os ataques apresentados no HUD possuem efeitos, animações, colisões e dano reais.

Criar:

- `docs/reports/AUX-03-baseline-report.md`
- `docs/reports/AUX-03-gesture-coverage-report.md`
- `docs/reports/AUX-03-animation-inventory.md`
- `docs/reports/AUX-03-vfx-inventory.md`

---

# FASE AUX-03.01 — Gesture Registry

Criar ou consolidar um registro centralizado de gestos.

O registro deverá ser a fonte única de informações utilizada pelo manual, HUD, tutorial, Gesture Lab, configurações e engine de reconhecimento.

Cada gesto deverá possuir:

- Identificador.
- Nome localizado.
- Descrição.
- Categoria.
- Tipo estático ou dinâmico.
- Mão utilizada.
- Instruções de execução.
- Representação visual.
- Demonstração animada.
- Comando associado.
- Confiança mínima.
- Tempo de confirmação.
- Cooldown.
- Regras de ativação.
- Regras de liberação.
- Requisitos de calibração.
- Modos de entrada compatíveis.
- Alternativa por teclado.
- Disponibilidade.
- Limitações conhecidas.

O manual deverá refletir automaticamente alterações nas associações realizadas pelo jogador.

Não manter uma tabela estática desconectada dos controles reais.

Validar os dados e impedir associações conflitantes sem aviso.

---

# FASE AUX-03.02 — Catálogo obrigatório de movimentos

Implementar, revisar e documentar os seguintes movimentos.

## Movimentação

- Mão para cima: norte.
- Mão para baixo: sul.
- Mão para esquerda: oeste.
- Mão para direita: leste.
- Mão para cima e esquerda: noroeste.
- Mão para cima e direita: nordeste.
- Mão para baixo e esquerda: sudoeste.
- Mão para baixo e direita: sudeste.
- Mão na posição neutra: parar.

## Combate

- Punho fechado: ataque básico.
- Palma aberta: habilidade equipada.
- Dois dedos levantados: esquiva.
- Pinça com polegar e indicador: interagir ou coletar.
- Apontamento com indicador: selecionar alvo.
- Polegar para cima: confirmar.
- Polegar para baixo: cancelar.
- Movimento circular: preparar habilidade especial.
- Movimento rápido para frente: liberar habilidade especial.

## Regras complementares

- A mão de movimentação e a mão de ação deverão possuir funções independentes.
- Permitir inversão das mãos.
- Permitir configuração individual dos comandos.
- Suportar modo de uma mão.
- Suportar modo híbrido.
- Preservar controles por teclado.

Identificar gestos disponíveis nativamente no modelo de reconhecimento utilizado e gestos que exigem classificadores próprios.

Não considerar o movimento para frente confiável apenas com base na coordenada Z dos landmarks.

Validar sua viabilidade com webcam monocular.

Caso não seja suficientemente confiável, oferecer um gesto alternativo configurável e indicar a limitação no manual.

---

# FASE AUX-03.03 — Guia do Treinador

Criar uma feature chamada Guia do Treinador, ou nome equivalente compatível com a arquitetura existente.

Disponibilizar acesso através de:

- Menu principal.
- Menu de pausa.
- Configurações de controles.
- Tutorial inicial.
- Atalho F1 configurável.
- Ícone de ajuda durante a exploração.

O guia deverá estar disponível durante o jogo sem descartar o progresso atual.

Ao abrir o manual durante exploração em modo local, pausar a simulação de combate e bloquear comandos involuntários de gameplay.

O fechamento deverá exigir retorno a um estado neutro antes de reativar os gestos de combate.

## Categorias

- Primeiros passos.
- Movimentação.
- Combate.
- Habilidades especiais.
- Esquiva.
- Seleção de alvos.
- Interações.
- Navegação nos menus.
- Modo de uma mão.
- Modo híbrido.
- Teclado e mouse.
- Calibração.
- Solução de problemas.

Criar busca por gesto, comando, habilidade ou palavra-chave.

Adicionar filtros por categoria, mão, dificuldade e modo de entrada.

---

# FASE AUX-03.04 — Cards visuais dos gestos

Cada gesto deverá possuir um card contendo:

- Nome.
- Ilustração da mão.
- Demonstração animada.
- Descrição.
- Comando correspondente.
- Mão recomendada.
- Tecla alternativa.
- Dificuldade sugerida.
- Instruções de posicionamento.
- Erros comuns.
- Estado de disponibilidade.
- Botão Praticar.

Ao selecionar um card, abrir uma visualização detalhada.

Exemplo:

## Punho fechado

Comando: ataque básico.

Instruções:

1. Posicione a mão de ação dentro da área de rastreamento.
2. Feche os dedos.
3. Mantenha o gesto até a confirmação.
4. Aguarde a execução do ataque.
5. Relaxe a mão para permitir um novo comando.

Exibir:

- Demonstração do gesto.
- Landmarks esperados.
- Pokémon executando um ataque.
- Condições de reconhecimento.
- Feedback da tentativa do jogador.

As informações deverão utilizar os parâmetros reais configurados no Gesture Registry.

---

# FASE AUX-03.05 — Geração automática das demonstrações de mãos

Não depender de imagens obtidas aleatoriamente da internet para representar os gestos.

Criar um pipeline próprio para gerar representações visuais consistentes.

Avaliar:

- SVG procedural.
- Canvas 2D.
- Representação baseada nos landmarks das mãos.
- Modelos articulados simplificados.
- Spritesheets geradas por código.
- Animações vetoriais.

Escolher a abordagem que apresente melhor legibilidade, manutenção e fidelidade.

## Gestos estáticos

Representar corretamente:

- Dedos flexionados.
- Dedos estendidos.
- Posição do polegar.
- Orientação da palma.
- Articulações.
- Pontos de referência.

## Gestos dinâmicos

Representar:

- Posição inicial.
- Trajetória.
- Direção.
- Posição final.
- Sequência temporal.
- Setas de movimento.
- Velocidade relativa.

Adicionar controles para:

- Reproduzir.
- Pausar.
- Reiniciar.
- Reprodução lenta.
- Espelhar para mão esquerda ou direita.

Utilizar as mesmas demonstrações no manual, tutorial, Gesture Lab e HUD quando apropriado.

Garantir que o desenho de cada gesto corresponda às condições que o reconhecedor realmente utiliza.

---

# FASE AUX-03.06 — Manual interativo com webcam

Adicionar uma área de prática dentro do Guia do Treinador.

## Layout

Área esquerda:

- Gesto esperado.
- Demonstração animada.
- Instruções.
- Pokémon demonstrando o comando.

Área direita:

- Preview autorizado da webcam.
- Landmarks detectados.
- Identificação das mãos.
- Gesto candidato.
- Gesto confirmado.
- Confiança.
- Resultado.

## Estados

- Aguardando jogador.
- Posicione a mão.
- Mão detectada.
- Gesto incorreto.
- Gesto quase reconhecido.
- Baixa confiança.
- Mantenha o movimento.
- Gesto confirmado.
- Comando executado.
- Relaxe a mão.
- Tente novamente.

Utilizar o pipeline real de reconhecimento empregado durante o gameplay.

Não criar um reconhecedor exclusivo para o manual.

O sistema deverá identificar se o gesto executado corresponde ao gesto que está sendo praticado.

Quando ocorrer falha, apresentar uma explicação baseada nas informações disponíveis.

Exemplos:

- Mão parcialmente fora da imagem.
- Confiança abaixo do limite configurado.
- Gesto mantido por tempo insuficiente.
- Mão incorreta.
- Movimento não concluído.
- Comando em cooldown.
- Gesto conflitante.

Não inventar diagnósticos que não possam ser sustentados pelo detector.

---

# FASE AUX-03.07 — Centro de treinamento de movimentos

Criar uma arena de treinamento acessível pelo manual.

Disponibilizar:

- Pokémon inicial escolhido pelo jogador.
- Cenário de treinamento.
- Alvo estático.
- Alvo móvel.
- Obstáculos.
- Indicadores de direção.
- Área de coleta.
- Adversário de treinamento.

Permitir praticar cada movimento isoladamente.

## Exercícios

1. Movimentação nas oito direções.
2. Retorno à posição neutra.
3. Ataque básico.
4. Habilidade equipada.
5. Esquiva.
6. Seleção de alvo.
7. Interação.
8. Coleta.
9. Preparação de especial.
10. Liberação de especial.
11. Movimento e ataque simultâneos.
12. Sequência de combate.

O exercício deverá avançar somente quando a ação correspondente for realmente executada.

A confiança do reconhecimento, isoladamente, não deverá ser suficiente para confirmar um exercício que exige uma consequência no jogo.

Exemplo:

O exercício de ataque somente será aprovado quando:

- O gesto for reconhecido.
- O comando for emitido.
- A habilidade for executada.
- A animação correspondente iniciar.
- O alvo receber o impacto, quando estiver corretamente posicionado.

---

# FASE AUX-03.08 — Progresso de aprendizado do jogador

Persistir localmente o progresso do manual.

Para cada gesto registrar:

- Se foi consultado.
- Se foi praticado.
- Quantidade de tentativas.
- Quantidade de reconhecimentos válidos.
- Comandos executados.
- Confiança média, quando mensurável.
- Tempo de reconhecimento.
- Última sessão.
- Perfil de calibração utilizado.

Classificar o progresso em:

- Não praticado.
- Em treinamento.
- Validado.
- Necessita recalibração.

Não tratar o progresso do jogador como treinamento automático de um modelo de IA.

Caso existam modelos personalizados, registrar seus treinamentos separadamente.

Não armazenar imagens da webcam por padrão.

Permitir restaurar o progresso de treinamento.

---

# FASE AUX-03.09 — Tutorial inicial e ajuda contextual

Integrar o manual à primeira experiência do jogador.

Criar um tutorial progressivo que ensine:

1. Autorizar a webcam.
2. Escolher a mão de movimentação.
3. Calibrar a posição neutra.
4. Andar pelo cenário.
5. Parar.
6. Executar ataque básico.
7. Executar habilidade.
8. Selecionar alvo.
9. Esquivar.
10. Interagir.
11. Coletar itens.
12. Enfrentar um Pokémon selvagem.

Adicionar dicas contextuais durante a exploração.

Exemplos:

- Ao encontrar um inimigo pela primeira vez, mostrar o gesto de ataque.
- Ao encontrar um item, mostrar a pinça.
- Ao receber a indicação de um ataque inimigo, apresentar a esquiva.
- Ao desbloquear uma habilidade, apresentar como equipá-la e utilizá-la.

Permitir desativar dicas após a conclusão do tutorial.

Não interromper constantemente a experiência de jogadores experientes.

---

# FASE AUX-03.10 — Auditoria aprofundada das animações PMDCollab

Revisar o pipeline de importação e interpretação dos arquivos do SpriteCollab.

Analisar, conforme disponíveis:

- AnimData.xml.
- Spritesheets de animação.
- FrameWidth.
- FrameHeight.
- Durações.
- Índices.
- Offsets.
- Sombras.
- Direções.
- Pontos de referência.
- Referências entre animações.
- Créditos.

Não assumir que todos os Pokémon possuem o mesmo conjunto de animações.

Construir uma matriz de cobertura por espécie.

Registrar:

- Animações disponíveis.
- Animações ausentes.
- Animações compartilhadas.
- Direções disponíveis.
- Fallbacks válidos.
- Problemas de alinhamento.
- Problemas de duração.
- Problemas de escala.

A importação deverá continuar automatizada.

Não exigir configuração manual de cada frame de cada espécie.

Validar principalmente os cinco Pokémon iniciais e todos os Pokémon selvagens efetivamente utilizados no jogo.

---

# FASE AUX-03.11 — Animation Engine

Criar ou consolidar uma engine centralizada de animações.

Separar:

- Estado lógico da entidade.
- Estado de movimentação.
- Estado de combate.
- Estado de interação.
- Estado visual.
- Animação selecionada.
- Frame atual.
- Direção.
- Prioridade.

Suportar estados como:

- Idle.
- Walk.
- Run.
- Attack.
- SpecialAttack.
- Cast.
- Charge.
- Dash.
- Dodge.
- Hurt.
- Stunned.
- Sleep.
- Wake.
- Eat.
- Celebrate.
- Interact.
- Faint.
- Recover.

Esses estados são estados semânticos do jogo e não necessariamente nomes existentes no PMDCollab.

A engine deverá resolver automaticamente a animação compatível disponível para cada espécie.

Implementar fallback documentado quando uma animação específica não existir.

Não substituir indiscriminadamente todas as animações ausentes pela caminhada.

---

# FASE AUX-03.12 — Movimentação animada dos Pokémon

Garantir animações de caminhada em oito direções, quando suportadas pelos assets.

Requisitos:

- Parado: animação Idle.
- Em movimento: animação Walk.
- Correndo: animação apropriada ou fallback validado.
- Mudança de direção sem tremulação.
- Transições consistentes.
- Escala preservada.
- Sombra alinhada.
- Ponto de origem estável.
- Velocidade de animação coerente com a movimentação.

Não reiniciar a animação a cada frame da simulação.

Não utilizar deslocamento artificial do sprite como substituição de animação de caminhada quando sprites animados estiverem disponíveis.

Evitar animação de caminhada quando a entidade estiver bloqueada por uma colisão e sem deslocamento efetivo.

Aplicar essas regras tanto ao jogador quanto aos Pokémon selvagens, aliados e NPCs.

---

# FASE AUX-03.13 — Prioridades e transições de animação

Criar uma política explícita de prioridade.

Ordem inicial sugerida:

1. Derrota.
2. Reação a estados incapacitantes.
3. Recebimento de dano.
4. Ataque especial.
5. Ataque básico.
6. Esquiva.
7. Interação.
8. Corrida.
9. Caminhada.
10. Idle.

Adaptar a prioridade às regras reais de combate.

Um ataque não poderá ser sobrescrito indevidamente pela animação de caminhada.

Uma animação de derrota não poderá ser interrompida por comandos de movimento.

Definir para cada estado:

- Interrupções permitidas.
- Interrupções proibidas.
- Transições.
- Duração.
- Loop.
- Eventos de início.
- Eventos de impacto.
- Eventos de encerramento.

Garantir que a entidade retorne corretamente ao estado anterior ou ao estado neutro após uma animação temporária.

---

# FASE AUX-03.14 — Animation Timeline

Implementar um sistema de eventos temporais associados às animações.

Uma animação de ataque poderá possuir eventos como:

- Início da preparação.
- Emissão de partículas.
- Reprodução sonora.
- Liberação de projétil.
- Ativação de hitbox.
- Impacto.
- Encerramento da hitbox.
- Recuperação.
- Finalização.

Não aplicar dano imediatamente ao reconhecer o gesto quando a habilidade possui uma janela de preparação.

Sincronizar animações e efeitos com o relógio da simulação.

A renderização deverá acompanhar os eventos de combate sem se tornar a autoridade sobre o cálculo de dano.

Documentar como as durações dos sprites PMDCollab são convertidas para a unidade temporal interna.

---

# FASE AUX-03.15 — Visual Effects Engine

Criar uma engine dedicada aos efeitos visuais.

A engine deverá ser independente do reconhecimento de gestos.

Responsabilidades:

- Carregamento de efeitos.
- Registro.
- Criação.
- Posicionamento.
- Rotação.
- Animação.
- Emissão de partículas.
- Projéteis visuais.
- Rastros.
- Impactos.
- Efeitos persistentes.
- Encerramento.
- Reutilização de objetos.

Criar ou consolidar componentes equivalentes a:

- VfxRegistry.
- VfxFactory.
- VfxPlayer.
- ParticleSystem.
- TrailSystem.
- ImpactEffectSystem.
- ProjectileRenderer.
- StatusEffectRenderer.
- ScreenEffectController.

Adaptar os nomes à arquitetura existente.

Não duplicar sistemas já implementados.

Utilizar object pooling quando houver benefício demonstrável.

---

# FASE AUX-03.16 — Pipeline automático de geração de efeitos

Criar ferramentas em um diretório como:

`tools/vfx-generator/`

O pipeline deverá gerar assets originais em pixel art.

Avaliar utilização de:

- Python.
- Pillow.
- NumPy.
- Canvas.
- Algoritmos procedurais.
- Sistemas de partículas.
- Curvas.
- Ruído procedural.
- Paletas parametrizadas.
- Geração de spritesheets.
- Texture atlases.

Não introduzir dependências desnecessárias.

Os efeitos deverão poder ser regenerados por comandos documentados.

Cada efeito deverá possuir metadados:

- Identificador.
- Categoria elemental.
- Seed.
- Paleta.
- Dimensões.
- Quantidade de frames.
- Duração.
- Ponto de origem.
- Escala.
- Direção.
- Loop.
- Tipo de composição.
- Versão.
- Origem.

Produzir previews estáticos e animados.

Validar visualmente os efeitos gerados.

Não considerar círculos coloridos genéricos ou formas geométricas sem acabamento como efeitos definitivos.

---

# FASE AUX-03.17 — Biblioteca de efeitos elementais

Implementar uma biblioteca extensível.

## Normal

- Impacto físico.
- Investida.
- Poeira.
- Rastro de velocidade.
- Ondas de impacto.

## Grama

- Folhas.
- Cipós.
- Sementes.
- Esporos.
- Brotos.
- Energia vegetal.

## Fogo

- Chamas.
- Faíscas.
- Brasas.
- Projéteis.
- Explosões.
- Fumaça.
- Colunas de fogo.

## Água

- Gotas.
- Jatos.
- Bolhas.
- Ondas.
- Respingos.
- Correntes.

## Elétrico

- Raios.
- Descargas.
- Arcos elétricos.
- Centelhas.
- Esferas elétricas.

## Veneno

- Nuvens.
- Gotas.
- Esporos.
- Projéteis tóxicos estilizados.
- Aura.

## Pedra e Terra

- Fragmentos.
- Poeira.
- Rochas.
- Ondas no solo.
- Impactos.

## Demais categorias

Preparar uma arquitetura expansível para:

- Gelo.
- Voador.
- Psíquico.
- Fantasma.
- Inseto.
- Lutador.
- Dragão.
- Sombrio.
- Aço.
- Fada.

Priorizar efeitos utilizados por habilidades realmente implementadas.

---

# FASE AUX-03.18 — Efeitos específicos de Bulbasaur

## Tackle

- Preparação corporal.
- Investida curta.
- Pequeno rastro.
- Impacto físico.
- Partículas de poeira.
- Reação do alvo.

## Vine Whip

- Animação compatível de ataque.
- Dois cipós estilizados.
- Extensão direcional.
- Curvatura durante o movimento.
- Impacto vegetal.
- Folhas dispersas.
- Retração ou desaparecimento.

## Razor Leaf

- Emissão de folhas.
- Rotação durante o deslocamento.
- Projéteis orientados.
- Rastro discreto.
- Impacto individual.
- Desaparecimento ao atingir alvo ou obstáculo.

## Leech Seed

- Lançamento de semente.
- Impacto.
- Broto ou cipó persistente sobre o alvo.
- Pulsos periódicos.
- Efeito de transferência de energia, quando previsto pela habilidade.
- Encerramento visual.

---

# FASE AUX-03.19 — Efeitos específicos de Charmander

## Scratch

- Animação de ataque.
- Efeito de corte.
- Riscos direcionais.
- Impacto breve.

## Ember

- Pequeno projétil de fogo.
- Núcleo luminoso.
- Brasas.
- Rastro.
- Explosão de impacto.

## Flamethrower

- Preparação.
- Fluxo direcional de chamas.
- Variação de frames.
- Faíscas.
- Fumaça moderada.
- Impacto compatível com a área real do ataque.

## Fire Spin

- Região circular de fogo.
- Rotação de chamas.
- Brasas.
- Indicação visual de duração.
- Encerramento gradual.

---

# FASE AUX-03.20 — Efeitos específicos de Squirtle

## Tackle

- Investida.
- Impacto físico.
- Reação do alvo.

## Water Gun

- Preparação.
- Jato de água.
- Partículas direcionais.
- Respingos.
- Impacto.
- Encerramento.

## Bubble

- Múltiplas bolhas.
- Deslocamentos independentes.
- Variações de tamanho.
- Transparência.
- Estouro no impacto.

## Water Pulse

- Pulso aquático.
- Onda de energia.
- Expansão visual coerente com a área de efeito.
- Respingos.
- Dissipação.

---

# FASE AUX-03.21 — Efeitos específicos de Pikachu

## Quick Attack

- Preparação curta.
- Investida.
- Rastro branco ou amarelado.
- Imagens residuais discretas.
- Impacto físico.

## Thunder Shock

- Descarga curta.
- Arco elétrico.
- Centelhas.
- Reação elétrica no alvo.

## Thunderbolt

- Preparação energética.
- Descarga principal.
- Ramificações.
- Impacto.
- Partículas elétricas.
- Dissipação rápida.

## Electro Ball

- Formação de esfera elétrica.
- Rotação de energia.
- Deslocamento.
- Pequenos arcos.
- Impacto elétrico.

Evitar flashes excessivos e disponibilizar opções para reduzir efeitos luminosos.

---

# FASE AUX-03.22 — Efeitos específicos de Eevee

## Tackle

- Investida curta.
- Impacto.
- Poeira.

## Quick Attack

- Movimento acelerado.
- Rastro.
- Impacto.

## Swift

- Projéteis em formato de estrelas estilizadas.
- Movimento direcional ou trajetória definida.
- Brilho moderado.
- Partículas de impacto.

## Sand Attack

- Lançamento de areia.
- Pequena nuvem de poeira.
- Partículas.
- Indicador temporário sobre o alvo.

Associar o efeito visual ao estado de redução de precisão realmente aplicado.

---

# FASE AUX-03.23 — Efeitos dos Pokémon selvagens

Expandir a biblioteca para os ataques utilizados pelos Pokémon selvagens.

Priorizar:

- String Shot.
- Poison Sting.
- Gust.
- Bite.
- Absorb.
- Acid.
- Wrap.
- Peck.
- Fury Attack.
- Stun Spore.
- Rock Throw.
- Supersonic.
- Lick.
- Night Shade.

Reutilizar componentes, emissores e estratégias existentes.

Não criar uma engine diferente para cada habilidade.

Permitir composição de efeitos utilizando configurações orientadas a dados.

Exemplo:

Uma habilidade poderá combinar:

- Efeito de preparação.
- Animação do atacante.
- Emissor de partículas.
- Projétil.
- Efeito de impacto.
- Efeito persistente.
- Efeito sonoro.

---

# FASE AUX-03.24 — Posicionamento, direção e profundidade dos efeitos

Integrar os efeitos ao sistema de coordenadas do mundo.

Garantir:

- Orientação em oito direções.
- Posicionamento relativo ao atacante.
- Posicionamento no alvo.
- Respeito aos offsets dos sprites.
- Escala consistente.
- Profundidade.
- Oclusão.
- Transformação pela câmera.
- Compatibilidade com zoom.

Os projéteis deverão partir de pontos coerentes com a animação.

Quando os metadados fornecerem pontos de referência úteis, aproveitá-los.

Caso não estejam disponíveis, utilizar pontos de emissão configuráveis por espécie ou estratégia.

Não emitir todos os ataques automaticamente do centro geométrico do sprite.

Corrigir efeitos que aparecem:

- Atrás do atacante indevidamente.
- Deslocados.
- Em direções erradas.
- Fora da hitbox.
- Em coordenadas de tela quando deveriam utilizar coordenadas do mundo.

---

# FASE AUX-03.25 — Sincronização entre efeitos e combate

Garantir correspondência entre:

- Área visual do ataque.
- Alcance lógico.
- Hitbox.
- Hurtbox.
- Trajetória.
- Tempo de impacto.
- Dano.
- Efeitos persistentes.

O jogador não deverá receber dano de uma habilidade visualmente distante sem justificativa definida.

O efeito visual não deverá continuar atingindo alvos após o encerramento lógico da habilidade.

Projéteis visuais deverão acompanhar a simulação real dos projéteis.

Não criar uma trajetória visual independente que contradiga a trajetória utilizada para calcular colisões.

Para ataques em área, mostrar uma indicação de antecipação quando necessário.

---

# FASE AUX-03.26 — Reações visuais dos Pokémon

Implementar feedback visual para:

- Receber dano.
- Esquivar.
- Bloquear, quando aplicável.
- Ser atingido por um projétil.
- Receber cura.
- Sofrer alteração de status.
- Subir de nível.
- Aprender habilidade.
- Derrotar um inimigo.
- Ser derrotado.
- Coletar itens.
- Interagir.

Utilizar animações disponíveis no PMDCollab quando apropriado.

Complementar com:

- Pequeno deslocamento de impacto.
- Flash moderado.
- Indicador de dano.
- Partículas.
- Aura.
- Ícones de status.
- Efeitos sobre o chão.

Não deformar permanentemente os sprites.

Não modificar as imagens originais do repositório de maneira destrutiva.

---

# FASE AUX-03.27 — Feedback de reconhecimento dos gestos durante o jogo

Adicionar feedback imediatamente após o reconhecimento de um gesto.

Exibir no HUD:

- Gesto detectado.
- Representação visual do gesto.
- Comando associado.
- Habilidade utilizada.
- Estado de confirmação.
- Indicador de cooldown.
- Motivo de rejeição, quando aplicável.

Exemplo:

Punho fechado reconhecido → Tackle executado.

Palma aberta reconhecida → Vine Whip executado.

Dois dedos reconhecidos → Esquiva executada.

Diferenciar visualmente:

- Gesto candidato.
- Gesto confirmado.
- Comando executado.
- Comando rejeitado.
- Habilidade indisponível.

Evitar notificações grandes e repetitivas.

Utilizar feedback breve, contextual e não intrusivo.

Permitir configurar sua duração e visibilidade.

---

# FASE AUX-03.28 — Move Dex: manual de habilidades

Criar um catálogo visual das habilidades disponíveis.

Cada habilidade deverá apresentar:

- Nome.
- Tipo.
- Categoria.
- Descrição.
- Dano ou poder.
- Alcance.
- Cooldown.
- Custo.
- Nível necessário.
- Efeitos aplicados.
- Pokémon compatíveis.
- Gesto associado.
- Tecla alternativa.
- Demonstração animada.

Permitir selecionar um Pokémon e visualizar a execução de cada habilidade disponível.

Adicionar uma área de demonstração contendo:

- Pokémon atacante.
- Alvo de treinamento.
- Animação.
- Projétil, quando aplicável.
- Efeito de impacto.
- Indicador de alcance.
- Área de efeito.

Controles:

- Reproduzir.
- Pausar.
- Reiniciar.
- Alterar direção.
- Alterar velocidade.
- Mostrar hitboxes.
- Mostrar pontos de emissão.
- Testar pela webcam.

A demonstração deverá utilizar a engine real de combate e efeitos em um ambiente isolado que não altere a progressão do jogador.

---

# FASE AUX-03.29 — Animation Studio

Criar ou aprimorar uma ferramenta de inspeção de animações.

Disponibilizar:

- Seleção de Pokémon.
- Seleção de forma.
- Seleção de animação.
- Seleção de direção.
- Controle de velocidade.
- Reprodução.
- Pausa.
- Avanço de frame.
- Loop.
- Exibição de spritesheet.
- Exibição de offsets.
- Exibição de sombras.
- Exibição de bounding boxes.
- Pontos de emissão.
- Timeline.
- Eventos associados.

Adicionar comparação entre animações.

Permitir testar transições como:

- Idle → Walk.
- Walk → Attack.
- Attack → Idle.
- Walk → Dodge.
- Attack → Hurt.
- Hurt → Faint.

Identificar automaticamente problemas como animações ausentes, frames inválidos e dimensões inconsistentes.

---

# FASE AUX-03.30 — VFX Studio

Criar uma ferramenta interna para inspecionar os efeitos visuais.

Permitir:

- Selecionar efeito.
- Selecionar categoria elemental.
- Alterar direção.
- Alterar duração.
- Alterar escala.
- Alterar velocidade.
- Alterar quantidade de partículas.
- Alterar paleta.
- Alterar seed.
- Reproduzir.
- Pausar.
- Reiniciar.
- Visualizar frames.
- Inspecionar manifest.
- Testar combinação de efeitos.

Adicionar preview com Pokémon reais importados do PMDCollab.

Permitir simular:

- Atacante parado.
- Atacante em movimento.
- Alvo parado.
- Alvo em movimento.
- Diferentes distâncias.
- Obstáculos.
- Diferentes direções.

A configuração de desenvolvimento não deverá alterar automaticamente as habilidades da versão normal do jogo.

Implementar validação e exportação controlada de configurações.

---

# FASE AUX-03.31 — Modernização da interface

Manter consistência entre:

- Guia do Treinador.
- Gesture Lab.
- Move Dex.
- Animation Studio.
- VFX Studio.
- HUD.
- Configurações.
- Tutorial.

Utilizar uma identidade visual inspirada em jogos de aventura pixel art.

Priorizar:

- Hierarquia visual.
- Ilustrações consistentes.
- Ícones próprios ou bibliotecas adequadas.
- Painéis bem definidos.
- Contraste.
- Tipografia legível.
- Espaçamentos.
- Animações moderadas.
- Navegação clara.
- Feedback interativo.

Evitar aparência excessivamente administrativa nas telas destinadas aos jogadores.

Manter ferramentas técnicas separadas no Observatory ou menu de desenvolvimento.

Garantir responsividade em 1024 × 768, 1280 × 720, 1366 × 768 e 1920 × 1080.

Corrigir cortes e sobreposições do HUD.

Completar traduções PT-BR e EN.

---

# FASE AUX-03.32 — Áudio sincronizado

Associar efeitos sonoros às etapas das habilidades.

Categorias:

- Preparação.
- Ataque.
- Movimento.
- Projétil.
- Impacto.
- Explosão.
- Esquiva.
- Cura.
- Status.
- Derrota.
- Confirmação de gesto.

Utilizar assets originais, gerados proceduralmente ou com licença compatível e origem documentada.

Sincronizar áudio com os eventos temporais da habilidade.

Evitar reprodução duplicada quando uma animação reiniciar ou uma entidade receber atualizações repetidas.

Adicionar controle de volume de efeitos e opção de silenciar feedback sonoro dos gestos.

---

# FASE AUX-03.33 — Configurações gráficas e acessibilidade

Adicionar opções para:

- Qualidade dos efeitos.
- Quantidade máxima de partículas.
- Rastros.
- Sombras.
- Efeitos persistentes.
- Tremor de câmera.
- Flash de impacto.
- Redução de movimento.
- Redução de efeitos luminosos.
- Números de dano.
- Demonstrações animadas.
- Feedback de gestos.
- Exibição de landmarks.
- Preview da webcam.

Criar presets gráficos:

- Baixo.
- Médio.
- Alto.
- Personalizado.

Não alterar regras de combate ao reduzir efeitos gráficos.

Manter indicadores essenciais de perigo mesmo nas configurações mínimas.

---

# FASE AUX-03.34 — Performance

Revisar a execução simultânea de:

- Webcam.
- MediaPipe.
- Reconhecimento de gestos.
- Animações.
- Pokémon selvagens.
- Inteligência artificial.
- Combate.
- Projéteis.
- Partículas.
- Efeitos persistentes.
- Interface Angular.

Investigar:

- Criação excessiva de objetos.
- Spritesheets duplicadas.
- Texturas não liberadas.
- Animações recriadas.
- Listeners duplicados.
- Partículas órfãs.
- Timers acumulados.
- Atualizações excessivas do Angular.
- Filas de inferência.
- Vazamentos de memória.

Utilizar:

- Object pooling quando apropriado.
- Texture atlases.
- Culling.
- Limites configuráveis.
- Reutilização de animações.
- Atualização escalonada.
- Descarte de efeitos fora da câmera quando seguro.
- Separação entre renderização e simulação.

Executar benchmarks com múltiplos Pokémon atacando simultaneamente.

Medir o impacto dos efeitos na latência de reconhecimento dos gestos.

Não declarar metas atingidas sem medições reais.

---

# FASE AUX-03.35 — Observatory e rastreabilidade

Expandir o Observatory.

Registrar métricas de:

- Gestos reconhecidos.
- Gestos rejeitados.
- Comandos emitidos.
- Comandos executados.
- Animações reproduzidas.
- Fallbacks utilizados.
- Frames inválidos.
- Efeitos ativos.
- Partículas ativas.
- Projéteis ativos.
- Texturas carregadas.
- Tempo de renderização.
- FPS.
- Latência de inferência.
- Latência entre gesto e ação.

Associar identificadores de correlação ao fluxo:

Gesto → Comando → Habilidade → Animação → Efeito → Impacto → Dano.

Permitir investigar individualmente por que um gesto reconhecido não resultou em um ataque.

Permitir investigar por que um ataque não apresentou animação ou efeito.

Não armazenar frames da webcam por padrão.

---

# FASE AUX-03.36 — Testes automatizados

Implementar ou ampliar testes unitários, integração, E2E e regressão visual.

## Manual

- Todos os gestos registrados aparecem no manual.
- As informações correspondem à configuração real.
- Alterações de associações são refletidas.
- As traduções estão completas.
- A navegação funciona.
- As demonstrações são carregadas.

## Reconhecimento

- Gestos estáticos.
- Gestos dinâmicos.
- Gestos mantidos.
- Rearme.
- Cooldown.
- Perda de rastreamento.
- Mão incorreta.
- Baixa confiança.
- Conflitos.
- Modo híbrido.

## Animações

- Idle.
- Walk.
- Oito direções, conforme disponibilidade.
- Ataque.
- Dano.
- Esquiva.
- Derrota.
- Transições.
- Prioridades.
- Offsets.
- Sombras.
- Fallbacks.

## Efeitos

- Criação.
- Posicionamento.
- Rotação.
- Duração.
- Impacto.
- Encerramento.
- Reutilização.
- Sincronização.
- Colisão.
- Profundidade.

## Regressão

- A movimentação pela webcam continua funcionando.
- O teclado continua funcionando.
- O modo híbrido continua funcionando.
- Os Pokémon selvagens continuam sendo atualizados.
- A abertura do manual não altera o progresso.
- A abertura do manual não dispara ataques.
- A perda de rastreamento não mantém comandos obsoletos.
- Os efeitos não alteram indevidamente o cálculo de dano.

Utilizar fixtures de landmarks para os testes automatizados.

Separar resultados simulados de validações com webcam física.

---

# FASE AUX-03.37 — Validação visual obrigatória

Gerar evidências visuais de:

- Menu do Guia do Treinador.
- Catálogo de gestos.
- Detalhes de cada gesto.
- Demonstrações.
- Área de treinamento.
- Move Dex.
- Animation Studio.
- VFX Studio.
- HUD de combate.
- Cada Pokémon inicial caminhando.
- Cada Pokémon inicial atacando.
- Pokémon selvagens atacando.
- Efeitos de cada habilidade inicial.
- Reações ao dano.
- Derrota.
- Efeitos de status.

Quando possível, gerar GIFs ou gravações curtas das animações e efeitos sem registrar imagens pessoais da webcam.

Inspecionar os resultados visualmente.

Não considerar uma animação aprovada somente porque existe um arquivo PNG ou porque o teste de carregamento passou.

Criar uma galeria de efeitos e animações em:

`docs/assets/previews/`

Organizar os arquivos por espécie, habilidade e categoria.

---

# FASE AUX-03.38 — Documentação final

Produzir:

- `docs/reports/AUX-03-final-report.md`
- `docs/reports/AUX-03-gesture-manual-report.md`
- `docs/reports/AUX-03-gesture-coverage-report.md`
- `docs/reports/AUX-03-animation-coverage-report.md`
- `docs/reports/AUX-03-animation-engine-report.md`
- `docs/reports/AUX-03-vfx-engine-report.md`
- `docs/reports/AUX-03-vfx-generation-report.md`
- `docs/reports/AUX-03-move-coverage-report.md`
- `docs/reports/AUX-03-visual-quality-report.md`
- `docs/reports/AUX-03-performance-report.md`
- `docs/reports/AUX-03-regression-report.md`
- `docs/reports/AUX-03-functional-validation-matrix.md`
- `docs/reports/AUX-03-manual-hardware-validation.md`

Criar ou atualizar SPECs para:

- Gesture Registry.
- Guia do Treinador.
- Gesture Demonstrations.
- Gesture Practice.
- Animation Engine.
- Animation Timeline.
- Visual Effects Engine.
- VFX Asset Generator.
- Move Dex.
- Animation Studio.
- VFX Studio.
- Accessibility.
- Combat Feedback.

Atualizar ADRs, ROADMAP.md, CHANGELOG.md, AGENTS.md e regras em `.agents`.

Documentar como adicionar:

- Um novo gesto.
- Uma nova demonstração.
- Um novo Pokémon.
- Uma nova animação.
- Um novo efeito.
- Uma nova habilidade.
- Uma associação entre gesto e habilidade.

---

# 3. Critérios globais de aceite

A etapa somente deverá ser considerada concluída quando:

- O manual estiver disponível dentro do jogo.
- Todos os gestos solicitados estiverem documentados.
- As demonstrações visuais forem coerentes.
- As associações refletirem os controles reais.
- O jogador conseguir praticar os gestos.
- O reconhecimento utilizar o pipeline real.
- Os Pokémon possuírem animações durante a movimentação.
- As animações de combate estiverem integradas.
- Os efeitos visuais forem específicos das habilidades.
- Os cinco Pokémon iniciais possuírem ataques visualmente distintos.
- Os Pokémon selvagens utilizarem animações e efeitos.
- Os efeitos estiverem sincronizados com as hitboxes.
- Os projéteis estiverem sincronizados com a simulação.
- Existirem feedbacks de dano, impacto e derrota.
- O HUD indicar gestos e habilidades executadas.
- O Move Dex demonstrar habilidades reais.
- O Animation Studio permitir inspeção.
- O VFX Studio permitir inspeção.
- A movimentação pela webcam não sofrer regressões.
- A aplicação continuar funcional sem conexão após provisionamento.
- A documentação estiver atualizada.
- Os resultados dos testes forem apresentados com evidências.

Caso alguma validação dependa de webcam física indisponível para o agente, registrar explicitamente como pendência de validação manual.

---

# 4. Estratégia de execução

Priorizar inicialmente uma experiência vertical completa utilizando Bulbasaur.

Fluxo obrigatório:

1. Abrir o Guia do Treinador.
2. Consultar o gesto de punho fechado.
3. Visualizar sua demonstração.
4. Praticar o gesto pela webcam.
5. Executar Tackle contra um alvo.
6. Visualizar a animação do Pokémon.
7. Visualizar o efeito de impacto.
8. Confirmar a aplicação de dano.
9. Consultar o gesto de palma aberta.
10. Executar Vine Whip.
11. Visualizar a extensão dos cipós.
12. Confirmar o impacto e dano.
13. Executar esquiva.
14. Retornar à exploração.
15. Repetir o fluxo contra um Pokémon selvagem.

Somente após validar essa experiência, expandir para os demais Pokémon, habilidades e efeitos.

---

# 5. Instrução final

Não se limite a recomendar alterações, gerar documentação ou criar estruturas vazias.

Implemente todas as funcionalidades aplicáveis, aproveitando o código existente.

Execute os testes, inspecione as animações, valide visualmente os efeitos produzidos e corrija os problemas encontrados.

Preserve a movimentação pela webcam já validada pelo usuário.

Não invente resultados de reconhecimento, animação, desempenho ou combate.

Ao finalizar, apresente:

- Gestos disponíveis.
- Cobertura do manual.
- Pokémon disponíveis.
- Animações disponíveis.
- Habilidades implementadas.
- Efeitos visuais implementados.
- Ferramentas criadas.
- Testes executados.
- Métricas medidas.
- Evidências visuais.
- Limitações.
- Pendências.
- Instruções para validação com webcam física.

O resultado esperado é transformar o PokéMotion em uma experiência Pokémon com controles compreensíveis, animações naturais, combate visualmente expressivo e ferramentas reutilizáveis para expansão automática de espécies, habilidades e gestos.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T10:33:46-03:00.
</ADDITIONAL_METADATA>
