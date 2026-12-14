# AUX-10 — PokéMotion: Correção de Gameplay, Ancoragem de Sprites, Mira, VFX, Conectividade de Mundos e Progressão Pokémon

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, desenvolvido com Angular, TypeScript, Phaser, MediaPipe, Tauri, Rust, SQLite, PMDCollab e PokéAPI.

As etapas AUX-07, AUX-08 e AUX-09 estabeleceram a reformulação visual dos cenários, integração de tilesets externos, animações e efeitos de combate.

Após essas alterações, o usuário identificou os seguintes problemas:

- Pokémon aparentemente flutuando acima do terreno.
- Sombras desalinhadas.
- Efeitos visuais dos ataques apresentando problemas.
- Ataques sendo executados em direções diferentes da mira.
- Caminhos, terrenos e cenários que não se conectam corretamente.
- Necessidade de implementar evolução dos Pokémon.
- Necessidade de implementar aprendizado e aprimoramento de golpes utilizando dados da PokéAPI.

O usuário está priorizando os testes na versão Web.

Esta etapa deverá corrigir os problemas existentes e implementar uma base funcional completa de progressão Pokémon.

Não recrie o projeto.

Não substitua os tilesets e assets externos por formas geométricas genéricas.

Não implemente novas engines quando as existentes puderem ser corrigidas ou ampliadas.

---

## 2. Regras obrigatórias

Antes de iniciar:

- Ler AGENTS.md, regras e skills em `.agents`.
- Ler SPECs, ADRs e relatórios anteriores.
- Revisar as fases EXP e AUX-01 até AUX-09.
- Identificar a implementação efetivamente utilizada pelo gameplay.
- Preservar as alterações locais não relacionadas.
- Mapear as funcionalidades existentes antes de criar novos módulos.

Manter:

- Angular feature-based, Signals e Zoneless.
- TypeScript, HTML e SCSS em arquivos separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Funções auxiliares organizadas por responsabilidade.
- Rust modularizado.
- Phaser como engine gráfica.
- Separação entre visão computacional, input, combate, progressão e renderização.
- Internacionalização PT-BR e EN.
- SDD, SPECs e ADRs.
- ESLint, Prettier, Husky, Vitest e Playwright.
- Conventional Commits.
- Compatibilidade Web/Desktop.
- Processamento local da webcam.

Não inventar resultados, métricas, dados oficiais ou validações.

---

# ETAPA A — ESTABILIZAÇÃO DO GAMEPLAY

## FASE AUX-10.00 — Auditoria e reprodução dos problemas

Executar o jogo pela rota normal de exploração.

Reproduzir os problemas utilizando os Pokémon iniciais e os Pokémon selvagens presentes no cenário.

Investigar:

- Posicionamento dos sprites.
- Sombras.
- Offsets.
- Animações.
- Colisões.
- Profundidade.
- Mira.
- Targeting.
- Projéteis.
- Hitboxes.
- VFX.
- Tilemaps.
- Autotiling.
- Conectividade dos caminhos.
- Transições entre regiões.
- Navegação dos Pokémon.

Registrar screenshots e sequências de frames.

Identificar causas comprovadas, evitando assumir que todos os problemas possuem a mesma origem.

Criar:

- `docs/reports/AUX-10-baseline-report.md`
- `docs/reports/AUX-10-bug-reproduction-report.md`
- `docs/reports/AUX-10-root-cause-analysis.md`

---

## FASE AUX-10.01 — Sistema de coordenadas unificado

Auditar todos os sistemas de coordenadas existentes.

Identificar:

- Coordenadas da webcam.
- Coordenadas dos landmarks.
- Coordenadas normalizadas.
- Coordenadas CSS.
- Coordenadas do canvas.
- Coordenadas da câmera.
- Coordenadas do mundo.
- Coordenadas de tiles.
- Coordenadas locais de sprites.
- Coordenadas físicas.
- Coordenadas de efeitos.

Criar ou consolidar funções auxiliares para conversão entre esses espaços.

Não manter conversões matemáticas duplicadas em diferentes engines.

Validar:

- Zoom.
- Scroll da câmera.
- Device pixel ratio.
- Resolução lógica.
- Redimensionamento.
- Escala do canvas.
- Espelhamento da webcam.
- Coordenadas negativas.
- Conversão entre graus e radianos.
- Eixo Y crescente para baixo.

A física, a mira, os efeitos e as entidades deverão compartilhar convenções documentadas.

---

## FASE AUX-10.02 — Ground Anchor System

Criar ou consolidar um sistema de ancoragem dos Pokémon ao terreno.

Cada entidade deverá possuir uma referência lógica única de contato com o chão.

Separar:

- Ground anchor.
- World position.
- Physics body.
- Sprite origin.
- Frame offset.
- Foot position.
- Shadow position.
- Hurtbox.
- Interaction area.
- Attack emission points.
- Visual elevation.

O sprite deverá ser posicionado relativamente ao ground anchor.

A sombra deverá utilizar o mesmo ponto lógico de referência.

A posição do ground anchor não deverá oscilar devido a alterações nas dimensões dos frames.

Não utilizar a posição central do sprite como referência universal dos pés.

Não aplicar um offset vertical arbitrário para todas as espécies.

---

## FASE AUX-10.03 — Correção dos metadados PMDCollab

Revisar o importador e a interpretação dos recursos:

https://github.com/PMDCollab/SpriteCollab

https://sprites.pmdcollab.org/

Investigar, conforme os arquivos realmente disponíveis:

- AnimData.xml.
- Anim.png.
- Offsets.png.
- Shadow.png.
- Dimensões dos frames.
- Durações.
- Direções.
- Referências entre animações.
- Pontos de referência.
- Frames transparentes.

Validar a semântica real de cada arquivo.

Não interpretar todos os pontos de offset como se fossem posições dos pés.

Não presumir que todos os Pokémon possuem os mesmos metadados.

Revisar a transformação dos offsets durante:

- Alteração de frame.
- Alteração de escala.
- Mudança de direção.
- Espelhamento.
- Rotação.
- Reprodução de animações.

Investigar especialmente espécies terrestres que aparentam estar flutuando.

Quando não houver metadado apropriado de contato com o solo, utilizar uma estratégia de resolução documentada e visualmente validada.

Permitir overrides específicos por espécie somente quando necessários.

---

## FASE AUX-10.04 — Sombras, elevação e contato com o terreno

Corrigir sombras dos Pokémon jogadores, selvagens, NPCs e companheiros.

Requisitos:

- Sombra alinhada ao ponto de contato com o chão.
- Sombra sem deslocamento arbitrário.
- Escala compatível com a espécie.
- Ausência de duplicação de sombras.
- Profundidade correta.
- Estabilidade durante movimentação.
- Estabilidade durante ataques.

Diferenciar Pokémon:

- Terrestres.
- Voadores.
- Flutuantes.
- Aquáticos.

Pokémon que naturalmente flutuam deverão possuir uma elevação visual explícita, quando aplicável.

Não eliminar animações legítimas de salto ou voo.

A elevação visual não deverá alterar automaticamente a posição física da entidade.

Criar modo de debug mostrando:

- Ground anchor.
- Origem do sprite.
- Corpo físico.
- Sombra.
- Pés.
- Hurtbox.
- Elevação.

---

## FASE AUX-10.05 — Revisão das animações

Corrigir animações do jogador e dos Pokémon selvagens.

Investigar:

- Frames incorretos.
- Direções invertidas.
- Animações reiniciadas a cada atualização.
- Deslocamento dos pés.
- Saltos entre frames.
- Escalas diferentes.
- Transições abruptas.
- Animação de ataque sobrescrita por Walk.
- Animação Idle incorreta.
- Animações de dano e derrota.

Validar as oito direções quando disponíveis.

Separar a direção de movimentação da direção visual utilizada durante o ataque.

A movimentação deverá ser animada de acordo com o deslocamento efetivamente realizado.

Criar testes de estabilidade de ancoragem durante sequências completas de animação.

Validar todos os Pokémon iniciais e todos os selvagens efetivamente utilizados.

---

## FASE AUX-10.06 — Sistema unificado de mira

Revisar integralmente o Targeting System.

Separar explicitamente:

- `movementDirection`
- `facingDirection`
- `aimDirection`
- `attackDirection`
- `targetEntityId`
- `targetWorldPosition`
- `emissionWorldPosition`

A direção de movimentação não deverá sobrescrever automaticamente a direção de mira.

Criar uma política clara de resolução de alvo.

Modos:

- Mira manual por mouse.
- Mira por webcam.
- Alvo selecionado.
- Assistência automática.
- Direção atual do Pokémon como fallback explícito.

Implementar prioridades configuráveis e consistentes.

Não utilizar a direção de caminhada quando existe um alvo válido selecionado e a habilidade utiliza targeting por entidade.

Mostrar no HUD qual modo de mira está ativo.

---

## FASE AUX-10.07 — Mira por teclado e mouse

Garantir que a mira utilize coordenadas do mundo.

Consultar a documentação oficial do Phaser correspondente à versão instalada.

Utilizar mecanismos como a conversão do ponteiro através da câmera quando apropriado.

Validar:

- Zoom.
- Scroll.
- Canvas redimensionado.
- Tela cheia.
- Diferentes resoluções.
- Pointer position.
- World position.
- Câmera seguindo o jogador.

Permitir que o jogador se movimente em uma direção enquanto mira em outra.

Criar retículo opcional de mira.

Permitir:

- Seleção de alvo por mouse.
- Seleção por Tab.
- Seleção do alvo mais próximo.
- Cancelamento da seleção.
- Ataque direcional sem alvo.

Não confundir coordenadas CSS do cursor com coordenadas do mundo.

---

## FASE AUX-10.08 — Mira pela webcam

Preservar o joystick virtual já existente.

Utilizar a mão de ação para selecionar alvos ou definir direção de ataque conforme o perfil configurado.

Investigar:

- Espelhamento duplicado.
- Inversão dos eixos.
- Handedness.
- Troca de identidade das mãos.
- Região calibrada.
- Conversão de landmarks.
- Jitter.
- Confiança.
- Perda de rastreamento.

Implementar cursor virtual ou indicador de direção.

Não assumir que apontar fisicamente para o monitor fornece uma coordenada de mundo precisa sem calibração.

Permitir assistência de mira.

Quando o rastreamento for perdido, cancelar a mira pendente ou preservar somente uma seleção válida conforme a política definida.

Não executar ataques involuntários com comandos obsoletos.

---

## FASE AUX-10.09 — Attack Direction Snapshot

Criar um contexto imutável ou versionado para cada instância de ataque.

Registrar:

- Attack ID.
- Move ID.
- Attacker ID.
- Target ID.
- Posição do atacante.
- Posição de emissão.
- Posição do alvo.
- Vetor de direção.
- Ângulo.
- Direção semântica.
- Momento de confirmação.
- Estratégia de targeting.

A política deverá definir quando a direção é fixada:

- Durante a preparação.
- No momento da liberação.
- Durante toda a execução.

Ataques direcionais comuns deverão preservar sua direção após a liberação.

Ataques teleguiados ou que acompanham um alvo deverão declarar essa característica explicitamente.

A animação, o projétil, a hitbox e o efeito visual deverão consumir o mesmo contexto resolvido.

Não recalcular independentemente a direção de ataque em cada renderer.

---

## FASE AUX-10.10 — Validação das oito direções de ataque

Criar testes determinísticos para:

- Norte.
- Nordeste.
- Leste.
- Sudeste.
- Sul.
- Sudoeste.
- Oeste.
- Noroeste.

Verificar:

- Vetor normalizado.
- Ângulo.
- Direção do sprite.
- Linha de emissão.
- Rotação do VFX.
- Trajetória do projétil.
- Hitbox.
- Impacto.
- Alvo atingido.

Testar todas as direções com diferentes posições da câmera.

Testar o jogador movimentando-se para norte enquanto ataca para leste.

Testar jogador parado, jogador em movimento e alvo em movimento.

Criar ferramenta de visualização da direção lógica e visual.

---

## FASE AUX-10.11 — Correção dos projéteis

Auditar Projectile System e Projectile Renderer.

Investigar:

- Velocidade.
- Direção.
- Normalização.
- Origem.
- Rotação.
- Distância máxima.
- Lifetime.
- Colisão.
- Delta time.
- Atualização duplicada.
- Trajetória visual diferente da lógica.

Cada projétil deverá possuir uma entidade lógica e uma representação visual associada.

O renderer deverá acompanhar a posição definida pela simulação.

Não movimentar independentemente o projétil lógico e seu sprite utilizando cálculos diferentes.

Implementar prevenção de atravessamento de alvos em alta velocidade, quando necessário.

Garantir que o projétil seja encerrado corretamente ao:

- Colidir.
- Atingir distância máxima.
- Expirar.
- Encontrar obstáculo.
- Ser cancelado.

---

## FASE AUX-10.12 — Correção dos efeitos visuais

Revisar as implementações AUX-08 e AUX-09.

Investigar:

- Spritesheets incorretas.
- Frames recortados incorretamente.
- Frames transparentes.
- Ângulos errados.
- Rotação duplicada.
- Escala excessiva.
- Origem incorreta.
- Alpha.
- Blend mode.
- Profundidade.
- Duração.
- Loop indevido.
- Efeitos que desaparecem prematuramente.
- Efeitos que permanecem após o ataque.
- Texturas antigas.
- Fallbacks silenciosos.

Preservar as fontes visuais priorizadas:

1. Recursos Mystery Dungeon autorizados.
2. Recursos específicos de Pokémon autorizados.
3. PixelFX.
4. PVFX Foundry.
5. Efeitos originais complementares.

Não apresentar efeitos genéricos como se fossem assets originais de Mystery Dungeon.

Verificar a origem e a autorização de utilização dos recursos.

Corrigir o uso real dos assets na cena de exploração.

Não limitar as correções ao VFX Studio.

---

## FASE AUX-10.13 — Pontos de emissão por habilidade

Criar um sistema reutilizável de pontos de emissão.

Exemplos:

- Ember: região da boca.
- Flamethrower: região da boca.
- Water Gun: região da boca.
- Vine Whip: região do bulbo.
- Razor Leaf: ponto apropriado do corpo.
- Scratch: região frontal.
- Thunderbolt: posição definida pelo targeting.
- Quick Attack: trajetória da investida.

Utilizar metadados PMDCollab quando semanticamente apropriados.

Permitir resolução por:

- Espécie.
- Forma.
- Animação.
- Direção.
- Frame.
- Habilidade.

Criar fallbacks documentados.

Não exigir cadastro manual de todos os frames de todas as espécies.

Garantir que a transformação do ponto de emissão respeite a escala e os offsets.

---

## FASE AUX-10.14 — Sincronização visual do combate

Garantir coerência entre:

- Preparação.
- Animação corporal.
- Emissão.
- Projétil.
- Hitbox.
- Impacto.
- Dano.
- Status.
- Recuperação.

A engine de combate continuará sendo a autoridade sobre o resultado.

Eventos de renderização não deverão determinar o dano.

Criar identificadores de correlação entre as etapas.

Garantir que a área visual dos ataques corresponda à área lógica dentro das tolerâncias definidas.

Ataques errados, bloqueados ou sem alvo válido deverão possuir feedback apropriado.

---

## FASE AUX-10.15 — Attack Debugger

Criar ou aprimorar uma ferramenta acessível no modo de desenvolvimento.

Exibir:

- Pokémon atacante.
- Posição.
- Direção de movimento.
- Direção visual.
- Direção da mira.
- Direção do ataque.
- Alvo.
- Ponto de emissão.
- Ângulo do projétil.
- Hitbox.
- Hurtbox.
- VFX ativo.
- Texture key.
- Fonte do efeito.
- Colisão.
- Dano aplicado.

Adicionar linhas de diagnóstico sobre o mapa.

Permitir congelar a simulação e avançar um step.

Permitir reproduzir um ataque com a mesma seed e o mesmo contexto.

Não incluir essa poluição visual no gameplay normal.

---

## FASE AUX-10.16 — Auditoria de conectividade dos cenários

Investigar os problemas de conexão observados no mapa.

Diferenciar:

1. Conectividade visual de tiles.
2. Conectividade lógica dos terrenos.
3. Conectividade de navegação.
4. Conectividade entre mapas e regiões.

Investigar:

- Caminhos interrompidos.
- Interseções incorretas.
- Cantos ausentes.
- Tiles incompatíveis.
- Bordas abruptas.
- Pontes desalinhadas.
- Água sobreposta à ponte.
- Terrenos isolados.
- Colisões invisíveis.
- Regiões inacessíveis.
- Entradas e saídas inválidas.

Identificar se a origem do problema está na geração lógica do mapa, no autotiling ou na seleção de frames do tileset.

---

## FASE AUX-10.17 — Correção do autotiling

Preservar a direção artística definida no AUX-07.

Fontes prioritárias:

- PixelHole's Overworld Tileset.
- PMDM como referência arquitetural.
- SkyTemple como referência dos formatos Mystery Dungeon.
- Recursos ambientais autorizados.
- Assets complementares originais.

Revisar:

- Bitmasks.
- Blob autotiling.
- Wang tiles, quando aplicáveis.
- Cantos internos.
- Cantos externos.
- Junções em T.
- Junções em cruz.
- Bordas.
- Transições.
- Margens.
- Variantes.

Utilizar as 47 configurações de vizinhança somente quando o tileset oferecer cobertura ou adaptação válida.

Não presumir que os índices dos tiles possuem o mesmo significado entre diferentes pacotes.

Criar tabelas explícitas de mapeamento.

Validar a extração dos tiles considerando:

- Tile width.
- Tile height.
- Margin.
- Spacing.
- First GID, quando aplicável.
- Flip flags, quando aplicáveis.
- Frames.
- Atlas.

Investigar especialmente a ponte e a água, que apresentam indícios de composição incorreta na imagem atual.

---

## FASE AUX-10.18 — Conectividade lógica dos mapas

A geração do cenário deverá começar pela definição lógica dos terrenos.

Fluxo esperado:

1. Definir regiões.
2. Definir pontos de interesse.
3. Definir caminhos.
4. Definir rios e obstáculos.
5. Definir travessias.
6. Validar conectividade.
7. Aplicar autotiling.
8. Adicionar decoração.
9. Construir navegação.
10. Validar novamente.

Não distribuir caminhos independentemente sem garantir suas conexões.

Utilizar flood fill, BFS, A* ou algoritmos apropriados para verificar acessibilidade.

Garantir rotas válidas entre:

- Spawn inicial.
- Objetivos de missões.
- Pontes.
- NPCs.
- Pontos de interesse.
- Saídas.
- Entradas de dungeons.
- Regiões obrigatórias.

Nem todas as áreas precisam ser acessíveis, desde que regiões isoladas sejam intencionais.

Testar múltiplas seeds.

---

## FASE AUX-10.19 — Pontes, rios e colisões

Corrigir a composição das pontes.

Garantir:

- Entrada conectada ao caminho.
- Saída conectada ao caminho.
- Largura coerente.
- Margens alinhadas.
- Água posicionada abaixo da estrutura.
- Ausência de frames indevidos.
- Colisões corretas.
- Navegação de jogadores e NPCs.
- Profundidade apropriada.

Separar a camada visual da classificação lógica do terreno.

Um tile de ponte deverá possuir regra de travessia explícita.

Não impedir passagem por causa da colisão da água que existe abaixo da ponte.

A animação da água não deverá alterar a geometria ou a navegabilidade.

---

## FASE AUX-10.20 — Conexões entre regiões

Revisar o World Registry e as definições em `content/worlds/`.

Cada conexão deverá definir:

- ID.
- Mapa de origem.
- Região de ativação.
- Mapa de destino.
- Ponto de entrada.
- Direção de chegada.
- Requisitos.
- Política de retorno.

Validar referências.

Impedir transições para posições bloqueadas.

Evitar loops de teletransporte ao chegar próximo ao portal.

Garantir que as conexões bidirecionais sejam válidas quando previstas.

Preservar o estado do jogador, companheiros, inventário e progresso durante a transição.

Criar visualização do grafo de conexões no World Inspector.

---

## FASE AUX-10.21 — Polimento da Floresta Verdejante

Aprimorar a composição visual sem abandonar os tilesets integrados.

Revisar:

- Caminhos.
- Vegetação.
- Árvores.
- Grama alta.
- Pedras.
- Flores.
- Rio.
- Ponte.
- Baús.
- Sombras.
- Escala.
- Áreas vazias.
- Distribuição de Pokémon.

Criar regiões visualmente distintas dentro do mapa.

Evitar padrões excessivamente repetitivos.

Utilizar variações controladas por seed.

Preservar a legibilidade das áreas de combate.

Não transformar a floresta em um cenário excessivamente carregado.

---

# ETAPA B — PROGRESSÃO E EVOLUÇÃO POKÉMON

## FASE AUX-10.22 — Auditoria da PokéAPI

Utilizar a documentação oficial:

https://pokeapi.co/docs/v2

Investigar a integração existente e os dados já provisionados.

Utilizar, conforme necessário:

- `/pokemon/{id-or-name}`
- `/pokemon-species/{id-or-name}`
- `/pokemon-form/{id-or-name}`
- `/evolution-chain/{id}`
- `/growth-rate/{id-or-name}`
- `/move/{id-or-name}`
- `/move-learn-method/{id-or-name}`
- `/version-group/{id-or-name}`
- `/type/{id-or-name}`
- `/ability/{id-or-name}`
- `/item/{id-or-name}`

Mapear:

- Espécies.
- Formas.
- Variedades.
- Atributos.
- Tipos.
- Habilidades passivas.
- Cadeias evolutivas.
- Curvas de crescimento.
- Experiência.
- Golpes.
- Métodos de aprendizado.
- Grupos de versões.
- Itens de evolução.

Não consultar a API durante o loop de gameplay.

Reutilizar o importador e cache existentes.

---

## FASE AUX-10.23 — Política de referência dos dados Pokémon

Os dados da PokéAPI possuem diferenças entre jogos e grupos de versões.

Definir uma política consistente.

Selecionar e documentar um grupo de versões principal para:

- Aprendizado de golpes.
- Valores de habilidades.
- Condições evolutivas, quando versionadas.
- Compatibilidade entre espécies.

Não misturar indiscriminadamente learnsets de todas as gerações.

Caso existam golpes de outras versões desejados pelo projeto, tratá-los como overrides explícitos de gameplay.

Separar:

- Dados oficiais importados.
- Dados normalizados.
- Regras adaptadas.
- Balanceamento próprio.
- Estado persistido do jogador.

Não modificar os arquivos brutos da PokéAPI para representar balanceamento personalizado.

Criar ADR documentando a política escolhida.

---

## FASE AUX-10.24 — Importação das cadeias evolutivas

Criar ou aprimorar o Evolution Registry.

Interpretar a estrutura recursiva de `evolution-chain`.

Cada cadeia deverá suportar:

- Espécie de origem.
- Espécie de destino.
- Formas.
- Ramificações.
- Múltiplas etapas.
- Condições alternativas.
- Requisitos simultâneos.
- Métodos de evolução.

Interpretar corretamente as condições aplicáveis à forma e ao grupo de versões.

Não limitar a estrutura a cadeias lineares.

Não assumir que todas as evoluções acontecem por nível.

Não executar expressões arbitrárias recebidas da API.

Utilizar somente mecanismos de avaliação validados e suportados.

---

## FASE AUX-10.25 — Evolution Requirement Engine

Criar uma engine orientada a dados para avaliar requisitos evolutivos.

Suportar inicialmente:

- Nível mínimo.
- Item de evolução.
- Felicidade.
- Amizade.
- Horário.
- Golpe conhecido.
- Tipo de golpe conhecido.

Preparar extensão para:

- Localização.
- Condições ambientais.
- Troca.
- Item equipado.
- Gênero, quando aplicável.
- Espécies na equipe.
- Condições especiais.
- Formas regionais.

Condições ainda não suportadas deverão permanecer explícitas.

Não tratar requisitos desconhecidos como automaticamente satisfeitos.

Não marcar uma evolução como disponível quando falta uma mecânica necessária.

Para evoluções por troca em um jogo offline, avaliar uma alternativa própria, como um item de ligação.

Documentar essa adaptação como regra do PokéMotion, e não como requisito oficial.

---

## FASE AUX-10.26 — Provisionamento automático das evoluções

Aprimorar o pipeline PMDCollab.

Ao provisionar uma espécie jogável, avaliar toda sua cadeia evolutiva.

Importar automaticamente, quando disponíveis e autorizados:

- Sprites.
- Retratos.
- Metadados.
- Animações.
- Offsets.
- Sombras.
- Formas.
- Dados da PokéAPI.
- Learnsets.
- Habilidades.
- Atributos.

Priorizar as cadeias dos cinco Pokémon iniciais.

Cobrir:

- Bulbasaur, Ivysaur e Venusaur.
- Charmander, Charmeleon e Charizard.
- Squirtle, Wartortle e Blastoise.
- Pikachu e suas evoluções aplicáveis.
- Eevee e suas oito evoluções.

A evolução não deverá exigir downloads durante sua execução.

Validar antecipadamente a disponibilidade dos recursos.

Caso os assets essenciais estejam ausentes, informar que a evolução ainda não está disponível.

Não evoluir o Pokémon para uma entidade invisível ou sem animações válidas.

---

## FASE AUX-10.27 — Sistema de experiência e níveis

Revisar a progressão existente.

Utilizar as curvas disponibilizadas em `growth-rate`.

Persistir:

- Experiência total.
- Nível.
- Experiência até o próximo nível.
- Experiência obtida por atividade.

Suportar:

- Combate.
- Missões.
- Resgates.
- Exploração.
- Dungeons.
- Treinamento, quando balanceado.

As fontes e quantidades de EXP deverão ser regras próprias do PokéMotion.

Implementar:

- Subida de múltiplos níveis quando necessário.
- Limite de nível configurado.
- Prevenção de EXP duplicada.
- Eventos de level up.
- Atualização de atributos.
- Verificação de novos golpes.
- Verificação de evolução.

Utilizar eventos de gameplay reais.

Não conceder experiência simplesmente porque um gesto foi reconhecido sem consequência de gameplay.

---

## FASE AUX-10.28 — Crescimento dos atributos

Utilizar como referência os atributos base das espécies provenientes da PokéAPI.

Revisar:

- HP.
- Attack.
- Defense.
- Special Attack.
- Special Defense.
- Speed.

Separar atributos oficiais de atributos derivados para o jogo.

Definir uma fórmula de progressão coerente com combate em tempo real.

Documentar:

- Fórmula.
- Arredondamento.
- Limites.
- Multiplicadores.
- Modificadores.
- Dificuldade.
- Efeitos temporários.

Não utilizar diretamente o base stat de velocidade como velocidade em pixels por segundo sem uma transformação apropriada.

Garantir que evoluções produzam mudanças coerentes de atributos sem prejudicar o balanceamento.

---

## FASE AUX-10.29 — Execução transacional da evolução

Criar ou consolidar um fluxo funcional de evolução.

Etapas:

1. Identificar evolução disponível.
2. Validar requisitos.
3. Validar recursos.
4. Exibir opções.
5. Solicitar confirmação.
6. Reservar ou validar itens necessários.
7. Executar a transição.
8. Atualizar espécie e forma.
9. Recalcular atributos.
10. Atualizar tipos.
11. Atualizar habilidades.
12. Resolver sprites.
13. Atualizar animações.
14. Atualizar hurtbox e ground anchor.
15. Persistir o novo estado.
16. Registrar evento.

Preservar:

- Identificador da instância.
- Nível.
- Experiência.
- Inventário.
- Histórico.
- Amizade.
- Missões.
- Golpes aprendidos.
- Maestria de golpes.
- Configurações.
- Relacionamentos.

Definir uma política consistente para HP após a evolução.

Evitar restaurar HP automaticamente se isso permitir exploração indevida do sistema.

Garantir rollback ou recuperação quando uma etapa falhar.

Não consumir duas vezes o item evolutivo.

---

## FASE AUX-10.30 — Animação de evolução

Criar uma experiência visual de evolução inspirada em Mystery Dungeon.

Utilizar os sprites PMDCollab da espécie anterior e posterior.

Fluxo visual:

- Preparação.
- Partículas de energia.
- Transição luminosa moderada.
- Alternância ou transformação visual.
- Revelação da nova espécie.
- Apresentação dos novos atributos.
- Atualização da interface.

Disponibilizar opção de reduzir efeitos luminosos.

Garantir que a animação não bloqueie a webcam indevidamente.

Não utilizar a conclusão visual como única garantia de que a evolução foi persistida.

Permitir recuperação consistente após interrupções.

---

## FASE AUX-10.31 — Interface de evolução

Adicionar uma interface integrada ao perfil do Pokémon.

Exibir:

- Espécie atual.
- Cadeia evolutiva.
- Evoluções disponíveis.
- Requisitos atendidos.
- Requisitos pendentes.
- Itens necessários.
- Preview da evolução.
- Comparação de atributos.
- Tipos.
- Golpes relevantes.
- Confirmação.

Suportar árvores ramificadas.

Permitir que Eevee escolha entre evoluções elegíveis.

Não executar automaticamente uma evolução quando existem múltiplas possibilidades sem escolha do jogador.

Permitir adiar evoluções disponíveis.

Integrar confirmação por teclado e gestos de menu.

---

## FASE AUX-10.32 — Aprendizado de golpes pela PokéAPI

Importar learnsets utilizando:

- Pokémon.
- Move.
- Move learn method.
- Version group.

Interpretar os níveis e métodos reais de aprendizado.

Tratar corretamente:

- Level-up.
- Golpes iniciais.
- Golpes aprendidos na evolução.
- Máquinas, quando implementadas.
- Tutores.
- Métodos especiais.

Não misturar learnsets incompatíveis sem política definida.

Criar uma estrutura normalizada para os golpes que cada espécie pode aprender.

Diferenciar:

- Golpe existente na PokéAPI.
- Golpe conhecido pelo Pokémon.
- Golpe aprendido.
- Golpe desbloqueado.
- Golpe equipado.
- Golpe funcional na engine.
- Golpe ainda não implementado.

---

## FASE AUX-10.33 — Move Learning Engine

Implementar aprendizado real de golpes.

Quando o Pokémon atingir os requisitos:

- Identificar os golpes elegíveis.
- Verificar compatibilidade.
- Registrar aprendizado.
- Notificar o jogador.
- Disponibilizar o golpe no catálogo pessoal.

Quando o Pokémon subir vários níveis de uma vez, avaliar todos os golpes aprendidos no intervalo.

Não perder golpes intermediários.

Impedir duplicações.

Preservar golpes já conhecidos após a evolução.

Tratar golpes exclusivos de formas conforme a política do jogo.

---

## FASE AUX-10.34 — Slots de habilidades

Implementar ou consolidar quatro slots de golpes equipados.

Cada slot deverá referenciar um golpe aprendido e funcional.

Permitir:

- Equipar.
- Desequipar.
- Substituir.
- Reordenar.
- Consultar detalhes.
- Comparar habilidades.
- Alterar associações de controle.

Não permitir equipar golpes inexistentes ou sem implementação funcional.

Não permitir modificações durante uma habilidade em execução.

Avaliar regras para alterações durante combate.

Manter o ataque básico quando aplicável.

Atualizar o HUD automaticamente após alteração dos slots.

---

## FASE AUX-10.35 — Integração das habilidades com gestos

Preservar os gestos definidos anteriormente:

- Punho fechado: ataque básico.
- Palma aberta: habilidade selecionada.
- Dois dedos: esquiva.
- Pinça: interação.
- Apontamento: seleção de alvo.
- Polegar para cima: confirmar.
- Polegar para baixo: cancelar.
- Movimento circular: preparar especial.
- Gesto de liberação: executar especial preparado.

Adicionar um mecanismo configurável para alternar entre as habilidades equipadas.

Evitar reutilizar um gesto que já possui outra finalidade no mesmo contexto.

Avaliar inicialmente:

- Seletor de habilidades.
- Menu radial.
- Atalhos de teclado.
- Gestos personalizados.
- Alternância contextual.

O Gesture Registry deverá ser a fonte única das associações.

Atualizar automaticamente o Guia do Treinador.

Não exigir um gesto diferente para cada ataque existente na PokéAPI.

---

## FASE AUX-10.36 — Sistema de PP e recursos de combate

Utilizar os dados de PP da PokéAPI como referência.

Avaliar a integração com:

- Cooldowns.
- Energia.
- Recursos.
- Recuperação.
- Itens.
- Descanso.
- Centros de recuperação.

Definir se cada golpe utilizará PP, cooldown ou uma combinação balanceada.

Evitar a sobreposição desnecessária de sistemas de restrição.

Tratar corretamente dados nulos da PokéAPI.

Um golpe com poder nulo não deverá ser automaticamente considerado inválido ou convertido em ataque de dano comum.

Suportar golpes de status, cura e efeitos especiais.

Criar uma política documentada para recuperação de PP.

---

## FASE AUX-10.37 — Move Mastery System

Implementar um sistema próprio de maestria de golpes inspirado no crescimento de habilidades de Mystery Dungeon.

Cada Pokémon deverá possuir progressão individual por golpe.

Registrar:

- Move ID.
- Mastery level.
- Mastery experience.
- Usos válidos.
- Acertos.
- Erros.
- Efeitos aplicados.
- Dano causado.
- Cura realizada.
- Histórico de melhorias.

A experiência de maestria deverá ser concedida por utilização efetiva.

Definir critérios apropriados para:

- Golpes ofensivos.
- Golpes de status.
- Golpes de cura.
- Golpes defensivos.
- Golpes de suporte.

Evitar progressão infinita por utilização repetitiva sem finalidade.

Não conceder maestria por comandos rejeitados, ataques duplicados ou habilidades canceladas antes da execução válida.

---

## FASE AUX-10.38 — Aprimoramento dos golpes

Criar regras de crescimento orientadas a dados.

Avaliar melhorias em:

- Poder.
- Precisão.
- PP máximo.
- Eficiência de recursos.
- Cooldown.
- Duração de efeitos.
- Alcance.
- Velocidade de projétil.
- Probabilidade de status.

Nem todos os atributos deverão aumentar para todos os golpes.

Definir limites individuais por estratégia de habilidade.

Proposta inicial de níveis:

- Maestria 1: habilidade aprendida.
- Maestria 2: primeira melhoria.
- Maestria 3: melhoria intermediária.
- Maestria 4: habilidade avançada.
- Maestria 5: domínio inicial máximo.

Os níveis são regras próprias do projeto e deverão ser validados por balanceamento.

Evitar escalonamento infinito.

Não ultrapassar limites de precisão ou probabilidades válidas.

Não permitir redução de cooldown abaixo de valores seguros para a engine e para o controle por gestos.

Quando uma melhoria alterar alcance, trajetória ou velocidade, atualizar a representação visual correspondente.

---

## FASE AUX-10.39 — Melhorias especiais por habilidade

Preparar suporte a modificadores específicos.

Exemplos de design:

### Tackle

- Melhoria de poder.
- Melhor recuperação.
- Impacto visual aprimorado.

### Vine Whip

- Melhoria de poder.
- Ajuste de cooldown.
- Maior alcance em níveis específicos, quando balanceado.

### Ember

- Melhoria de poder.
- Eficiência de PP.
- Ajuste controlado da chance de queimadura.

### Water Gun

- Melhoria de eficiência.
- Melhor alcance ou velocidade do projétil.

### Thunder Shock

- Melhoria de poder.
- Ajuste controlado de efeitos elétricos.

### Quick Attack

- Melhoria de recuperação.
- Aperfeiçoamento da investida.

Essas melhorias representam regras próprias do PokéMotion.

Não modificar os dados oficiais brutos da PokéAPI.

Não alterar o comportamento de uma habilidade de maneira incompatível com sua identidade.

---

## FASE AUX-10.40 — Move Coverage Registry

A PokéAPI disponibiliza centenas de golpes, mas possuir dados de um ataque não significa que sua implementação esteja pronta.

Criar estados explícitos:

- Imported.
- Normalized.
- Configured.
- Implemented.
- AnimationReady.
- VfxReady.
- Playable.
- Validated.
- Unsupported.

Para um golpe ser considerado jogável, deverá possuir, conforme aplicável:

- Definição.
- Estratégia lógica.
- Dano ou efeito funcional.
- Animação.
- VFX.
- Targeting.
- Regras de colisão.
- Cooldown ou PP.
- Integração com controles.
- Testes.

Priorizar todos os golpes utilizados pelos Pokémon iniciais e selvagens.

Expandir a cobertura para os golpes aprendidos pelas evoluções inicialmente suportadas.

Não permitir que um golpe seja utilizado somente porque seu registro foi importado da PokéAPI.

---

## FASE AUX-10.41 — Estratégias reutilizáveis de habilidades

Ampliar a Combat Engine para facilitar a implementação de novos golpes.

Consolidar estratégias para:

- Corpo a corpo.
- Investida.
- Projétil.
- Projéteis múltiplos.
- Feixe.
- Cone.
- Área radial.
- Área persistente.
- Ataque direcionado ao alvo.
- Dano periódico.
- Cura.
- Buff.
- Debuff.
- Status.
- Escudo.
- Recuperação.

Permitir composição orientada a dados.

Não criar um arquivo de engine completo para cada golpe.

Permitir extensão por estratégias especializadas quando a composição genérica não for suficiente.

Associar as estratégias aos recursos visuais previamente validados.

---

## FASE AUX-10.42 — Move Dex e interface de progressão

Aprimorar o Move Dex existente.

Exibir:

- Nome.
- Tipo.
- Categoria.
- Descrição.
- Poder base.
- Poder atual.
- Precisão.
- PP.
- Cooldown.
- Alcance.
- Efeitos.
- Método de aprendizado.
- Nível necessário.
- Maestria.
- EXP de maestria.
- Melhorias desbloqueadas.
- Próximas melhorias.
- Pokémon compatíveis.
- Estado de implementação.

Permitir preview animado utilizando a engine real.

Diferenciar visualmente os valores oficiais de referência dos valores balanceados pelo jogo.

Adicionar comparação entre habilidades.

Permitir equipar golpes através dessa interface.

---

## FASE AUX-10.43 — Perfil do Pokémon

Criar ou aprimorar uma tela de informações da instância Pokémon.

Disponibilizar abas ou seções para:

- Visão geral.
- Atributos.
- Experiência.
- Golpes.
- Maestria.
- Evoluções.
- Habilidades passivas.
- Histórico.
- Estatísticas de combate.

Apresentar sprite individual animado.

Adicionar retrato.

Exibir os atributos atuais e as próximas possibilidades de progressão.

Integrar a tela ao menu de pausa e ao HUD.

Utilizar dados reais da instância selecionada.

Não apresentar somente informações genéricas da espécie.

---

## FASE AUX-10.44 — Itens evolutivos

Revisar o sistema de itens e inventário.

Adicionar itens necessários às evoluções inicialmente suportadas.

Exemplos:

- Fire Stone.
- Water Stone.
- Thunder Stone.
- Leaf Stone.
- Ice Stone.

Utilizar dados da PokéAPI como referência.

Definir formas próprias de obtenção:

- Missões.
- Baús.
- Dungeons.
- Recompensas.
- Lojas, quando disponíveis.

Implementar uso efetivo.

Validar compatibilidade antes de consumir o item.

Não permitir consumo duplicado.

Os itens deverão possuir ícones, nomes localizados, descrições e integração real com o inventário.

---

## FASE AUX-10.45 — Amizade e requisitos especiais

Criar ou consolidar uma base funcional de amizade.

Persistir amizade por instância.

Avaliar ganhos por:

- Missões concluídas.
- Exploração.
- Combates.
- Cuidados.
- Alimentação.
- Atividades de treinamento.

Evitar crescimento ilimitado e repetição abusiva de eventos.

Integrar o sistema às evoluções que dependam desse requisito.

Implementar condições de horário somente se houver um sistema temporal funcional.

Documentar como o PokéMotion interpreta os períodos do dia.

Não fingir que uma condição está implementada quando o subsistema correspondente não existe.

---

## FASE AUX-10.46 — Persistência e compatibilidade de saves

Revisar o formato de save.

Adicionar suporte a:

- Identidade da instância.
- Espécie.
- Forma.
- Nível.
- Experiência total.
- Atributos.
- Golpes conhecidos.
- Golpes equipados.
- PP.
- Maestria.
- Amizade.
- Evoluções realizadas.
- Evoluções pendentes.
- Histórico de aprendizado.

Preservar compatibilidade com saves anteriores.

Criar migrations versionadas.

Utilizar os adaptadores existentes:

- Persistência Web.
- SQLite Desktop.

Não apagar o progresso para resolver incompatibilidades.

Testar a recuperação após interrupções durante a evolução.

Garantir consistência entre inventário, espécie, golpes e progressão.

---

# ETAPA C — INTEGRAÇÃO, TESTES E CONSOLIDAÇÃO

## FASE AUX-10.47 — Integração com eventos de domínio

Criar ou consolidar eventos tipados:

- ExperienceGained.
- LevelIncreased.
- MoveLearned.
- MoveEquipped.
- MoveExecuted.
- MoveMasteryExperienceGained.
- MoveMasteryLevelIncreased.
- EvolutionAvailable.
- EvolutionStarted.
- EvolutionCompleted.
- EvolutionFailed.
- FriendshipChanged.

Integrar:

- Missões.
- Conquistas.
- Pokédex.
- Inventário.
- HUD.
- Observatory.
- Saves.

Impedir processamento duplicado.

Não atualizar toda a interface a cada frame.

---

## FASE AUX-10.48 — HUD de gameplay

Aprimorar o HUD existente.

Exibir:

- Retrato.
- Nome.
- Nível.
- HP atual e máximo.
- Experiência.
- Golpes equipados.
- PP ou recursos utilizados.
- Cooldowns.
- Habilidade selecionada.
- Alvo.
- Indicador de evolução disponível.
- Feedback de maestria.

Exibir um retículo de mira discreto quando necessário.

Revisar as barras de HP dos Pokémon selvagens.

Reduzir a poluição visual causada por indicadores excessivamente grandes.

Manter a interface dentro do viewport.

Não utilizar IDs internos como `vine_whip` ou `scratch` como nomes finais quando houver traduções disponíveis.

---

## FASE AUX-10.49 — Progression Lab

Criar ou consolidar ferramentas de desenvolvimento para validar a progressão.

Permitir, em ambiente isolado:

- Selecionar espécie.
- Alterar nível.
- Conceder experiência.
- Consultar learnset.
- Desbloquear golpes elegíveis.
- Testar maestria.
- Simular requisitos evolutivos.
- Testar evolução.
- Comparar atributos.
- Visualizar cadeias evolutivas.
- Reiniciar a sessão.

As alterações de diagnóstico não deverão modificar automaticamente o save normal.

Não criar uma engine de evolução paralela.

Utilizar as mesmas implementações do gameplay.

---

## FASE AUX-10.50 — Testes automatizados

Criar testes unitários, integração, contratos, regressão visual e E2E.

### Ancoragem

- Estabilidade dos pés.
- Sombras.
- Origem.
- Offsets.
- Mudanças de frame.
- Direções.
- Elevação intencional.

### Mira

- Oito direções.
- Zoom.
- Câmera.
- Espelhamento.
- Mouse.
- Webcam.
- Alvo selecionado.
- Movimentação simultânea.

### Combate

- Origem dos projéteis.
- Trajetória.
- Hitboxes.
- Impactos.
- VFX.
- Cooldowns.
- PP.
- Dano.

### Mundo

- Autotiling.
- Interseções.
- Caminhos.
- Pontes.
- Margens.
- Colisões.
- Conectividade.
- Transições entre mapas.
- Múltiplas seeds.

### Evolução

- Por nível.
- Por item.
- Ramificada.
- Requisito não atendido.
- Forma incompatível.
- Asset ausente.
- Cancelamento.
- Persistência.
- Prevenção de duplicação.

### Aprendizado

- Golpes iniciais.
- Subida de nível.
- Múltiplos níveis.
- Evolução.
- Duplicação.
- Version groups.
- Equipamento.
- Golpes indisponíveis.

### Maestria

- Uso válido.
- Acertos.
- Efeitos válidos.
- Ataques cancelados.
- Comandos duplicados.
- Limites.
- Melhorias.
- Persistência.

---

## FASE AUX-10.51 — Fluxo vertical obrigatório

Utilizar Bulbasaur como primeiro cenário completo.

Validar:

1. Iniciar exploração normal.
2. Confirmar pés e sombra alinhados.
3. Movimentar pelas oito direções.
4. Navegar pelos caminhos.
5. Atravessar a ponte.
6. Selecionar um Pokémon selvagem.
7. Mirar em uma direção diferente da movimentação.
8. Executar Tackle.
9. Executar Vine Whip.
10. Confirmar direção correta.
11. Confirmar animação e VFX.
12. Confirmar impacto.
13. Receber experiência.
14. Subir de nível.
15. Aprender um golpe elegível.
16. Equipar o golpe.
17. Utilizar o golpe.
18. Ganhar experiência de maestria.
19. Atingir o requisito evolutivo.
20. Evoluir para Ivysaur.
21. Validar os novos sprites.
22. Validar os novos atributos.
23. Preservar golpes e maestria.
24. Salvar.
25. Reiniciar o jogo.
26. Restaurar o progresso.

Utilizar mecanismos controlados de desenvolvimento para atingir os níveis necessários durante os testes, sem modificar o balanceamento normal.

Repetir validações relevantes com Charmander, Squirtle, Pikachu e Eevee.

Testar uma evolução ramificada de Eevee e uma evolução por item.

---

## FASE AUX-10.52 — Performance e regressão da webcam

Preservar as otimizações realizadas no AUX-04.

Garantir que os novos sistemas não provoquem:

- Travamento durante ataques.
- Bloqueio da inferência.
- Reinicialização da câmera.
- Fila crescente de frames.
- Carregamento de assets durante combate.
- Atualizações excessivas do Angular.
- Escrita em disco a cada frame.
- Consultas externas durante gameplay.
- Geração procedural de VFX durante ataques.

Pré-carregar recursos necessários.

Executar benchmarks antes e depois.

Medir:

- FPS.
- Frame time.
- Latência de inferência.
- Latência de comandos.
- Tempo de combate.
- Tempo de atualização da IA.
- Recursos ativos.
- Memória.
- Tempo de persistência.

Separar validações simuladas das realizadas com webcam física.

---

## FASE AUX-10.53 — Evidências visuais

Produzir screenshots e sequências de frames da cena normal de gameplay.

Registrar:

- Pokémon antes e depois da correção de ancoragem.
- Sombras corrigidas.
- Ataques nas oito direções.
- Mira independente da movimentação.
- VFX de preparação, execução e impacto.
- Caminhos corrigidos.
- Interseções.
- Ponte e água.
- Transições entre mapas.
- Tela de perfil.
- Aprendizado de golpe.
- Equipamento de habilidades.
- Maestria.
- Tela de evolução.
- Animação de evolução.
- Pokémon evoluído em exploração.

Utilizar a mesma seed, câmera e condições quando realizar comparações.

Não utilizar somente screenshots das ferramentas de desenvolvimento como evidência.

Não incluir imagens pessoais da webcam.

Salvar em:

`docs/reports/assets/aux-10/`

Inspecionar visualmente as evidências.

---

## FASE AUX-10.54 — Limpeza e revisão arquitetural

Revisar o código após as correções.

Identificar:

- Sistemas de coordenadas duplicados.
- Funções de mira redundantes.
- Renderers antigos.
- Offsets hardcoded.
- Fallbacks obsoletos.
- Definições de golpes duplicadas.
- Regras de evolução hardcoded.
- Conteúdo não utilizado.
- Registries duplicados.
- Assets sem consumidores.

Remover somente recursos comprovadamente obsoletos.

Preservar licenças, créditos, fixtures e histórico necessário.

Não excluir dados do usuário.

Manter as regras arquiteturais Angular e Rust.

---

## FASE AUX-10.55 — Documentação final

Produzir:

- `docs/reports/AUX-10-final-report.md`
- `docs/reports/AUX-10-root-cause-analysis.md`
- `docs/reports/AUX-10-sprite-anchor-report.md`
- `docs/reports/AUX-10-animation-report.md`
- `docs/reports/AUX-10-targeting-report.md`
- `docs/reports/AUX-10-projectile-report.md`
- `docs/reports/AUX-10-vfx-correction-report.md`
- `docs/reports/AUX-10-world-connectivity-report.md`
- `docs/reports/AUX-10-autotiling-report.md`
- `docs/reports/AUX-10-pokeapi-integration-report.md`
- `docs/reports/AUX-10-evolution-system-report.md`
- `docs/reports/AUX-10-evolution-coverage-report.md`
- `docs/reports/AUX-10-experience-progression-report.md`
- `docs/reports/AUX-10-move-learning-report.md`
- `docs/reports/AUX-10-move-mastery-report.md`
- `docs/reports/AUX-10-move-coverage-report.md`
- `docs/reports/AUX-10-save-migration-report.md`
- `docs/reports/AUX-10-visual-validation-report.md`
- `docs/reports/AUX-10-performance-report.md`
- `docs/reports/AUX-10-regression-report.md`
- `docs/reports/AUX-10-functional-validation-matrix.md`
- `docs/reports/AUX-10-remaining-backlog.md`

Relatórios relacionados poderão ser consolidados sem perda de informações.

Criar ou atualizar SPECs e ADRs para:

- Coordinate System.
- Ground Anchor.
- Sprite Animation.
- Targeting System.
- Attack Context.
- Projectile System.
- VFX Synchronization.
- World Connectivity.
- Autotiling.
- Pokémon Evolution.
- Experience Progression.
- Move Learning.
- Move Mastery.
- Move Equipment.
- Save Versioning.

Atualizar AGENTS.md, regras, skills, README.md, ROADMAP.md e CHANGELOG.md.

---

# 3. Critérios globais de aceite

## Correções obrigatórias

- Pokémon terrestres visualmente apoiados no terreno.
- Sombras alinhadas.
- Animações estáveis.
- Ataques executados na direção correta.
- Mira independente da movimentação.
- Projéteis sincronizados com a simulação.
- Efeitos visuais corrigidos.
- Hitboxes coerentes.
- Caminhos conectados.
- Autotiling funcional.
- Pontes e rios corretamente compostos.
- Regiões conectadas.
- Ausência de regressão da webcam.

## Novas funcionalidades obrigatórias

- Importação das cadeias evolutivas.
- Interpretação dos requisitos.
- Curvas de experiência.
- Crescimento dos atributos.
- Evolução funcional por nível.
- Evolução funcional por item.
- Suporte a evoluções ramificadas.
- Provisionamento das espécies evoluídas.
- Aprendizado de golpes.
- Slots de habilidades.
- Integração com gestos.
- Sistema de PP ou recursos balanceados.
- Maestria individual dos golpes.
- Aprimoramento funcional.
- Interface de perfil.
- Interface de evolução.
- Move Dex atualizado.
- Persistência e migrations.
- Testes.
- Evidências.
- Documentação.

---

# 4. Ordem obrigatória

Executar inicialmente:

1. Auditoria.
2. Sistema de coordenadas.
3. Ancoragem.
4. Sombras.
5. Animações.
6. Mira.
7. Direção dos ataques.
8. Projéteis.
9. VFX.
10. Conectividade dos cenários.
11. Autotiling.
12. Validação das correções.

Somente após estabilizar os problemas críticos, avançar para:

13. PokéAPI.
14. Cadeias evolutivas.
15. Experiência.
16. Atributos.
17. Evolução.
18. Aprendizado de golpes.
19. Slots.
20. Maestria.
21. Interfaces.
22. Persistência.
23. Testes.
24. Auditoria final.

Não iniciar uma nova expansão de conteúdo antes de corrigir os problemas críticos relatados.

---

# 5. Instrução final

Não se limite a realizar uma auditoria ou gerar novos contratos, registries e manifests.

Implemente efetivamente as correções e funcionalidades.

Execute o jogo pela rota normal.

Valide os Pokémon no terreno, a direção dos ataques, os efeitos e a conexão dos cenários.

Utilize a PokéAPI para construir uma base real de progressão, respeitando a distinção entre dados oficiais e regras próprias do PokéMotion.

Não declare uma evolução funcional se ela não alterar a espécie, os atributos, os sprites e o estado persistido.

Não declare um golpe implementado se ele existir apenas no catálogo.

Não declare maestria funcional se a melhoria não produzir consequências reais no gameplay.

Ao finalizar, apresentar:

- Problemas identificados.
- Causas comprovadas.
- Correções realizadas.
- Arquivos modificados.
- Cadeias evolutivas suportadas.
- Evoluções funcionais.
- Golpes disponíveis.
- Cobertura de aprendizado.
- Regras de maestria.
- Testes.
- Evidências visuais.
- Benchmarks.
- Limitações.
- Pendências.

Diferenciar validações realizadas por testes automatizados de validações realizadas com webcam física.

O objetivo final é consolidar um jogo Pokémon de exploração visualmente coerente, com combate preciso e um sistema expansível de evolução, aprendizado e aprimoramento de golpes.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T12:39:06-03:00.
</ADDITIONAL_METADATA>
