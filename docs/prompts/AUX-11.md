# AUX-11 — PokéMotion: Expansão da Biblioteca de Assets, Integração PMDCollab RawAsset e Reconstrução dos Biomas

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon 2D inspirado em Pokémon Mystery Dungeon, desenvolvido utilizando Angular, TypeScript, Phaser, MediaPipe, Tauri, Rust, SQLite, PokéAPI e PMDCollab.

Durante as fases anteriores, foram implementados ou especificados sistemas de exploração, combate, visão computacional, Pokémon selvagens, evolução, progressão, geração de mapas, importação de tilesets e efeitos visuais.

Atualmente, parte dos cenários utiliza recursos provenientes do PixelHole's Overworld Tileset 1.0 Free.

O arquivo `MasterSimple.png`, com dimensões de 256 × 256 pixels, apresenta uma quantidade limitada de recursos ambientais, insuficiente para a expansão visual desejada.

Precisamos ampliar significativamente a biblioteca de assets do jogo.

O objetivo desta etapa é pesquisar, baixar, importar, processar, organizar e integrar novos pacotes de assets, priorizando recursos visualmente compatíveis com Pokémon Mystery Dungeon.

Não queremos apenas novas pastas, manifests e ferramentas de importação.

Queremos novos cenários efetivamente jogáveis, utilizando os recursos importados.

---

## 2. Regras obrigatórias

Antes de iniciar:

- Ler AGENTS.md.
- Ler as regras e skills em `.agents`.
- Ler SPECs, ADRs e relatórios anteriores.
- Revisar as entregas AUX-06 até AUX-10.
- Auditar o estado atual do repositório.
- Preservar alterações locais não relacionadas.
- Identificar o pipeline de assets efetivamente utilizado.

Manter:

- Angular feature-based.
- Signals e Zoneless.
- TypeScript, HTML e SCSS separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Rust modularizado.
- Phaser como engine gráfica.
- Internacionalização PT-BR e EN.
- Arquitetura orientada a dados.
- SDD.
- ESLint, Prettier, Husky, Vitest e Playwright.
- Conventional Commits.
- Compatibilidade Web/Desktop.

Priorizar inicialmente a versão Web.

Não recriar o projeto.

Não substituir os sprites dos Pokémon do PMDCollab.

Não introduzir compras obrigatórias.

Não utilizar recursos protegidos sem permissões aplicáveis.

Não confundir a licença de um repositório com a licença individual dos assets.

Não substituir recursos indisponíveis por placeholders e declarar a importação concluída.

---

# ETAPA A — AQUISIÇÃO E ORGANIZAÇÃO DE ASSETS

## FASE AUX-11.00 — Auditoria da biblioteca atual

Mapear todos os assets ambientais existentes.

Investigar:

- PixelHole's Overworld Tileset.
- MasterSimple.png.
- Tilesets gerados proceduralmente.
- Recursos PMDCollab.
- Recursos PMDM.
- Recursos SkyTemple.
- Spritesheets.
- Texture atlases.
- Objetos ambientais.
- Animações.
- Manifests.
- Recursos publicados no Angular.
- Recursos utilizados pelo Phaser.

Identificar limitações de cobertura para:

- Florestas.
- Campos.
- Cidades.
- Interiores.
- Cavernas.
- Dungeons.
- Montanhas.
- Praias.
- Rios.
- Desertos.
- Neve.
- Vulcões.
- Ruínas.

Criar uma matriz de cobertura ambiental.

Para cada categoria, registrar quantidade, qualidade, origem, disponibilidade, utilização real e recursos faltantes.

Não considerar a existência de um arquivo como evidência de que ele está sendo utilizado no gameplay.

---

## FASE AUX-11.01 — Investigação prioritária do PMDCollab RawAsset

Fonte:

https://github.com/PMDCollab/RawAsset

Investigar integralmente a organização do repositório.

Diretórios prioritários:

- Tile/
- TileDtef/
- Object/
- BG/
- Item/
- Icon/
- Particle/
- Beam/
- Sprite/
- Portrait/

Identificar os formatos, metadados e recursos disponíveis.

Investigar:

- Tilesets de dungeons.
- Tilesets de mapas estáticos.
- Pisos.
- Paredes.
- Água.
- Lava.
- Neve.
- Terrenos.
- Decorações.
- Objetos ambientais.
- Recursos coletáveis.
- Armadilhas.
- Baús.
- Escadas.
- Efeitos ambientais.
- Partículas.
- Efeitos de combate.

Verificar o histórico e a procedência dos recursos.

Diferenciar assets comunitários originais de recursos extraídos de jogos comerciais.

Somente importar para o jogo os recursos cuja utilização esteja autorizada.

Quando a situação de um asset for incerta, registrar sua existência no inventário sem incorporá-lo ao build distribuível.

Não presumir autorização geral por se tratar de um repositório público.

---

## FASE AUX-11.02 — Investigação do PMDM

Fonte:

https://github.com/Otaku17/pmdm

Documentação:

https://github.com/Otaku17/pmdm/blob/main/docs/ASSETS.md

Analisar:

- Importadores de tilesets.
- Conversão de spritesheets.
- Formatos normalizados.
- Autotiling de 47 configurações.
- Tilesets de 24 pixels.
- Mapas estáticos.
- Tilesheets de cidades.
- Variantes de pisos.
- Variantes de paredes.
- Água animada.
- Organização de assets.
- Integração Phaser.
- Geração procedural de dungeons.

Avaliar a reutilização de código sob licença compatível e a adaptação dos algoritmos ao PokéMotion.

Verificar o arquivo LICENSE do commit utilizado.

O PMDM deverá servir como referência técnica.

Não substituir a engine atual pela engine PMDM.

Não migrar automaticamente a versão do Phaser.

Não presumir que os recursos gráficos utilizados pelo PMDM acompanham a licença de seu código.

---

## FASE AUX-11.03 — Investigação do formato DTEF

Fontes:

https://github.com/SkyTemple/skytemple-dtef

https://wiki.pmdo.pmdcollab.org/Mass_Importing_Assets

https://wiki.pmdo.pmdcollab.org/

Investigar o Dungeon Tile Exchange Format.

Mapear:

- Estrutura de arquivos.
- Dimensões.
- Metadados.
- Tiles.
- Regras de adjacência.
- Variantes.
- Animações.
- Camadas.
- Pisos.
- Paredes.
- Terrenos secundários.
- Água.
- Lava.

Diferenciar os formatos DTEF das representações normalizadas com 47 máscaras utilizadas por outras ferramentas.

Não presumir que sejam diretamente equivalentes.

Implementar ou aprimorar um importador capaz de converter conjuntos DTEF autorizados para o formato utilizado pelo PokéMotion.

Preservar os arquivos originais quando permitido.

Gerar manifests que permitam rastrear cada tile processado até sua origem.

Validar a licença de qualquer código reutilizado.

---

## FASE AUX-11.04 — Aquisição de pacotes complementares

Pesquisar e avaliar os seguintes pacotes.

### Fonte A — The Pixel Nook

https://the-pixel-nook.itch.io/retro-rpg-overworld-and-indoors

Utilizar como candidato para:

- Terrenos externos.
- Grama.
- Areia.
- Água.
- Penhascos.
- Árvores.
- Cactos.
- Construções.
- Ambientes urbanos.
- Interiores.

Priorizar a versão gratuita.

Não depender dos recursos exclusivos da versão paga.

### Fonte B — Puny World Tileset

https://opengameart.org/content/16x16-puny-world-tileset

Utilizar como candidato para:

- Terrenos.
- Elevações.
- Caminhos.
- Rios animados.
- Oceanos.
- Árvores.
- Construções.
- Recursos naturais.
- Minas.
- Objetos coletáveis.

Verificar a licença CC0 informada na fonte.

### Fonte C — Pixel Crawler / Anokolisa

https://anokolisa.itch.io/free-pixel-art-asset-pack-topdown-tileset-rpg-16x16-sprites

Avaliar principalmente:

- Florestas.
- Dungeons.
- Pisos.
- Paredes.
- Objetos.
- Estruturas.
- Decorações.

Verificar os termos incluídos no pacote.

Não utilizar personagens humanos ou inimigos genéricos quando existirem sprites Pokémon apropriados.

### Fonte D — PixelHole

https://pixelhole.itch.io/pixelholes-overworld-tileset

Preservar os recursos existentes que continuem visualmente adequados.

Utilizar o pacote atual como fonte complementar.

Não manter sua utilização como única alternativa para todos os biomas.

### Fontes adicionais

Pesquisar outros pacotes gratuitos quando houver lacunas.

Priorizar:

- Pixel art top-down.
- Visual semelhante aos Pokémon clássicos.
- Perspectiva compatível com Mystery Dungeon.
- Tiles de 16 ou 24 pixels.
- Animações ambientais.
- Autotiles.
- Variedade de terrenos.
- Licenças que permitam utilização e adaptação.

Não adotar Ninja Adventure como direção artística principal.

---

## FASE AUX-11.05 — Download automatizado

Criar ou consolidar scripts para aquisição dos recursos externos.

Utilizar ferramentas existentes sempre que possível.

Requisitos:

- Download de fontes oficiais.
- Identificação de versão ou commit.
- Validação de arquivos.
- Checksums.
- Cache local.
- Downloads incrementais.
- Reexecução segura.
- Tratamento de erros.
- Controle de concorrência.
- Timeouts.
- Extração segura de arquivos compactados.
- Preservação dos recursos já importados.

Para repositórios Git, avaliar downloads de releases, arquivos específicos ou sparse checkout.

Evitar clonar grandes repositórios desnecessariamente.

Não adicionar repositórios externos completos ao Git do PokéMotion.

Não contornar autenticação, restrições de download ou pagamentos.

Quando um pacote gratuito exigir download manual pelo navegador, preparar uma pasta de importação local e documentar exatamente qual arquivo deve ser fornecido.

Registrar a importação como pendente até que o arquivo esteja realmente disponível.

Não criar downloads fictícios.

---

## FASE AUX-11.06 — Asset Source Registry

Criar ou consolidar um registro centralizado das fontes de recursos.

Cada fonte deverá possuir:

- ID.
- Nome.
- Autor.
- URL.
- Versão.
- Commit, quando aplicável.
- Data de aquisição.
- Licença.
- Restrições.
- Atribuições.
- Categorias.
- Hashes.
- Arquivos importados.
- Arquivos processados.
- Arquivos autorizados para distribuição.
- Arquivos de utilização restrita.
- Status.

Estados sugeridos:

- Discovered.
- PendingDownload.
- Downloaded.
- LicenseVerified.
- Imported.
- Processed.
- Integrated.
- Validated.
- Restricted.
- Rejected.

Não utilizar a classificação LicenseVerified quando a licença não estiver comprovada.

Criar relatórios de procedência e cobertura.

---

## FASE AUX-11.07 — Organização dos recursos

Avaliar uma organização semelhante a:

```text
assets/
  environment/
    sources/
      pixelhole/
      pixel-nook/
      puny-world/
      anokolisa/
      pmd-authorized/
    processed/
      forest/
      grassland/
      village/
      interiors/
      river/
      coast/
      cave/
      mountain/
      desert/
      snow/
      volcano/
      swamp/
      ruins/
    props/
    animated/
    atlases/
    manifests/
    licenses/
  pokemon/
  items/
  vfx/
  audio/

content/
  worlds/
    biomes/
    maps/
    tilesets/
    transitions/
    generation-rules/

tools/
  asset-importer/
  dtef-importer/
  environment-processor/
  atlas-builder/
  asset-validator/
```

Adaptar à arquitetura existente.

Não criar diretórios vazios sem necessidade.

Separar recursos originais, recursos processados e recursos publicados.

Recursos cuja redistribuição não seja permitida deverão permanecer fora do Git e dos builds distribuíveis.

Não tratar o diretório public do Angular como armazenamento de recursos privados.

---

# ETAPA B — PROCESSAMENTO E COMPATIBILIDADE VISUAL

## FASE AUX-11.08 — Extração inteligente de spritesheets

Implementar ou aprimorar o processamento dos novos pacotes.

Suportar:

- PNGs individuais.
- Spritesheets.
- Tilesheets.
- Texture atlases.
- JSON.
- Metadados DTEF.
- Formatos Tiled, quando disponíveis.

Identificar:

- Dimensões dos tiles.
- Margin.
- Spacing.
- Transparência.
- Frames.
- Regiões.
- Objetos que ocupam múltiplos tiles.
- Frames animados.
- Pontos de origem.

Não presumir que toda imagem utiliza uma grade uniforme.

Não interpretar uma árvore de vários tiles como diversos objetos independentes.

Gerar previews das extrações.

Validar manual e automaticamente os recortes.

---

## FASE AUX-11.09 — Normalização da escala

Definir uma escala lógica consistente com os sprites PMDCollab.

Avaliar:

- Tiles de 16 × 16.
- Tiles de 24 × 24.
- Tiles de 32 × 32.
- Objetos maiores.
- Pokémon de diferentes tamanhos.

Não redimensionar indiscriminadamente todos os assets para a mesma dimensão.

Preservar a resolução artística original sempre que possível.

Definir separadamente:

- Tamanho visual.
- Tamanho lógico.
- Área física.
- Origem.
- Ground anchor.
- Elevação.
- Oclusão.
- Área de colisão.

Utilizar nearest-neighbor.

Preservar as correções de ancoragem do AUX-10.

Não fazer os Pokémon flutuarem devido à alteração da escala dos ambientes.

---

## FASE AUX-11.10 — Harmonização artística

Criar um guia visual para o PokéMotion.

Padronizar:

- Perspectiva.
- Escala.
- Direção de iluminação.
- Contraste.
- Saturação.
- Paletas.
- Sombras.
- Contornos.
- Densidade de detalhes.
- Vegetação.
- Profundidade.
- Animações ambientais.

Comparar os pacotes lado a lado utilizando os Pokémon reais do PMDCollab.

Não misturar indiscriminadamente recursos com estilos incompatíveis.

Selecionar um conjunto visual principal para cada bioma.

Utilizar os demais pacotes como complementos.

Realizar adaptações de paleta e acabamento somente quando permitidas pela licença.

Não utilizar uma floresta composta por árvores de cinco estilos artísticos diferentes.

Criar uma galeria de compatibilidade visual.

---

## FASE AUX-11.11 — Catálogo semântico de terrenos

Os mapas não deverão depender diretamente da posição de um tile dentro de uma spritesheet.

Criar identificadores semânticos.

Exemplos:

- terrain.grass.base
- terrain.grass.variant
- terrain.grass.tall
- terrain.path.dirt
- terrain.path.corner
- terrain.water.deep
- terrain.water.shore
- terrain.cave.floor
- terrain.cave.wall
- terrain.snow.base
- terrain.lava
- prop.tree.large
- prop.rock.small
- prop.chest
- prop.bridge.wood

Associar cada identificador aos recursos disponíveis nos diferentes packs.

Permitir substituição de tilesets sem modificar o gerador lógico do mapa.

Documentar fallbacks.

---

## FASE AUX-11.12 — Autotiling multiplataforma de assets

Revisar o sistema de autotiling existente.

Suportar layouts diferentes de tilesets.

Validar:

- Bordas externas.
- Bordas internas.
- Cantos.
- Interseções.
- Conexões diagonais.
- Junções em T.
- Junções em cruz.
- Caminhos.
- Margens de rios.
- Praias.
- Penhascos.
- Paredes.
- Transições entre terrenos.

Utilizar Blob Autotiling de 47 configurações quando compatível.

Avaliar outras regras de adjacência quando necessárias.

Não forçar tilesets incompletos a utilizar configurações que não possuem.

Criar testes específicos para todos os layouts importados.

Preservar as correções de conectividade realizadas no AUX-10.

---

# ETAPA C — EXPANSÃO DOS BIOMAS

## FASE AUX-11.13 — Florestas

Reconstruir ou aprimorar a Floresta Verdejante.

Adicionar:

- Árvores de diferentes tamanhos.
- Árvores antigas.
- Bosques densos.
- Arbustos.
- Flores.
- Cogumelos.
- Troncos.
- Pedras.
- Raízes.
- Grama alta.
- Caminhos naturais.
- Clareiras.
- Pequenos lagos.
- Pontes.
- Baús.
- Entradas de cavernas.

Criar composição ambiental natural.

Utilizar vegetação agrupada e distribuição controlada por seed.

Evitar grandes regiões de grama uniforme.

Criar áreas de exploração com identidade própria.

Garantir visibilidade suficiente para combate e navegação.

---

## FASE AUX-11.14 — Campos e pradarias

Implementar um bioma de campo aberto.

Adicionar:

- Grama baixa.
- Grama alta.
- Flores variadas.
- Pequenos arbustos.
- Elevações.
- Rochas.
- Trilhas.
- Lagos.
- Cercas.
- Recursos coletáveis.

Criar encontros próprios.

Utilizar Pokémon compatíveis com o bioma conforme as regras de conteúdo existentes.

---

## FASE AUX-11.15 — Vilarejos e cidades

Criar ou aprimorar a Vila Inicial.

Adicionar:

- Construções.
- Casas.
- Guilda.
- Centro de recuperação.
- Centro de treinamento.
- Painel de missões.
- Lojas.
- Praças.
- Placas.
- Bancos.
- Cercas.
- Jardins.
- Postes.
- Objetos decorativos.

Utilizar NPCs Pokémon.

Criar entradas funcionais para construções.

Não representar todos os edifícios como retângulos simples.

Preservar a identidade visual de um mundo habitado por Pokémon.

---

## FASE AUX-11.16 — Interiores

Implementar recursos para mapas internos.

Adicionar:

- Pisos.
- Paredes.
- Portas.
- Janelas.
- Camas.
- Mesas.
- Cadeiras.
- Estantes.
- Baús.
- Tapetes.
- Iluminação.
- Objetos interativos.

Criar inicialmente interiores funcionais para a guilda, centro de recuperação e centro de treinamento.

Integrar as transições de entrada e saída.

---

## FASE AUX-11.17 — Rios, lagos e praias

Adicionar:

- Água rasa.
- Água profunda.
- Margens.
- Areia.
- Ondas.
- Espuma.
- Pedras aquáticas.
- Vegetação aquática.
- Pontes.
- Cachoeiras, quando houver recursos apropriados.
- Pequenas ilhas.

Utilizar animações por frames.

Não alterar o tamanho da água durante sua animação.

Garantir que pontes conectem corretamente suas entradas e saídas.

Separar colisões da água e da estrutura de travessia.

---

## FASE AUX-11.18 — Cavernas

Utilizar preferencialmente conjuntos de assets compatíveis com Mystery Dungeon.

Adicionar:

- Pisos rochosos.
- Paredes.
- Entradas.
- Corredores.
- Cristais.
- Estalagmites.
- Rochas.
- Lagos subterrâneos.
- Minérios.
- Baús.
- Escadas.
- Iluminação localizada.

Garantir continuidade visual entre paredes e pisos.

Criar regiões navegáveis e pontos de interesse.

Integrar encontros e itens coletáveis.

---

## FASE AUX-11.19 — Montanhas e regiões elevadas

Adicionar:

- Penhascos.
- Elevações.
- Trilhas.
- Escadas.
- Pontes.
- Rochas.
- Vegetação de altitude.
- Entradas de cavernas.

Implementar regras explícitas de acesso entre níveis de terreno.

Não confundir altura visual com alteração arbitrária das coordenadas físicas.

---

## FASE AUX-11.20 — Desertos

Adicionar:

- Areia.
- Dunas.
- Rochas.
- Cactos.
- Vegetação seca.
- Ruínas.
- Oásis.
- Pequenos lagos.
- Partículas de vento.

Utilizar uma paleta própria.

Integrar encontros específicos.

Não representar o deserto somente alterando a cor da grama.

---

## FASE AUX-11.21 — Neve e gelo

Adicionar:

- Terrenos nevados.
- Grama congelada.
- Árvores cobertas de neve.
- Lagos congelados.
- Paredes de gelo.
- Cristais.
- Caminhos.
- Montanhas.
- Partículas de neve.

Avaliar regras especiais de navegação sobre gelo.

Preservar a legibilidade dos Pokémon e efeitos de combate.

---

## FASE AUX-11.22 — Regiões vulcânicas

Adicionar:

- Rochas escuras.
- Terrenos vulcânicos.
- Lava.
- Margens.
- Fissuras.
- Pontes.
- Cristais.
- Fumaça.
- Brasas.

Utilizar animações ambientais otimizadas.

Definir claramente as áreas perigosas e bloqueadas.

Integrar as regras de terreno à navegação dos Pokémon.

---

## FASE AUX-11.23 — Pântanos e ruínas

Preparar conjuntos ambientais para:

### Pântanos

- Lama.
- Água escura.
- Vegetação densa.
- Troncos.
- Cogumelos.
- Árvores.
- Neblina moderada.

### Ruínas

- Pisos antigos.
- Paredes.
- Colunas.
- Estátuas.
- Portas.
- Armadilhas.
- Baús.
- Vegetação sobre construções.

Implementar conteúdo inicial jogável quando houver cobertura suficiente de assets autorizados.

Não criar biomas visualmente incompletos somente para cumprir uma quantidade.

---

# ETAPA D — DUNGEONS E GERAÇÃO PROCEDURAL

## FASE AUX-11.24 — Dungeon Tileset Registry

Criar ou aprimorar o registro dos tilesets de dungeons.

Cada conjunto deverá possuir:

- ID.
- Fonte.
- Bioma.
- Tamanho de tile.
- Pisos.
- Paredes.
- Variantes.
- Terrenos secundários.
- Regras de autotiling.
- Animações.
- Colisões.
- Objetos permitidos.
- Paleta.
- Iluminação.
- Requisitos.
- Licença.

Permitir que diferentes dungeons utilizem diferentes tilesets sem alterar a engine principal.

---

## FASE AUX-11.25 — Geração procedural aprimorada

Preservar a geração procedural existente.

Melhorar a composição utilizando os novos recursos.

Fluxo obrigatório:

1. Selecionar bioma.
2. Selecionar seed.
3. Gerar estrutura lógica.
4. Criar salas e corredores.
5. Definir terrenos.
6. Definir regiões bloqueadas.
7. Validar conectividade.
8. Selecionar tilesets.
9. Aplicar autotiling.
10. Distribuir objetos.
11. Distribuir Pokémon.
12. Distribuir itens.
13. Definir pontos de interesse.
14. Validar navegação.
15. Renderizar o cenário.

Separar a geração lógica da seleção visual dos assets.

Não gerar arte procedural durante o loop do gameplay.

Garantir reprodutibilidade por seed.

Testar múltiplas configurações.

---

## FASE AUX-11.26 — Variedade entre andares

Implementar variações de cenário entre os andares de dungeons.

Variar:

- Pisos.
- Paredes.
- Vegetação.
- Decorações.
- Densidade de obstáculos.
- Salas especiais.
- Corredores.
- Terrenos secundários.
- Iluminação.
- Encontros.
- Recompensas.

Utilizar conjuntos visuais coerentes.

Não escolher aleatoriamente assets incompatíveis apenas para gerar variedade.

---

## FASE AUX-11.27 — Salas especiais

Criar templates reutilizáveis de salas.

Exemplos:

- Sala de entrada.
- Sala de saída.
- Sala de tesouro.
- Sala de combate.
- Sala de descanso.
- Sala com água.
- Sala de resgate.
- Sala de chefe.
- Sala de armadilhas.
- Sala secreta.

Cada template deverá possuir requisitos de geração e regras de conectividade.

Utilizar os novos objetos ambientais.

Integrar os sistemas de missões, inventário e combate existentes.

---

# ETAPA E — OBJETOS, EFEITOS E INTERAÇÕES

## FASE AUX-11.28 — Biblioteca de objetos ambientais

Consolidar uma biblioteca reutilizável de props.

Categorias:

- Árvores.
- Arbustos.
- Flores.
- Rochas.
- Cristais.
- Troncos.
- Cercas.
- Pontes.
- Construções.
- Placas.
- Escadas.
- Portas.
- Baús.
- Estátuas.
- Ruínas.
- Recursos coletáveis.

Cada objeto deverá possuir:

- Sprite.
- Origem.
- Dimensões.
- Ground anchor.
- Colisão.
- Camada.
- Profundidade.
- Área de interação.
- Biomas permitidos.
- Variantes.
- Animações.
- Fonte.
- Licença.

Não utilizar a dimensão total da imagem como área física universal.

---

## FASE AUX-11.29 — Itens e recursos coletáveis

Avaliar os recursos existentes em `Item/` e `Icon/` do PMDCollab RawAsset.

Importar somente recursos autorizados.

Complementar com assets originais ou licenciados.

Adicionar representações visuais para:

- Berries.
- Sementes.
- Pedras evolutivas.
- Cristais.
- Materiais.
- Tesouros.
- Itens de recuperação.
- Recompensas.

Integrar ao inventário e à coleta.

Preservar as funcionalidades de evolução e progressão existentes.

Não criar itens puramente decorativos quando estiverem cadastrados como recursos utilizáveis.

---

## FASE AUX-11.30 — Partículas e efeitos ambientais

Investigar os recursos disponíveis em `Particle/` e `Beam/`.

Avaliar sua utilização autorizada para:

- Chuva.
- Neve.
- Folhas.
- Poeira.
- Névoa.
- Brasas.
- Brilhos.
- Água.
- Ondas.
- Vento.
- Efeitos elementais.
- Ataques.

Diferenciar efeitos ambientais de efeitos de combate.

Reutilizar a VFX Engine existente.

Não criar uma segunda engine de partículas.

Os efeitos deverão ser preparados previamente.

Preservar as otimizações de webcam do AUX-04 e as correções de mira do AUX-10.

---

## FASE AUX-11.31 — Objetos interativos

Integrar os novos recursos ao sistema de interações.

Permitir:

- Abrir baús.
- Ler placas.
- Entrar em construções.
- Subir e descer escadas.
- Coletar recursos.
- Utilizar pontos de recuperação.
- Acessar dungeons.
- Interagir com NPCs.

Utilizar o gesto de pinça e as alternativas de teclado existentes.

Exibir feedback visual.

Persistir o estado quando aplicável.

Não permitir recompensas duplicadas pela mesma interação.

---

## FASE AUX-11.32 — Profundidade e oclusão

Revisar a renderização das novas árvores, construções e objetos grandes.

Implementar ou preservar:

- Y-sorting.
- Ground anchor.
- Sombras de contato.
- Camadas inferiores.
- Camadas superiores.
- Copas.
- Oclusão.
- Transparência contextual.

Garantir que os Pokémon possam passar corretamente atrás ou à frente dos objetos.

Não reintroduzir flutuação dos personagens.

Não utilizar a posição central de um objeto como referência universal de profundidade.

---

# ETAPA F — FERRAMENTAS E INTEGRAÇÃO REAL

## FASE AUX-11.33 — Environment Asset Browser

Criar ou aprimorar a ferramenta existente de inspeção ambiental.

Permitir:

- Pesquisar assets.
- Filtrar por fonte.
- Filtrar por bioma.
- Filtrar por categoria.
- Consultar licença.
- Visualizar spritesheet original.
- Visualizar tiles individuais.
- Visualizar objetos completos.
- Reproduzir animações.
- Consultar dimensões.
- Consultar colisões.
- Consultar consumidores.
- Identificar assets não utilizados.

Reutilizar o Content Studio ou Runtime Asset Inspector quando apropriado.

Não criar ferramentas duplicadas.

---

## FASE AUX-11.34 — Biome Preview

Criar uma visualização de comparação entre biomas.

Permitir selecionar:

- Bioma.
- Tileset.
- Seed.
- Zoom.
- Pokémon de referência.
- Densidade de objetos.
- Animações ambientais.
- Iluminação.
- Colisões.
- Autotiling.

Utilizar o mesmo renderer e os mesmos assets da exploração real.

Não criar uma versão visualmente superior que exista somente no preview.

---

## FASE AUX-11.35 — Integração com o World Registry

Atualizar as definições reais em `content/worlds/`.

Cada bioma deverá referenciar:

- Tileset.
- Objetos.
- Variantes.
- Regras de geração.
- Encontros.
- Recursos coletáveis.
- Efeitos ambientais.
- Restrições de navegação.
- Mapas.
- Conexões.

Não manter todas as regiões utilizando o mesmo tileset padrão.

Garantir que o World Registry seja consumido pela cena principal.

Preservar a arquitetura orientada a conteúdo.

---

## FASE AUX-11.36 — Aplicação efetiva dos novos recursos

Executar a aplicação pela rota normal.

Identificar:

- Boot Scene.
- Preload Scene.
- Exploration Scene.
- World Renderer.
- Tilemap Loader.
- Texture Manager.

Garantir que os novos recursos estejam efetivamente carregados.

Rastrear:

Fonte → Download → Importação → Processamento → Manifest → Build → Phaser → Objeto → Renderização.

Investigar fallbacks.

Não considerar um recurso integrado somente porque aparece no Asset Browser.

O novo conjunto visual deverá estar ativo por padrão nos mapas reformulados.

Atualizar referências antigas.

Eliminar o uso dos tilesets procedurais anteriores quando houver substituição válida.

Preservar fallbacks necessários, identificando-os explicitamente.

---

# ETAPA G — PERFORMANCE, TESTES E DOCUMENTAÇÃO

## FASE AUX-11.37 — Otimização da biblioteca visual

Com a expansão dos recursos, revisar:

- Tamanho das imagens.
- Quantidade de texturas.
- Texture atlases.
- Texturas duplicadas.
- Carregamento por mapa.
- Carregamento por bioma.
- Reutilização de recursos.
- Consumo de memória.
- Tempo de inicialização.
- Culling.
- Partículas.
- Animações.

Não carregar todos os biomas simultaneamente.

Pré-carregar os recursos necessários à próxima região quando apropriado.

Não realizar downloads durante combate.

Não gerar spritesheets durante ataques.

Preservar o Vision Worker e o processamento independente da webcam.

Medir o impacto da expansão sobre o gameplay.

---

## FASE AUX-11.38 — Validação de licenças e distribuição

Revisar individualmente todos os recursos importados.

Criar uma política para:

- Recursos redistribuíveis.
- Recursos que exigem atribuição.
- Recursos não comerciais.
- Recursos de uso local.
- Recursos com restrições de modificação.
- Recursos com origem incerta.
- Recursos proprietários.

Gerar arquivos de créditos.

Avaliar a inclusão dos recursos no Git.

Avaliar a inclusão no build Web.

Avaliar a inclusão no instalador desktop.

Impedir a publicação acidental de recursos não autorizados.

Não apresentar assets extraídos de jogos comerciais como assets livres.

Quando necessário, utilizar alternativas originais ou licenciadas.

---

## FASE AUX-11.39 — Testes automatizados

Implementar testes para:

- Importadores.
- Downloaders.
- DTEF.
- Schemas.
- Manifests.
- Extração de sprites.
- Transparência.
- Frames.
- Tile dimensions.
- Autotiling.
- Tilesets.
- Objetos multi-tile.
- Profundidade.
- Colisões.
- Navegação.
- Conectividade.
- Transições.
- Geração procedural.
- Seeds.
- Carregamento por bioma.
- Referências de assets.
- Fallbacks.
- Builds.

Executar testes Playwright pela rota normal do jogo.

Garantir que os assets utilizados correspondam às fontes configuradas.

Testar também combate, evolução e movimentação pela webcam para identificar regressões.

---

## FASE AUX-11.40 — Validação visual obrigatória

Gerar screenshots e sequências animadas dos mapas reais.

Produzir comparações antes e depois.

Validar:

- Floresta Verdejante.
- Vila Inicial.
- Clareiras.
- Rios.
- Pontes.
- Cavernas.
- Dungeons.
- Interiores.
- Demais biomas implementados.

Utilizar Bulbasaur, Charmander, Squirtle, Pikachu e Eevee como referências de escala.

Inspecionar:

- Contato dos Pokémon com o terreno.
- Sombras.
- Nitidez.
- Perspectiva.
- Transições.
- Objetos.
- Caminhos.
- Paredes.
- Água.
- Oclusão.
- Efeitos ambientais.

Não aprovar automaticamente screenshots apenas porque foram gerados.

Analisar a qualidade visual dos resultados.

Salvar evidências em:

`docs/reports/assets/aux-11/`

---

## FASE AUX-11.41 — Metas iniciais de cobertura

Utilizar as seguintes metas de expansão:

- Pelo menos quatro fontes de assets avaliadas.
- Pelo menos dois novos pacotes complementares efetivamente importados, caso estejam disponíveis e autorizados.
- Pelo menos oito conjuntos de biomas visualmente distintos, condicionados à cobertura real de assets.
- Pelo menos cinco mapas externos jogáveis.
- Pelo menos três conjuntos de dungeons.
- Pelo menos três interiores funcionais.
- Biblioteca de objetos ambientais reutilizáveis.
- Terrenos animados.
- Variantes visuais de vegetação.
- Novos objetos interativos.
- Transições de terreno validadas.

As metas não deverão ser atendidas artificialmente através de duplicação de arquivos, recoloração simples ou criação de placeholders.

Registrar quantitativos efetivamente alcançados.

Priorizar qualidade e integração real.

---

## FASE AUX-11.42 — Limpeza estrutural

Identificar:

- Tilesets substituídos.
- Assets duplicados.
- Manifests antigos.
- Scripts redundantes.
- Importadores obsoletos.
- Diretórios vazios.
- Recursos sem consumidores.
- Implementações procedurais substituídas.

Remover somente quando houver evidências suficientes.

Preservar:

- Recursos ainda utilizados.
- Licenças.
- Créditos.
- Fixtures.
- Fallbacks necessários.
- Ferramentas de regeneração.
- Evidências relevantes.

Não remover saves, configurações ou arquivos pessoais.

Executar testes após as remoções.

---

## FASE AUX-11.43 — Relatórios finais

Produzir:

- `docs/reports/AUX-11-final-report.md`
- `docs/reports/AUX-11-asset-source-research.md`
- `docs/reports/AUX-11-pmdcollab-rawasset-report.md`
- `docs/reports/AUX-11-pmdm-integration-report.md`
- `docs/reports/AUX-11-dtef-import-report.md`
- `docs/reports/AUX-11-asset-download-report.md`
- `docs/reports/AUX-11-asset-licenses-report.md`
- `docs/reports/AUX-11-environment-coverage-report.md`
- `docs/reports/AUX-11-biome-coverage-report.md`
- `docs/reports/AUX-11-dungeon-coverage-report.md`
- `docs/reports/AUX-11-autotiling-report.md`
- `docs/reports/AUX-11-runtime-integration-report.md`
- `docs/reports/AUX-11-visual-quality-report.md`
- `docs/reports/AUX-11-performance-report.md`
- `docs/reports/AUX-11-regression-report.md`
- `docs/reports/AUX-11-remaining-backlog.md`

Relatórios relacionados poderão ser consolidados sem perda de informações.

Atualizar:

- AGENTS.md.
- Regras e skills.
- SPECs.
- ADRs.
- README.md.
- ROADMAP.md.
- CHANGELOG.md.

Documentar como importar novas fontes, adicionar tilesets, criar biomas, adicionar objetos, gerar dungeons e verificar a utilização de assets em runtime.

---

# 3. Critérios globais de aceite

- Novos pacotes pesquisados e avaliados.
- Downloads reais realizados quando disponíveis.
- Recursos externos importados.
- Origem e licenças documentadas.
- Pipeline de importação reproduzível.
- Suporte a diferentes formatos de tilesets.
- Importação DTEF validada com recursos permitidos.
- Biblioteca ambiental significativamente ampliada.
- Biomas visualmente distintos.
- Mapas reais utilizando novos recursos.
- Florestas com maior riqueza visual.
- Vilarejos e interiores funcionais.
- Cavernas e dungeons visualmente coerentes.
- Água e elementos ambientais animados.
- Objetos interativos.
- Autotiling correto.
- Caminhos conectados.
- Colisões coerentes.
- Pokémon corretamente ancorados.
- Efeitos de combate preservados.
- Evolução e progressão preservadas.
- Webcam sem regressões.
- Assets utilizados na cena real.
- Testes executados.
- Evidências visuais.
- Documentação atualizada.

---

# 4. Ordem obrigatória de execução

1. Auditar os recursos atuais.
2. Investigar PMDCollab RawAsset.
3. Investigar PMDM e DTEF.
4. Avaliar pacotes complementares.
5. Verificar licenças.
6. Realizar downloads permitidos.
7. Importar os recursos.
8. Processar spritesheets.
9. Harmonizar escala e direção artística.
10. Corrigir autotiling.
11. Reformular a Floresta Verdejante.
12. Validar os novos assets no gameplay.
13. Expandir os demais biomas.
14. Implementar novos conjuntos de dungeons.
15. Integrar objetos e interações.
16. Otimizar carregamento e memória.
17. Executar testes.
18. Validar visualmente.
19. Remover recursos obsoletos.
20. Consolidar documentação.

Não iniciar a expansão de todos os mapas antes de validar uma primeira região completamente funcional.

---

# 5. Instrução final

Execute efetivamente as implementações.

Não se limite a pesquisar pacotes ou criar uma lista de URLs.

Baixe os recursos gratuitos disponíveis e autorizados, processe os arquivos, organize os assets, atualize os manifests e integre os novos tilesets à cena normal do jogo.

Priorize a compatibilidade visual com Pokémon Mystery Dungeon.

Não utilize Ninja Adventure como fonte visual principal.

Preserve PixelHole como recurso complementar quando adequado.

Investigue o PMDCollab RawAsset como fonte potencial de tilesets, objetos, itens e efeitos, respeitando a procedência e as permissões individuais.

O resultado não deverá ser apenas uma biblioteca maior de imagens.

O resultado deverá ser um mundo Pokémon visualmente mais rico, com novos mapas, biomas, dungeons, objetos, ambientes internos e possibilidades reais de exploração.

Ao finalizar, apresentar:

- Pacotes pesquisados.
- Pacotes baixados.
- Pacotes importados.
- Recursos autorizados.
- Recursos não autorizados ou pendentes.
- Quantidade de assets por categoria.
- Biomas implementados.
- Mapas reformulados.
- Objetos adicionados.
- Recursos efetivamente utilizados no gameplay.
- Comparações visuais.
- Testes.
- Benchmarks.
- Limitações.
- Pendências.

Não inventar resultados.

Não declarar um asset integrado sem evidências de utilização na cena real.

Não declarar validação com webcam física sem realizá-la.

O objetivo final é expandir substancialmente a qualidade e a variedade visual do PokéMotion, superando as limitações do PixelHole's Overworld Tileset 1.0 Free e consolidando uma biblioteca ambiental compatível com a estética Pokémon Mystery Dungeon.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-14T12:59:04-03:00.
</ADDITIONAL_METADATA>
