# AUX-12.01 — Auditoria da perspectiva e direção artística

Leia `00-regras-compartilhadas.md`. Esta etapa estabelece uma referência visual comprovável, não uma reescrita da engine.

## 1. Reproduzir e identificar causas

Execute a versão Web pela rota de seleção de Pokémon e exploração normal. Capture a Floresta Verdejante atual com Bulbasaur, Charmander, Squirtle, Pikachu, Eevee e selvagens disponíveis. Registrar estado do zoom, escala de cada nó/contêiner, resolução lógica, seed, textura e frame utilizados. Observar Idle, Walk, oito direções, ataque, dano e entidades naturalmente voadoras.

Diferenciar cinco hipóteses: (a) erro de ancoragem dos sprites ou sombra; (b) margens transparentes e offsets incorretos; (c) incompatibilidade de perspectiva e proporções; (d) desenho plano e ausência de oclusão; (e) câmera/zoom exagerados. Testar sombras ligadas/desligadas com os mesmos frames, colocar um marcador de chão de debug, comparar sprite original e frame renderizado. Não concluir que o fundo é a única causa. Medir distância entre pés e ground anchor, e entre sombra e ground anchor, em pixels lógicos. Observar se o próprio frame é uma pose de salto.

## 2. Inventário de compatibilidade artística

Auditar os assets realmente utilizados e a biblioteca do AUX-11. Classificar terrenos, margens, paredes, árvores, pedras, construções, pontes, água, decorações, retratos e VFX. Para cada conjunto: fonte, licença, resolução, proporção, projeção/perspectiva, direção de luz, contorno, escala, paleta, frames, transições, elementos de volume, colisões, compatibilidade com PMDCollab. Verificar visualmente os PNGs e metadados reais; não inferir cobertura por nome de pacote. Separar recursos de topo estrito, 3/4, isométrico e incompatíveis. Recursos planos podem ser adequados ao piso, mas não devem representar arbitrariamente faces verticais.

Criar uma matriz por bioma com conjunto principal, complementos, recursos ausentes e substituições permitidas. Produzir pranchas de comparação com sprites de Pokémon reais posicionados ao lado de árvores, pedras, penhascos e casas. Utilizar nearest-neighbor e escalas inteiras quando viáveis. Não misturar visualmente todos os packs apenas para aumentar quantidade.

## 3. SPEC de direção artística

Documentar convenção visual de três quartos: direção das faces visíveis, base dos objetos, altura aparente, luz dominante compatível com a arte, saturação e contraste, proporção personagem/porta/árvore/ponte, profundidade de paredes, sombras e margens. Definir critérios de aprovação para cada bioma, incluindo legibilidade de inimigos e ataques. Não impor ângulo geométrico exato aos sprites desenhados à mão; escolher a composição pela compatibilidade visual. Não usar transformações afins indiscriminadas em sprites.

Definir uma unidade lógica de mundo e estratégia de escala de tiles 16/24/32 conforme arquitetura existente. Não alterar velocidade, alcance ou largura de colisão sem necessidade demonstrada. Se houver conversão de unidades, prever migração e testes de equivalência.

## 4. Região de referência integrada

Selecionar uma área controlada da Floresta Verdejante ou uma variante explicitamente acessível pelo menu normal, usando o mesmo renderer e a mesma simulação. Fixar seed e posições iniciais. Incluir caminho com interseção, área de grama, árvore com tronco/copa, pedra, elemento vertical, margem, rio, ponte, ponto de saída, baú/objeto interativo, dois Pokémon terrestres e um voador se disponível. Preservar espaço de combate. Utilizar os melhores recursos autorizados existentes, sem tentar implementar antecipadamente todas as novas engines. Quando faltar elemento, documentar o caso como lacuna e preparar fixture de teste isolada, não fingir que o mapa está completo.

Criar cenário A/B com mesmos atores, câmera e geometria lógica: baseline atual e composição candidata. A/B é apenas diagnóstico e não deve produzir saves diferentes. Capturar baseline antes de alterações; criar referência visual aprovada tecnicamente para as fases seguintes. As mudanças finais serão progressivamente aplicadas nela.

## 5. Entregas e gate

- `docs/reports/AUX-12.01-perspective-inventory.md`, guia visual em `docs/specifications/` conforme convenção, ADR de profundidade simulada, baseline de ancoragem por espécie, matriz de cobertura por bioma, mapa/seed de referência, capturas A/B e handoff.
- Testar que a região abre pela exploração real, utiliza as fontes declaradas e não altera o save normal ao rodar comparação. Documentar as fontes indisponíveis, os problemas reproduzidos e os parâmetros a manter nas fases posteriores.
- Não avançar sem identificar o pipeline real e registrar baseline. A correção completa de ancoragem e oclusão pertence às fases seguintes. Nenhuma migração para 3D ou expansão global nesta fase.
