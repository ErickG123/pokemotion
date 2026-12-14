# AUX-12.04 — Elevação, superfícies, penhascos, rios e pontes

Leia regras e handoffs 12.01–03. Implementar profundidade visual de terreno sem migrar para uma física tridimensional. Utilizar a região de referência.

## 1. Modelo de superfícies e alturas

Auditar o World Registry, schemas, mapas, gerador, tilemap, navegação, física, transições e persistência. Distinguir altura do desenho do objeto, elevação da superfície caminhável e lift temporário da animação. Definir um contrato orientado a dados para terreno, surface ID, nível de elevação, offsets visuais e conexões. Adaptar unidades à arquitetura existente. O modelo pode utilizar níveis discretos e uma interpolação visual durante rampas/escadas. Não converter todos os mapas para uma projeção isométrica ou deformar sprites.

Se o mesmo XY puder representar água abaixo e ponte acima, usar identificação explícita de superfície; não resolver pelo Y ou pela textura. Para a primeira implementação, limitar travessias a superfícies que o sistema de colisão consegue distinguir. Caso não haja suporte a múltiplos atores no mesmo XY em níveis distintos, implementar separação lógica segura ou declarar essa combinação não suportada, sem criar colisões impossíveis. Atualizar saves de forma versionada se necessário, com fallback para superfície válida em saves antigos.

## 2. Penhascos e terrenos elevados

Utilizar tiles autorizados compatíveis com a direção visual de 12.01. Representar superfícies superiores, bordas, faces frontais/laterais, cantos internos/externos e base, com volumes perceptíveis. Definir quais faces são meramente visuais, quais bordas impedem passagem e quais acessos conectam níveis. Não aplicar um único offset de altura a qualquer tile. Integrar autotiling, transições e decoração. Validar que o ator no topo esteja apoiado na superfície superior e que o ator abaixo não seja renderizado indevidamente na frente da face que o oculta. Não usar a imagem inteira de um penhasco como hitbox sem verificar a geometria.

## 3. Escadas, rampas e acessos

Modelar entrada, saída, direção permitida e regras de travessia. Criar arestas explícitas entre superfícies no grafo de navegação, usadas pelo jogador, NPCs, companheiros e selvagens. Verificar o caminho em ambos os sentidos quando previsto. Durante a travessia, manter posição lógica contínua e interpolar visualmente quando apropriado; evitar salto do ground anchor, mudança brusca da sombra ou teletransporte. Bloquear acesso pelas bordas laterais indevidas. Proteger contra repetição de transições no mesmo frame. Não implementar salto livre ou física 3D nesta fase.

## 4. Água e ponte

Reconstruir um trecho de rio com margem superior, face de barranco quando disponível, superfície de água, deck e suportes da ponte. Corrigir frames incorretos, margin/spacing, GIDs/flags se aplicável e sobreposição de texturas. A água deve animar por frames mantendo tamanho e geometria. A ponte deve conectar os caminhos em ambas as margens, ter colisões próprias e renderizar acima da água. A sombra de um Pokémon sobre o deck fica no deck. Para entidades aquáticas, preservar regras de navegação já existentes; não permitir que uma criatura terrestre caminhe sobre água sem autorização lógica.

Definir política para projéteis, alcance e dano entre superfícies: preservar comportamento existente quando níveis iguais; para níveis diferentes usar uma regra explícita de elegibilidade de alvos, obstáculos e passagem, integrada no 12.06. Não inferir colisão por sobreposição visual nem permitir que uma alteração cosmética modifique dano. Testar que água animada não altera navmesh/grid.

## 5. Validação de conectividade

Criar casos para subida e descida, penhasco bloqueado, ponte navegável, margem inacessível intencional, NPC atravessando, alvo em plano diferente, item/baú em superfície elevada, transição de mapa em ponto válido. Usar BFS/flood fill ou mecanismo existente sobre nós de superfície, não apenas tiles 2D se houver sobreposição. Assegurar que todos os POIs, missões e saídas obrigatórias permaneçam alcançáveis.

Testar geração de um conjunto fixo de seeds; documentar contagem e falhas. Caso existam mudanças de persistência, testar migração e restauração. Capturar sequência de subida/descida, travessia da ponte e personagens nos dois níveis, com overlay de superfície separado da evidência normal.

## 6. Gate

Entregar SPEC de superfícies/elevação, ADR sobre limitações de sobreposição, mapa com penhasco e ponte efetivamente jogável, testes de conectividade e regressão, matriz de regras de colisão e handoff. Não aprovar se alguma travessia obrigatória estiver bloqueada, se a sombra ficar na água durante a travessia ou se o sprite se deslocar visualmente sem referência lógica consistente. Evitar expandir para todos os biomas neste momento.
