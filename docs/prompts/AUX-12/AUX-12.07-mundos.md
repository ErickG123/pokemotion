# AUX-12.07 — Reconstrução de mapas e geração procedural 2.5D

Leia regras e handoffs 12.01–06. Antes de expandir, revisar os gates da região de referência. Corrigir pendências críticas de ancoragem, profundidade, mira, conectividade e regressão automatizada. A falta de hardware físico deve ser registrada sem impedir o trabalho independente, mas não pode ser apresentada como teste aprovado. Se a arquitetura ainda não suporta um caso essencial, restringir a expansão correspondente e documentar o bloqueio.

## 1. Inventário e plano de migração

Enumerar mapas realmente acessíveis pela exploração normal, incluindo Vila Inicial, Floresta Verdejante, Clareira, Rio, cavernas, interiores e dungeons conforme existência no repositório. Mapear seed, dimensões, tileset, bioma, POIs, entradas/saídas, encontros, missões, navegação, objetos, persistência e consumidor real. Identificar mapas que ainda são protótipos ou usam fallback. Não inventar regiões concluídas nem remover funcionalidades de mapas existentes.

Definir ordem por impacto: Floresta Verdejante (referência), conexões adjacentes, vila, rio, caverna e demais mapas efetivos. Cada mapa recebe uma ficha visual com perspectiva, paleta, escala, volume, elementos verticais, camadas, luz, água, áreas abertas e requisitos de navegação. Reutilizar catálogo semântico, manifestos e assets autorizados do AUX-11; validar procedência de qualquer novo complemento. Não depender de compras.

## 2. Geração lógica antes da apresentação

Reutilizar o World Generator. Fluxo determinístico por seed: estrutura de região → superfícies e elevações → pontos obrigatórios → rotas e travessias → validação de conectividade → seleção de tiles e autotiling → posicionamento de props → camadas/oclusão → iluminação → encontros/itens → segunda validação. Separar PRNG da geometria lógica e PRNG da decoração para que mudar uma textura ou quantidade de flores não altere acidentalmente rotas, recompensas ou encontros persistidos.

Consolidar regras de bioma: tipos de terreno, tilesets, faces verticais, adjacência, distribuição de vegetação, prop footprint, densidade, tamanho de clareiras, superfícies de apoio, limites ambientais, política de oclusão e perfis de luz. Não criar árvores e penhascos sobre objetivos, spawns, portais ou pontes. Distribuir vegetação em agrupamentos controlados, com distâncias e zonas de exclusão. Validar acessibilidade após inserir obstáculos. Se a geração falhar, limitar novas tentativas, registrar seed e motivo e usar fallback explícito validado; jamais entrar em loop infinito.

Aplicar autotiling por adaptador de cada pack. Validar bordas internas/externas, T/cruz, caminhos, barrancos, paredes, margens e transições. Usar 47 máscaras apenas para conjuntos compatíveis; não confundir DTEF com layout de atlas ou índices de outro pack. Para objetos multi-tile, preservar composição, orientação, pontos de contato e profundidade.

## 3. Reformulação por região

- Floresta: bosque denso, clareiras de combate, trilhas conectadas, margens, pedras, troncos e diferenças de nível perceptíveis; evitar floresta reduzida a uma faixa de árvores nas bordas.
- Vila: edifícios com telhado e faces frontais/laterais coerentes, sombras, entrada funcional, NPCs, guilda e caminhos legíveis; conservar serviços existentes. Interior deve parecer ambiente interno, não uma área aberta com a paleta trocada.
- Rio: água abaixo da margem quando a arte suportar, ponte com deck e suportes, continuidade dos caminhos, animação sem alterar dimensões, pontos de travessia acessíveis.
- Cavernas/dungeons: paredes com faces de volume, pisos e corredores contínuos, luz coerente, objetos ancorados, salas especiais e saídas alcançáveis. Respeitar DTEF autorizado e demais conjuntos compatíveis.
- Outros biomas existentes: respeitar identidade própria e evitar reutilização indiscriminada do mesmo conjunto recolorido. Não publicar mapas sem cobertura suficiente de assets ou integração.

Aplicar um mapa por vez; validar rota normal, navegação, interações e combate antes de continuar. Preservar a identidade e dados lógicos quando possível. Se a geometria mudar, criar versão do mapa e política de migração de posição/POIs/estado de baús. Não resetar saves. Manter pontos antigos quando viável ou redirecionar para ponto seguro validado, com relatório.

## 4. Dungeons, transições e conectividade

Revisar conectividade de cada andar, entradas, escadas, salas especiais, passagens entre níveis e saídas. Garantir que o gerador não crie penhascos inacessíveis involuntários ou escadas que apontem para o vazio. Diferenciar limite de mundo, barreira visual, parede e obstáculo. Usar grafos de superfície quando necessário. Validar rotas de ida e volta conforme configuração, inclusive NPCs e companheiros. Garantir que não haja teletransporte em loop, perda de equipe, duplicação de itens ou reinicialização indevida da webcam na troca de cena.

## 5. Integração e cobertura real

Atualizar World Registry e loaders existentes. Cada mapa deve referenciar tileset ativo, props, perfil de luz, camadas, superfícies, regras de spawn, navegação e conexões. Comprovar texture keys, frames e instâncias reais no gameplay. As ferramentas de preview devem utilizar a mesma engine e não uma implementação melhor que o jogo. Preservar apenas fallbacks justificados e explicitamente identificados. Não manter renderer antigo como padrão oculto.

## 6. Testes, evidências e gate

Executar matriz de seeds determinísticas por mapa procedural; meta inicial de 30 seeds por gerador relevante, ampliar se as falhas forem raras. Validar conectividade, ausência de referências inválidas, posição válida de spawn, travessias, interações, oclusão, ordering e invariância de navegação ao trocar preset visual. E2E: iniciar, explorar, atravessar ponte/escada, combater, coletar, transitar, salvar, recarregar, retomar progresso e voltar. Validar pelo menos um andar de dungeon existente. Não conceder recompensas duplicadas.

Produzir comparações por mapa com mesma câmera e atores, incluindo antes/depois, passagens atrás/frente, variações de terreno, água e batalha. Mapas sem melhoria comprovada permanecem pendentes. Entregar tabela por região, seed, assets, superfícies, conexões, métricas, testes, evidências e limitações. Atualizar SPECs, manifests, docs de autoria de mapas e handoff.
