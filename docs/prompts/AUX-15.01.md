# AUX-15.1 — PokéMotion 3D: Environment Asset Acquisition, Runtime Integration & Visual Overhaul

## 1. Contexto

O projeto encontra-se atualmente na execução do AUX-15, na branch `experiment/3d-engine`.

A renderização tridimensional dos Pokémon já apresenta resultados visíveis. Entretanto, o cenário atual ainda possui uma aparência predominantemente prototipada, com árvores cônicas, arbustos esféricos, pedras simplificadas, objetos cúbicos, terrenos pouco detalhados e materiais visualmente limitados.

Existe a suspeita de que os pacotes ambientais especificados no AUX-13 não tenham sido baixados, processados ou efetivamente integrados ao gameplay.

Também existe a possibilidade de que o renderer tridimensional esteja convertendo os mapas antigos 2D/2.5D em primitivas geométricas.

O objetivo desta etapa é investigar e corrigir integralmente esse problema.

Não se limitar à criação de importadores, manifests, registries ou ferramentas de visualização.

Os modelos ambientais deverão ser efetivamente utilizados durante a exploração normal do jogo.

---

## 2. Regras obrigatórias

Antes de iniciar:

- Ler AGENTS.md.
- Ler regras e skills em `.agents`.
- Ler os SPECs e ADRs existentes.
- Ler AUX-13, especialmente as fases AUX-13.15 até AUX-13.21.
- Ler AUX-14 e AUX-15.
- Ler os relatórios e handoffs produzidos.
- Inspecionar o estado Git.
- Confirmar a branch `experiment/3d-engine`.
- Executar o jogo e reproduzir o cenário apresentado pelo usuário.

Preservar:

- Three.js.
- Rapier.
- Angular Signals e Zoneless.
- Arquitetura feature-based.
- TypeScript, HTML e SCSS separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Rust modularizado.
- PokéAPI.
- Pokémon 3D API.
- MediaPipe.
- Webcam.
- Combate.
- Animações.
- Evolução.
- Progressão.
- Persistência.
- Geração procedural.
- Sistemas existentes de gameplay.

Não realizar merge com a branch principal.

Não reintroduzir Phaser como solução para o cenário Full 3D.

---

# ETAPA A — INVESTIGAÇÃO DA CAUSA

## FASE AUX-15.1.00 — Auditoria do cenário atual

Inspecionar a implementação responsável pela região atualmente denominada Floresta Verdejante (Ref. 2.5D).

Investigar:

- Qual definição de mundo está sendo carregada.
- Qual seed está sendo utilizada.
- Qual gerador está ativo.
- Qual World Renderer está ativo.
- Qual Environment Registry está ativo.
- Quais assets são solicitados.
- Quais assets são carregados.
- Quais objetos são instanciados.
- Quais objetos utilizam modelos GLB.
- Quais objetos utilizam primitivas.
- Quais objetos utilizam fallbacks.
- Quais materiais estão sendo aplicados.
- Quais texturas estão disponíveis.

Investigar especialmente se existe um adaptador que transforma automaticamente objetos dos mapas antigos em geometrias Three.js genéricas.

Pesquisar implementações relacionadas a:

- BoxGeometry.
- SphereGeometry.
- ConeGeometry.
- CylinderGeometry.
- DodecahedronGeometry.
- IcosahedronGeometry.
- PlaneGeometry.
- MeshBasicMaterial.
- MeshStandardMaterial.
- Placeholder.
- Fallback.
- ProceduralProp.
- EnvironmentFactory.

A presença dessas classes não constitui automaticamente um problema.

Diferenciar seu uso legítimo em terrenos, colisores, efeitos e diagnósticos de seu uso como substituição indevida de modelos ambientais.

Produzir uma matriz contendo objeto, implementação atual, modelo esperado, origem, causa do problema e correção necessária.

---

## FASE AUX-15.1.01 — Auditoria dos recursos baixados

Inspecionar todos os diretórios relacionados aos assets tridimensionais.

Localizar:

- Arquivos GLB.
- Arquivos GLTF.
- Arquivos FBX.
- Arquivos OBJ.
- Arquivos BLEND.
- Texturas.
- Materiais.
- Arquivos compactados.
- Manifests.
- Licenças.
- Importadores.
- Cache.
- Recursos processados.

Classificar cada pacote:

- Não encontrado.
- Download incompleto.
- Baixado.
- Extraído.
- Processado.
- Registrado.
- Carregável.
- Utilizado no gameplay.
- Validado.

Não considerar um pacote integrado apenas porque existe uma pasta ou arquivo compactado.

Verificar arquivos inválidos, arquivos vazios, ponteiros Git LFS, downloads interrompidos, formatos incompatíveis e respostas HTML salvas incorretamente como modelos.

---

## FASE AUX-15.1.02 — Auditoria de integração runtime

Rastrear o fluxo completo:

Fonte → Download → Arquivo original → Processamento → Manifest → Registry → Asset Loader → Instância Three.js → Gameplay.

Investigar:

- Caminhos incorretos.
- URLs inválidas.
- Erros HTTP.
- Erros de GLTFLoader.
- Falhas de decodificação.
- Texturas ausentes.
- Configuração Draco.
- Configuração Meshopt.
- Configuração KTX2.
- Recursos não incluídos no build Angular.
- Diferenças entre desenvolvimento e produção.
- CSP.
- Problemas de cache.
- Modelos carregados, mas não adicionados à cena.
- Modelos instanciados fora da área visível.
- Escalas incorretas.
- Fallbacks silenciosos.

Identificar a causa efetiva antes de substituir a arquitetura.

---

# ETAPA B — AQUISIÇÃO DOS PACOTES AMBIENTAIS

## FASE AUX-15.1.03 — Quaternius

Verificar, baixar e importar efetivamente as versões gratuitas e autorizadas dos seguintes pacotes.

### Stylized Nature MegaKit

https://quaternius.com/packs/stylizednaturemegakit.html

Priorizar:

- Árvores variadas.
- Arbustos.
- Flores.
- Plantas.
- Grama.
- Pedras.
- Troncos.
- Vegetação.
- Elementos naturais.

### Medieval Village MegaKit

https://quaternius.com/packs/medievalvillagemegakit.html

Priorizar:

- Casas.
- Construções.
- Cercas.
- Portões.
- Estruturas modulares.
- Objetos ambientais.

### Fantasy Props MegaKit

https://quaternius.com/packs/fantasypropsmegakit.html

Priorizar:

- Baús.
- Barris.
- Caixas.
- Móveis.
- Placas.
- Objetos interativos.
- Decorações.

Confirmar os nomes, formatos, disponibilidade e condições de utilização das versões efetivamente encontradas.

Consultar também o catálogo oficial:

https://quaternius.com/

---

## FASE AUX-15.1.04 — KayKit

### Forest Nature Pack

https://kaylousberg.itch.io/kaykit-forest

Priorizar:

- Árvores.
- Cogumelos.
- Plantas.
- Arbustos.
- Rochas.
- Objetos naturais.

### Dungeon Pack

https://kaylousberg.itch.io/kaykit-dungeon-pack

https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0

Priorizar:

- Paredes.
- Pisos.
- Colunas.
- Escadas.
- Portas.
- Baús.
- Corredores.
- Objetos modulares.

Importar os modelos GLTF/GLB quando disponíveis.

Caso determinada versão não disponibilize o formato desejado, avaliar conversão offline.

---

## FASE AUX-15.1.05 — Kenney e recursos complementares

Consultar:

https://kenney.nl/assets

Identificar recursos complementares para categorias não atendidas pelos pacotes anteriores.

Priorizar:

- Pontes.
- Placas.
- Cercas.
- Objetos interativos.
- Elementos de exploração.
- Estruturas ambientais.

Não baixar pacotes indiscriminadamente.

Não exigir recursos pagos.

Verificar as licenças dos arquivos efetivamente importados.

Caso um download exija interação manual no navegador, documentar o procedimento e oferecer um importador local. Não declarar que o pacote foi baixado quando isso não ocorreu.

---

## FASE AUX-15.1.06 — Pipeline automatizado de aquisição

Criar ou aprimorar scripts reutilizáveis para:

- Download.
- Extração segura.
- Identificação de formatos.
- Validação de arquivos.
- Cálculo de hashes.
- Conversão.
- Normalização.
- Otimização.
- Geração de manifests.
- Geração de thumbnails.
- Registro de procedência e licença.
- Provisionamento incremental.

Os scripts deverão ser idempotentes.

Não baixar novamente arquivos válidos.

Permitir provisionar um pacote específico ou todos os pacotes prioritários.

Separar:

- Recursos originais.
- Recursos processados.
- Recursos utilizados pelo jogo.
- Cache.
- Manifests.
- Licenças.

Não colocar arquivos de autoria restrita em distribuições públicas sem a permissão correspondente.

---

# ETAPA C — NORMALIZAÇÃO DOS MODELOS

## FASE AUX-15.1.07 — Environment Asset Normalizer

Normalizar os modelos ambientais.

Investigar:

- Unidade de medida.
- Escala.
- Eixo vertical.
- Orientação frontal.
- Origem.
- Pivô.
- Bounding box.
- Normais.
- UVs.
- Materiais.
- Texturas.
- Transparências.
- Sombras.

Garantir que o ponto de apoio de cada objeto corresponda ao terreno.

Uma árvore não deverá ficar enterrada nem flutuar.

Não ajustar todos os objetos para o mesmo tamanho.

Criar perfis de escala coerentes com os modelos Pokémon.

Preservar os materiais originais quando adequados à direção artística.

---

## FASE AUX-15.1.08 — Environment Asset Registry

Consolidar um catálogo semântico de modelos.

Categorias mínimas:

- Tree.
- Bush.
- Grass.
- Flower.
- Mushroom.
- Rock.
- Log.
- Bridge.
- Sign.
- Chest.
- Fence.
- House.
- Wall.
- Floor.
- Stair.
- Door.
- Column.
- Decoration.
- Collectible.
- InteractiveProp.

Cada recurso deverá possuir:

- ID estável.
- Categoria.
- Variante.
- Fonte.
- Licença.
- Caminho local.
- Escala.
- Orientação.
- Ground anchor.
- Bounding box.
- Collider.
- Regras de posicionamento.
- Biomas permitidos.
- Configuração de sombra.
- Interatividade.
- Estado de disponibilidade.

Criar estados explícitos de disponibilidade e integração.

Não mascarar recursos ausentes através de fallbacks silenciosos.

---

## FASE AUX-15.1.09 — Otimização dos modelos

Avaliar:

- Compartilhamento de geometrias.
- Compartilhamento de materiais.
- Compressão.
- Texture atlases.
- InstancedMesh.
- LOD.
- Simplificação de meshes.
- Carregamento por região.
- Cache.

Não remover detalhes essenciais apenas para diminuir o tamanho dos arquivos.

Manter colisores simplificados e independentes da geometria visual.

Não utilizar modelos detalhados de árvores como colliders completos quando uma representação mais simples for suficiente.

---

# ETAPA D — INTEGRAÇÃO AO WORLD RENDERER

## FASE AUX-15.1.10 — Substituição das primitivas ambientais

Substituir efetivamente os objetos provisórios do cenário.

### Árvores

Substituir cones e cilindros genéricos pelos modelos ambientais reais.

Criar variações de:

- Espécie visual.
- Altura.
- Largura.
- Rotação.
- Densidade.
- Coloração compatível.

### Arbustos

Substituir esferas genéricas por modelos com folhagem.

### Pedras

Utilizar modelos variados com formas e materiais naturais.

### Baús

Utilizar modelos reconhecíveis de baús.

Integrar estados aberto e fechado quando suportados.

### Placas

Utilizar modelos apropriados para sinalização.

### Pontes

Utilizar modelos modulares ou estruturas próprias detalhadas e coerentes com a composição ambiental.

Preservar a correspondência entre a superfície visual e a física.

Não substituir objetos interativos por modelos meramente decorativos que eliminem suas funcionalidades.

---

## FASE AUX-15.1.11 — Environment Instance Factory

Consolidar a criação de instâncias ambientais.

O sistema deverá:

1. Receber a definição semântica do objeto.
2. Resolver o modelo apropriado no registry.
3. Carregar ou reutilizar o recurso.
4. Instanciar o modelo.
5. Aplicar escala e rotação.
6. Resolver a altura do terreno.
7. Aplicar o ground anchor.
8. Criar o collider.
9. Configurar sombras.
10. Associar interatividade.
11. Registrar a instância no mundo.

O gerador procedural deverá trabalhar com categorias semânticas, sem depender diretamente dos nomes dos arquivos dos pacotes.

Não criar uma nova factory paralela caso já exista uma implementação equivalente.

---

## FASE AUX-15.1.12 — Política de fallbacks

Criar políticas explícitas.

### Desenvolvimento

Permitir geometrias provisórias quando um recurso estiver indisponível, desde que identificadas no diagnóstico.

### Validação visual

Não permitir fallbacks silenciosos para categorias ambientais obrigatórias.

### Gameplay normal

Utilizar modelos reais ou alternativas previamente aprovadas.

Uma árvore representada por um cone não deverá ser contabilizada como modelo ambiental importado.

Quando um recurso obrigatório estiver indisponível, informar a pendência e registrar sua causa.

Não confundir um collider invisível com o modelo visual do objeto.

---

# ETAPA E — REFORMULAÇÃO DO TERRENO

## FASE AUX-15.1.13 — Materiais ambientais

Revisar completamente os materiais do terreno.

O cenário atual apresenta grandes superfícies verdes e caminhos com transições borradas.

Implementar uma composição mais natural através de:

- Texturas de grama.
- Texturas de terra.
- Texturas de pedra.
- Texturas de areia.
- Variações sutis de tonalidade.
- Distribuição de materiais.
- Splatmaps.
- Terrain splatting.
- Escalas UV coerentes.
- Transições controladas.

Utilizar texturas autorizadas provenientes dos pacotes, fontes complementares ou recursos originais.

Não simplesmente aumentar a resolução de uma textura de terreno antiga.

Não utilizar ruído exagerado.

Evitar aparência plastificada, excesso de saturação e caminhos excessivamente desfocados.

---

## FASE AUX-15.1.14 — Caminhos e conectividade visual

Revisar os caminhos existentes.

Priorizar:

- Curvas naturais.
- Junções coerentes.
- Interseções.
- Largura variável controlada.
- Bordas com vegetação.
- Transições de material.
- Conexão entre pontos de interesse.
- Entradas e saídas.

Avaliar splines para representar caminhos orgânicos.

Evitar que os caminhos apresentem aparência de tilemap 2D ampliado sobre um plano tridimensional.

A geometria visual, navegação e física deverão permanecer coerentes.

---

## FASE AUX-15.1.15 — Vegetação e composição ambiental

Criar uma composição de floresta natural.

Utilizar:

- Árvores de diferentes tamanhos.
- Agrupamentos de árvores.
- Arbustos próximos às bases.
- Grama.
- Flores.
- Cogumelos.
- Pedras.
- Troncos caídos.
- Clareiras.
- Vegetação próxima à água.

Distribuir elementos utilizando regras de composição, densidade, distância mínima, biomas e pontos de interesse.

Não distribuir uniformemente pequenas esferas pelo mapa.

Garantir áreas abertas suficientes para exploração e combate.

A vegetação não deverá bloquear indevidamente caminhos, missões, spawns ou interações.

---

# ETAPA F — ILUMINAÇÃO E QUALIDADE VISUAL

## FASE AUX-15.1.16 — Iluminação dos personagens

Investigar por que os Pokémon apresentam aparência escura durante o gameplay.

Validar:

- Intensidade das luzes.
- HemisphereLight.
- DirectionalLight.
- Luz ambiente.
- Color space.
- Texturas de cor.
- Tone mapping.
- Exposição.
- Normais.
- Materiais PBR.
- Roughness.
- Ambient occlusion.
- Sombras.

Comparar o modelo GLB original com o modelo renderizado pelo PokéMotion.

Não alterar permanentemente as texturas originais apenas para compensar uma configuração incorreta de iluminação.

Garantir que os Pokémon apresentem cores reconhecíveis e boa legibilidade.

---

## FASE AUX-15.1.17 — Sombras e contato com o terreno

Revisar as sombras dos Pokémon e objetos.

Investigar a sombra circular excessivamente marcada observada no cenário atual.

Avaliar:

- Sombras projetadas reais.
- Sombras de contato suaves.
- Shadow bias.
- Normal bias.
- Resolução do shadow map.
- Direção da iluminação.
- Distância da sombra.
- Ground contact.

Evitar sobreposição indevida de sombras simplificadas e sombras reais.

Não eliminar sombras necessárias para indicar contato com o terreno.

Preservar alternativas de menor custo para notebooks.

---

# ETAPA G — RECONSTRUÇÃO DOS MAPAS

## FASE AUX-15.1.18 — Floresta Verdejante 3D definitiva

Criar ou reformular uma região 3D utilizando os recursos ambientais efetivamente importados.

A região deverá conter:

- Terreno natural.
- Caminhos conectados.
- Árvores detalhadas.
- Vegetação variada.
- Pedras.
- Clareiras.
- Rio.
- Ponte.
- Baús.
- Placas.
- Objetos coletáveis.
- Pokémon selvagens.
- Pontos de interesse.

Investigar se o mapa atual, identificado como Ref. 2.5D, é uma definição legada.

Se for necessário, criar uma definição nativa de mundo tridimensional.

Não destruir mapas persistidos ou saves existentes.

Garantir que o menu normal do jogo permita entrar na região 3D aprimorada.

Não limitar a nova região a um World Studio ou cenário de demonstração.

Esta região será a referência visual para os demais mapas.

---

## FASE AUX-15.1.19 — Expansão para outros ambientes

Somente após validar a floresta, aplicar a mesma infraestrutura aos demais mundos implementados.

Priorizar:

- Vila Inicial.
- Campos.
- Região aquática.
- Cavernas.
- Montanhas.
- Dungeons.
- Interiores.

Utilizar os recursos apropriados de cada pacote.

Não misturar indiscriminadamente modelos de estilos incompatíveis.

Criar paletas e conjuntos de assets por bioma.

---

# ETAPA H — DIAGNÓSTICO E VERIFICAÇÃO

## FASE AUX-15.1.20 — Environment Asset Inspector

Criar ou ampliar uma ferramenta de diagnóstico capaz de exibir:

- Nome do objeto.
- Categoria.
- Asset ID.
- Fonte.
- Arquivo carregado.
- Estado do loader.
- Modelo utilizado.
- Geometria.
- Materiais.
- Texturas.
- Escala.
- Collider.
- Estado de fallback.
- Quantidade de instâncias.

Permitir selecionar um objeto diretamente na cena real.

Ao selecionar uma árvore, deverá ser possível confirmar se ela utiliza um GLB importado ou uma geometria provisória.

A ferramenta deverá consumir o mesmo registry e as mesmas instâncias do gameplay.

Disponibilizar exclusivamente no Developer Mode.

Não adicionar mais informações técnicas à HUD normal.

---

## FASE AUX-15.1.21 — Relatório de cobertura runtime

Gerar uma matriz por região contendo:

- Categoria ambiental.
- Quantidade de instâncias.
- Modelos distintos utilizados.
- Quantidade de modelos reais.
- Quantidade de primitivas visuais.
- Quantidade de fallbacks.
- Assets ausentes.
- Assets carregados incorretamente.
- Colisores.
- Fonte dos recursos.

Diferenciar:

1. Modelos baixados.
2. Modelos processados.
3. Modelos registrados.
4. Modelos carregáveis.
5. Modelos efetivamente instanciados.
6. Modelos validados visualmente.

Contabilizar cada estágio separadamente.

---

# ETAPA I — VALIDAÇÃO OBRIGATÓRIA

## FASE AUX-15.1.22 — Metas iniciais de variedade

Utilizar como metas, condicionadas à cobertura dos pacotes disponíveis:

- 8 variantes de árvores.
- 5 variantes de arbustos.
- 8 variantes de pedras.
- 10 variantes de plantas e flores.
- 3 variantes de cogumelos.
- 3 variantes de troncos.
- 3 modelos de baús.
- 2 modelos de placas.
- 2 estilos de ponte.
- 10 objetos ambientais complementares.
- Materiais distintos de grama, terra e pedra.
- Pelo menos uma floresta completamente reformulada.

Não criar pequenas alterações artificiais de escala ou rotação apenas para contabilizar modelos diferentes.

Priorizar qualidade visual e integração efetiva.

---

## FASE AUX-15.1.23 — Testes de integração

Implementar testes para:

- Validação dos manifests.
- Integridade dos modelos.
- Resolução dos caminhos.
- Carregamento GLB.
- Texturas ausentes.
- Modelos inválidos.
- Assets indisponíveis.
- Registry.
- Instanciamento.
- Ground anchor.
- Escalas.
- Colisores.
- Interatividade.
- Geração procedural.
- Transições entre regiões.
- Liberação de recursos.
- Política de fallback.

Criar pelo menos um teste de integração que confirme a utilização de um modelo ambiental real no gameplay.

Não validar somente a presença de arquivos no diretório.

Testar a falha proposital de um recurso em ambiente isolado e verificar se o problema é corretamente detectado.

---

## FASE AUX-15.1.24 — Fluxo vertical de gameplay

Executar pela interface normal:

1. Abrir o jogo.
2. Selecionar Squirtle.
3. Entrar na Floresta Verdejante 3D.
4. Identificar modelos ambientais reais.
5. Caminhar entre árvores.
6. Colidir com pedras e troncos.
7. Interagir com placas.
8. Abrir um baú.
9. Atravessar uma ponte.
10. Encontrar Pokémon selvagens.
11. Executar ataques.
12. Utilizar esquiva.
13. Ativar a webcam.
14. Movimentar durante combate.
15. Trocar de região.
16. Retornar à floresta.
17. Salvar e restaurar o progresso.

Garantir que a reformulação visual não elimine funcionalidades existentes.

---

## FASE AUX-15.1.25 — Evidências visuais

Produzir screenshots de antes e depois.

Utilizar, quando possível:

- Mesmo Pokémon.
- Mesma seed.
- Mesma câmera.
- Mesma resolução.
- Mesma região.
- Condições equivalentes de iluminação.

Capturar:

- Visão geral da floresta.
- Árvores.
- Arbustos.
- Vegetação.
- Pedras.
- Baús.
- Placas.
- Caminhos.
- Rios.
- Pontes.
- Terrenos.
- Pokémon sob iluminação revisada.
- Exploração.
- Combate.
- Asset Inspector.

Salvar em:

`docs/reports/assets/aux-15.1/`

Inspecionar visualmente as capturas.

Não considerar uma imagem válida apenas porque o canvas foi renderizado.

---

## FASE AUX-15.1.26 — Performance

Comparar o cenário anterior com o cenário aprimorado.

Medir:

- FPS.
- Frame time.
- Draw calls.
- Triângulos.
- Geometrias.
- Materiais.
- Texturas.
- Modelos.
- Memória mensurável.
- Tempo de carregamento.
- Tempo de geração do mundo.
- Desempenho com webcam ativa.
- Latência dos controles.

Utilizar instancing, compartilhamento de recursos e carregamento por região quando necessário.

Não voltar a substituir toda a vegetação por primitivas para obter artificialmente bons resultados de performance.

Criar presets gráficos apropriados.

Não inventar resultados.

---

# ETAPA J — DOCUMENTAÇÃO

## FASE AUX-15.1.27 — Relatórios obrigatórios

Produzir:

- `docs/reports/AUX-15.1-root-cause-analysis.md`
- `docs/reports/AUX-15.1-asset-download-report.md`
- `docs/reports/AUX-15.1-asset-coverage-report.md`
- `docs/reports/AUX-15.1-runtime-integration-report.md`
- `docs/reports/AUX-15.1-placeholder-audit.md`
- `docs/reports/AUX-15.1-environment-registry-report.md`
- `docs/reports/AUX-15.1-terrain-materials-report.md`
- `docs/reports/AUX-15.1-world-generation-report.md`
- `docs/reports/AUX-15.1-lighting-report.md`
- `docs/reports/AUX-15.1-visual-validation-report.md`
- `docs/reports/AUX-15.1-performance-report.md`
- `docs/reports/AUX-15.1-regression-report.md`
- `docs/reports/AUX-15.1-final-report.md`
- `docs/reports/AUX-15.1-handoff.md`

Atualizar SPECs, ADRs, AGENTS.md e regras pertinentes.

Documentar como adicionar novos pacotes ambientais.

Documentar como identificar um fallback durante o desenvolvimento.

Registrar todos os recursos que permanecerem indisponíveis.

---

# 3. Critérios obrigatórios de aceite

- A causa do visual provisório foi identificada.
- Os pacotes ambientais prioritários foram efetivamente avaliados e provisionados quando disponíveis.
- Os modelos importados são utilizados no gameplay normal.
- Árvores, arbustos, pedras e objetos obrigatórios não utilizam primitivas provisórias como resultado final.
- Os terrenos apresentam materiais e transições coerentes.
- Os caminhos possuem conectividade visual e física.
- A floresta apresenta variedade e composição ambiental.
- Os Pokémon possuem iluminação adequada.
- As sombras apresentam contato visual coerente.
- Os objetos interativos continuam funcionando.
- Os colliders correspondem aos modelos utilizados.
- O mapa aprimorado está acessível pelo menu normal.
- O Asset Inspector comprova a origem dos modelos.
- Não existem fallbacks silenciosos nas categorias obrigatórias.
- A webcam continua funcional.
- O combate continua funcional.
- Os testes foram executados.
- Existem evidências comparativas.
- A performance foi avaliada.

---

# 4. Instrução final

Não se limitar a aprimorar a cor das primitivas existentes.

Não considerar os pacotes integrados apenas porque foram baixados.

Não criar uma floresta aprimorada exclusivamente dentro de uma ferramenta de desenvolvimento.

Não utilizar screenshots de exemplos externos como evidência da implementação.

Não manter o cenário antigo como apresentação padrão caso a nova região já esteja validada.

Investigar a possibilidade de o jogo estar utilizando uma adaptação tridimensional dos mapas antigos em vez de uma definição de mundo Full 3D.

Corrigir efetivamente o pipeline de recursos e sua integração ao World Renderer.

Executar o jogo e confirmar que os modelos ambientais reais estão presentes na exploração normal.

O objetivo é abandonar a aparência de protótipo geométrico e transformar o cenário do PokéMotion em um ambiente tridimensional estilizado, detalhado, natural e visualmente compatível com os modelos Pokémon.

Não avançar automaticamente para o AUX-16 antes de concluir essa validação.