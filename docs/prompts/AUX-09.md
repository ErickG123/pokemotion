# AUX-09 — PokéMotion: Auditoria de Assets, Integração Real dos Tilesets Mystery Dungeon e Consolidação Visual do Gameplay

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, desenvolvido utilizando Angular, TypeScript, Phaser, MediaPipe, Tauri e Rust.

Nas fases anteriores foram estabelecidas as seguintes iniciativas:

- AUX-01: aprimoramento visual e integração da webcam.
- AUX-02: Pokémon selvagens e combate.
- AUX-03: manual de gestos, animações e efeitos.
- AUX-04: estabilidade e performance Web.
- AUX-05: Rust e Tauri.
- AUX-06: completude funcional e conteúdo.
- AUX-07: reformulação visual dos cenários.
- AUX-08: reformulação visual dos ataques e VFX.

Durante os testes realizados após essas implementações, o usuário identificou que os cenários ainda apresentam aparência muito semelhante aos assets procedurais originais.

Existe a suspeita de que os importadores, manifests, ferramentas e arquivos de assets tenham sido criados, mas que os recursos não estejam efetivamente sendo utilizados pela cena principal do jogo.

Precisamos investigar e corrigir essa situação.

O objetivo desta etapa não é criar novamente toda a infraestrutura de assets.

O objetivo é garantir que os recursos gráficos discutidos e implementados nas fases AUX-07 e AUX-08 estejam efetivamente integrados, carregados e renderizados durante o gameplay normal.

Priorizar a versão Web, pois é o ambiente atualmente utilizado pelo usuário para testar o jogo.

---

## 2. Fontes de assets e referências obrigatórias

### Pokémon e animações

PMDCollab/SpriteCollab:

https://github.com/PMDCollab/SpriteCollab

https://sprites.pmdcollab.org/

### Cenários externos

PixelHole's Overworld Tileset:

https://pixelhole.itch.io/pixelholes-overworld-tileset

### Arquitetura e formatos Mystery Dungeon

PMDM:

https://github.com/Otaku17/pmdm

SkyTemple:

https://github.com/SkyTemple

https://wiki.skytemple.org/index.php/Dungeon_Tileset

Pokémon Mystery Dungeon: Origins:

https://wiki.pmdo.pmdcollab.org/

### Efeitos específicos de Mystery Dungeon

The Spriters Resource — Attack Effects:

https://www.spriters-resource.com/ds_dsi/pokemonmysterydungeonexplorersofsky/asset/85692/

Documentação de animações:

https://wiki.skytemple.org/index.php/Animation_ID

### Referências complementares de combate

Pokémon Showdown:

https://github.com/smogon/pokemon-showdown-client

Gen 9 Move Animation Project:

https://www.eeveeexpo.com/resources/1480/

### Bibliotecas complementares de efeitos

PixelFX:

https://github.com/patch-gg/pixelfx

PVFX Foundry:

https://nerijs.itch.io/pvfx-foundry

## Ordem de prioridade

Para cenários:

1. Assets autorizados do PixelHole.
2. Recursos compatíveis com Pokémon Mystery Dungeon cuja utilização seja permitida.
3. Assets originais complementares.
4. Assets procedurais antigos somente como fallback explícito.

Para ataques:

1. Efeitos específicos de Mystery Dungeon cuja utilização seja permitida.
2. Efeitos Pokémon compatíveis provenientes de fontes autorizadas.
3. PixelFX e PVFX Foundry adaptados à direção artística.
4. Efeitos originais complementares.
5. Efeitos genéricos antigos somente como fallback explícito.

O Ninja Adventure não deverá ser utilizado como fonte visual principal, pois o usuário optou por uma direção artística mais próxima de Pokémon.

Não confundir licença de código-fonte com licença dos assets gráficos.

Verificar as condições de utilização de cada recurso. Não contornar restrições de download, pagamento ou redistribuição. Para recursos proprietários, utilizar somente arquivos fornecidos ou adquiridos legitimamente para os quais exista permissão aplicável.

Quando um recurso específico não estiver disponível para uso, registrar a limitação e utilizar uma alternativa original ou licenciada.

---

# FASE AUX-09.00 — Auditoria das entregas AUX-07 e AUX-08

Ler integralmente:

- AGENTS.md.
- Regras e skills em `.agents`.
- SPECs e ADRs.
- Relatórios AUX-07.
- Relatórios AUX-08.
- Prompts originais.
- Relatórios de cobertura de assets.
- Relatórios de validação visual.
- Relatórios de performance.
- Manifests existentes.
- Scripts de provisionamento.

Identificar tudo que foi efetivamente implementado.

Mapear:

- Importadores.
- Downloaders.
- Conversores.
- Tilesets.
- Spritesheets.
- Texture atlases.
- Manifests.
- Registries.
- Schemas.
- Loaders.
- World Engine.
- VFX Engine.
- Animation Engine.
- Ferramentas de desenvolvimento.
- Cenas Phaser.
- Recursos publicados no build Web.

Para cada funcionalidade, classificar:

- Planejada.
- Implementada.
- Importada.
- Processada.
- Disponível no build.
- Carregada em runtime.
- Efetivamente renderizada no gameplay.
- Validada visualmente.
- Utilizada somente em ferramenta de desenvolvimento.
- Não integrada.
- Utilizada como fallback.
- Obsoleta.

Não tratar a existência de um arquivo ou manifesto como evidência de utilização real.

Criar:

`docs/reports/AUX-09-baseline-report.md`

`docs/reports/AUX-09-aux07-aux08-audit.md`

---

# FASE AUX-09.01 — Inventário físico dos assets

Auditar todos os arquivos gráficos presentes no repositório.

Investigar especialmente:

- `assets/`
- `public/`
- `content/`
- `assets/environment/`
- `assets/pokemon/`
- `assets/vfx/`
- `assets/generated/`
- `assets/sources/`
- Diretórios de cache.
- Diretórios utilizados pelos scripts de importação.
- Diretórios efetivamente incluídos no build Angular.

Adaptar os caminhos à estrutura real do projeto.

Para cada asset, registrar:

- Identificador.
- Nome.
- Fonte.
- Autor.
- Licença.
- Caminho original.
- Caminho processado.
- Caminho publicado.
- Dimensões.
- Formato.
- Hash.
- Categoria.
- Versão.
- Manifest correspondente.
- Consumidores.
- Estado de utilização.

Classificar os recursos em:

- PixelHole original.
- PixelHole processado.
- Recursos Mystery Dungeon autorizados.
- PMDCollab.
- PixelFX.
- PVFX Foundry.
- Assets originais.
- Assets procedurais antigos.
- Assets temporários.
- Assets desconhecidos.
- Assets sem utilização.

Investigar se os arquivos externos realmente foram importados ou se somente os diretórios e contratos foram criados.

Não inventar recursos ausentes.

---

# FASE AUX-09.02 — Rastreabilidade completa dos assets

Mapear o caminho real de cada asset:

Fonte externa → Importador → Arquivo original → Processamento → Manifest → Registry → Build Angular → Loader Phaser → Texture Manager → Game Object → Renderização.

Investigar em quais etapas ocorre perda de integração.

Verificar:

- Assets importados, mas não processados.
- Assets processados, mas não publicados.
- Assets publicados, mas não registrados.
- Texturas registradas, mas nunca utilizadas.
- Manifests existentes, mas ignorados.
- Registries utilizados somente por ferramentas de desenvolvimento.
- Mapas antigos carregando texturas antigas.
- VFX Studio utilizando efeitos diferentes do gameplay.
- Importações duplicadas.
- Referências quebradas.
- Chaves de texturas incompatíveis.
- Fallbacks silenciosos.

Criar uma matriz de rastreabilidade contendo todos os estágios.

Um asset somente deverá ser considerado integrado quando houver evidência de que é utilizado na cena normal do jogo.

---

# FASE AUX-09.03 — Auditoria da cena principal de exploração

Identificar a rota e a cena Phaser realmente utilizadas quando o jogador inicia uma exploração pelo menu principal.

Não limitar a auditoria ao World Generator, Visual Lab, Tileset Studio ou ferramentas de desenvolvimento.

Mapear:

- Componente Angular responsável.
- Inicialização do Phaser.
- Scene Registry.
- Boot Scene.
- Preload Scene.
- Exploration Scene.
- World Renderer.
- Tilemap Loader.
- Environment Registry.
- Texture Manager.
- Entity Renderer.
- Combat Renderer.
- VFX Renderer.

Investigar se existem múltiplas implementações concorrentes.

Exemplos:

- World Renderer antigo e novo.
- Tileset Registry antigo e novo.
- Map Generator antigo e novo.
- VFX Engine antiga e nova.
- Cena de demonstração e cena real.
- Pipeline procedural antigo e pipeline externo novo.

Identificar qual implementação é realmente instanciada.

Consolidar as implementações quando necessário.

Não manter duas pipelines completas sem justificativa.

---

# FASE AUX-09.04 — Investigação dos fallbacks visuais

Auditar todos os mecanismos de fallback de texturas.

Investigar situações em que:

- Uma textura não existe.
- Um arquivo falha ao carregar.
- Um manifest não é encontrado.
- Uma configuração não está disponível.
- Um identificador é inválido.
- O tileset não possui determinado terreno.
- Uma animação está ausente.
- Um efeito não está registrado.

Verificar se nessas situações o jogo retorna silenciosamente para os assets procedurais antigos.

Implementar estados explícitos:

- ExternalAssetLoaded.
- OriginalAssetLoaded.
- ProceduralFallback.
- MissingAsset.
- InvalidAsset.
- LoadingError.
- UnsupportedFormat.

Adicionar logs estruturados para utilização de fallback.

No modo de desenvolvimento, permitir ativar uma política estrita para identificar assets essenciais ausentes.

Essa política deverá impedir que a ausência dos novos assets passe despercebida durante a validação.

Na versão normal, manter recuperação apropriada, sem provocar falhas desnecessárias para o jogador.

Não permitir que um fallback genérico seja contabilizado como integração bem-sucedida de um asset externo.

---

# FASE AUX-09.05 — Validação do PixelHole's Overworld Tileset

Verificar se os arquivos do PixelHole realmente estão disponíveis no projeto ou em uma origem local configurada.

Identificar:

- Versão utilizada.
- Conteúdo disponível.
- Licença aplicável.
- Dimensões originais dos tiles.
- Formatos.
- Margens.
- Espaçamento.
- Transparência.
- Paleta.
- Variações.
- Terrenos.
- Árvores.
- Objetos.
- Construções.
- Água.
- Transições.

Não presumir que a versão gratuita possui todos os recursos da versão premium.

Não criar um arquivo procedural e identificá-lo como PixelHole.

Preservar os arquivos originais quando houver autorização para seu armazenamento.

Criar um manifesto que diferencie claramente:

- Asset original.
- Asset convertido.
- Asset adaptado.
- Asset complementar.
- Asset ausente.

Garantir que a Floresta Verdejante utilize efetivamente os tiles importados ou suas conversões autorizadas.

Caso os arquivos ainda não tenham sido adquiridos ou disponibilizados, implementar a importação local, documentar os recursos necessários e registrar a integração como pendente.

Não declarar que o PixelHole está integrado se o jogo estiver utilizando somente assets originais gerados como substitutos.

---

# FASE AUX-09.06 — Validação dos recursos específicos de Mystery Dungeon

Investigar os formatos e recursos analisados durante o AUX-07.

Estudar a abordagem utilizada por PMDM, SkyTemple e PMDO.

Identificar mecanismos relevantes para:

- Tilesets.
- Dungeon tiles.
- Transições.
- Variantes.
- Paredes.
- Pisos.
- Água.
- Colisões.
- Camadas.
- Objetos.
- Animações.
- Mapas de cidades.
- Geração procedural.

Separar claramente:

- Código reutilizável sob licença compatível.
- Formatos de dados.
- Algoritmos.
- Referências arquiteturais.
- Assets proprietários.
- Assets comunitários autorizados.

Quando existirem recursos Mystery Dungeon autorizados para utilização, implementar ou corrigir sua conversão para formatos compatíveis com Phaser.

Não extrair ou copiar indiscriminadamente recursos de outros fangames.

Não declarar que um tileset pertence a Mystery Dungeon somente porque possui dimensões semelhantes ou aparência inspirada no jogo.

Documentar a origem real de cada recurso.

---

# FASE AUX-09.07 — Correção do carregamento de assets no Angular

Auditar a configuração do build Angular.

Verificar:

- Configuração de assets.
- Diretório public.
- Caminhos relativos.
- Base href.
- URLs dos recursos.
- Arquivos JSON.
- PNGs.
- Texture atlases.
- Cache.
- Service Workers, quando existentes.
- Recursos publicados.
- Build de produção.

Investigar se os novos assets existem no repositório, mas não são copiados para o diretório servido pelo Angular.

Validar os recursos diretamente pelo navegador.

Verificar:

- Status HTTP.
- Content-Type.
- Tamanho do arquivo.
- Conteúdo retornado.
- Hash correspondente.
- Erros 404.
- Respostas HTML indevidas.
- Caminhos inconsistentes.
- Versões antigas em cache.

Não considerar HTTP 200 como prova suficiente de que uma imagem válida foi carregada.

Validar o conteúdo e suas dimensões.

Executar testes tanto no servidor de desenvolvimento quanto no build Web de produção.

Garantir que os recursos continuem acessíveis offline após provisionamento, conforme a arquitetura existente.

---

# FASE AUX-09.08 — Correção do Texture Manager do Phaser

Auditar todas as texturas registradas durante a exploração.

Para cada textura, identificar:

- Chave.
- Arquivo de origem.
- Dimensões.
- Atlas.
- Frames.
- Cena responsável pelo carregamento.
- Quantidade de objetos consumidores.
- Estado de utilização.

Investigar:

- Chaves duplicadas.
- Colisões entre nomes.
- Texturas antigas sobrescrevendo novas.
- Texturas procedurais registradas com nomes de assets externos.
- Frames incorretos.
- Texturas registradas, mas sem consumidores.
- Assets carregados após a inicialização do mapa.
- Texturas ausentes substituídas silenciosamente.

Criar chaves estáveis e rastreáveis.

Exemplo conceitual:

`environment.pixelhole.forest.grass`

`environment.pixelhole.forest.tree-oak`

`environment.original.cave.wall`

`vfx.mystery-dungeon.fire.ember`

Os nomes deverão refletir a origem efetiva dos recursos.

Não utilizar identificadores que atribuam falsamente a origem de um asset.

Garantir que a troca de tileset realmente altere a textura utilizada pelos objetos renderizados.

---

# FASE AUX-09.09 — Aplicação real dos tilesets no gameplay

Substituir os assets ambientais antigos pelos recursos novos efetivamente disponíveis.

Revisar:

- Grama.
- Grama alta.
- Terra.
- Caminhos.
- Areia.
- Água.
- Margens.
- Árvores.
- Arbustos.
- Flores.
- Pedras.
- Troncos.
- Cercas.
- Pontes.
- Construções.
- Paredes.
- Pisos de cavernas.
- Decorações.

Não utilizar formas geométricas genéricas quando existir um sprite ambiental adequado.

Os elementos precisam ser aplicados na cena principal de exploração.

Não limitar os novos assets a:

- Galerias.
- Ferramentas de preview.
- Screenshots de demonstração.
- Tileset Studio.
- World Generator.
- Environment Lab.

Garantir que o mapa carregado pelo jogador utilize as mesmas definições validadas pelas ferramentas.

Preservar a geração procedural de mapas, mas utilizar tilesets reais para a composição visual.

---

# FASE AUX-09.10 — Reconstrução visual da Floresta Verdejante

Utilizar a Floresta Verdejante como cenário principal de validação.

Reformular sua composição visual utilizando os novos recursos.

O mapa deverá possuir:

- Clareiras naturais.
- Árvores detalhadas.
- Diferentes variedades de vegetação.
- Arbustos.
- Grama alta visualmente coerente.
- Caminhos com curvas e transições.
- Pedras com acabamento em pixel art.
- Troncos.
- Flores proporcionais.
- Rio.
- Margens detalhadas.
- Ponte.
- Áreas de exploração.
- Regiões de spawn.
- Pontos de interesse.
- Pequenos ambientes de combate.

Evitar:

- Grandes extensões de grama sem composição.
- Repetição evidente do mesmo tile.
- Objetos distribuídos em padrões artificiais.
- Caminhos excessivamente retos.
- Flores representadas somente por retângulos.
- Árvores formadas por círculos e retângulos.
- Pedras genéricas.
- Água com padrões visuais desconectados.

Manter a navegação, missões, pontos de entrada e saída e funcionalidades existentes.

Não destruir o conteúdo funcional ao reformular sua apresentação visual.

---

# FASE AUX-09.11 — Autotiling efetivamente integrado

Revisar o Blob Autotiling estabelecido no AUX-07.

Investigar se ele está sendo realmente utilizado durante a geração e renderização dos mapas.

Utilizar a abordagem de vizinhança de 47 configurações quando os assets possuírem cobertura compatível.

Não presumir que todos os tilesets utilizam o mesmo formato.

Implementar adaptadores para diferentes layouts.

Validar:

- Bordas externas.
- Bordas internas.
- Cantos.
- Transições diagonais.
- Interseções.
- Caminhos.
- Margens.
- Água.
- Paredes.
- Terrenos isolados.
- Terrenos conectados.
- Variantes.

Gerar uma galeria de validação das configurações de vizinhança.

Garantir que os tiles escolhidos pelo autotiling sejam os frames corretos dos assets importados.

Não utilizar apenas retângulos com bordas desenhadas por código para simular autotiling.

---

# FASE AUX-09.12 — Consistência da escala visual

Revisar a relação entre:

- Dimensões dos tiles.
- Dimensões originais dos Pokémon.
- Zoom.
- Resolução lógica.
- Resolução de renderização.
- Tamanho das árvores.
- Tamanho das construções.
- Tamanho das pedras.
- Largura dos caminhos.
- Largura das pontes.
- Tamanho dos efeitos visuais.

Investigar se os sprites estão sendo ampliados excessivamente.

A imagem atual apresenta uma ampliação bastante perceptível dos pixels e elementos ambientais.

Definir uma escala de referência baseada na comparação visual com os sprites PMDCollab.

Não combinar arbitrariamente tiles de 16 × 16, 24 × 24 e 32 × 32.

Definir uma estratégia documentada para integrar recursos com dimensões diferentes.

Priorizar:

- Escala coerente.
- Pixel art nítida.
- Nearest-neighbor.
- Câmera responsiva.
- Ausência de distorção.
- Ausência de ampliação exagerada.

Ajustar a câmera quando necessário para exibir uma área maior do mundo sem comprometer a identificação dos Pokémon.

---

# FASE AUX-09.13 — Profundidade, oclusão e sombras

Corrigir a integração dos Pokémon com o ambiente.

Implementar ou validar:

- Y-sorting baseado na posição dos pés.
- Camadas de terreno.
- Decoração inferior.
- Entidades.
- Copas de árvores.
- Decoração superior.
- Efeitos ambientais.
- Efeitos de combate.

Garantir que os Pokémon possam passar atrás de árvores e objetos elevados.

Revisar a oclusão do jogador.

Corrigir sombras aparentemente afastadas dos personagens.

Investigar:

- Offsets.
- Origem.
- Escala.
- Ponto de contato.
- Metadados PMDCollab.
- Posição física.
- Posição visual.
- Animações de salto.
- Animações de voo.

Utilizar sombras compatíveis com a posição real dos pés.

Quando existirem recursos de sombra adequados nos dados importados, utilizá-los conforme sua semântica.

Não aplicar um offset global arbitrário para todas as espécies.

---

# FASE AUX-09.14 — Água e elementos ambientais animados

Substituir a aparência simplificada da água por recursos compatíveis com a direção artística.

Utilizar, quando disponíveis:

- Spritesheets de água.
- Frames animados.
- Margens animadas.
- Espuma.
- Ondas.
- Cachoeiras.
- Pequenos reflexos.

Garantir que a geometria da água não seja ampliada ou reduzida a cada frame.

A animação deverá ocorrer pela alteração dos frames, texturas ou mecanismos apropriados.

Manter estabilidade das colisões.

Implementar animações ambientais para:

- Grama alta.
- Folhas.
- Árvores.
- Flores.
- Partículas ambientais.
- Pequenos efeitos de vento.

Utilizar efeitos com moderação.

Não introduzir gargalos que comprometam a captura da webcam.

---

# FASE AUX-09.15 — Auditoria física dos efeitos de ataques

Investigar todos os assets de VFX atualmente disponíveis.

Verificar quais recursos foram efetivamente importados das fontes analisadas no AUX-08.

Classificar:

- Mystery Dungeon específico.
- Pokémon Showdown.
- Pokémon Essentials.
- PixelFX.
- PVFX Foundry.
- Original.
- Procedural antigo.
- Placeholder.
- Ausente.

Para cada efeito, registrar:

- Fonte.
- Licença.
- Arquivo.
- Spritesheet.
- Frames.
- Duração.
- Dimensões.
- Origem.
- Escala.
- Direção.
- Habilidades associadas.
- Utilização real.

Investigar se a implementação anterior apenas criou manifests ou registros de efeitos sem incluir os arquivos gráficos correspondentes.

Não contabilizar efeitos cadastrados sem recursos válidos.

---

# FASE AUX-09.16 — Integração de efeitos específicos de Mystery Dungeon

Avaliar a disponibilidade dos efeitos específicos de Pokémon Mystery Dungeon discutidos anteriormente.

Quando houver recursos autorizados, implementar ou corrigir:

- Importação.
- Extração de frames.
- Conversão de paletas, quando necessária.
- Transparência.
- Organização de spritesheets.
- Metadados.
- Durações.
- Texture atlas.
- Posicionamento.
- Direções.
- Escala.

Investigar se os recursos dependem de composição de múltiplos sprites ou de metadados adicionais.

Não presumir que toda animação original pode ser reproduzida simplesmente carregando um PNG como spritesheet uniforme.

Utilizar os formatos e metadados reais quando disponíveis.

Quando não houver permissão ou dados suficientes para reproduzir determinado efeito original, utilizar um efeito autorizado ou original equivalente.

Identificar claramente no catálogo:

- Efeito original específico da franquia.
- Efeito adaptado.
- Efeito inspirado.
- Efeito genérico complementar.

Não apresentar um efeito genérico como se fosse o efeito original de Mystery Dungeon.

---

# FASE AUX-09.17 — Auditoria da VFX Engine em runtime

Mapear o fluxo real de ataque:

Input → Combat Command → Move Registry → Combat Engine → Animation Engine → VFX Registry → VFX Renderer → Phaser.

Investigar:

- Ataques que não solicitam efeito.
- Ataques utilizando VFX IDs antigos.
- VFX IDs inexistentes.
- Manifests não carregados.
- Efeitos que não são registrados.
- Efeitos carregados, mas não instanciados.
- Objetos invisíveis.
- Alpha incorreto.
- Profundidade incorreta.
- Escala inadequada.
- Origem incorreta.
- Frames inválidos.
- Duração zero.
- Efeitos destruídos antes de serem exibidos.
- Efeitos disponíveis somente no VFX Studio.

Garantir que o efeito seja instanciado na cena de exploração real.

O VFX Studio e o Move Dex deverão utilizar a mesma engine e os mesmos assets do jogo.

Não manter implementações visuais mais completas apenas nas ferramentas de diagnóstico.

---

# FASE AUX-09.18 — Associação real de habilidades e efeitos

Auditar todos os arquivos em `content/moves/` ou diretório equivalente.

Para cada habilidade, validar:

- Animação do Pokémon.
- Efeito de preparação.
- Efeito principal.
- Projétil.
- Efeito de impacto.
- Efeito persistente.
- Reação do alvo.
- Áudio.
- Origem dos recursos.
- Fallback.
- Compatibilidade visual.

Priorizar as habilidades atualmente acessíveis no gameplay.

## Bulbasaur

- Tackle.
- Vine Whip.
- Razor Leaf.
- Leech Seed.

## Charmander

- Scratch.
- Ember.
- Flamethrower.
- Fire Spin.

## Squirtle

- Tackle.
- Water Gun.
- Bubble.
- Water Pulse.

## Pikachu

- Quick Attack.
- Thunder Shock.
- Thunderbolt.
- Electro Ball.

## Eevee

- Tackle.
- Quick Attack.
- Swift.
- Sand Attack.

Também revisar todos os ataques utilizados pelos Pokémon selvagens.

Não limitar a correção aos cinco Pokémon iniciais.

Todos os ataques acessíveis ao jogador deverão possuir efeitos visualmente coerentes.

---

# FASE AUX-09.19 — Validação vertical com Charmander

Utilizar Charmander como primeiro cenário de validação, pois ele aparece na captura de tela apresentada pelo usuário.

Executar o fluxo completo:

1. Abrir o menu principal.
2. Selecionar Charmander.
3. Iniciar a exploração normal.
4. Carregar a Floresta Verdejante reformulada.
5. Encontrar Oddish ou outro Pokémon selvagem válido.
6. Selecionar o alvo.
7. Executar Scratch.
8. Visualizar a animação corporal.
9. Visualizar o efeito de corte.
10. Confirmar o impacto.
11. Confirmar redução de HP.
12. Executar Ember.
13. Visualizar a preparação.
14. Visualizar o projétil de fogo.
15. Visualizar o deslocamento.
16. Visualizar a colisão.
17. Visualizar o efeito de impacto.
18. Confirmar o dano.
19. Retornar à movimentação.
20. Repetir os ataques pela webcam.

O cenário deverá utilizar os novos assets ambientais efetivamente integrados.

Os ataques deverão utilizar os novos efeitos.

Não utilizar somente gráficos procedurais antigos para declarar o fluxo aprovado.

Registrar os IDs, arquivos de origem e texturas efetivamente utilizados durante cada ataque.

---

# FASE AUX-09.20 — Sincronização de animações e efeitos

Garantir que o fluxo visual de cada ataque possua coerência temporal.

Etapas:

- Preparação.
- Animação corporal.
- Emissão.
- Deslocamento.
- Impacto.
- Dano.
- Recuperação.

Utilizar as animações disponíveis no PMDCollab.

Validar:

- Idle.
- Walk.
- Attack.
- Shoot.
- Hurt.
- Dodge.
- Faint.
- Outras animações disponíveis.

Investigar se o estado de caminhada sobrescreve a animação de ataque.

Garantir retorno adequado ao estado de movimentação.

Não reiniciar animações continuamente.

Não utilizar eventos visuais como autoridade sobre a simulação de combate.

A engine de combate continua responsável por dano, alcance e colisão.

A animação e o efeito deverão refletir os eventos da simulação.

---

# FASE AUX-09.21 — Direção, pontos de emissão e colisões

Garantir que cada efeito visual seja emitido corretamente nas oito direções, conforme aplicável.

Revisar:

- Norte.
- Nordeste.
- Leste.
- Sudeste.
- Sul.
- Sudoeste.
- Oeste.
- Noroeste.

Os efeitos deverão partir de posições coerentes com o Pokémon.

Exemplos:

- Ember: região da boca.
- Water Gun: região da boca.
- Vine Whip: região do bulbo.
- Scratch: região frontal do atacante.
- Thunderbolt: posição de impacto definida pela habilidade.
- Razor Leaf: ponto de emissão associado ao corpo.

Utilizar pontos de referência dos sprites quando disponíveis e semanticamente apropriados.

Caso não estejam disponíveis, utilizar pontos configuráveis.

Não emitir todos os ataques indiscriminadamente do centro geométrico do sprite.

Garantir correspondência entre:

- Projétil visual.
- Projétil lógico.
- Hitbox.
- Alcance.
- Colisão.
- Impacto.
- Dano.

---

# FASE AUX-09.22 — Ataques e animações dos Pokémon selvagens

Garantir que todos os Pokémon selvagens utilizem a mesma infraestrutura visual consolidada.

Validar:

- Idle.
- Caminhada.
- Mudança de direção.
- Ataque.
- Dano.
- Derrota.
- Esquiva, quando aplicável.

Os Pokémon selvagens não deverão utilizar efeitos antigos simplesmente por serem controlados por IA.

Reutilizar as definições de habilidades e efeitos do jogador quando apropriado.

Validar a seleção de efeitos por espécie e habilidade.

Revisar:

- Posicionamento dos sprites.
- Sombras.
- Escala.
- Barras de HP.
- Indicadores de alvo.
- Animações de impacto.
- Comportamento após derrotas.

---

# FASE AUX-09.23 — Verificação das bibliotecas externas

Investigar o uso efetivo das bibliotecas e pacotes previstos.

Para PixelFX, verificar:

- Dependência instalada ou ferramenta disponível.
- Versão ou commit utilizado.
- Script de geração.
- Efeitos exportados.
- Arquivos produzidos.
- Manifest.
- Integração Phaser.
- Habilidades consumidoras.

Para PVFX Foundry, verificar:

- Arquivos disponíveis.
- Spritesheets.
- Metadados.
- Conversão.
- Atlas.
- Habilidades consumidoras.

Para PMDM e SkyTemple, verificar:

- Algoritmos estudados.
- Formatos adotados.
- Conversores utilizados.
- Código reutilizado, quando permitido.
- Licenças.
- Integração efetiva.

Não manter dependências instaladas sem nenhuma utilização.

Se determinada biblioteca for utilizada somente durante provisionamento, classificá-la adequadamente como ferramenta de desenvolvimento.

Não carregar geradores de assets no bundle principal sem necessidade.

---

# FASE AUX-09.24 — Asset Inspector integrado ao gameplay

Criar ou aprimorar uma ferramenta de diagnóstico acessível durante a exploração.

Avaliar um atalho configurável, como F8, que não conflite com os controles existentes.

O painel deverá apresentar:

## Mundo

- Mapa atual.
- Bioma.
- Tileset ativo.
- Fonte do tileset.
- Manifest ativo.
- Texture atlas ativo.
- Quantidade de tiles renderizados.
- Quantidade de assets externos utilizados.
- Quantidade de assets originais utilizados.
- Quantidade de fallbacks utilizados.

## Pokémon

- Espécie.
- Spritesheet ativa.
- Animação.
- Direção.
- Frame atual.
- Origem.
- Offset.
- Sombra.

## Combate

- Última habilidade.
- Animação utilizada.
- VFX ID.
- Fonte do efeito.
- Texture key.
- Frames.
- Duração.
- Projéteis ativos.
- Efeitos ativos.
- Fallbacks.

Permitir inspecionar um tile ou objeto ambiental diretamente no mapa.

Exibir o arquivo e a origem do asset correspondente.

Não criar um painel desconectado do estado real de runtime.

Utilizar dados efetivamente observados no Phaser.

---

# FASE AUX-09.25 — Comparação visual entre assets antigos e novos

Criar um modo temporário de comparação para desenvolvimento.

Permitir visualizar o mesmo mapa, utilizando:

- Tileset antigo.
- Tileset novo.
- Assets procedurais.
- Assets externos autorizados.
- Configurações alternativas.

Utilizar:

- Mesma seed.
- Mesma câmera.
- Mesmo zoom.
- Mesmas coordenadas.
- Mesmos Pokémon.
- Mesmas condições de iluminação.

A comparação deverá permitir identificar se os novos assets estão realmente sendo aplicados.

Não utilizar mapas completamente diferentes como única evidência de melhoria.

Depois da validação, manter o novo conjunto como padrão do gameplay.

Preservar a versão antiga somente quando houver finalidade real de diagnóstico, compatibilidade ou fallback.

---

# FASE AUX-09.26 — Validação automatizada do uso real dos assets

Criar testes capazes de detectar assets que existem, mas não são utilizados.

Validar:

- Arquivo presente.
- Arquivo válido.
- Inclusão no build.
- Carregamento no Phaser.
- Registro no Texture Manager.
- Associação ao mapa.
- Associação à habilidade.
- Existência de Game Objects consumidores.
- Renderização durante gameplay.

Criar um teste específico que altere um asset em ambiente isolado de testes e verifique se a alteração é refletida na cena real.

O objetivo é comprovar que o jogo utiliza efetivamente o recurso configurado.

Criar testes de falha controlada para assets ausentes.

Verificar se:

- O erro é registrado.
- O fallback é identificado.
- A origem do recurso permanece correta.
- O teste não declara integração bem-sucedida indevidamente.

Não utilizar mocks ou fixtures como substituição dos assets reais nas validações finais de produção.

---

# FASE AUX-09.27 — Testes E2E com Playwright

Criar testes que executem o fluxo normal do jogador pelo navegador.

Não utilizar exclusivamente rotas de desenvolvimento.

Cenários obrigatórios:

1. Abrir o menu principal.
2. Selecionar Charmander.
3. Iniciar exploração.
4. Verificar o tileset ativo.
5. Verificar objetos ambientais.
6. Verificar árvores e caminhos.
7. Verificar água e ponte.
8. Encontrar Pokémon selvagens.
9. Executar Scratch.
10. Verificar a instanciação do efeito visual.
11. Executar Ember.
12. Verificar o projétil.
13. Verificar o efeito de impacto.
14. Verificar o dano.
15. Alterar região, quando disponível.
16. Verificar o carregamento do tileset correspondente.
17. Retornar à exploração.
18. Verificar ausência de erros críticos.

Repetir os testes para os demais Pokémon iniciais.

Validar a origem efetiva das texturas.

Não considerar somente a presença de um canvas Phaser como prova de que o cenário correto foi carregado.

---

# FASE AUX-09.28 — Preservação da performance e webcam

Preservar todas as otimizações realizadas no AUX-04.

A integração dos novos recursos não deverá provocar novamente travamentos durante ataques.

Garantir:

- Pré-carregamento de texturas.
- Reutilização de atlases.
- Reutilização de animações.
- Object pooling quando adequado.
- Limite de partículas.
- Encerramento de efeitos.
- Ausência de geração de sprites durante ataques.
- Ausência de downloads durante gameplay.
- Ausência de filas crescentes.
- Captura da webcam independente.
- Inferência independente da conclusão dos ataques.
- Comunicação não bloqueante entre visão e combate.

Comparar:

- FPS antes e depois.
- Frame time.
- Tempo de inferência.
- Latência de comandos.
- Quantidade de texturas.
- Memória.
- Quantidade de efeitos ativos.
- Frames capturados durante combate.
- Frames processados durante combate.

Não remover efeitos visuais como solução definitiva para problemas de performance.

Caso existam limitações de hardware, utilizar presets gráficos que preservem a identidade visual das habilidades.

---

# FASE AUX-09.29 — Validação visual obrigatória

Gerar evidências da cena real de gameplay.

Capturas obrigatórias:

- Floresta Verdejante antes da correção.
- Floresta Verdejante depois da correção.
- Mesmo mapa e mesma seed.
- Árvores.
- Vegetação.
- Caminhos.
- Água.
- Pontes.
- Colisões.
- Oclusão.
- Pokémon selvagens.
- Charmander em combate.
- Scratch.
- Ember.
- Vine Whip.
- Water Gun.
- Thunder Shock.
- Demais habilidades disponíveis.

Sempre que possível, gerar GIFs ou sequências temporais de frames dos efeitos.

Uma captura isolada não deverá ser utilizada como única prova de uma animação funcional.

As evidências deverão demonstrar:

- Asset realmente carregado.
- Animação em reprodução.
- Preparação.
- Execução.
- Deslocamento.
- Impacto.
- Reação.
- Encerramento.

Salvar em:

`docs/reports/assets/aux-09/`

Não incluir imagens pessoais da webcam nas evidências automatizadas ou exportações.

Inspecionar visualmente os arquivos produzidos.

Não aprovar automaticamente um resultado somente porque a geração de screenshots foi bem-sucedida.

---

# FASE AUX-09.30 — Limpeza de implementações antigas

Após comprovar a utilização dos novos recursos, revisar os assets e sistemas antigos.

Identificar:

- Tilesets procedurais substituídos.
- Texturas antigas.
- Manifests obsoletos.
- VFX genéricos substituídos.
- Loaders duplicados.
- Registries duplicados.
- Ferramentas sem consumidores.
- Configurações antigas.
- Dependências sem utilização.

Remover somente quando houver evidência de que não possuem mais finalidade.

Preservar:

- Fallbacks necessários.
- Fixtures de testes.
- Recursos originais ainda utilizados.
- Licenças.
- Créditos.
- Dados necessários para regeneração.
- Histórico relevante.

Não apagar arquivos antes de concluir a migração e executar os testes.

Não criar novos diretórios vazios.

---

# FASE AUX-09.31 — Revisão arquitetural

Preservar as regras existentes:

- Angular feature-based.
- Signals.
- Zoneless.
- TypeScript estrito.
- HTML separado.
- SCSS separado.
- Interfaces e tipos em `.model.ts`.
- Funções auxiliares reutilizáveis.
- Engines independentes do Angular.
- Rust modularizado.
- Internacionalização PT-BR e EN.
- SDD.
- SPECs.
- ADRs.
- ESLint.
- Prettier.
- Vitest.
- Playwright.

Não introduzir uma nova engine de renderização.

Preservar Phaser.

Não migrar processamento de assets ou VFX para Rust sem necessidade comprovada.

Garantir compatibilidade com a arquitetura Web/Desktop existente.

---

# FASE AUX-09.32 — Documentação e relatórios

Produzir:

- `docs/reports/AUX-09-final-report.md`
- `docs/reports/AUX-09-baseline-report.md`
- `docs/reports/AUX-09-aux07-aux08-audit.md`
- `docs/reports/AUX-09-asset-inventory.md`
- `docs/reports/AUX-09-asset-provenance-report.md`
- `docs/reports/AUX-09-runtime-asset-traceability.md`
- `docs/reports/AUX-09-pixelhole-integration-report.md`
- `docs/reports/AUX-09-mystery-dungeon-tileset-report.md`
- `docs/reports/AUX-09-world-renderer-report.md`
- `docs/reports/AUX-09-autotiling-report.md`
- `docs/reports/AUX-09-vfx-integration-report.md`
- `docs/reports/AUX-09-move-vfx-coverage-report.md`
- `docs/reports/AUX-09-animation-validation-report.md`
- `docs/reports/AUX-09-fallback-analysis-report.md`
- `docs/reports/AUX-09-visual-comparison-report.md`
- `docs/reports/AUX-09-performance-report.md`
- `docs/reports/AUX-09-regression-report.md`
- `docs/reports/AUX-09-cleanup-report.md`
- `docs/reports/AUX-09-functional-validation-matrix.md`
- `docs/reports/AUX-09-remaining-backlog.md`

Relatórios relacionados poderão ser consolidados para evitar duplicação.

Atualizar SPECs, ADRs, AGENTS.md, regras, skills, README.md, ROADMAP.md e CHANGELOG.md.

Documentar:

- Como importar um tileset.
- Como adicionar um asset ambiental.
- Como definir uma transição.
- Como adicionar um efeito.
- Como associar um efeito a uma habilidade.
- Como comprovar sua utilização no gameplay.
- Como identificar fallbacks.
- Como verificar a origem de uma textura.
- Como executar os testes.

---

# 3. Critérios globais de aceite

A etapa somente deverá ser considerada concluída quando:

- As entregas do AUX-07 e AUX-08 estiverem auditadas.
- Os assets externos disponíveis estiverem identificados.
- A origem e as permissões dos recursos estiverem documentadas.
- Os novos tilesets estiverem incluídos no build.
- Os novos tilesets estiverem carregados pelo Phaser.
- Os novos tilesets estiverem efetivamente utilizados na exploração.
- Os ambientes apresentarem melhoria visual verificável.
- A Floresta Verdejante utilizar os novos recursos.
- O autotiling estiver integrado.
- Árvores, pedras e vegetação utilizarem recursos visualmente adequados.
- A água estiver animada corretamente.
- As sombras dos Pokémon estiverem alinhadas.
- Os efeitos dos ataques estiverem carregados.
- Os efeitos estiverem associados às habilidades corretas.
- Os efeitos estiverem visíveis durante o gameplay.
- Os Pokémon utilizarem animações coerentes.
- Os ataques dos Pokémon selvagens estiverem integrados.
- Os fallbacks estiverem identificados.
- A webcam continuar funcional durante ataques.
- Os testes E2E estiverem executados.
- Existirem evidências visuais antes e depois.
- O código obsoleto comprovado estiver removido.
- As limitações restantes estiverem documentadas.

Se algum recurso específico não puder ser utilizado por indisponibilidade ou restrição de licença, registrar a entrega correspondente como bloqueada ou parcial.

Não declarar que o asset específico foi integrado utilizando uma alternativa sem informar a substituição.

---

# 4. Definition of Done para assets

A partir desta etapa, adicionar ao AGENTS.md a seguinte regra:

Um asset não é considerado integrado somente porque:

- Foi baixado.
- Existe no repositório.
- Possui um manifest.
- Possui um importador.
- Está disponível em uma ferramenta de preview.
- Está registrado em uma engine.

Um asset somente será considerado integrado quando:

1. Sua origem estiver identificada.
2. Sua utilização estiver autorizada.
3. O arquivo estiver disponível.
4. Seu formato estiver validado.
5. Estiver incluído no build.
6. Estiver carregado em runtime.
7. Possuir um consumidor real.
8. Estiver sendo renderizado no gameplay.
9. Possuir evidência visual.
10. Possuir validação automatizada ou manual apropriada.

Aplicar essa regra a:

- Pokémon.
- Sprites.
- Retratos.
- Tilesets.
- Cenários.
- Objetos.
- Animações.
- Efeitos.
- Áudio.
- Recursos de interface.

---

# 5. Ordem obrigatória de execução

1. Auditar AUX-07 e AUX-08.
2. Identificar assets físicos.
3. Identificar o renderer utilizado pelo gameplay.
4. Rastrear os assets até a renderização.
5. Investigar fallbacks.
6. Corrigir publicação no Angular.
7. Corrigir carregamento no Phaser.
8. Aplicar os novos tilesets.
9. Reformular a Floresta Verdejante.
10. Corrigir escala, sombras e profundidade.
11. Integrar os efeitos dos ataques.
12. Validar Charmander e Ember.
13. Expandir para as demais espécies.
14. Executar testes.
15. Produzir evidências visuais.
16. Validar performance.
17. Remover estruturas obsoletas.
18. Consolidar documentação.

Não iniciar novas funcionalidades de gameplay antes de concluir a integração visual existente.

---

# 6. Instrução final

Não se limite a implementar novos importadores, serviços, schemas, registries, manifests ou ferramentas de diagnóstico.

O usuário precisa conseguir abrir o jogo normalmente e visualizar os cenários e efeitos novos durante uma sessão real de exploração.

Investigue por que os recursos estabelecidos no AUX-07 e AUX-08 aparentemente não estão sendo utilizados.

Identifique a causa real.

Corrija a integração.

Execute o jogo.

Valide os cenários.

Execute ataques.

Inspecione as animações.

Inspecione os efeitos.

Compare visualmente antes e depois.

Não utilize screenshots de ferramentas de desenvolvimento como única evidência de conclusão.

Ao finalizar, apresentar uma matriz contendo:

- Recurso.
- Fonte.
- Arquivo.
- Manifest.
- Texture key.
- Consumidor real.
- Estado anterior.
- Estado posterior.
- Evidência de carregamento.
- Evidência de renderização.
- Fallback utilizado.
- Teste.
- Status.

Apresentar também uma matriz específica para as habilidades contendo:

- Pokémon.
- Habilidade.
- Animação.
- Efeito visual.
- Fonte do efeito.
- Projétil.
- Impacto.
- Utilização no gameplay.
- Teste realizado.
- Resultado visual.

Não inventar resultados.

Não declarar validação física da webcam sem executá-la.

O objetivo final é garantir que o PokéMotion utilize efetivamente os novos cenários, sprites ambientais e efeitos de combate, alcançando uma identidade visual próxima de Pokémon Mystery Dungeon, em vez de continuar utilizando os recursos gráficos simplificados das primeiras versões.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T12:03:03-03:00.
</ADDITIONAL_METADATA>
