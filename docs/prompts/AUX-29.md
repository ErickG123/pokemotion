# AUX-29 — PokéMotion 3D: Game UI/UX, Immersive HUD & Interface Overhaul

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon tridimensional, inspirado em Pokémon Mystery Dungeon, com combate em tempo real e controles por visão computacional.

O projeto utiliza Angular, TypeScript, Three.js, Rapier, MediaPipe, Web Workers, Tauri, Rust, SQLite, PokéAPI e Pokémon 3D API.

As fases anteriores estabeleceram ou especificaram funcionalidades relacionadas a exploração, combate, evolução, progressão, inteligência artificial, geração procedural, equipes, inventário, missões, efeitos especiais e ferramentas de desenvolvimento.

Com o crescimento dessas funcionalidades, a interface passou a apresentar excesso de informações, layouts pouco organizados e elementos técnicos misturados às informações necessárias durante o gameplay.

A interface atual precisa deixar de parecer uma aplicação administrativa ou ferramenta de desenvolvimento e passar a transmitir a experiência de um jogo.

O objetivo desta etapa é realizar uma reformulação visual e estrutural completa da experiência do jogador.

Executar exclusivamente na branch:

`experiment/3d-engine`

Preservar a versão original em Phaser.

---

## 2. Objetivos principais

- Modernizar completamente a identidade visual do jogo.
- Reorganizar a HUD.
- Reduzir a poluição visual.
- Priorizar a visualização do mundo tridimensional.
- Reformular o menu principal.
- Reformular a seleção de Pokémon.
- Reformular menus de pausa.
- Reorganizar inventário, missões, equipe e progressão.
- Melhorar a apresentação das habilidades.
- Organizar configurações.
- Aprimorar notificações e feedbacks.
- Melhorar a usabilidade dos controles por webcam.
- Separar interfaces de desenvolvimento das interfaces de jogador.
- Criar um design system próprio para o PokéMotion.
- Garantir consistência visual e responsividade.

Não realizar alterações nas regras de combate, progressão, física ou reconhecimento de gestos apenas para facilitar a reformulação visual.

---

## 3. Regras arquiteturais

Antes de iniciar:

- Ler AGENTS.md.
- Ler regras e skills em `.agents`.
- Revisar SPECs, ADRs e relatórios anteriores.
- Inspecionar a branch atual.
- Mapear todas as telas, componentes e layouts existentes.
- Identificar funcionalidades já implementadas.
- Identificar componentes duplicados.
- Executar o jogo e capturar sua interface atual.

Manter:

- Angular feature-based.
- Signals e Zoneless.
- TypeScript estrito.
- HTML, SCSS e TypeScript separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Internacionalização PT-BR e EN.
- SDD.
- ESLint, Prettier, Vitest e Playwright.
- Conventional Commits.
- Three.js como renderer.
- Compatibilidade Web e Tauri.

Não introduzir um novo framework frontend.

Não adicionar bibliotecas de interface desnecessárias.

Reutilizar componentes existentes quando estiverem adequados à nova direção artística.

Não utilizar emojis como substitutos definitivos de ícones.

Não criar funcionalidades fictícias para preencher espaços da interface.

---

# ETAPA A — AUDITORIA E DIREÇÃO ARTÍSTICA

## FASE AUX-29.00 — Auditoria completa da interface

Mapear todas as interfaces acessíveis.

Investigar:

- Menu principal.
- Novo jogo.
- Seleção de Pokémon.
- Seleção de save.
- Carregamento.
- HUD de exploração.
- HUD de combate.
- Menu de pausa.
- Inventário.
- Equipe.
- Companheiros.
- Perfil Pokémon.
- Golpes.
- Evolução.
- Pokédex.
- Missões.
- Mapa.
- Configurações.
- Calibração da webcam.
- Guia de gestos.
- Tutoriais.
- Diálogos.
- Notificações.
- Tela de derrota.
- Tela de recompensas.
- Observatory.
- Studios.
- Ferramentas de diagnóstico.

Para cada interface, registrar:

- Finalidade.
- Público.
- Informações apresentadas.
- Hierarquia visual.
- Componentes.
- Problemas de alinhamento.
- Problemas de espaçamento.
- Problemas de responsividade.
- Informações redundantes.
- Informações técnicas indevidamente visíveis.
- Dificuldades de navegação.
- Funcionalidades efetivamente disponíveis.

Classificar cada informação em:

1. Essencial durante o gameplay.
2. Contextual.
3. Disponível mediante interação.
4. Disponível em menus.
5. Informação exclusiva de desenvolvimento.

Não remover informações importantes sem oferecer uma localização apropriada.

Produzir:

`docs/reports/AUX-29-ui-audit.md`

---

## FASE AUX-29.01 — Referências visuais

Utilizar como referências de direção artística e experiência:

### Pokémon Mystery Dungeon: Rescue Team DX

- Identidade visual.
- Menus de aventura.
- Gerenciamento de equipe.
- Inventário.
- Diálogos.
- Apresentação de missões.
- Estética acolhedora.

### Pokémon Legends: Arceus

- Interface de exploração discreta.
- Exibição contextual de informações.
- Transições entre exploração e combate.
- Visibilidade do ambiente.

### Pokémon Unite

- Organização de habilidades.
- Cooldowns.
- Seleção de alvos.
- Feedback de combate.
- Minimapa.
- Indicadores de status.

### RPGs de aventura estilizados

- Inventários organizados.
- Menus de pausa.
- Cartões de personagens.
- Hierarquia de informações.
- Transições naturais.

Utilizar essas referências como inspiração.

Não copiar diretamente logotipos, interfaces, fontes proprietárias ou recursos gráficos sem autorização.

Desenvolver uma identidade própria para o PokéMotion.

---

## FASE AUX-29.02 — Design System do PokéMotion

Criar ou consolidar um design system voltado para jogos.

Definir tokens para:

- Cores principais.
- Cores secundárias.
- Cores de fundo.
- Superfícies.
- Bordas.
- Transparência.
- Sombras.
- Tipografia.
- Espaçamentos.
- Raios de bordas.
- Ícones.
- Camadas.
- Durações de animação.
- Estados interativos.

Definir uma identidade inspirada em aventura e exploração Pokémon.

Proposta inicial:

- Verde floresta.
- Tons de pergaminho.
- Azul suave.
- Dourado para detalhes importantes.
- Superfícies escuras translúcidas durante o gameplay.
- Cores elementais para tipos Pokémon.

Evitar:

- Excesso de cartões.
- Grandes bordas vazias.
- Gradientes exagerados.
- Efeitos luminosos indiscriminados.
- Aparência de dashboard corporativo.
- Excesso de textos pequenos.
- Componentes excessivamente quadrados.
- Transparências que prejudiquem a leitura.
- Botões sem hierarquia visual.

Garantir consistência entre menus, HUD e interfaces internas.

Utilizar fontes com boa legibilidade e licença adequada.

---

## FASE AUX-29.03 — Componentes reutilizáveis

Criar ou consolidar componentes próprios para a interface do jogo:

- GameButton.
- GameIconButton.
- GamePanel.
- GameDialog.
- GameTooltip.
- GameTabs.
- GameProgressBar.
- HealthBar.
- ExperienceBar.
- PokemonPortrait.
- PokemonTypeBadge.
- MoveSlot.
- ItemSlot.
- QuestTracker.
- GameNotification.
- RadialMenu.
- GameMenu.
- GameLoadingScreen.
- ControlHint.
- StatusEffectIndicator.

Adaptar os nomes à arquitetura existente.

Padronizar estados:

- Normal.
- Hover.
- Pressed.
- Focused.
- Selected.
- Disabled.
- Loading.
- Unavailable.

Evitar duplicações de estilos e componentes.

Não transformar cada pequeno elemento visual em um componente sem necessidade arquitetural.

---

# ETAPA B — MENU PRINCIPAL E INÍCIO DO JOGO

## FASE AUX-29.04 — Reformulação do menu principal

Transformar o menu principal em uma experiência visual de jogo.

Utilizar, preferencialmente, uma cena tridimensional estilizada como fundo.

A cena poderá apresentar:

- Uma floresta.
- Uma clareira.
- Pokémon animados.
- Vegetação.
- Iluminação ambiental.
- Partículas discretas.
- Movimento suave de câmera.

Reutilizar modelos e recursos existentes.

Não manter uma segunda engine de renderização permanente apenas para o menu.

Disponibilizar opções conforme as funcionalidades realmente implementadas:

- Continuar aventura.
- Nova aventura.
- Selecionar save.
- Guia do Treinador.
- Configurações.
- Créditos.
- Sair, quando disponível no Desktop.

A opção Continuar deverá possuir maior destaque quando existir um save válido.

Exibir informações compactas do último progresso:

- Pokémon.
- Nível.
- Região.
- Tempo de jogo, quando registrado.

Não exibir no menu principal:

- FPS.
- Draw calls.
- Métricas de inferência.
- Estados internos de workers.
- Quantidades de modelos.
- Informações de física.
- Logs.
- Diagnósticos de assets.

Transferir ferramentas técnicas para um menu separado.

---

## FASE AUX-29.05 — Seleção de Pokémon

Reformular a seleção de personagens.

Criar uma experiência com:

- Modelo 3D animado em destaque.
- Nome.
- Número da Pokédex.
- Tipos.
- Características.
- Golpes iniciais.
- Estilo de combate.
- Breve descrição.
- Cadeia evolutiva.
- Confirmação da escolha.

Permitir navegar pelas espécies disponíveis através de cartões compactos ou lista horizontal.

Não renderizar dezenas de modelos tridimensionais simultaneamente.

Utilizar um visualizador compartilhado para o Pokémon selecionado.

Utilizar thumbnails previamente geradas nas listas, quando apropriado.

Não apresentar todos os atributos técnicos da PokéAPI na primeira tela.

Informações detalhadas poderão ser acessadas através de uma opção secundária.

Garantir que a confirmação realmente utilize a espécie selecionada durante o gameplay.

---

## FASE AUX-29.06 — Seleção de saves

Reformular a interface de saves.

Exibir:

- Nome da aventura.
- Pokémon líder.
- Nível.
- Equipe.
- Região atual.
- Último salvamento.
- Tempo de jogo, quando disponível.
- Versão do save.

Permitir:

- Continuar.
- Criar novo save.
- Renomear.
- Exportar backup, quando suportado.
- Importar backup.
- Excluir mediante confirmação explícita.

Preservar o isolamento dos saves experimentais 3D.

Não sobrescrever os saves da versão Phaser.

---

## FASE AUX-29.07 — Telas de carregamento e transições

Criar telas de carregamento visualmente coerentes.

Apresentar:

- Nome da região.
- Ilustração ou preview.
- Dicas de gameplay.
- Informações breves sobre Pokémon.
- Progresso real de carregamento, quando mensurável.

Não utilizar porcentagens fictícias.

Quando não for possível medir o progresso, utilizar um indicador indeterminado.

Implementar transições suaves entre:

- Menu e exploração.
- Regiões.
- Dungeons.
- Interiores.
- Evoluções.
- Derrota e recuperação.

Garantir que as transições não permitam comandos acidentais durante carregamento.

---

# ETAPA C — HUD IMERSIVA

## FASE AUX-29.08 — Arquitetura da HUD

Reorganizar a HUD utilizando regiões bem definidas.

Proposta:

### Superior esquerdo

- Retrato do Pokémon.
- Nome.
- Nível.
- HP.
- Experiência.
- Status importantes.

### Superior central

- Nome da região.
- Alertas de eventos.
- Informações contextuais de encontros.

### Superior direito

- Minimapa.
- Indicador de orientação.
- Objetivos próximos.

### Inferior central

- Ataque básico.
- Golpes equipados.
- PP.
- Cooldowns.
- Habilidade selecionada.

### Inferior esquerdo

- Modo de entrada.
- Estado da webcam.
- Indicadores compactos de gestos.

### Inferior direito

- Acessos rápidos.
- Inventário.
- Menu.
- Interações disponíveis.

A região central deverá permanecer livre.

Evitar painéis largos ocupando permanentemente as laterais do cenário.

Utilizar CSS Grid e posicionamento apropriado para a camada de interface sobre o canvas Three.js.

Não utilizar posições fixas em pixels para todos os componentes.

Garantir que os elementos respeitem os limites da viewport.

---

## FASE AUX-29.09 — Modos de apresentação da HUD

Implementar uma HUD contextual.

### Exploração

Exibir somente:

- HP.
- Nível.
- Minimapa, quando disponível.
- Objetivo atual.
- Controles essenciais.

Ocultar detalhes de combate que não estejam sendo utilizados.

### Combate

Exibir:

- Habilidades.
- Cooldowns.
- PP.
- Alvo.
- Status.
- Indicadores de preparação.
- Informações de combate relevantes.

### Interação

Exibir somente as ações disponíveis:

- Interagir.
- Conversar.
- Coletar.
- Abrir.
- Entrar.

### Diálogo

Reduzir ou ocultar a HUD de exploração.

Priorizar personagem, retrato e texto.

### Cinemática

Ocultar elementos desnecessários.

Preservar opções de acessibilidade e cancelamento quando aplicáveis.

### Desenvolvimento

Permitir visualizar métricas e diagnósticos adicionais.

Não ativar por padrão para o jogador.

Adicionar configurações de apresentação:

- HUD contextual.
- HUD completa.
- HUD minimalista.
- HUD oculta para modo fotografia.

Não ocultar informações indispensáveis para combater ou se orientar.

---

## FASE AUX-29.10 — Card do Pokémon jogador

Criar um card compacto.

Apresentar:

- Retrato.
- Nome.
- Nível.
- HP atual e máximo.
- Barra de experiência.
- Status relevantes.

Utilizar hierarquia visual clara.

A barra de HP deverá ser facilmente identificável.

A experiência deverá possuir menor destaque.

Não exibir continuamente:

- Attack.
- Defense.
- Special Attack.
- Special Defense.
- Speed.
- Coordenadas.
- Velocidade física.
- ID da entidade.
- Estado da animação.
- Nome interno do clipe.
- Informações do collider.

Essas informações deverão permanecer no perfil ou nas ferramentas de desenvolvimento.

---

## FASE AUX-29.11 — Interface de habilidades

Reformular a barra de ataques.

Suportar os quatro slots de habilidades existentes, além do ataque básico quando aplicável.

Cada slot deverá apresentar:

- Ícone.
- Tipo.
- Identificação da habilidade.
- Atalho.
- PP restante.
- Cooldown visual.
- Estado de seleção.
- Estado indisponível.
- Indicador de preparação.

Utilizar preenchimento radial ou máscara de cooldown, quando apropriado.

Evitar textos longos dentro dos slots.

Exibir informações adicionais mediante tooltip, foco ou seleção.

Diferenciar:

- Disponível.
- Em preparação.
- Em execução.
- Em cooldown.
- Sem PP.
- Bloqueado.
- Cancelado.
- Sem alvo válido.

Utilizar ícones autorizados ou originais.

Os ícones deverão representar a identidade visual dos golpes.

Não utilizar identificadores internos como `vine_whip`, `water_gun` ou `thunder_shock` na interface final.

Utilizar nomes localizados.

---

## FASE AUX-29.12 — Seleção contextual de habilidades

Aprimorar a seleção de habilidades através de:

- Teclas.
- Mouse.
- Gestos.
- Menu radial.

O menu radial deverá ser compacto e permitir selecionar habilidades sem ocupar toda a tela.

A associação dos gestos deverá consumir o Gesture Registry existente.

Não criar uma segunda tabela de atalhos independente.

Garantir que a seleção de uma habilidade não execute automaticamente o ataque.

Diferenciar:

- Selecionar.
- Preparar.
- Executar.
- Cancelar.

Impedir que o jogador ataque involuntariamente enquanto navega pelos menus.

---

## FASE AUX-29.13 — Barras de vida e indicadores no mundo 3D

Revisar indicadores associados aos Pokémon.

Utilizar projeção de coordenadas tridimensionais para coordenadas de tela ou a estratégia existente de renderização.

Exibir barras de vida prioritariamente quando:

- O Pokémon estiver selecionado.
- Estiver participando de um combate.
- Receber dano.
- Estiver realizando uma ação relevante.

Não exibir permanentemente grandes barras e nomes sobre todos os Pokémon.

Aplicar:

- Limites de distância.
- Controle de visibilidade.
- Oclusão quando apropriada.
- Desaparecimento suave.
- Redução de sobreposição.
- Priorização de alvos.

Não permitir que as barras de vida fiquem desconectadas dos personagens.

O indicador de alvo deverá ser discreto, mas facilmente identificável.

---

## FASE AUX-29.14 — Feedback de combate

Padronizar a apresentação de:

- Dano.
- Cura.
- Golpe crítico.
- Super efetivo.
- Pouco efetivo.
- Imunidade.
- Erro.
- Esquiva.
- Status.
- Experiência adquirida.
- Maestria adquirida.
- Derrota.

Criar regras para números flutuantes.

Evitar que dezenas de números permaneçam simultaneamente sobre o cenário.

Agrupar eventos quando adequado sem ocultar resultados relevantes.

Adicionar opções para:

- Exibir números de dano.
- Exibir textos de efetividade.
- Reduzir animações.
- Reduzir flashes.
- Reduzir intensidade de efeitos de interface.

Os indicadores deverão refletir eventos reais do combate.

Não calcular dano dentro da interface.

---

## FASE AUX-29.15 — Minimapa

Reformular o minimapa existente ou implementar uma apresentação funcional caso ainda não esteja integrado.

Exibir, conforme informações disponíveis:

- Posição do jogador.
- Direção.
- Caminhos.
- Regiões descobertas.
- Pontos de interesse.
- Saídas.
- Objetivos de missões.
- Companheiros.
- Ameaças detectadas.

Não revelar automaticamente todos os segredos do cenário.

Utilizar os dados reais do World Engine.

Não renderizar permanentemente uma segunda cópia completa do mundo 3D apenas para o minimapa.

Avaliar uma representação simplificada e atualizações em frequência controlada.

Permitir expandir para o mapa completo.

---

# ETAPA D — WEBCAM E CONTROLES

## FASE AUX-29.16 — Reformulação da interface da webcam

A webcam é um mecanismo de entrada, não o elemento visual principal durante a exploração.

Criar três modos:

### Compacto

Exibir somente:

- Indicador de câmera ativa.
- Estado de rastreamento.
- Modo de entrada.
- Avisos de perda de rastreamento.

### Preview

Exibir uma pequena prévia configurável.

Permitir:

- Alterar posição.
- Redimensionar.
- Minimizar.
- Ocultar.
- Exibir ou ocultar landmarks.

### Calibração

Exibir uma interface completa para:

- Posicionamento das mãos.
- Área de reconhecimento.
- Ajuste de sensibilidade.
- Dead zone.
- Teste dos gestos.
- Feedback visual.

Ocultar o preview não deverá interromper a captura nem a inferência.

Desativar a webcam deverá interromper corretamente os recursos associados.

Não iniciar a câmera sem respeitar a autorização do usuário.

Não armazenar ou transmitir imagens pessoais para fins de diagnóstico.

---

## FASE AUX-29.17 — Indicadores de gestos

Apresentar feedback compacto para os gestos reconhecidos.

Exemplos:

- Movimento.
- Ataque.
- Esquiva.
- Interação.
- Seleção de alvo.
- Preparação.
- Confirmação.
- Cancelamento.

Exibir mensagens contextuais quando:

- As mãos saírem da área calibrada.
- A iluminação estiver insuficiente, quando detectável.
- O rastreamento for perdido.
- A calibração for necessária.
- A câmera estiver indisponível.

Evitar atualizar textos de reconhecimento a cada frame.

Utilizar estados estáveis, debounce e os eventos existentes da Gesture Engine.

Transferir métricas de confiança, landmarks, frequência de inferência e latência para o modo desenvolvedor.

---

## FASE AUX-29.18 — Guia do Treinador

Reformular o guia de controles.

Apresentar:

- Ilustrações dos gestos.
- Nome.
- Finalidade.
- Forma de execução.
- Feedback esperado.
- Alternativas por teclado.
- Exercício prático.

Permitir acesso:

- Pelo menu principal.
- Pelo menu de pausa.
- Por atalho configurável.

O guia deverá consumir as associações reais do Gesture Registry.

Não documentar gestos que não estejam implementados.

Oferecer um treinamento interativo utilizando a engine real de reconhecimento.

---

# ETAPA E — MENUS INTERNOS

## FASE AUX-29.19 — Menu de pausa

Transformar o menu de pausa em uma interface organizada de jogo.

Proposta de navegação:

- Retomar aventura.
- Equipe.
- Inventário.
- Golpes.
- Missões.
- Mapa.
- Pokédex.
- Configurações.
- Guia do Treinador.
- Salvar, quando aplicável.
- Retornar ao menu principal.

Utilizar uma composição visual consistente.

Evitar abrir diversos painéis independentes sobrepostos.

Utilizar uma navegação centralizada para menus.

Implementar comportamento apropriado para pausa da simulação conforme o estado do jogo.

Garantir que abrir menus não resulte em ataques ou movimentos involuntários provenientes da webcam.

Ao retornar ao gameplay, descartar comandos obsoletos e rearmar os gestos conforme as regras existentes.

---

## FASE AUX-29.20 — Perfil do Pokémon

Criar uma interface de gerenciamento do personagem.

Organizar em seções:

### Visão geral

- Modelo 3D.
- Retrato.
- Nome.
- Nível.
- Tipos.
- HP.
- Experiência.

### Atributos

- Attack.
- Defense.
- Special Attack.
- Special Defense.
- Speed.
- Modificadores.

### Habilidades

- Golpes aprendidos.
- Golpes equipados.
- PP.
- Cooldowns.
- Maestria.

### Evolução

- Cadeia evolutiva.
- Requisitos.
- Evoluções disponíveis.
- Comparação de atributos.

### Histórico

- Estatísticas.
- Conquistas.
- Progressão.

Diferenciar informações da espécie das informações da instância do jogador.

Não utilizar grandes tabelas técnicas como experiência principal.

---

## FASE AUX-29.21 — Inventário

Reformular o inventário com uma grade visual de itens.

Implementar categorias quando aplicáveis:

- Consumíveis.
- Recuperação.
- Pedras evolutivas.
- Materiais.
- Equipamentos.
- Tesouros.
- Itens de missão.

Exibir:

- Ícone.
- Quantidade.
- Nome.
- Descrição.
- Raridade, quando implementada.
- Ações disponíveis.
- Compatibilidade com o Pokémon selecionado.

Disponibilizar pesquisa, filtros e ordenação quando o volume de itens justificar.

Em telas maiores, utilizar a organização:

Categorias → Grade de itens → Detalhes do item selecionado.

Em telas menores, adaptar para painéis navegáveis.

Não inventar categorias ou ações não suportadas pelo domínio.

---

## FASE AUX-29.22 — Gerenciamento de equipes

Reformular a apresentação dos companheiros.

Exibir cartões compactos com:

- Retrato.
- Nome.
- Nível.
- HP.
- Tipos.
- Estado.
- Função.
- Habilidades relevantes.

Permitir, quando implementado:

- Alterar líder.
- Reorganizar formação.
- Consultar perfil.
- Alterar estratégia.
- Equipar habilidades.
- Emitir comandos.
- Consultar evolução.

Não apresentar ações como disponíveis quando ainda não forem funcionais.

A interface deverá refletir a equipe real da sessão.

---

## FASE AUX-29.23 — Move Dex e gerenciamento de golpes

Reformular o catálogo de golpes.

Organizar as informações em:

- Golpes equipados.
- Golpes aprendidos.
- Golpes disponíveis para aprendizado.
- Golpes bloqueados.

Apresentar:

- Nome.
- Ícone.
- Tipo.
- Categoria.
- Poder.
- Precisão.
- PP.
- Cooldown.
- Alcance.
- Maestria.
- Descrição.

Permitir visualizar detalhes e comparar habilidades.

Quando disponível, utilizar preview animado da habilidade.

Não iniciar múltiplas cenas Three.js para reproduzir todos os previews simultaneamente.

Reutilizar a infraestrutura de renderização existente.

Diferenciar valores provenientes da PokéAPI dos valores adaptados para o PokéMotion.

---

## FASE AUX-29.24 — Interface de evolução

Criar uma experiência visual própria para evolução.

Exibir:

- Pokémon atual.
- Modelo ou retrato da evolução.
- Requisitos.
- Comparação de atributos.
- Tipos.
- Mudanças relevantes.
- Confirmação.

Suportar evoluções ramificadas.

Apresentar quais condições estão atendidas e quais ainda estão pendentes.

Integrar uma sequência visual de evolução usando os modelos e VFX existentes.

Não transformar a evolução em uma simples caixa de confirmação administrativa.

Não alterar as regras evolutivas implementadas.

---

## FASE AUX-29.25 — Pokédex

Modernizar a Pokédex.

Criar uma galeria organizada por:

- Número.
- Nome.
- Tipo.
- Geração.
- Descoberta.
- Forma.
- Disponibilidade.

Utilizar thumbnails para a listagem.

Ao selecionar uma espécie, exibir:

- Modelo 3D.
- Descrição.
- Tipos.
- Atributos.
- Evoluções.
- Habitat, quando definido pelo jogo.
- Habilidades.
- Informações de descoberta.

Diferenciar:

- Pokémon existentes na PokéAPI.
- Modelos provisionados.
- Espécies disponíveis no jogo.
- Espécies encontradas pelo jogador.

Não apresentar uma espécie importada como descoberta automaticamente.

---

## FASE AUX-29.26 — Missões e expedições

Reformular a interface de missões.

Organizar:

- Missões ativas.
- Disponíveis.
- Concluídas.
- Falhas, quando aplicável.

Exibir:

- Título.
- Descrição.
- Objetivos.
- Progresso.
- Região.
- Recompensas.
- Dificuldade.
- Requisitos.

Permitir rastrear uma missão principal na HUD.

Evitar exibir todos os objetivos simultaneamente durante a exploração.

Criar uma apresentação visual adequada para conclusão e recebimento de recompensas.

---

## FASE AUX-29.27 — Diálogos e interações

Padronizar diálogos entre Pokémon.

Apresentar:

- Retrato.
- Nome.
- Texto.
- Expressão, quando disponível.
- Opções de resposta.
- Indicador de continuação.

Implementar:

- Avanço por teclado.
- Avanço por gesto.
- Velocidade de texto configurável.
- Exibição imediata do texto quando solicitada.
- Navegação de escolhas.
- Cancelamento quando permitido.

Impedir que o gesto utilizado para avançar diálogo também execute uma ação de combate.

Criar prompts de interação próximos aos objetos relevantes.

Não manter diversos prompts simultaneamente na tela.

---

## FASE AUX-29.28 — Configurações

Reorganizar as configurações em categorias.

### Geral

- Idioma.
- Preferências.
- Salvamento.
- Acessibilidade.

### Vídeo

- Preset gráfico.
- Resolução interna.
- Limite de FPS.
- Sombras.
- Partículas.
- Distância de renderização.
- Tela cheia.

### Interface

- Escala da HUD.
- Opacidade.
- Modo de HUD.
- Minimapa.
- Indicadores de dano.
- Animações.
- Prévia da webcam.

### Áudio

- Volume geral.
- Música.
- Efeitos.
- Ambiente.

### Controles

- Teclado.
- Mouse.
- Gestos.
- Modo híbrido.
- Atalhos.

### Webcam

- Dispositivo.
- Calibração.
- Sensibilidade.
- Preview.
- Reconhecimento.

### Avançado

- Configurações técnicas efetivamente disponíveis.

Não apresentar opções que não possuam integração real.

Persistir as configurações através dos adaptadores existentes.

Garantir que alterações sejam refletidas no gameplay.

---

# ETAPA F — IDENTIDADE, FEEDBACK E ACESSIBILIDADE

## FASE AUX-29.29 — Sistema de notificações

Criar uma infraestrutura centralizada de feedback visual.

Categorias:

- Item adquirido.
- Missão atualizada.
- Missão concluída.
- Experiência.
- Level up.
- Novo golpe.
- Maestria.
- Evolução disponível.
- Conquista.
- Aviso de controle.
- Erro de gameplay.

Utilizar prioridades.

Evitar notificações simultâneas excessivas.

Agrupar eventos repetidos.

Posicionar notificações de forma que não ocultem a região principal de combate.

Utilizar eventos reais do domínio.

Não emitir mensagens a cada atualização de estado.

---

## FASE AUX-29.30 — Microinterações e animações da interface

Adicionar animações discretas para:

- Seleção de menus.
- Hover.
- Confirmação.
- Abertura de painéis.
- Alteração de abas.
- Ganho de experiência.
- Alteração de HP.
- Cooldown.
- Notificações.
- Recompensas.
- Evolução.

Priorizar transform e opacity quando apropriado.

Não animar propriedades que provoquem recálculo excessivo de layout durante o gameplay.

Respeitar a preferência de movimento reduzido.

Não utilizar animações longas que dificultem a navegação.

---

## FASE AUX-29.31 — Áudio de interface

Integrar sons de interface quando existirem recursos disponíveis.

Exemplos:

- Navegação.
- Seleção.
- Confirmação.
- Cancelamento.
- Item adquirido.
- Missão concluída.
- Level up.
- Evolução.

Respeitar o Audio Engine existente.

Não reproduzir sons repetidamente durante reconhecimento contínuo de gestos.

Permitir configurar o volume da interface.

Utilizar recursos autorizados.

---

## FASE AUX-29.32 — Acessibilidade

Garantir:

- Contraste adequado.
- Estados de foco visíveis.
- Navegação por teclado.
- Ordem lógica de navegação.
- Identificação acessível dos controles.
- Alternativas aos indicadores exclusivamente coloridos.
- Escala de interface.
- Preferência por movimento reduzido.
- Redução de flashes.
- Textos legíveis.
- Feedback claro de erros.

Não depender exclusivamente da webcam para navegar pelos menus.

Garantir alternativas por teclado e mouse.

Não capturar foco indevidamente.

---

# ETAPA G — SEPARAÇÃO ENTRE JOGO E DESENVOLVIMENTO

## FASE AUX-29.33 — Developer Mode

Criar ou consolidar um modo de desenvolvimento explícito.

Transferir para esse modo:

- Observatory.
- FPS.
- Frame time.
- Draw calls.
- Triângulos.
- Memória.
- Métricas de física.
- Navmesh.
- Colliders.
- Hitboxes.
- Hurtboxes.
- Raycasts.
- Estado das animações.
- Nomes dos clipes.
- Coordenadas.
- Logs.
- Métricas da webcam.
- Landmarks.
- Asset Inspector.
- Model Viewer.
- Animation Studio.
- VFX Studio.
- World Studio.
- Progression Lab.
- Gesture Lab.

Organizar as ferramentas em um menu próprio.

A interface padrão do jogador não deverá exibir essas informações.

O modo desenvolvedor poderá possuir um atalho configurável e opção explícita em configurações avançadas, quando permitido.

As ferramentas com capacidade de alterar estado, conceder experiência ou modificar saves deverão ser isoladas adequadamente da experiência normal.

Não remover ferramentas importantes.

Não criar um segundo sistema de diagnóstico.

---

## FASE AUX-29.34 — Organização dos Studios

Revisar as interfaces das ferramentas internas.

Separar visualmente:

- Ferramentas de criação.
- Ferramentas de inspeção.
- Ferramentas de monitoramento.
- Ferramentas de testes.
- Ferramentas de importação.

Manter uma identidade visual coerente, mas permitir maior densidade de informações no ambiente de desenvolvimento.

Não obrigar o jogador a acessar um Studio para realizar uma ação normal.

Não substituir os menus de gameplay por ferramentas técnicas.

---

# ETAPA H — RESPONSIVIDADE E PERFORMANCE

## FASE AUX-29.35 — Responsividade

Validar as interfaces nas resoluções:

- 1024 × 768.
- 1280 × 720.
- 1366 × 768.
- 1600 × 900.
- 1920 × 1080.
- 2560 × 1440.

Priorizar notebooks e desktops.

Testar diferentes escalas do sistema operacional e device pixel ratio.

Investigar:

- Overflow.
- Elementos cortados.
- Textos sobrepostos.
- Barras horizontais indesejadas.
- Botões fora da tela.
- Tooltips inacessíveis.
- Menus maiores que a viewport.
- HUD sobrepondo o personagem.
- Preview da webcam sobrepondo habilidades.
- Minimapa sobrepondo notificações.

Definir dimensões mínimas suportadas.

Garantir que menus extensos possuam rolagem interna apropriada.

Não adicionar rolagem ao documento inteiro durante o gameplay.

---

## FASE AUX-29.36 — Escala configurável da HUD

Implementar ajuste de escala.

Avaliar inicialmente:

- 75%.
- 85%.
- 100%.
- 115%.
- 125%.

Permitir configurar a opacidade de painéis apropriados.

A escala não deverá alterar a resolução lógica ou física do mundo.

Garantir que mudanças de escala não afetem:

- Raycasting.
- Mira.
- Seleção de alvos.
- Coordenadas da webcam.
- Colisões.
- Projeção de indicadores.

---

## FASE AUX-29.37 — Integração Angular e Three.js

Manter uma separação clara entre:

- Canvas Three.js.
- Estado da simulação.
- Estado de apresentação.
- Componentes Angular.
- Eventos de domínio.

Evitar atualizar toda a árvore de componentes a cada frame.

Utilizar Signals seletivamente.

Criar snapshots compactos de informações necessárias à HUD.

Atualizar dados conforme eventos ou frequência apropriada.

Elementos de acompanhamento espacial poderão utilizar uma estratégia otimizada de atualização, sem disparar renderizações desnecessárias de toda a interface.

Não utilizar múltiplos renderers WebGL sem necessidade.

Auditar:

- Event listeners.
- Timers.
- Observers.
- Subscriptions.
- Animation loops.
- Ciclo de vida dos componentes.
- Gerenciamento de previews 3D.

---

## FASE AUX-29.38 — Gerenciamento de inputs e overlays

Criar uma política centralizada para contextos de entrada:

- Gameplay.
- Combate.
- Menu.
- Inventário.
- Diálogo.
- Configurações.
- Calibração.
- Cinemática.
- Developer Mode.

Garantir que cada contexto receba somente os comandos apropriados.

Investigar:

- Cliques atravessando overlays e atingindo o mundo.
- Gestos de confirmação executando ataques.
- Esquivas disparadas enquanto menus estão abertos.
- Movimento involuntário durante navegação.
- Atalhos duplicados.
- Conflitos de foco.
- Comandos antigos após fechar um menu.

Os overlays deverão bloquear interações com o mundo somente quando necessário.

A HUD não interativa deverá preservar a possibilidade de mirar e selecionar alvos.

---

## FASE AUX-29.39 — Performance visual

Medir a performance antes e depois.

Investigar:

- Frequência de atualização da HUD.
- Re-renderizações.
- Layout thrashing.
- Paint.
- Composição.
- Uso de GPU.
- Consumo de memória.
- Previews tridimensionais.
- Animações.
- Tooltips.
- Notificações.
- Minimapa.

Preservar a responsividade do Three.js, Rapier e MediaPipe.

Não adicionar pós-processamento pesado apenas para modernizar a interface.

Não comprometer a webcam para obter efeitos visuais mais sofisticados.

---

# ETAPA I — REORGANIZAÇÃO DO FRONTEND

## FASE AUX-29.40 — Estrutura feature-based

Revisar a organização das interfaces Angular.

Avaliar uma estrutura equivalente a:

```text
features/
  main-menu/
  character-selection/
  save-selection/
  gameplay/
    hud/
    interaction/
    combat-ui/
    minimap/
  pause-menu/
  pokemon-profile/
  inventory/
  team/
  moves/
  evolution/
  pokedex/
  quests/
  settings/
  trainer-guide/
  developer-tools/

shared/
  ui/
    game-button/
    game-panel/
    game-dialog/
    game-tooltip/
    game-progress/
    pokemon-portrait/
    move-slot/
    item-slot/
  models/
  utilities/

core/
  ui-state/
  input-context/
  notifications/
  navigation/
  settings/
```

Adaptar à estrutura real do repositório.

Não criar diretórios vazios.

Não duplicar funcionalidades existentes.

Manter arquivos TypeScript, HTML e SCSS separados.

Centralizar contratos em arquivos `.model.ts`.

Evitar componentes monolíticos.

Revisar estilos globais e estilos duplicados.

---

## FASE AUX-29.41 — Internacionalização

Validar todas as interfaces em PT-BR e EN.

Investigar:

- Textos hardcoded.
- Identificadores técnicos.
- Traduções incompletas.
- Textos cortados.
- Nomes inconsistentes.
- Pluralização.
- Informações provenientes da PokéAPI.

Utilizar a infraestrutura de localização existente.

Preservar nomes oficiais de espécies.

Não inventar traduções oficiais de golpes quando não estiverem disponíveis.

---

## FASE AUX-29.42 — Limpeza de interfaces antigas

Após validar a nova experiência, identificar:

- Componentes obsoletos.
- Layouts duplicados.
- Painéis antigos.
- Estilos sem consumidores.
- Diagnósticos incorporados à HUD.
- Dependências de interface não utilizadas.
- Código temporário.
- Placeholders.

Remover somente elementos comprovadamente obsoletos.

Preservar ferramentas de desenvolvimento úteis.

Não remover funcionalidades de gameplay para simplificar a interface.

Executar testes após as remoções.

---

# ETAPA J — TESTES E VALIDAÇÃO

## FASE AUX-29.43 — Testes automatizados

Implementar ou atualizar testes para:

- Menu principal.
- Seleção de Pokémon.
- Seleção de saves.
- Navegação.
- HUD.
- Alteração de HP.
- Experiência.
- Habilidades.
- PP.
- Cooldowns.
- Minimapa.
- Inventário.
- Equipe.
- Missões.
- Evolução.
- Configurações.
- Notificações.
- Contextos de entrada.
- Developer Mode.
- Escala da interface.
- Internacionalização.
- Responsividade.

Utilizar Vitest e Playwright conforme a arquitetura existente.

Não utilizar mocks como substitutos dos estados reais nas validações finais de gameplay.

Fixtures determinísticas poderão ser utilizadas em testes unitários e de regressão visual, desde que identificadas.

---

## FASE AUX-29.44 — Fluxo vertical obrigatório

Executar uma sessão real através do menu principal:

1. Abrir o jogo.
2. Selecionar um Pokémon.
3. Criar ou carregar uma aventura.
4. Entrar em uma região 3D.
5. Validar a HUD de exploração.
6. Ativar a webcam.
7. Minimizar o preview.
8. Movimentar o Pokémon por gestos.
9. Encontrar um adversário.
10. Validar a HUD de combate.
11. Selecionar uma habilidade.
12. Executar o ataque.
13. Visualizar cooldown e PP.
14. Receber experiência.
15. Coletar um item.
16. Abrir inventário.
17. Consultar o perfil.
18. Alterar habilidades.
19. Consultar uma missão.
20. Abrir o mapa.
21. Alterar a escala da HUD.
22. Abrir e fechar o menu de pausa.
23. Retornar ao gameplay.
24. Salvar.
25. Reiniciar.
26. Restaurar configurações e progresso.

Validar que os menus não provocam ações involuntárias.

Validar que nenhuma métrica técnica aparece no modo jogador por padrão.

Quando algum sistema ainda não estiver implementado, registrar a dependência e não inventar dados para completar a demonstração.

---

## FASE AUX-29.45 — Regressão visual

Utilizar Playwright para produzir evidências.

Capturar antes e depois:

- Menu principal.
- Seleção de Pokémon.
- Seleção de saves.
- HUD de exploração.
- HUD de combate.
- Webcam compacta.
- Menu radial.
- Menu de pausa.
- Inventário.
- Perfil.
- Equipe.
- Evolução.
- Move Dex.
- Pokédex.
- Missões.
- Configurações.
- Developer Mode.

Utilizar seeds, estados, câmeras e resoluções equivalentes quando possível.

Gerar screenshots em diferentes tamanhos de viewport.

Inspecionar visualmente todas as evidências.

Não considerar uma screenshot válida apenas porque foi gerada.

Não incluir imagens pessoais da webcam nas evidências.

Salvar em:

`docs/reports/assets/aux-29/`

---

## FASE AUX-29.46 — Validação da experiência do jogador

Avaliar:

- Facilidade de iniciar uma partida.
- Facilidade de selecionar um Pokémon.
- Quantidade de informações durante exploração.
- Clareza das habilidades.
- Facilidade de encontrar inventário.
- Facilidade de consultar missões.
- Facilidade de configurar a webcam.
- Facilidade de entender os gestos.
- Legibilidade durante combate.
- Visibilidade do mundo tridimensional.
- Consistência dos menus.
- Tempo necessário para acessar funcionalidades importantes.

Identificar ações que exigem navegação excessiva.

Reduzir etapas quando possível.

Garantir uma experiência coerente de jogo, e não de sistema administrativo.

---

# ETAPA K — DOCUMENTAÇÃO E CONSOLIDAÇÃO

## FASE AUX-29.47 — Documentação obrigatória

Criar ou atualizar:

- `docs/reports/AUX-29-final-report.md`
- `docs/reports/AUX-29-ui-audit.md`
- `docs/reports/AUX-29-design-system-report.md`
- `docs/reports/AUX-29-information-architecture.md`
- `docs/reports/AUX-29-hud-overhaul-report.md`
- `docs/reports/AUX-29-menu-overhaul-report.md`
- `docs/reports/AUX-29-webcam-ui-report.md`
- `docs/reports/AUX-29-developer-mode-report.md`
- `docs/reports/AUX-29-accessibility-report.md`
- `docs/reports/AUX-29-responsive-validation.md`
- `docs/reports/AUX-29-performance-report.md`
- `docs/reports/AUX-29-visual-validation.md`
- `docs/reports/AUX-29-regression-report.md`
- `docs/reports/AUX-29-functional-validation-matrix.md`
- `docs/reports/AUX-29-remaining-backlog.md`

Relatórios relacionados poderão ser consolidados.

Criar ou atualizar SPECs para:

- Game Design System.
- Game HUD.
- Menu Navigation.
- Contextual Interface.
- Webcam Interface.
- Game Notifications.
- Developer Mode.
- Input Context.
- Accessibility.

Atualizar ADRs quando houver decisões arquiteturais relevantes.

Atualizar:

- AGENTS.md.
- Regras e skills em `.agents`.
- README.md.
- ROADMAP.md.
- CHANGELOG.md.

Documentar como adicionar novos componentes e telas preservando a identidade visual.

---

# 4. Critérios obrigatórios de aceite

A etapa somente deverá ser considerada concluída quando:

- O menu principal possuir aparência de jogo.
- A seleção de Pokémon estiver visualmente organizada.
- A HUD não ocupar excessivamente o cenário.
- As informações essenciais estiverem facilmente acessíveis.
- A HUD responder ao contexto de exploração e combate.
- A barra de habilidades estiver organizada.
- Cooldowns e PP possuírem feedback adequado.
- Os indicadores de Pokémon estiverem alinhados.
- A webcam puder ser minimizada sem interromper a inferência.
- Os diagnósticos estiverem separados da experiência do jogador.
- O menu de pausa estiver organizado.
- Inventário, perfil, equipe e missões possuírem identidade consistente.
- As configurações estiverem organizadas.
- Os textos estiverem localizados.
- A interface funcionar nas resoluções suportadas.
- Não existirem sobreposições indevidas.
- Menus não provocarem ataques involuntários.
- Não existirem regressões de combate, física ou evolução.
- A performance permanecer adequada.
- Os testes estiverem executados.
- Existirem evidências visuais reais.

---

# 5. Ordem de execução

1. Auditar a interface atual.
2. Definir a direção artística.
3. Consolidar o design system.
4. Reformular componentes compartilhados.
5. Reformular o menu principal.
6. Reformular a seleção de Pokémon.
7. Reformular a HUD.
8. Implementar a apresentação contextual.
9. Organizar a webcam.
10. Reformular habilidades.
11. Reformular o menu de pausa.
12. Reformular menus internos.
13. Reorganizar configurações.
14. Separar ferramentas técnicas.
15. Aprimorar notificações e feedback.
16. Validar responsividade.
17. Validar acessibilidade.
18. Validar performance.
19. Executar testes.
20. Produzir evidências.
21. Remover interfaces obsoletas.
22. Consolidar documentação.

Validar primeiro o menu principal e a HUD de uma sessão real antes de aplicar a nova identidade a todas as telas.

---

# 6. Instrução final

Realize efetivamente a reformulação visual e estrutural.

Não se limite a alterar cores, bordas ou fontes.

Não transforme a HUD em uma coleção de cartões administrativos.

Não preserve informações técnicas na tela apenas porque elas já existem.

Não remova funcionalidades importantes.

Não crie menus com ações fictícias.

Não implemente uma interface de demonstração desconectada do gameplay.

Execute o jogo e avalie a experiência real.

A região central da tela deverá priorizar o cenário tridimensional e os Pokémon.

As informações deverão aparecer quando forem relevantes.

Os menus deverão ser intuitivos.

As ferramentas técnicas deverão permanecer acessíveis, mas separadas da experiência normal.

Preserve os controles por webcam.

Preserve a arquitetura Angular e Three.js.

Não realize merge automático com a branch principal.

Ao finalizar, apresentar:

- Problemas identificados.
- Interfaces reformuladas.
- Componentes criados.
- Componentes reutilizados.
- Informações removidas da HUD.
- Informações reorganizadas.
- Ferramentas transferidas para Developer Mode.
- Comparações visuais antes e depois.
- Testes.
- Métricas.
- Limitações.
- Pendências.

O objetivo final é fazer com que o PokéMotion 3D tenha uma identidade visual própria de jogo Pokémon de aventura, com uma interface imersiva, organizada, responsiva, agradável e funcional.