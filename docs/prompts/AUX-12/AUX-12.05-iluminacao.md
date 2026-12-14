# AUX-12.05 — Iluminação, atmosfera e composição ambiental

Leia regras e handoffs. Objetivo: integrar personagens e ambiente através de coerência artística, não esconder falhas de ancoragem com filtros ou escurecimento.

## 1. Composição e paleta

Analisar a cena real da Floresta Verdejante com os novos volumes. Selecionar assets que compartilhem perspectiva, luz dominante, escala, espessura de contorno e contraste. Priorizar tiles PMD/DTEF autorizados e complementos compatíveis previamente avaliados. Validar se pisos, árvores e faces verticais pertencem ao mesmo estilo. Substituir elementos incompatíveis por recursos autorizados ou originais claramente identificados; não aplicar transformações agressivas em sprites de Pokémon nem alterar paletas de terceiros sem permissão.

Organizar o ambiente em áreas com função: caminho principal legível, clareiras de combate, bosque denso, margem, ponto de interesse, zona elevada e área de descanso. Utilizar agrupamentos de vegetação com variação controlada por seed, evitando distribuição em grade regular. Reservar corredores navegáveis e áreas de spawn. Criar diversidade com variantes reais, não simplesmente recoloração aleatória. Equilibrar áreas negativas e densidade: não preencher cada tile. Garantir contraste suficiente para distinguir Pokémon, itens, alvos, projéteis e entradas.

## 2. Sombras ambientais

Separar sombra de contato de ator (já corrigida), sombra artística incorporada ao asset, sombra ambiental de árvore/edifício e escurecimento de proximidade. Evitar duplicação de sombras e direções contraditórias. Avaliar técnicas leves: sprites de sombra com borda pixelada, tiles de sombreamento pré-computados, atlas de sombras e máscaras simples. Manter a direção e comprimento coerentes com a altura visual, não com a altura total do canvas. Renderizar sombras no plano correspondente e respeitar oclusores. Evitar blur excessivo ou transparências que criem aparência de flutuação.

## 3. Iluminação e atmosfera

Criar perfis por bioma, orientados a dados: intensidade ambiente, tonalidade, zonas de sombra, luz localizada, parâmetros de partículas, limites e política de acessibilidade. Usar a abordagem mais simples compatível com a versão do Phaser instalada e com o renderer atual; comparar custo antes de adotar lights/shaders. Não exigir normal maps inexistentes, pipeline 3D ou pós-processamento pesado. Preservar as cores características dos Pokémon e não reduzir contraste de HUD/retículo. Separar luz de cenário de overlays de tela.

Floresta: áreas de sombra sob copas, luz de clareira, pequenas folhas/poeira quando adequado. Caverna: profundidade de paredes e pontos de luz discretos quando os assets permitirem. Rio: reflexos moderados, espuma e margens que reforçam a diferença de plano. Não criar novos ciclos de dia/noite e clima complexos se não existirem; integrar os existentes quando funcionais, e manter perfis estáticos como base. Efeitos luminosos devem respeitar opções de redução de flashes e movimento. Não usar flashes intensos ou animações de câmera indiscriminadas.

## 4. Implementação real

Atualizar os manifests, perfis de bioma e consumidores efetivos do renderer normal. Não manter composição superior somente em Environment Lab. Criar presets baixo/médio/alto reutilizando configurações existentes; o preset baixo deve conservar formas, sombras de contato e informações essenciais de perigo. Limitar partículas, overdraw, áreas iluminadas e atualização de efeitos; reaproveitar objetos. Não fazer geração de texturas por frame, leituras síncronas de GPU ou atualização global do Angular no loop.

## 5. Validação A/B e testes

Capturar a mesma cena em três condições: ancoragem correta sem efeitos ambientais; sombras ambientais; composição/iluminação final. Comparar mesmas posições/seed/zoom para identificar o ganho real. Testar árvore atrás/frente, personagem em sombra/clareira, ponte, ataque e efeito de área. Validar legibilidade nas configurações reduzidas, cores e contraste, sem confundir efeitos ambientais com telemetria de combate. Avaliar uso de memória, FPS/frame time e inferência com webcam ou fixture, registrando ambiente. Testar troca de presets e regiões sem acumular efeitos.

## 6. Gate

Entregar guia de composição atualizado, tabela de recursos selecionados e rejeitados, perfis implementados, evidências comparáveis e benchmark. O mundo de referência deve parecer mais volumétrico, não meramente mais escuro. Ancoragem e oclusão continuam aprovadas; indicadores de combate continuam legíveis. Documentar limitações de assets e reservar expansão para 12.07.
