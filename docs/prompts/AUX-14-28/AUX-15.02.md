# AUX-15.2 — PokéMotion 3D: Advanced World Generation, Biome Architecture, Environment Asset Expansion & Visual Quality Overhaul

## 1. Contexto

O PokéMotion é um jogo de exploração Pokémon tridimensional inspirado em Pokémon Mystery Dungeon, utilizando Angular, Three.js, Rapier, MediaPipe, Pokémon 3D API, PokéAPI, Tauri e Rust.

Apesar das implementações previstas nos AUX-13, AUX-15 e AUX-15.1, os cenários apresentados durante o gameplay continuam visualmente simplificados.

O usuário forneceu screenshots da Floresta Verdejante e do Vale Nevado.

Os problemas observados incluem:

- Terrenos predominantemente planos.
- Caminhos excessivamente quadriculados.
- Transições de materiais borradas.
- Vegetação repetitiva.
- Objetos ambientais pouco detalhados.
- Pedras com proporções inconsistentes.
- Representações provisórias de itens.
- Pouca variedade ambiental.
- Iluminação pouco equilibrada.
- Sombras excessivamente marcadas.
- Biomas visualmente semelhantes.
- Ausência de composição artística convincente.
- Pouca identidade de jogo de exploração inspirado em Mystery Dungeon.

Existe a suspeita de que parte da implementação ainda esteja utilizando mapas legados convertidos para 3D ou modelos ambientais simplificados, mesmo após o provisionamento de novos recursos.

Essa hipótese deverá ser investigada e comprovada ou descartada.

O objetivo desta etapa é revisar integralmente a implementação de geração de mundos, aquisição de assets, composição ambiental, renderização e integração com gameplay.

Não executar apenas uma alteração cosmética.

Executar exclusivamente na branch `experiment/3d-engine`.

---

## 2. Objetivos principais

1. Auditar todos os sistemas de geração de mundos existentes.
2. Investigar o reaproveitamento indevido de mapas legados.
3. Auditar todos os pacotes ambientais baixados.
4. Validar a utilização efetiva dos recursos durante gameplay.
5. Identificar modelos e materiais ainda ausentes.
6. Baixar novos pacotes gratuitos quando necessário.
7. Melhorar o pipeline de importação e normalização.
8. Implementar uma geração de mundos nativamente tridimensional.
9. Melhorar terrenos, elevações e conectividade.
10. Implementar caminhos naturais.
11. Melhorar rios, lagos, pontes e cachoeiras.
12. Criar biomas com identidade própria.
13. Melhorar a distribuição procedural de vegetação.
14. Implementar pontos de interesse.
15. Melhorar dungeons, cavernas e vilas.
16. Corrigir escalas, iluminação e sombras.
17. Preservar física, navegação e combate.
18. Criar ferramentas de inspeção e validação.
19. Avaliar performance com webcam ativa.
20. Produzir evidências reais da melhoria visual.

---

## 3. Regras obrigatórias

Antes de iniciar:

- Ler AGENTS.md.
- Ler regras e skills em `.agents`.
- Ler SPECs e ADRs.
- Ler AUX-13.
- Ler AUX-15.
- Ler AUX-15.1.
- Ler AUX-16, AUX-17, AUX-18 e AUX-23, conforme disponibilidade.
- Ler AUX-29 e seus complementos.
- Ler AUX-30.
- Inspecionar os relatórios anteriores.
- Inspecionar os screenshots fornecidos.
- Verificar a branch Git.
- Executar o jogo pela interface normal.

Manter:

- Angular feature-based.
- Signals e Zoneless.
- TypeScript estrito.
- HTML, SCSS e TypeScript separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Constantes em `.constants.ts`.
- Configurações em arquivos especializados.
- Funções auxiliares reutilizáveis.
- Three.js.
- Rapier.
- MediaPipe.
- Pokémon 3D API.
- PokéAPI.
- Internacionalização PT-BR e EN.
- Persistência experimental.
- SDD.
- Vitest.
- Playwright.
- ESLint.
- Prettier.
- Conventional Commits.

Não criar uma segunda World Engine sem justificativa técnica.

Não realizar merge automático.

Não eliminar funcionalidades de gameplay para melhorar o cenário.

Não desenvolver somente uma cena artística desconectada do jogo.

---

# ETAPA A — AUDITORIA GLOBAL

## FASE AUX-15.2.00 — Reprodução da baseline

Executar a versão atual do jogo.

Reproduzir prioritariamente:

- Floresta Verdejante.
- Vale Nevado.
- Vila Inicial.
- Cavernas existentes.
- Dungeons existentes.
- Demais mapas disponíveis.

Registrar:

- Pokémon utilizado.
- Seed.
- World ID.
- Região.
- Gerador ativo.
- Renderer ativo.
- Configuração gráfica.
- Câmera.
- Resolução.
- Asset packs disponíveis.
- Quantidade de objetos.
- Quantidade de modelos importados.
- Quantidade de primitivas.
- Tempo de carregamento.
- FPS e frame time.

Salvar screenshots de referência antes das alterações.

Não utilizar imagens de terceiros como evidência do estado atual.

---

## FASE AUX-15.2.01 — Auditoria da World Engine

Mapear todos os módulos relacionados a:

- World Generator.
- Terrain Generator.
- Biome Generator.
- Dungeon Generator.
- Environment Renderer.
- Environment Asset Registry.
- World Renderer.
- Terrain Materials.
- Navigation.
- Physics.
- Spawn System.
- Region Management.
- World Streaming.

Identificar:

- Dependências.
- Responsabilidades.
- Consumidores.
- Implementações legadas.
- Implementações duplicadas.
- Sistemas não utilizados.
- Manifests sem consumidores.
- Configurações sem efeito.
- Funções provisórias.
- Fallbacks silenciosos.

Investigar se existe mais de um gerador de mundos e qual deles é efetivamente utilizado durante gameplay.

Produzir um diagrama da implementação real.

---

## FASE AUX-15.2.02 — Auditoria dos mapas legados

Investigar se os mundos tridimensionais estão sendo produzidos através de:

- Tilemaps antigos.
- Mapas do Phaser.
- Mapas 2D.
- Definições 2.5D.
- Grids visuais.
- Conversões diretas de sprites para objetos tridimensionais.

Diferenciar:

- Grid lógico.
- Grid de navegação.
- Grid físico.
- Estrutura topológica.
- Geometria final.
- Composição artística.

O grid lógico poderá permanecer quando necessário.

Entretanto, não utilizar diretamente a aparência quadriculada do mapa legado como representação visual definitiva.

Caso o gerador atual seja apenas um adaptador dos mapas 2D, avaliar sua substituição ou evolução para um gerador nativo 3D.

Preservar IDs, referências de missões e compatibilidade de saves através de migrations apropriadas.

---

## FASE AUX-15.2.03 — Auditoria do pipeline de assets

Rastrear cada recurso desde sua origem:

Fonte → Download → Arquivo original → Conversão → Modelo processado → Manifest → Registry → Loader → Instância → Gameplay.

Investigar:

- Arquivos ausentes.
- Downloads incompletos.
- Arquivos corrompidos.
- Ponteiros Git LFS.
- Respostas HTML armazenadas como modelos.
- Texturas ausentes.
- Materiais incorretos.
- Recursos não incluídos no build.
- Problemas de caminhos.
- Problemas de base href.
- Falhas de GLTFLoader.
- Falhas de Draco.
- Falhas de Meshopt.
- Falhas de KTX2.
- Problemas de escala.
- Modelos carregados, mas não utilizados.
- Modelos substituídos por geometrias provisórias.

Validar a execução Web de desenvolvimento e o build de produção.

Não considerar um asset integrado apenas porque existe no filesystem.

---

## FASE AUX-15.2.04 — Auditoria das primitivas geométricas

Pesquisar utilizações de:

- BoxGeometry.
- SphereGeometry.
- ConeGeometry.
- CylinderGeometry.
- PlaneGeometry.
- DodecahedronGeometry.
- IcosahedronGeometry.
- CapsuleGeometry.

Classificar cada utilização:

1. Geometria de terreno legítima.
2. Collider invisível.
3. Diagnóstico.
4. Efeito especial.
5. Estrutura procedural intencional.
6. Fallback temporário.
7. Placeholder ambiental indevido.

Não eliminar geometrias procedurais legítimas.

Substituir representações provisórias de árvores, arbustos, baús, placas, pedras e itens quando existirem recursos visualmente adequados.

Não contabilizar uma primitiva como modelo importado.

---

## FASE AUX-15.2.05 — Matriz de cobertura ambiental

Gerar um inventário de todos os assets existentes.

Registrar:

- Asset ID.
- Categoria.
- Bioma.
- Fonte.
- Licença.
- Arquivo original.
- Arquivo processado.
- Formato.
- Hash.
- Tamanho.
- Texturas.
- Materiais.
- Estado de carregamento.
- Consumidores.
- Regiões em que é utilizado.
- Quantidade de instâncias.
- Estado de fallback.

Classificar os recursos em:

- Disponível.
- Baixado.
- Validado.
- Processado.
- Registrado.
- Carregável.
- Instanciado.
- Validado visualmente.
- Indisponível.
- Incompatível.
- Não utilizado.

Produzir uma matriz de lacunas por bioma e categoria.

Não confundir quantidade de arquivos com quantidade de modelos únicos.

---

# ETAPA B — EXPANSÃO DA BIBLIOTECA DE ASSETS

## FASE AUX-15.2.06 — Quaternius

Verificar e provisionar, conforme disponibilidade das versões gratuitas:

### Stylized Nature MegaKit

https://quaternius.com/packs/stylizednaturemegakit.html

### Ultimate Stylized Nature Pack

https://quaternius.com/packs/ultimatestylizednature.html

### Medieval Village MegaKit

https://quaternius.com/packs/medievalvillagemegakit.html

### Ultimate Modular Ruins Pack

https://quaternius.com/packs/ultimatemodularruins.html

### Modular Dungeons Pack

https://quaternius.com/packs/modulardungeon.html

### Catálogo geral

https://quaternius.com/

Pesquisar recursos para:

- Florestas.
- Árvores de folhas largas.
- Pinheiros.
- Vegetação nevada.
- Vegetação desértica.
- Plantas tropicais.
- Rochas.
- Montanhas.
- Troncos.
- Construções.
- Pontes.
- Ruínas.
- Objetos interativos.
- Dungeons.

Verificar o conteúdo real de cada edição.

Não presumir que todos os modelos anunciados estejam disponíveis na versão gratuita.

---

## FASE AUX-15.2.07 — KayKit

Avaliar e provisionar:

### Forest Nature Pack

https://kaylousberg.itch.io/kaykit-forest

### Dungeon Pack

https://kaylousberg.itch.io/kaykit-dungeon-pack

https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0

### Resource Bits

https://kaylousberg.itch.io/resource-bits

### RPG Tools Bits

https://kaylousberg.itch.io/rpg-tools-bits

Pesquisar recursos complementares no catálogo oficial do autor.

Priorizar:

- Vegetação.
- Árvores.
- Cogumelos.
- Rochas.
- Terrenos.
- Estruturas.
- Paredes.
- Escadas.
- Baús.
- Portas.
- Objetos de interação.
- Recursos coletáveis.

Não exigir a aquisição de versões pagas.

---

## FASE AUX-15.2.08 — Kenney

Consultar:

https://kenney.nl/assets

Priorizar:

- Nature Kit.
- Modular Dungeon Kit.
- Modular Cave Kit, quando adequado.
- Pacotes ambientais complementares.
- Elementos de construção.
- Pontes.
- Cercas.
- Placas.
- Objetos interativos.

Avaliar a compatibilidade artística com Quaternius e KayKit.

Não misturar estilos indiscriminadamente.

Utilizar Kenney principalmente para preencher categorias não atendidas pelos pacotes principais.

---

## FASE AUX-15.2.09 — Texturas e materiais

Pesquisar recursos em:

https://polyhaven.com/textures

https://ambientcg.com/

Priorizar materiais de:

- Grama.
- Terra.
- Caminho de terra.
- Solo de floresta.
- Pedra.
- Areia.
- Neve.
- Gelo.
- Lama.
- Cascalho.
- Madeira.
- Solo vulcânico.
- Solo de caverna.

Avaliar mapas de:

- Base color.
- Normal.
- Roughness.
- Ambient occlusion.
- Height.
- Displacement.

Não carregar todos os mapas de textura de forma indiscriminada.

Utilizar resoluções adequadas ao tamanho dos objetos e aos presets gráficos.

Adaptar os materiais para a direção artística estilizada do PokéMotion.

Evitar utilizar materiais fotorrealistas que destoem dos personagens e da vegetação.

Preferir arquivos locais e carregamento determinístico.

Respeitar os termos de acesso e download das fontes.

---

## FASE AUX-15.2.10 — Pesquisa complementar de assets

Caso as fontes anteriores não atendam às necessidades identificadas, pesquisar novos pacotes ambientais gratuitos.

Priorizar:

- Licenças permissivas.
- CC0.
- GLTF ou GLB.
- Estética estilizada.
- Boa qualidade visual.
- Modelos otimizados.
- Variedade.
- Recursos modulares.
- Compatibilidade Web.

Avaliar Poly Pizza e outras bibliotecas legítimas quando necessário.

Verificar a licença individual de cada recurso.

Não baixar centenas de modelos sem uma finalidade identificada.

Cada novo pacote deverá responder a uma lacuna concreta da matriz ambiental.

---

## FASE AUX-15.2.11 — Referências de Mystery Dungeon

Utilizar Pokémon Mystery Dungeon: Rescue Team DX como referência principal para:

- Composição.
- Estrutura dos ambientes.
- Proporções.
- Vegetação.
- Caminhos.
- Clareiras.
- Paredes ambientais.
- Cavernas.
- Regiões nevadas.
- Vilas.
- Iluminação.
- Dungeons.
- Identidade dos biomas.

Investigar recursos de referência disponíveis legalmente.

Não presumir autorização para redistribuir cenários ou modelos extraídos dos jogos comerciais.

Priorizar a construção de ambientes próprios utilizando modelos autorizados.

Não copiar mapas oficiais integralmente.

---

## FASE AUX-15.2.12 — Provisionamento automatizado

Consolidar scripts reutilizáveis para:

- Download.
- Extração segura.
- Validação.
- Hash.
- Conversão.
- Normalização.
- Otimização.
- Geração de thumbnails.
- Geração de manifests.
- Registro de licenças.
- Provisionamento incremental.

Avaliar comandos equivalentes a:

```bash
npm run assets:environment:discover
npm run assets:environment:download
npm run assets:environment:import
npm run assets:environment:validate
npm run assets:environment:coverage
```

Adaptar à infraestrutura existente.

Não criar comandos duplicados.

Quando algum download exigir interação manual, documentar o bloqueio e implementar importação a partir do arquivo local.

Não contornar restrições de acesso ou pagamento.

Não declarar que um pacote foi baixado quando somente sua página foi consultada.

---

# ETAPA C — NORMALIZAÇÃO E CATÁLOGO AMBIENTAL

## FASE AUX-15.2.13 — Asset Normalization Pipeline

Normalizar:

- Escala.
- Unidade de medida.
- Eixo vertical.
- Orientação.
- Pivô.
- Ground anchor.
- Normais.
- UVs.
- Materiais.
- Texturas.
- Bounding boxes.
- Transparência.
- Sombras.

Preservar os modelos originais.

Processar cópias destinadas ao jogo.

Não ajustar todos os modelos para dimensões idênticas.

Definir proporções ambientais compatíveis com os Pokémon.

---

## FASE AUX-15.2.14 — Catálogo semântico de assets

Consolidar categorias:

- Tree.
- PineTree.
- SnowTree.
- Bush.
- SnowBush.
- Grass.
- TallGrass.
- Flower.
- Mushroom.
- Fern.
- Reed.
- Cactus.
- PalmTree.
- Rock.
- Boulder.
- Cliff.
- Log.
- Stump.
- Crystal.
- IceFormation.
- Bridge.
- Fence.
- Sign.
- Chest.
- House.
- Ruin.
- Column.
- Wall.
- Floor.
- Stair.
- Door.
- Collectible.
- InteractiveProp.

Adicionar subcategorias somente quando justificadas.

Cada recurso deverá possuir:

- Biomas permitidos.
- Biomas proibidos.
- Escalas permitidas.
- Inclinação máxima de posicionamento.
- Distâncias mínimas.
- Regras de agrupamento.
- Configuração de sombra.
- Collider.
- Interatividade.
- Peso de seleção procedural.
- Compatibilidade de materiais.
- Estado de disponibilidade.

O gerador deverá selecionar assets por significado ambiental, não por nomes de arquivos.

---

## FASE AUX-15.2.15 — Biome Asset Collections

Criar coleções próprias para cada bioma.

Cada coleção deverá definir:

- Árvores.
- Arbustos.
- Plantas.
- Rochas.
- Decorações.
- Materiais.
- Superfícies.
- Estruturas.
- Itens.
- Objetos interativos.
- Variantes.
- Regras de distribuição.

Não permitir que todos os biomas utilizem automaticamente a mesma coleção de árvores e pedras.

Permitir compartilhamento somente quando visualmente coerente.

Criar variantes próprias quando não existirem modelos específicos.

Exemplo: utilizar um pinheiro compatível e adicionar cobertura de neve apropriada ao modelo, em vez de apenas alterar toda a sua cor para branco.

---

## FASE AUX-15.2.16 — Escala ambiental

Revisar completamente as proporções dos cenários.

Investigar pedras e árvores excessivamente grandes observadas nos screenshots.

Definir uma escala de mundo consistente.

Considerar:

- Tamanho físico dos Pokémon.
- Altura visual.
- Distância da câmera.
- Área de combate.
- Largura de caminhos.
- Altura de portas.
- Largura de pontes.
- Tamanho de baús.
- Dimensões de itens.
- Altura das árvores.
- Tamanho dos arbustos.

Utilizar os dados da PokéAPI como referência relativa quando apropriado.

Não aplicar a altura oficial de cada Pokémon sem considerar a jogabilidade e a escala artística.

Criar perfis de escala por categoria.

---

# ETAPA D — NOVA ARQUITETURA DE GERAÇÃO

## FASE AUX-15.2.17 — World Definition

Revisar os contratos de definição de mundo.

Cada mundo deverá possuir informações equivalentes a:

- World ID.
- Region ID.
- Biome ID.
- Seed.
- Generation version.
- Generation profile.
- World topology.
- Terrain profile.
- Elevation profile.
- Material profile.
- Hydrology profile.
- Vegetation profile.
- Structure profile.
- Encounter profile.
- Navigation profile.
- Lighting profile.
- Weather profile.
- Points of interest.
- Gameplay constraints.

Adaptar ao domínio existente.

Não criar estruturas duplicadas.

Versionar algoritmos e seeds para preservar mundos persistidos.

---

## FASE AUX-15.2.18 — World Generation Pipeline

Organizar a geração em etapas explícitas.

### Estágio 1 — Topologia

Definir:

- Áreas principais.
- Entradas.
- Saídas.
- Clareiras.
- Corredores.
- Conexões.
- Objetivos.

### Estágio 2 — Terreno

Definir:

- Alturas.
- Inclinações.
- Colinas.
- Depressões.
- Penhascos.
- Superfícies transitáveis.

### Estágio 3 — Hidrologia

Definir:

- Rios.
- Lagos.
- Margens.
- Cachoeiras.
- Travessias.

### Estágio 4 — Caminhos

Conectar as áreas relevantes.

### Estágio 5 — Materiais

Distribuir materiais de acordo com terreno e bioma.

### Estágio 6 — Estruturas

Posicionar construções, pontes, ruínas e objetos principais.

### Estágio 7 — Vegetação

Distribuir vegetação respeitando áreas reservadas.

### Estágio 8 — Detalhamento

Adicionar pedras, plantas, flores, cogumelos e pequenos elementos.

### Estágio 9 — Gameplay

Posicionar encontros, missões, itens e interações.

### Estágio 10 — Física e navegação

Gerar e validar superfícies, colliders e conexões.

### Estágio 11 — Validação

Verificar integridade do mundo.

Todas as etapas deverão utilizar regras determinísticas quando apropriado.

---

## FASE AUX-15.2.19 — Geração procedural determinística

Utilizar seeds reproduzíveis.

Garantir:

- Mesma seed.
- Mesma versão do gerador.
- Mesmo conteúdo provisionado.
- Mesmo perfil de geração.

Essas condições deverão produzir uma estrutura equivalente.

Separar geradores aleatórios por subsistema quando necessário.

A adição de uma nova variante de árvore não deverá modificar arbitrariamente a posição das saídas e objetivos de uma aventura persistida.

Não utilizar `Math.random()` indiscriminadamente em sistemas determinísticos.

---

# ETAPA E — TOPOLOGIA INSPIRADA EM MYSTERY DUNGEON

## FASE AUX-15.2.20 — Room & Corridor Generator

Implementar ou evoluir um gerador de estruturas de exploração baseado em salas e corredores.

Suportar:

- Salas pequenas.
- Salas grandes.
- Clareiras.
- Corredores curtos.
- Corredores extensos.
- Ramificações.
- Encruzilhadas.
- Caminhos alternativos.
- Áreas secretas, quando implementadas.
- Salas especiais.
- Áreas de combate.
- Salas de tesouro.
- Saídas.

Avaliar algoritmos como:

- Binary Space Partitioning.
- Room placement.
- Random walk.
- Graph-based generation.
- Minimum spanning tree.
- Cellular automata.

Escolher algoritmos conforme o tipo de mundo.

Não utilizar todos indiscriminadamente.

A estrutura lógica poderá utilizar grid.

A geometria visual deverá transformar essa estrutura em ambientes naturais ou modulares apropriados.

---

## FASE AUX-15.2.21 — Overworld Generator

Diferenciar mapas de exploração aberta de dungeons.

Mundos abertos deverão possuir:

- Caminhos principais.
- Caminhos secundários.
- Clareiras.
- Áreas elevadas.
- Elementos naturais.
- Regiões de exploração.
- Pontos de interesse.
- Conexões entre áreas.

Evitar gerar todos os mapas com a mesma topologia retangular.

Criar perfis específicos para:

- Vila.
- Floresta.
- Montanha.
- Praia.
- Deserto.
- Vale nevado.
- Região vulcânica.
- Pântano.

Não utilizar uma única função de geração com simples alterações de cor.

---

## FASE AUX-15.2.22 — Limites naturais

Implementar delimitação de áreas através de:

- Florestas densas.
- Rochas.
- Penhascos.
- Rios.
- Paredes de cavernas.
- Ruínas.
- Vegetação.
- Estruturas.

Criar limites ambientais reconhecíveis.

Evitar mapas que terminem abruptamente em uma borda plana sem justificativa visual.

As limitações físicas deverão corresponder ao cenário.

Não utilizar exclusivamente paredes invisíveis sem indicação ambiental quando uma solução visual for possível.

---

# ETAPA F — TERRENOS TRIDIMENSIONAIS

## FASE AUX-15.2.23 — Terrain Geometry

Revisar a geometria dos terrenos.

Implementar ou evoluir:

- Heightmaps.
- Terrenos com subdivisões adequadas.
- Elevação.
- Colinas.
- Depressões.
- Rampas.
- Escarpas.
- Plataformas.
- Margens.
- Paredes naturais.

Avaliar geração através de:

- Simplex Noise.
- Perlin Noise.
- Máscaras de elevação.
- Curvas.
- Funções de distância.
- Restrições topológicas.

Não utilizar noise como único responsável pelo relevo.

Controlar artisticamente as regiões destinadas a gameplay.

Preservar espaços adequados para combate.

---

## FASE AUX-15.2.24 — Terrain Smoothing

Investigar transições abruptas entre alturas.

Implementar suavização seletiva quando necessário.

Não suavizar penhascos intencionais.

Garantir:

- Inclinações transitáveis.
- Superfícies estáveis.
- Rampas coerentes.
- Alturas compatíveis com Rapier.
- Ausência de buracos.
- Ausência de geometrias sobrepostas indevidamente.
- Continuidade entre chunks.

A física deverá consumir informações equivalentes à geometria do terreno.

---

## FASE AUX-15.2.25 — Terrain Materials

Substituir grandes superfícies monocromáticas por materiais ambientalmente coerentes.

Implementar:

- Terrain splatting.
- Splatmaps.
- Máscaras por altitude.
- Máscaras por inclinação.
- Máscaras por proximidade da água.
- Máscaras de caminhos.
- Variação sutil de cor.
- Texturas de detalhe.

Avaliar estratégias de mistura de materiais no Three.js.

Não utilizar somente uma textura ampliada de tilemap antigo.

Garantir escalas UV adequadas.

Evitar texturas excessivamente repetitivas.

---

## FASE AUX-15.2.26 — Correção das transições borradas

Investigar especificamente as bordas dos caminhos observadas nos screenshots.

Verificar:

- Resolução das máscaras.
- Interpolação.
- Filtros de textura.
- Escala UV.
- Mipmaps.
- Blending de materiais.
- Origem dos dados.
- Conversão de tilemaps.
- Tamanho do grid.
- Sampling.

Criar transições naturais.

Evitar bordas completamente difusas e manchas retangulares no solo.

A diferença entre terra, grama, neve e gelo deverá permanecer visualmente legível.

---

# ETAPA G — CAMINHOS, RIOS E ESTRUTURAS

## FASE AUX-15.2.27 — Spline Path Generator

Implementar caminhos naturais.

Avaliar curvas e splines para transformar conexões lógicas em trajetórias visuais.

Suportar:

- Curvas suaves.
- Interseções.
- Bifurcações.
- Caminhos principais.
- Trilhas secundárias.
- Caminhos estreitos.
- Caminhos largos.
- Conexões com pontes.
- Conexões com entradas.
- Conexões com pontos de interesse.

Garantir continuidade.

Não permitir que a suavização corte obstáculos ou desconecte regiões.

Validar caminhos com a infraestrutura de navegação.

---

## FASE AUX-15.2.28 — Hydrology Engine

Revisar ou implementar geração de:

- Rios.
- Lagos.
- Lagoas.
- Pequenos riachos.
- Cachoeiras.
- Margens.
- Água rasa.
- Água profunda.
- Superfícies congeladas.

A água deverá possuir relação espacial coerente com o terreno.

Não representar rios apenas por manchas azuis aplicadas sobre um plano.

Utilizar geometria ou superfície própria quando apropriado.

Criar margens naturais e variações de largura.

Garantir que o movimento visual da água não modifique sua superfície física indevidamente.

---

## FASE AUX-15.2.29 — Pontes e travessias

Utilizar estruturas modulares ou modelos apropriados.

Garantir:

- Apoio nas margens.
- Altura.
- Conectividade.
- Superfície física.
- Navegação.
- Largura.
- Colisões laterais.
- Passagem de Pokémon selvagens.
- Passagem de companheiros.

Não permitir que os Pokémon atravessem visualmente a água quando estiverem sobre uma ponte.

Não bloquear inadvertidamente uma rota obrigatória de missão.

---

## FASE AUX-15.2.30 — Penhascos e paredes ambientais

Criar formas naturais através de:

- Terrenos elevados.
- Faces rochosas.
- Modelos modulares.
- Rochas agrupadas.
- Paredes de cavernas.
- Vegetação densa.
- Materiais específicos.

Evitar grandes caixas ou blocos cinzentos sem detalhamento.

Implementar transições entre topo, base e faces verticais.

Validar oclusão pela câmera.

---

# ETAPA H — COMPOSIÇÃO PROCEDURAL AVANÇADA

## FASE AUX-15.2.31 — Vegetation Scattering

Substituir distribuições excessivamente uniformes.

Avaliar:

- Poisson disk sampling.
- Blue noise.
- Density maps.
- Clustering.
- Regras por altitude.
- Regras por umidade.
- Regras por inclinação.
- Distância de caminhos.
- Distância de água.
- Distância de estruturas.

Criar densidades diferentes para:

- Floresta densa.
- Clareiras.
- Bordas de caminhos.
- Margens de rios.
- Montanhas.
- Áreas abertas.
- Regiões congeladas.

Não utilizar uma única densidade global.

---

## FASE AUX-15.2.32 — Agrupamento natural

Criar agrupamentos de vegetação.

Exemplos:

- Árvores próximas formando pequenas florestas.
- Arbustos próximos às bases das árvores.
- Cogumelos próximos a troncos.
- Flores nas bordas de clareiras.
- Vegetação aquática próxima aos rios.
- Rochas agrupadas em áreas montanhosas.

Evitar repetição regular de pequenos grupos idênticos.

Variar composição, escala, espécie visual e densidade.

Não utilizar somente rotações aleatórias do mesmo modelo.

---

## FASE AUX-15.2.33 — Environment Composition Rules

Criar regras artísticas orientadas a dados.

Considerar:

- Primeiro plano.
- Plano intermediário.
- Fundo.
- Pontos focais.
- Espaços negativos.
- Áreas de combate.
- Silhuetas.
- Contraste.
- Variedade.
- Navegação.
- Oclusão.

Reservar áreas livres para a câmera e o jogador.

Não preencher todos os espaços com objetos.

A composição deverá possuir intenção artística mesmo quando produzida proceduralmente.

---

## FASE AUX-15.2.34 — Pontos de interesse

Implementar composição de pontos de interesse.

Exemplos:

- Árvores antigas.
- Grandes formações rochosas.
- Pequenos lagos.
- Cachoeiras.
- Pontes.
- Ruínas.
- Santuários originais.
- Clareiras especiais.
- Áreas de descanso.
- Baús.
- Entradas de cavernas.
- Campos de flores.
- Cristais.
- Formações de gelo.

Cada mapa deverá possuir elementos reconhecíveis.

Evitar ambientes em que todas as áreas parecem visualmente iguais.

Integrar pontos de interesse a missões e exploração quando apropriado.

---

# ETAPA I — BIOMAS COM IDENTIDADE PRÓPRIA

## FASE AUX-15.2.35 — Floresta Verdejante

Reconstruir a Floresta Verdejante como primeiro cenário de referência.

Priorizar:

- Árvores variadas.
- Árvores de folhas largas.
- Pinheiros quando coerentes.
- Vegetação de diferentes alturas.
- Arbustos.
- Samambaias.
- Flores.
- Cogumelos.
- Troncos caídos.
- Rochas com variações.
- Solo de floresta.
- Clareiras.
- Caminhos orgânicos.
- Rio.
- Ponte.
- Pequenas elevações.
- Pontos de interesse.

Criar áreas densas e áreas abertas.

Garantir que os Pokémon permaneçam visíveis.

Não utilizar cones e esferas genéricos como representação final da vegetação.

---

## FASE AUX-15.2.36 — Vale Nevado

Reconstruir completamente a identidade do Vale Nevado.

Implementar:

- Terreno nevado.
- Elevações.
- Montanhas distantes.
- Pinheiros cobertos de neve.
- Rochas com neve.
- Formações de gelo.
- Trilhas na neve.
- Lagos congelados.
- Rios parcialmente congelados, quando apropriado.
- Pequenas cavernas.
- Neblina fria.
- Iluminação característica.
- Partículas suaves de neve.
- Vegetação adequada ao bioma.

Diferenciar neve, gelo e água.

Não utilizar manchas azuis retangulares como representação genérica de superfícies congeladas.

Garantir que o perfil físico da superfície corresponda às regras de gameplay.

Não implementar deslizamento no gelo sem integrar corretamente a física.

---

## FASE AUX-15.2.37 — Vila Inicial

Criar uma vila coerente com um mundo habitado por Pokémon.

Priorizar:

- Praça central.
- Guilda.
- Lojas.
- Centro de recuperação.
- Casas.
- Áreas de treinamento.
- Caminhos.
- Jardins.
- Cercas.
- Placas.
- Pontos de encontro.
- NPCs.
- Construções acessíveis.

Utilizar módulos autorizados.

Adaptar as construções para proporções e necessidades dos personagens.

Não criar uma vila humana genérica sem identidade própria.

Garantir conectividade entre edifícios e funcionalidades existentes.

---

## FASE AUX-15.2.38 — Cavernas

Implementar ou aprimorar:

- Paredes rochosas.
- Corredores.
- Salas.
- Diferentes alturas.
- Cristais.
- Rochas.
- Estalagmites.
- Estalactites.
- Iluminação localizada.
- Entradas e saídas.
- Áreas de combate.
- Baús.
- Recursos coletáveis.

Evitar cavernas formadas apenas por grandes cubos cinzentos.

Criar variações de cavernas.

Exemplos:

- Caverna rochosa.
- Caverna de cristais.
- Caverna congelada.
- Caverna vulcânica.

---

## FASE AUX-15.2.39 — Outros biomas

Revisar todos os biomas já existentes e ampliar conforme disponibilidade.

### Praia e região tropical

- Areia.
- Rochas costeiras.
- Palmeiras.
- Água.
- Vegetação tropical.

### Deserto

- Dunas.
- Areia.
- Rochas.
- Cactos.
- Ruínas.
- Oásis.

### Montanha

- Penhascos.
- Trilhas.
- Elevações.
- Rochas.
- Cavernas.

### Região vulcânica

- Solo escuro.
- Rochas vulcânicas.
- Lava estilizada.
- Fendas.
- Iluminação própria.

### Pântano

- Água rasa.
- Lama.
- Vegetação densa.
- Troncos.
- Neblina.
- Travessias.

### Ruínas

- Colunas.
- Estruturas deterioradas.
- Vegetação.
- Passagens.
- Áreas subterrâneas.

Não considerar um bioma implementado somente porque existe uma opção no seletor de mapas.

Os ambientes deverão ser efetivamente jogáveis.

---

# ETAPA J — MYSTERY DUNGEONS 3D

## FASE AUX-15.2.40 — Dungeon Generation Profiles

Criar perfis de geração para diferentes tipos de dungeon.

Avaliar:

- Forest Dungeon.
- Cave Dungeon.
- Ice Dungeon.
- Desert Dungeon.
- Ruins Dungeon.
- Volcanic Dungeon.

Cada perfil deverá definir:

- Topologia.
- Tamanho das salas.
- Quantidade de salas.
- Corredores.
- Paredes.
- Terreno.
- Materiais.
- Vegetação.
- Estruturas.
- Encontros.
- Itens.
- Dificuldade.
- Saídas.

Não utilizar um único conjunto de modelos para todos os andares e biomas.

---

## FASE AUX-15.2.41 — Composição de salas

Criar templates semânticos de salas.

Exemplos:

- Sala de exploração.
- Sala de combate.
- Sala de tesouro.
- Sala de descanso.
- Sala de chefe.
- Sala com rio.
- Sala com ponte.
- Sala com pilares.
- Sala com vegetação.
- Sala com cristais.
- Sala de saída.

O gerador deverá selecionar e adaptar esses templates à topologia.

Não gerar somente retângulos vazios.

Garantir espaço suficiente para movimentação, mira, esquivas e combate.

---

## FASE AUX-15.2.42 — Corredores ambientais

Os corredores deverão variar conforme o tipo de dungeon.

Exemplos:

- Caminhos cercados por árvores.
- Passagens entre rochas.
- Túneis.
- Corredores de ruínas.
- Pontes naturais.
- Passagens congeladas.

Manter leitura visual e navegabilidade.

Não utilizar paredes genéricas incompatíveis com o bioma.

---

## FASE AUX-15.2.43 — Andares e progressão

Validar:

- Entrada.
- Geração de andar.
- Exploração.
- Encontros.
- Itens.
- Objetivos.
- Saída.
- Próximo andar.
- Retorno.
- Persistência.

Garantir que todos os andares necessários sejam acessíveis.

Cada andar deverá apresentar alguma variedade topológica ou ambiental.

Preservar o sistema de progressão existente.

---

# ETAPA K — ILUMINAÇÃO E DIREÇÃO ARTÍSTICA

## FASE AUX-15.2.44 — Art Direction System

Consolidar perfis artísticos por bioma.

Definir:

- Paleta.
- Contraste.
- Saturação.
- Materiais.
- Vegetação.
- Iluminação.
- Névoa.
- Sombras.
- Cor ambiental.
- Intensidade de detalhes.

Manter coerência com os modelos Pokémon.

Não misturar assets fotorrealistas, modelos excessivamente simples e materiais de estilos incompatíveis sem adaptação.

---

## FASE AUX-15.2.45 — Iluminação dos personagens

Investigar a aparência escura dos Pokémon observada nos screenshots.

Validar:

- HemisphereLight.
- DirectionalLight.
- Ambient lighting.
- Exposição.
- Tone mapping.
- Color space.
- Materiais.
- Texturas.
- Normais.
- Roughness.
- Sombras.

Comparar os modelos com sua aparência no visualizador original.

Não modificar destrutivamente as texturas Pokémon.

Garantir boa legibilidade dos personagens em todos os biomas.

---

## FASE AUX-15.2.46 — Sombras e contato visual

Revisar:

- Sombras projetadas.
- Sombras de contato.
- Shadow map.
- Shadow bias.
- Normal bias.
- Resolução.
- Distância.
- Suavidade.
- Sobreposição.

Eliminar sombras artificiais excessivamente marcadas quando existirem alternativas adequadas.

Preservar sombras simplificadas como opção de performance.

Garantir contato correto dos personagens e objetos com o terreno.

---

## FASE AUX-15.2.47 — Atmosfera ambiental

Avaliar:

- Fog.
- Distance fog.
- Partículas ambientais.
- Vento.
- Movimento de vegetação.
- Folhas.
- Pólen.
- Neve.
- Poeira.
- Pequenas variações de iluminação.

Reutilizar o Dynamic World e o sistema climático quando implementados.

Não criar um segundo sistema de clima.

Evitar efeitos pesados que comprometam o processamento da webcam.

---

# ETAPA L — CÂMERA E VISIBILIDADE

## FASE AUX-15.2.48 — Revisão da câmera

Investigar:

- Zoom excessivo.
- Ângulo.
- Enquadramento.
- Altura.
- Distância.
- Visibilidade do terreno.
- Visibilidade dos Pokémon.
- Objetos bloqueando o jogador.

Comparar diferentes configurações de câmera ortográfica.

Considerar os perfis existentes do AUX-17.

Criar uma apresentação adequada à exploração.

Não simplesmente afastar excessivamente a câmera.

Preservar a identificação dos personagens e ataques.

---

## FASE AUX-15.2.49 — Oclusão ambiental

Garantir que árvores, paredes, montanhas e pedras não bloqueiem permanentemente a visão do jogador.

Avaliar:

- Transparência contextual.
- Ocultação seletiva.
- Redução temporária de opacidade.
- Dithering, quando apropriado.
- Ajustes de câmera.
- Limites de enquadramento.

Não tornar todo o cenário transparente.

Não modificar colliders apenas para melhorar a visibilidade.

Preservar o comportamento físico dos objetos.

---

# ETAPA M — FÍSICA, NAVEGAÇÃO E GAMEPLAY

## FASE AUX-15.2.50 — Integração com Rapier

Garantir correspondência entre:

- Terreno visual.
- Terreno físico.
- Colliders.
- Estruturas.
- Pontes.
- Rampas.
- Penhascos.
- Água.
- Objetos interativos.

Utilizar colliders simplificados apropriados.

Não utilizar automaticamente toda a geometria detalhada dos modelos como collider.

Validar diferentes perfis de locomoção Pokémon.

---

## FASE AUX-15.2.51 — Navigation Validation

Validar todos os mapas gerados.

Garantir:

- Entrada acessível.
- Saída acessível.
- Objetivos alcançáveis.
- Pontos de interesse conectados.
- Pontes transitáveis.
- Áreas de combate adequadas.
- Rotas de NPCs válidas.
- Spawns válidos.

Utilizar flood fill, busca em grafos ou consultas à navegação existente.

Caso uma geração seja inválida, realizar reparo determinístico ou regeneração controlada.

Não apresentar mapas quebrados ao jogador.

---

## FASE AUX-15.2.52 — Spawn e encontros

Adaptar os encontros aos biomas.

Considerar:

- Tipo de habitat.
- Superfície.
- Altura.
- Distância do jogador.
- Território.
- Dificuldade.
- Raridade.
- Horário, quando implementado.
- Clima, quando implementado.
- Perfil de locomoção.

Utilizar a PokéAPI e as definições de encontros do próprio jogo.

Não presumir que os habitats fornecidos pela PokéAPI estejam completos para todas as espécies.

Não selecionar encontros apenas com base no tipo elemental.

Não gerar Pokémon dentro de árvores, paredes, pedras ou áreas inacessíveis.

---

## FASE AUX-15.2.53 — Objetos coletáveis e interativos

Revisar os pequenos objetos geométricos observados nos screenshots.

Identificar sua função real.

Substituir representações provisórias por modelos identificáveis de:

- Berries.
- Cristais.
- Minérios.
- Materiais.
- Baús.
- Objetos de missão.
- Itens coletáveis.

Utilizar modelos autorizados ou recursos próprios.

Não inventar novos tipos de item sem integração ao inventário.

Garantir identificação visual, interação, coleta e persistência.

---

## FASE AUX-15.2.54 — Preservação do combate

Validar combate nos novos ambientes.

Garantir:

- Espaço para esquiva.
- Mira correta.
- Trajetórias.
- Colisões.
- Linha de visão.
- Hitboxes.
- Hurtboxes.
- Dano.
- Efeitos especiais.
- IA.
- Recompensas.

Não permitir que o novo cenário impeça ataques válidos por causa de colliders decorativos inadequados.

Não eliminar a possibilidade de obstáculos bloquearem ataques quando isso fizer parte das regras do golpe.

Reexecutar os testes relevantes do AUX-19.1.

---

# ETAPA N — FERRAMENTAS DE CRIAÇÃO E INSPEÇÃO

## FASE AUX-15.2.55 — Environment Asset Browser

Criar ou evoluir uma ferramenta para visualizar os modelos ambientais.

Exibir:

- Thumbnail.
- Preview 3D.
- Categoria.
- Fonte.
- Licença.
- Escala.
- Materiais.
- Texturas.
- Collider.
- Biomas permitidos.
- Estado de integração.
- Consumidores.

Permitir filtros por pacote e bioma.

Reutilizar as ferramentas existentes do AUX-23.

Não carregar todos os modelos tridimensionais simultaneamente.

---

## FASE AUX-15.2.56 — World Generation Inspector

Disponibilizar visualização de:

- Seed.
- Perfil de geração.
- Topologia.
- Salas.
- Corredores.
- Caminhos.
- Heightmap.
- Splatmaps.
- Máscaras de vegetação.
- Regiões reservadas.
- Pontos de interesse.
- Navegação.
- Colliders.
- Spawns.
- Chunks.

Permitir alternar camadas de diagnóstico.

Utilizar o mesmo gerador utilizado durante gameplay.

Não criar um gerador alternativo exclusivamente para demonstrações.

---

## FASE AUX-15.2.57 — Biome Studio

Permitir consultar e editar configurações de:

- Materiais.
- Vegetação.
- Densidade.
- Agrupamentos.
- Escalas.
- Elevação.
- Iluminação.
- Água.
- Pontos de interesse.
- Encontros.

As configurações deverão ser serializáveis.

Priorizar também arquivos JSON e comandos CLI, permitindo que o Codex modifique os mundos sem exigir trabalho manual em editores gráficos.

Não substituir os formatos de conteúdo existentes sem justificativa.

---

## FASE AUX-15.2.58 — Asset Runtime Inspector

Permitir selecionar qualquer objeto ambiental da cena.

Exibir:

- Asset ID.
- Categoria.
- Modelo carregado.
- Fonte.
- Arquivo.
- Escala.
- Posição.
- Material.
- Collider.
- Bioma.
- Estado de fallback.

O inspector deverá comprovar que os objetos do jogo correspondem aos modelos importados.

Disponibilizar exclusivamente no Developer Mode.

Não adicionar informações técnicas à HUD normal.

---

# ETAPA O — PERFORMANCE

## FASE AUX-15.2.59 — World Streaming

Avaliar:

- Chunks.
- Carregamento por região.
- Descarregamento.
- Cache.
- Frustum culling.
- Distance culling.
- LOD.
- InstancedMesh.
- Materiais compartilhados.
- Geometrias compartilhadas.

Não renderizar todos os modelos de todos os mapas simultaneamente.

Preservar a continuidade entre chunks.

Garantir que a geração e carregamento não bloqueiem a interface por períodos excessivos.

Avaliar Workers para tarefas computacionais compatíveis.

---

## FASE AUX-15.2.60 — Presets ambientais

Criar ou aprimorar os presets existentes.

### Baixo

- Menor densidade de vegetação.
- Sombras simplificadas.
- Texturas reduzidas.
- Menor distância de detalhes.
- LOD antecipado.

### Médio

- Vegetação equilibrada.
- Sombras moderadas.
- Materiais completos essenciais.
- Distância intermediária.

### Alto

- Maior densidade de detalhes.
- Sombras aprimoradas.
- Maior distância de renderização.
- Atmosfera adicional.

Não substituir todos os modelos ambientais por primitivas para criar o preset baixo.

Os presets deverão preservar a identidade visual dos biomas.

---

## FASE AUX-15.2.61 — Benchmark

Comparar antes e depois.

Medir:

- FPS.
- Frame time P50/P95/P99.
- Draw calls.
- Triângulos.
- Materiais.
- Texturas.
- Tempo de geração.
- Tempo de carregamento.
- Consumo de memória mensurável.
- Quantidade de entidades.
- Tempo de física.
- Tempo de navegação.
- Inferências por segundo.
- Latência dos comandos.
- Desempenho com webcam ativa.

Utilizar cenários equivalentes quando possível.

Registrar diferenças de qualidade visual.

Não apresentar métricas inventadas.

---

# ETAPA P — VALIDAÇÃO PROCEDURAL E VISUAL

## FASE AUX-15.2.62 — Testes de múltiplas seeds

Validar inicialmente pelo menos 100 seeds por perfil de geração prioritário através de testes estruturais automatizados.

Verificar:

- Conectividade.
- Entradas.
- Saídas.
- Objetivos.
- Spawns.
- Limites.
- Interações.
- Pontes.
- Sobreposição indevida.
- Terrenos inválidos.
- Navegação.
- Disponibilidade de assets.

Selecionar uma amostra representativa para inspeção visual no navegador.

Ajustar a quantidade de seeds conforme custo computacional, documentando a cobertura efetiva.

Não considerar todos os mundos aprovados pela validação de uma única seed.

---

## FASE AUX-15.2.63 — Testes automatizados

Criar ou atualizar testes para:

- Asset pipeline.
- Integridade dos arquivos.
- Manifests.
- Asset registry.
- Material profiles.
- Biome profiles.
- Topologia.
- Terreno.
- Alturas.
- Hidrologia.
- Caminhos.
- Vegetação.
- Estruturas.
- Pontos de interesse.
- Determinismo.
- Navegação.
- Física.
- Spawns.
- Transições.
- Persistência.
- Fallbacks.
- Gerenciamento de recursos.

Utilizar Vitest e Playwright.

Criar testes que comprovem a utilização dos modelos importados no gameplay.

Validar também a ausência proposital de um asset obrigatório em ambiente isolado.

---

## FASE AUX-15.2.64 — Vertical Slice: Floresta Verdejante

Antes de reconstruir todos os mapas, entregar uma floresta completamente funcional e visualmente aprimorada.

Executar pela interface normal:

1. Abrir o menu.
2. Selecionar Bulbasaur.
3. Entrar na Floresta Verdejante.
4. Confirmar a utilização de modelos reais.
5. Explorar caminhos.
6. Caminhar entre árvores.
7. Subir elevações.
8. Atravessar uma ponte.
9. Encontrar pontos de interesse.
10. Encontrar Pokémon selvagens.
11. Executar ataques.
12. Validar redução de HP.
13. Visualizar VFX.
14. Coletar itens.
15. Ativar a webcam.
16. Movimentar durante combate.
17. Trocar de região.
18. Retornar.
19. Salvar.
20. Restaurar o progresso.

Não avançar para a reformulação global enquanto a região de referência apresentar falhas críticas.

---

## FASE AUX-15.2.65 — Vertical Slice: Vale Nevado

Após validar a floresta, reconstruir o Vale Nevado.

Garantir diferenciação efetiva de:

- Topologia.
- Terreno.
- Materiais.
- Vegetação.
- Elevação.
- Iluminação.
- Estruturas.
- Pontos de interesse.
- Encontros.

Validar a região com Squirtle e outros Pokémon disponíveis.

O Vale Nevado não deverá parecer uma simples recoloração da Floresta Verdejante.

---

## FASE AUX-15.2.66 — Expansão e regressão

Somente após validar os dois cenários de referência, aplicar as melhorias aos demais mundos existentes.

Validar:

- Vila Inicial.
- Cavernas.
- Dungeons.
- Regiões aquáticas.
- Montanhas.
- Outros biomas.

Registrar mapas ainda indisponíveis ou incompletos.

Não apresentar regiões incompletas como finalizadas.

---

## FASE AUX-15.2.67 — Evidências visuais

Produzir screenshots comparativos antes e depois.

Utilizar, quando possível:

- Mesma resolução.
- Mesmo Pokémon.
- Mesma região.
- Mesma seed.
- Câmera equivalente.

Capturar:

- Floresta.
- Vale Nevado.
- Vila.
- Cavernas.
- Dungeons.
- Terrenos.
- Caminhos.
- Vegetação.
- Água.
- Pontes.
- Pontos de interesse.
- Modelos ambientais.
- Iluminação.
- Sombras.
- Combate.
- Exploração.

Produzir também sequências animadas ou gravações para validar movimentação, oclusão e travessias.

Salvar em:

`docs/reports/assets/aux-15.2/`

Inspecionar visualmente todas as evidências.

Não considerar a captura aprovada somente porque o canvas foi renderizado.

Não utilizar screenshots de outros jogos como evidência da implementação.

Não incluir imagens pessoais da webcam.

---

# ETAPA Q — GOVERNANÇA E DOCUMENTAÇÃO

## FASE AUX-15.2.68 — Regras de qualidade ambiental

Atualizar AGENTS.md e `.agents`.

Estabelecer:

- Proibição de fallbacks silenciosos.
- Proibição de placeholders como assets finais.
- Uso obrigatório de modelos ambientais validados nas categorias relevantes.
- Separação entre grid lógico e representação visual.
- Biomas com identidade própria.
- Validação de conectividade.
- Validação de escala.
- Validação de materiais.
- Validação de terreno.
- Proveniência e licença.
- Performance.
- Preservação da webcam.
- Evidências reais de gameplay.

Atualizar regras de geração procedural.

---

## FASE AUX-15.2.69 — SPECs e ADRs

Criar ou atualizar SPECs e ADRs relacionados a:

- World Generation Architecture.
- Environment Asset Pipeline.
- Asset Registry.
- Biome Definition.
- Terrain Generation.
- Terrain Materials.
- Hydrology.
- Path Generation.
- Procedural Vegetation.
- Environment Composition.
- Dungeon Generation.
- World Navigation.
- World Validation.
- World Streaming.
- Asset Licensing.
- Visual Quality Standards.

Registrar decisões técnicas, alternativas avaliadas e limitações.

---

## FASE AUX-15.2.70 — Relatórios obrigatórios

Produzir:

- AUX-15.2-root-cause-analysis.md
- AUX-15.2-world-architecture-audit.md
- AUX-15.2-legacy-world-audit.md
- AUX-15.2-asset-inventory.md
- AUX-15.2-asset-download-report.md
- AUX-15.2-asset-license-report.md
- AUX-15.2-runtime-asset-coverage.md
- AUX-15.2-placeholder-audit.md
- AUX-15.2-asset-gap-matrix.md
- AUX-15.2-biome-coverage.md
- AUX-15.2-terrain-generation-report.md
- AUX-15.2-terrain-material-report.md
- AUX-15.2-hydrology-report.md
- AUX-15.2-vegetation-report.md
- AUX-15.2-dungeon-generation-report.md
- AUX-15.2-world-connectivity-report.md
- AUX-15.2-seed-validation-report.md
- AUX-15.2-lighting-report.md
- AUX-15.2-camera-report.md
- AUX-15.2-performance-report.md
- AUX-15.2-visual-validation-report.md
- AUX-15.2-regression-report.md
- AUX-15.2-final-report.md
- AUX-15.2-handoff.md

Armazenar em `docs/reports/`.

Relatórios relacionados poderão ser consolidados sem perda de informações.

---

# 4. Metas iniciais de cobertura de assets

Utilizar as metas abaixo como objetivos de provisionamento, condicionados à disponibilidade real dos recursos gratuitos.

- 20 modelos distintos de árvores.
- 15 modelos de arbustos.
- 30 modelos de plantas e flores.
- 10 modelos de cogumelos.
- 20 modelos de pedras e rochas.
- 8 modelos de troncos e tocos.
- 10 modelos de vegetação nevada.
- 10 formações rochosas ou congeladas.
- 5 modelos ou conjuntos modulares de pontes.
- 5 modelos de baús.
- 5 modelos de placas.
- 20 modelos de objetos ambientais.
- 20 modelos ou módulos de construções.
- 40 peças modulares de cavernas e dungeons.
- Materiais específicos para todos os biomas existentes.

Não inflar os números através de:

- Duplicação de arquivos.
- Conversões de formato.
- Pequenas alterações de escala.
- Rotações.
- Recolorações artificiais sem benefício.
- Placeholders.

Priorizar modelos efetivamente utilizados e compatíveis com a direção artística.

---

# 5. Critérios obrigatórios de aceite

A implementação somente deverá ser considerada aprovada quando:

- A causa do visual simplificado tiver sido identificada.
- O pipeline de geração estiver integralmente auditado.
- Os recursos ambientais existentes estiverem inventariados.
- As lacunas de assets estiverem documentadas.
- Os novos pacotes necessários tiverem sido avaliados e importados quando disponíveis.
- Os modelos forem utilizados durante gameplay.
- As categorias ambientais principais não dependerem de placeholders silenciosos.
- Os mundos possuírem composição nativa 3D.
- Os caminhos apresentarem conectividade visual e física.
- Os terrenos apresentarem elevação e variedade.
- As transições de materiais forem coerentes.
- A vegetação não apresentar distribuição excessivamente repetitiva.
- A Floresta Verdejante estiver visualmente reformulada.
- O Vale Nevado possuir identidade própria.
- Os demais biomas disponíveis forem revisados.
- Os mundos possuírem pontos de interesse.
- A navegação estiver funcional.
- As colisões estiverem coerentes.
- O combate permanecer funcional.
- A webcam permanecer funcional.
- A geração procedural for determinística.
- Múltiplas seeds tiverem sido validadas.
- Os relatórios estiverem disponíveis.
- Existirem evidências reais de gameplay.
- A performance tiver sido avaliada.

Quando algum critério não puder ser atendido, registrar a limitação e classificá-lo como pendente.

Não declarar aprovação completa sem evidência.

---

# 6. Ordem obrigatória

1. Auditoria da implementação.
2. Reprodução da baseline.
3. Auditoria dos assets.
4. Identificação das lacunas.
5. Aquisição de recursos complementares.
6. Normalização.
7. Consolidação do registry.
8. Revisão da arquitetura de geração.
9. Topologia.
10. Terreno.
11. Materiais.
12. Caminhos.
13. Hidrologia.
14. Vegetação.
15. Composição.
16. Pontos de interesse.
17. Iluminação.
18. Câmera.
19. Física.
20. Navegação.
21. Floresta Verdejante.
22. Validação da floresta.
23. Vale Nevado.
24. Validação do Vale Nevado.
25. Expansão dos demais biomas.
26. Testes de seeds.
27. Performance.
28. Documentação.
29. Auditoria final.

---

# 7. Instrução final

Realize uma revisão integral do sistema de geração de mundos do PokéMotion.

Não se limite a substituir algumas árvores.

Não se limite a baixar novos arquivos.

Não se limite a alterar cores.

Não transforme todos os biomas em variações cromáticas do mesmo mapa.

Não considere os assets integrados apenas porque existem no filesystem.

Não mantenha representações provisórias quando existem modelos adequados disponíveis.

Não gere terrenos tridimensionais cuja aparência seja apenas uma ampliação dos tilemaps antigos.

Não desenvolva uma cena artística desconectada do gameplay.

Não recrie sistemas existentes sem necessidade.

Investigue e corrija as causas reais da qualidade visual insatisfatória.

Importe efetivamente os recursos ambientais necessários.

Melhore a geração de terrenos.

Melhore a topologia dos mundos.

Melhore a composição ambiental.

Crie identidade própria para os biomas.

Melhore as dungeons.

Valide física, navegação, combate, webcam e persistência.

Preserve todas as funcionalidades existentes.

O resultado deverá transmitir a sensação de explorar um mundo Pokémon tridimensional inspirado em Mystery Dungeon, com ambientes naturais, variados, coerentes, ricos em detalhes, proceduralmente expansíveis e efetivamente jogáveis.

Ao finalizar, apresentar:

- Causas identificadas.
- Implementações anteriores reaproveitadas.
- Implementações corrigidas.
- Geradores substituídos ou aprimorados.
- Pacotes encontrados.
- Pacotes baixados.
- Modelos importados.
- Modelos utilizados no gameplay.
- Modelos ainda ausentes.
- Materiais utilizados.
- Regiões reconstruídas.
- Biomas validados.
- Cobertura procedural.
- Comparações visuais.
- Resultados dos testes.
- Benchmarks.
- Limitações.
- Pendências.

Não realizar merge automático com a branch principal.