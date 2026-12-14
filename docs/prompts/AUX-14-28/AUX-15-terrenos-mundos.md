# AUX-15 — PokéMotion 3D: World Terrain & Procedural Environment Engine

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-14; terreno natural e mapas conectados.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Construir regiões estilizadas com terreno tridimensional coerente, materiais misturados, rios e caminhos contínuos, vegetação modular e geração reproduzível. A geometria física, navegação e visual devem representar a mesma superfície.

## Fases de implementação
### 15.01 — Contrato espacial e baseline
Mapeie gerador, biomas, mapas, transições, heightfields, colliders e assets Quaternius/KayKit/Kenney já usados. Capture Floresta Verdejante com mesma seed e câmera. Defina unidades, resolução, limites, chunk IDs, coordenadas globais, versão do gerador e política de migração de saves. Não destrua mapas antigos persistidos por mudança de seed/algoritmo.
### 15.02 — Geração de superfícies
Use função de altura determinística ou dados autorais; combine formas amplas e ruído moderado. Gere malhas com normais suaves, bordas coincidentes entre chunks e representação física derivada dos mesmos samples. Valide inclinação, degraus, limites e desníveis. Superfícies sobrepostas (ponte, túnel, interior) devem ter IDs distintos; um heightfield sozinho não representa múltiplos pisos. Defina água, terreno bloqueado e superfícies transitáveis.
### 15.03 — Materiais e transições
Implemente mistura de materiais com splatmap ou pesos normalizados: grama, terra, pedra, areia, neve quando disponíveis. Controle escala UV, repetição, variações sutis e cor. Não misture packs visualmente incompatíveis sem adaptação autorizada. Use shader/material compatível com WebGL2 e fallback de menor custo. Não gerar textura por frame. Crie paletas por bioma e teste iluminação igual em todos.
### 15.04 — Caminhos, rios e pontes
Gere grafo de pontos de interesse antes de decorar. Construa trajetos conectados por spline/polilinha, respeitando inclinação, largura e obstáculos; valide cruzamentos e junções. Gere leito/margens de rios, água estável e pontes ligando duas superfícies com entrada/saída navegável. Impedir árvores no caminho, colisão de água sobre ponte, descontinuidade em chunks e prop dentro de rio. Conexões entre regiões devem ter destino e retorno válidos, sem loop de portal.
### 15.05 — Composição procedural
Distribua vegetação por regras de densidade, zonas e Poisson disk ou estratégia equivalente; reserve corredores, clareiras, áreas de combate, pontos de resgate e vistas. Instancie objetos estáticos repetidos quando adequado. Defina catálogo semântico de objetos, colisores simples, escala, rotação, biomas e restrições. Não criar floresta por ruído uniforme. Use modelos reais dos packs, não primitivas como resultado final.
### 15.06 — Chunks, LOD e persistência
Defina raio de ativação, prefetch, descarte e orçamento de recursos. Gere ou processe dados pesados fora do frame crítico; cancelamento ao trocar região. LOD visual não pode mudar colisão ou navegação. Salve seed, versão e deltas de objetos persistentes; evite duplicação de baús após regenerar. Documente como reproduzir mapa idêntico.
### 15.07 — Expansão vertical
Reformule primeiro a floresta; só após aceite avance para vila, região aquática, caverna e campo/montanha conforme assets disponíveis. Reuse gerador de dungeons com salas, corredores, portas e escadas conectados, pisos físicos e pontos de spawn válidos. Faça galeria de mapas reais, com trajeto de exploração.

## Testes e critérios de aceite
- Teste pelo menos 30 seeds determinísticas por template prioritário, com grafo alcançável entre spawn, objetivos e saídas; registre falhas sem ocultá-las. Teste junções, rampas, pontes, fronteiras, superfície visual/física e recuperação de mapa salvo.
- No gameplay, percorra a floresta, atravesse ponte, suba rampa, encontre Pokémon, entre/saia de outra região, retorne e confirme estado preservado. Capture vistas comparáveis.
- Sem gaps em bordas, spawn inacessível, caminho que termina involuntariamente ou objetos bloqueando corredores obrigatórios. Registre tolerâncias de junção e altura, orçamento por chunk e cobertura de biomas. Handoff: catálogo de superfícies, grafo e contrato de navegação.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-15-final-report.md`, matriz de validação e `docs/reports/AUX-15-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
