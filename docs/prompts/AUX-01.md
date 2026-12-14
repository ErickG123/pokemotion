# AUX-01 — PokéMotion: Auditoria Funcional, Evolução Visual e Integração da Visão Computacional

## 1. Contexto

O PokéMotion é um jogo desktop/web de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, utilizando Angular, TypeScript, Phaser, Tauri, Rust, MediaPipe, PMDCollab/SpriteCollab e PokéAPI.

O principal diferencial do projeto é permitir que o jogador controle seu Pokémon através dos movimentos das mãos capturados pela webcam convencional do notebook.

A implementação atual apresenta características de um protótipo técnico. Existem funcionalidades iniciais de seleção de Pokémon, renderização, configurações e captura da câmera, mas precisamos aprimorar a qualidade visual e validar a integração funcional dos componentes.

Não recrie o projeto do zero.

Analise todas as implementações existentes, preserve funcionalidades válidas e realize melhorias incrementais.

Execute todas as etapas deste prompt, respeitando as dependências entre elas.

---

## 2. Regras obrigatórias

- Ler integralmente AGENTS.md, SPECs, ADRs, relatórios anteriores e regras em `.agents`.
- Identificar quais fases EXP foram efetivamente concluídas.
- Não considerar uma funcionalidade concluída somente pela existência de código ou documentação.
- Manter Angular feature-based, Signals e Zoneless.
- Não adicionar HTML ou SCSS inline em arquivos TypeScript.
- Manter interfaces e tipos de domínio em arquivos `.model.ts`.
- Extrair funções genéricas para módulos auxiliares quando apropriado.
- Preservar a separação entre visão computacional, engine de input, domínio Pokémon e engine do jogo.
- Não acoplar Phaser diretamente ao MediaPipe.
- Manter Rust organizado por responsabilidade.
- Preservar internacionalização PT-BR e EN.
- Não utilizar emojis como ícones da interface.
- Não introduzir dependências desnecessárias.
- Não substituir funcionalidades reais por mocks em produção.
- Não inventar resultados de testes, métricas ou validações.
- Documentar todas as alterações realizadas.

---

# FASE AUX-01.00 — Auditoria inicial

Mapear integralmente o estado atual do projeto.

Auditar:

- Estrutura Angular.
- Engine Phaser.
- Integração Tauri.
- Importador PMDCollab.
- Processamento de spritesheets.
- Catálogo Pokémon.
- Animações.
- Sistema de câmera do jogo.
- Captura da webcam.
- MediaPipe.
- WASM e modelos locais.
- Reconhecimento de gestos.
- Calibração.
- Engine de input.
- Configurações.
- Persistência.
- Testes existentes.

Classificar cada funcionalidade como:

- Implementada e validada.
- Implementada parcialmente.
- Implementada sem evidência de validação.
- Protótipo técnico.
- Não implementada.
- Implementada com problemas.

Investigar funcionalidades que possam existir somente em telas de diagnóstico.

Verificar especialmente se o modo de entrada configurado como webcam é efetivamente utilizado pela cena de exploração.

Entregar:

- `docs/reports/AUX-01-baseline-report.md`
- `docs/reports/AUX-01-functional-inventory.md`
- `docs/reports/AUX-01-implementation-plan.md`

---

# FASE AUX-01.01 — Correção da engine de sprites

## Problema

Na seleção de Pokémon, estão sendo apresentadas spritesheets completas em vez de personagens individuais.

## Objetivos

Revisar integralmente o pipeline de importação, processamento, armazenamento e renderização dos sprites do PMDCollab.

Utilizar como fonte:

https://github.com/PMDCollab/SpriteCollab

https://sprites.pmdcollab.org/

## Requisitos

Interpretar corretamente, conforme os formatos disponíveis no repositório:

- AnimData.xml.
- FrameWidth.
- FrameHeight.
- Durações dos frames.
- Nomes e índices das animações.
- Referências entre animações.
- Direções.
- Offsets.
- Sombras.
- Formas alternativas.
- Sprites shiny.
- Créditos dos colaboradores.

Validar os formatos com amostras reais de diferentes espécies.

Não assumir que todas as espécies possuem dimensões, quantidade de frames ou animações iguais.

Implementar um serviço compartilhado de resolução de animações.

Suportar, quando disponíveis:

- Idle.
- Walk.
- Attack.
- Hurt.
- Sleep.
- Faint.
- Special.
- Outras animações existentes nos metadados.

Criar regras explícitas de fallback para animações indisponíveis.

Corrigir:

- Spritesheets exibidas integralmente.
- Frames incorretos.
- Direções invertidas.
- Tremulação entre frames.
- Offsets inconsistentes.
- Sombras deslocadas.
- Mudanças indevidas de tamanho.
- Animações que reiniciam a cada atualização.
- Recortes de sprites.
- Interpolação que prejudique pixel art.

Implementar renderização nearest-neighbor.

A escala visual deve ser independente das dimensões físicas utilizadas para colisão.

Criar testes para Bulbasaur, Charmander, Squirtle, Pikachu e Eevee.

Adicionar testes para espécies com spritesheets maiores, menores ou estruturalmente diferentes.

## Sprite Inspector

Criar uma ferramenta de diagnóstico que permita:

- Selecionar espécie.
- Selecionar animação.
- Selecionar direção.
- Reproduzir animação.
- Pausar.
- Avançar frames.
- Alterar velocidade de reprodução.
- Visualizar spritesheet original.
- Visualizar frame processado.
- Visualizar bounding box.
- Visualizar ponto de origem.
- Visualizar sombra.
- Inspecionar metadados.

Essa ferramenta deverá permanecer acessível pelo módulo de desenvolvimento ou Observatory.

## Critérios de aceite

- Nenhum card da seleção apresenta a spritesheet completa.
- Todos os Pokémon iniciais possuem preview individual válido.
- O Pokémon mantém ancoragem consistente durante animações.
- As sombras permanecem alinhadas com o chão.
- As oito direções são renderizadas corretamente quando disponíveis.
- Não existem downloads repetitivos desnecessários.

---

# FASE AUX-01.02 — Redesign da seleção de Pokémon

Substituir a aparência de catálogo administrativo por uma tela de seleção de personagem com identidade visual de jogo.

## Requisitos

Cada card deverá apresentar:

- Pokémon individual animado.
- Nome localizado.
- Número da Pokédex.
- Tipos elementais.
- Nível inicial.
- Vida.
- Ataque.
- Defesa.
- Velocidade.
- Habilidades iniciais.
- Características de jogabilidade.

Separar atributos originais provenientes da PokéAPI dos atributos balanceados para o jogo.

O Pokémon selecionado deverá possuir um painel de detalhes.

Adicionar:

- Retrato do Pokémon, quando disponível.
- Preview ampliado.
- Animação idle.
- Demonstração de caminhada.
- Descrição do estilo de combate.
- Informações das habilidades.
- Indicadores elementais.
- Botão de confirmação.
- Navegação por teclado.
- Busca e filtros localizados.

Utilizar cores elementais com moderação.

O cenário visual poderá mudar de acordo com o tipo do Pokémon selecionado.

Não utilizar a spritesheet completa como imagem de apresentação.

Garantir responsividade e acessibilidade.

---

# FASE AUX-01.03 — Identidade visual e design system

Definir uma identidade visual própria para o PokéMotion.

Referência artística: jogos 2D da série Pokémon Mystery Dungeon, sem copiar diretamente suas interfaces proprietárias.

## Direção artística

- Pixel art.
- Ambiente natural.
- Elementos de aventura e exploração.
- Paleta verde, marrom, bege e azul.
- Painéis com profundidade visual.
- Bordas bem definidas.
- Texturas discretas.
- Estados de foco e seleção.
- Tipografia legível.
- Ícones consistentes.

Separar a linguagem visual do jogo da linguagem visual das ferramentas técnicas.

As áreas de exploração, seleção e menu principal devem parecer parte de um jogo.

As áreas de Observatory, logs e treinamento podem possuir uma linguagem visual mais técnica.

Criar tokens para:

- Cores.
- Espaçamentos.
- Bordas.
- Sombras.
- Tipografia.
- Animações.
- Estados interativos.
- Camadas.
- Tipos elementais.
- Alertas.

Revisar todas as telas existentes.

Eliminar:

- Excesso de aparência administrativa.
- Áreas vazias desnecessárias.
- Cards desproporcionais.
- Botões inconsistentes.
- Textos cortados.
- Problemas de alinhamento.
- Scroll horizontal involuntário.
- Mistura de idiomas.

---

# FASE AUX-01.04 — Pipeline de geração automática de cenários

## Objetivo

Substituir o cenário de grid e obstáculos retangulares por um ambiente natural em pixel art.

Não depender da criação manual de centenas de imagens.

Implementar ferramentas automatizadas para geração de assets originais do cenário.

## Assets

Gerar conjuntos reutilizáveis de:

- Grama.
- Grama alta.
- Terra.
- Caminhos.
- Areia.
- Água.
- Margens de rios.
- Árvores.
- Arbustos.
- Flores.
- Pedras.
- Troncos.
- Cogumelos.
- Vegetação.
- Cercas.
- Pontes.
- Rochas.
- Paredes de cavernas.
- Decorações ambientais.

Utilizar scripts reproduzíveis de geração procedural e pixel art, com seeds, regras de composição e paletas compartilhadas.

Avaliar a utilização de Wave Function Collapse, autotiling, ruído procedural e algoritmos de distribuição conforme a necessidade.

Não introduzir complexidade sem benefício demonstrável.

## Requisitos técnicos

- Tiles de dimensões consistentes.
- Variações visuais.
- Bordas e transições.
- Autotiling.
- Assets transparentes quando necessário.
- Texture atlases.
- Manifests.
- Seeds reproduzíveis.
- Controle de versões.
- Registro de origem.
- Visualização de cobertura.

Criar ferramenta de preview dos tilesets.

Validar visualmente os resultados produzidos.

Não considerar um conjunto de quadrados coloridos como cenário final.

---

# FASE AUX-01.05 — Primeiro mapa jogável

Criar ou aprimorar um mapa inicial chamado Floresta Verdejante.

O mapa deverá funcionar como ambiente inicial de exploração e tutorial.

## Elementos

- Clareira inicial.
- Caminhos naturais.
- Árvores com variações.
- Arbustos.
- Grama alta.
- Pequeno lago ou rio.
- Ponte.
- Rochas.
- Flores.
- Áreas de exploração.
- Pontos de interesse.
- Limites naturais.
- Regiões de spawn, se o sistema de encontros já existir.

Utilizar tilemaps e camadas independentes.

## Camadas mínimas

1. Terreno base.
2. Variações de terreno.
3. Caminhos.
4. Água.
5. Decoração inferior.
6. Sombras.
7. Entidades.
8. Decoração superior.
9. Copas e elementos de oclusão.
10. Efeitos ambientais.

Implementar ordenação de profundidade baseada na posição dos pés das entidades.

O jogador deverá aparecer corretamente à frente ou atrás das árvores conforme sua posição.

A água deverá ser animada através de frames ou alterações de textura, sem redimensionamento ou oscilação da geometria.

Não utilizar formas geométricas genéricas como representação final dos obstáculos.

O grid de colisões deverá existir somente como ferramenta de debug.

---

# FASE AUX-01.06 — Câmera, escala e colisões

Revisar a câmera do Phaser.

## Requisitos

- Follow suave do jogador.
- Zoom configurável.
- Limites adequados ao mapa.
- Redimensionamento responsivo.
- Preservação da proporção.
- Pixel art nítida.
- Ausência de deformações.
- Ausência de espaços vazios indevidos.
- Coordenadas consistentes.

Avaliar resolução lógica e escala inteira sempre que possível.

Definir uma escala de referência para árvores, personagens, pedras e demais elementos.

O Pokémon deverá possuir tamanho visual suficiente para que suas animações sejam reconhecíveis.

Não alterar a escala de cada espécie arbitrariamente.

## Colisões

Separar:

- Sprite visual.
- Corpo físico.
- Ponto de origem.
- Posição dos pés.
- Área de interação.
- Hitbox de ataque.
- Hurtbox.

A colisão das árvores deve considerar principalmente sua base, não toda a extensão da copa.

Implementar:

- Deslizamento ao longo dos obstáculos.
- Normalização do movimento diagonal.
- Prevenção de atravessamento.
- Limites do mapa.
- Visualização opcional de colisões.

Testar movimentação em oito direções.

---

# FASE AUX-01.07 — Auditoria completa da webcam

A webcam já apresenta preview em uma tela de testes, mas precisamos garantir que a captura seja efetivamente utilizada durante o jogo.

Mapear o fluxo:

Webcam → Captura → MediaPipe → Landmarks → Gestos → Input Engine → Pokémon.

Identificar todos os pontos em que o fluxo pode ser interrompido.

## Implementar ou validar

- Permissão de acesso.
- Seleção de dispositivo.
- Inicialização.
- Carregamento de modelos.
- Carregamento WASM.
- Processamento de frames.
- Detecção de mãos.
- Handedness.
- Confiança.
- Rastreamento temporal.
- Reconexão.
- Encerramento correto.
- Liberação de recursos.

Os modelos devem funcionar localmente após o provisionamento inicial.

Validar execução tanto no navegador quanto no aplicativo Tauri.

Não presumir que uma webcam funcionando no Chrome garante funcionamento no WebView do Tauri.

Caso exista limitação de ambiente, documentar evidências e alternativas.

## Estados explícitos

- Desativada.
- Aguardando permissão.
- Inicializando.
- Carregando modelo.
- Pronta.
- Rastreando.
- Nenhuma mão detectada.
- Baixa confiança.
- Erro.
- Desconectada.

Não capturar áudio.

Não armazenar ou transmitir frames por padrão.

---

# FASE AUX-01.08 — Rastreamento visual das mãos

Implementar ou corrigir o overlay de landmarks da visão computacional.

Exibir, quando disponível:

- Pontos anatômicos das mãos.
- Conexões entre os pontos.
- Identificação da mão.
- Centro da palma.
- Posição relativa.
- Confiança.
- Gesto reconhecido.
- Direção calculada.
- Zona neutra.
- Vetor de movimento.

Utilizar coordenadas consistentes entre imagem, landmarks e overlay.

Corrigir problemas de espelhamento.

Garantir que o modo de espelhamento visual não inverta incorretamente os comandos do jogador.

Não utilizar a ordem das mãos retornadas pelo detector como identidade permanente.

Implementar estabilização temporal e tratamento de troca de identidade.

Criar opções para:

- Exibir webcam.
- Exibir somente landmarks.
- Ocultar preview.
- Ativar informações de diagnóstico.

O rastreamento deverá continuar funcionando quando o preview estiver oculto, desde que a câmera permaneça autorizada e ativa.

---

# FASE AUX-01.09 — Joystick virtual pela webcam

## Objetivo principal

Permitir que o jogador controle o Pokémon sentado em frente ao notebook.

Não exigir movimentos amplos.

Implementar joystick virtual baseado na posição da mão de movimentação em relação a uma posição neutra calibrada.

## Processamento

- Normalização de coordenadas.
- Dead zone configurável.
- Suavização.
- Histerese.
- Quantização em oito direções.
- Magnitude proporcional de movimento.
- Limitação de velocidade.
- Controle de jitter.
- Detecção de perda de rastreamento.
- Timeout de comandos antigos.

Avaliar filtros como EMA e One Euro Filter.

Escolher a abordagem com base em testes e métricas.

## Comportamento

- Mão para cima: norte.
- Mão para baixo: sul.
- Mão para esquerda: oeste.
- Mão para direita: leste.
- Movimentos diagonais: direções diagonais.
- Mão na posição neutra: parada.
- Mão fora do campo de visão: parada segura.

O jogador deve poder escolher a mão dominante.

Adicionar modo de uma mão.

Não permitir que o Pokémon continue andando indefinidamente após a perda de rastreamento.

## Indicador visual

Criar joystick de diagnóstico mostrando:

- Centro calibrado.
- Dead zone.
- Posição atual.
- Vetor de movimento.
- Direção.
- Intensidade.

---

# FASE AUX-01.10 — Gestos de combate e interação

Implementar ou revisar os contratos de comandos.

Gestos iniciais propostos:

- Punho fechado: ataque básico.
- Palma aberta: habilidade especial.
- Pinça: interação.
- Movimento lateral rápido: esquiva.
- Polegar levantado: confirmação.
- Gesto de paz: alternar habilidade.

Os gestos deverão ser configuráveis.

Não presumir que todos os gestos existem nativamente no classificador utilizado.

Implementar classificadores auxiliares baseados em landmarks e análise temporal quando necessário.

Separar gestos estáticos de movimentos dinâmicos.

Implementar:

- Confiança mínima.
- Debounce.
- Cooldown.
- Ativação por transição.
- Liberação do gesto.
- Priorização.
- Prevenção de comandos duplicados.

Um gesto mantido não poderá disparar ataques a cada frame.

Se o sistema de combate ainda não estiver implementado, criar ou validar os contratos de integração e testes de comandos, sem apresentar ataques fictícios como funcionalidades prontas.

---

# FASE AUX-01.11 — Wizard de calibração

Transformar a calibração em um tutorial integrado à experiência de jogo.

Etapas:

1. Autorizar câmera.
2. Selecionar dispositivo.
3. Validar iluminação.
4. Detectar as mãos.
5. Selecionar mão dominante.
6. Definir posição neutra.
7. Calibrar amplitude.
8. Testar oito direções.
9. Testar gestos.
10. Validar comandos.
11. Salvar perfil.
12. Iniciar exploração.

Exibir feedback visual para cada etapa.

Não permitir conclusão silenciosa quando requisitos essenciais falharem.

Adicionar opção de pular a calibração para jogar com teclado.

Permitir recalibração durante o jogo.

Persistir perfis de calibração.

Não persistir imagens da webcam sem consentimento específico.

---

# FASE AUX-01.12 — Integração com a exploração

Garantir que o jogo respeite efetivamente o modo configurado.

## Modos

### Teclado

Utiliza teclado e mouse.

Não exige ativação da webcam.

### Webcam

Utiliza o motor de visão computacional como entrada principal.

Deve informar claramente quando a câmera precisa ser autorizada ou calibrada.

### Híbrido

Utiliza webcam e teclado através de regras explícitas de arbitragem.

Não combinar vetores de maneira que cause movimentação acelerada ou contraditória.

## Requisitos

- Alternar modos durante o jogo.
- Persistir preferências.
- Mostrar fonte de entrada efetivamente utilizada.
- Identificar diferença entre modo preferencial e modo ativo.
- Pausar comandos durante menus.
- Limpar estados ao trocar de modo.
- Interromper comandos quando a janela perde foco, conforme configuração.
- Evitar callbacks e listeners duplicados.

Separar estados de configuração, disponibilidade e execução.

Não retornar silenciosamente ao teclado quando a webcam falhar.

Informar o motivo da indisponibilidade e oferecer alternativas.

---

# FASE AUX-01.13 — HUD de exploração

Substituir o HUD técnico atual por uma interface de jogo.

## Região superior esquerda

- Retrato.
- Nome do Pokémon.
- Nível.
- HP.
- Experiência.
- Energia, se implementada.

## Região superior direita

- Minimapa, se disponível.
- Nome da região.
- Objetivo atual.
- Botão de pausa.

## Região inferior central

- Habilidades equipadas.
- Cooldowns.
- Ataque básico.
- Habilidade especial.
- Esquiva.
- Interação.
- Indicadores dos gestos associados.

## Região inferior lateral

- Preview opcional da webcam.
- Estado da captura.
- Estado de rastreamento.
- Gesto reconhecido.
- Indicador de confiança.

Permitir redimensionar, recolher ou ocultar o preview.

Informações técnicas como coordenadas, FPS detalhado, vetores e hitboxes devem permanecer em um modo de debug separado.

Não apresentar sistemas indisponíveis como se fossem funcionais.

---

# FASE AUX-01.14 — Menu, configurações e usabilidade

Revisar integralmente:

- Menu principal.
- Seleção de Pokémon.
- Configurações.
- Tutorial.
- Pausa.
- Exploração.
- Ferramentas de desenvolvimento.

Organizar configurações em categorias:

- Geral.
- Gráficos.
- Áudio.
- Controles.
- Webcam.
- Calibração.
- Acessibilidade.
- Dados locais.
- Desenvolvimento.

Adicionar conforme a disponibilidade real:

- Resolução.
- Tela cheia.
- Zoom.
- Qualidade visual.
- Limite de FPS.
- Volume.
- Sensibilidade.
- Dead zone.
- Mão dominante.
- Espelhamento.
- Seleção de câmera.
- Qualidade da captura.
- Preview da webcam.
- Exibição dos landmarks.
- Redução de animações.
- Alto contraste.
- Restaurar padrões.

Completar traduções PT-BR e EN.

Garantir funcionamento em diferentes resoluções, incluindo:

- 1024 × 768.
- 1280 × 720.
- 1366 × 768.
- 1920 × 1080.

---

# FASE AUX-01.15 — Observatory e diagnóstico

Criar ou aprimorar a área de monitoramento.

Registrar métricas reais:

- FPS da câmera.
- FPS do jogo.
- Frequência de inferência.
- Latência de inferência.
- Latência dos comandos.
- Frames descartados.
- Mãos detectadas.
- Perdas de rastreamento.
- Gestos reconhecidos.
- Comandos executados.
- Comandos rejeitados.
- Mudanças de modo de entrada.
- Erros de carregamento.
- Consumo de memória, quando mensurável.

Apresentar percentis de latência quando houver amostragem suficiente.

Não utilizar valores fixos ou fictícios em produção.

Criar uma linha do tempo de eventos:

- Câmera inicializada.
- Modelo carregado.
- Mão detectada.
- Gesto reconhecido.
- Comando emitido.
- Comando recebido pelo jogo.
- Comando descartado.
- Rastreamento perdido.
- Jogador interrompido.

Permitir exportar diagnósticos sem imagens da webcam.

---

# FASE AUX-01.16 — Performance

Revisar o pipeline completo.

Investigar:

- Inferência bloqueando a interface.
- Processamento duplicado de frames.
- Filas acumuladas.
- Atualizações excessivas de Signals.
- Eventos duplicados.
- Texturas duplicadas.
- Animações recriadas.
- Vazamentos de memória.
- Ciclo de vida das cenas.
- Workers não encerrados.
- Streams não liberados.

Avaliar Web Workers para processamento da visão computacional, considerando compatibilidade real com navegador, MediaPipe e Tauri.

Priorizar o frame mais recente em vez de acumular frames antigos.

Manter a frequência de inferência desacoplada da renderização.

Metas iniciais, sujeitas ao hardware:

- Jogo próximo de 60 FPS.
- Captura próxima de 30 FPS.
- Inferência estável e ajustável.
- Baixa latência perceptível.
- Ausência de travamentos prolongados.
- Movimentação responsiva.

Registrar resultados efetivamente medidos.

Não declarar metas atingidas sem evidências.

---

# FASE AUX-01.17 — Testes e validação visual

Implementar ou ampliar:

- Testes Vitest.
- Testes Playwright.
- Testes Rust.
- Testes de contratos.
- Testes de integração.
- Testes de regressão visual.

## Cenários obrigatórios

- Selecionar cada Pokémon inicial.
- Visualizar animações individuais.
- Movimentar nas oito direções.
- Verificar colisões.
- Verificar profundidade das entidades.
- Alterar resolução.
- Alternar modo de entrada.
- Ativar e desativar câmera.
- Simular câmera indisponível.
- Simular perda de rastreamento.
- Simular baixa confiança.
- Validar espelhamento.
- Recalibrar.
- Pausar durante movimentação.
- Retornar ao menu.
- Reiniciar exploração.
- Restaurar configurações.

Utilizar fixtures de landmarks e adaptadores simulados exclusivamente para testes automatizados.

Separar resultados simulados de resultados obtidos com webcam física.

Criar screenshots das telas antes e depois das alterações, sem capturar imagens pessoais desnecessárias.

Validar visualmente os screenshots produzidos.

---

# FASE AUX-01.18 — Documentação e auditoria final

Produzir:

- `docs/reports/AUX-01-final-report.md`
- `docs/reports/AUX-01-visual-quality-report.md`
- `docs/reports/AUX-01-sprite-animation-report.md`
- `docs/reports/AUX-01-camera-integration-report.md`
- `docs/reports/AUX-01-gesture-validation-report.md`
- `docs/reports/AUX-01-performance-report.md`
- `docs/reports/AUX-01-functional-validation-matrix.md`
- `docs/reports/AUX-01-regression-report.md`
- `docs/reports/AUX-01-manual-hardware-validation.md`

Atualizar SPECs, ADRs, AGENTS.md, regras, skills, ROADMAP.md e CHANGELOG.md quando necessário.

Registrar:

- Alterações arquiteturais.
- Problemas encontrados.
- Soluções implementadas.
- Resultados dos testes.
- Métricas medidas.
- Limitações.
- Pendências.
- Dependências entre fases.
- Evidências visuais.
- Instruções de execução.

## Critérios globais de aceite

- Seleção de Pokémon com sprites individuais animados.
- Personagens com escala e sombras corretas.
- Cenário natural em pixel art.
- Câmera do jogo responsiva.
- Colisões coerentes.
- Interface com identidade visual de jogo.
- Preview da webcam integrado à exploração.
- Landmarks corretamente representados.
- Calibração funcional.
- Joystick virtual integrado à movimentação.
- Perda de rastreamento interrompendo comandos.
- Configurações respeitadas.
- Modo híbrido consistente.
- Diagnóstico baseado em métricas reais.
- Ausência de regressões críticas.

## Instrução final

Não se limite a recomendar alterações.

Implemente as melhorias, execute os testes, inspecione visualmente as telas, corrija os problemas encontrados e produza os relatórios.

Não declare como concluída uma validação que dependa de webcam física caso o ambiente do agente não permita executá-la.

Ao finalizar, apresente uma matriz consolidada das funcionalidades, evidências, problemas resolvidos, limitações e pendências.

O resultado esperado é evoluir o PokéMotion de um protótipo técnico para uma base de jogo de exploração Pokémon visualmente consistente, com controle por visão computacional funcional e arquitetura preparada para as próximas fases.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T09:59:11-03:00.
</ADDITIONAL_METADATA>
