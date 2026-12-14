# AUX-12.06 — Câmera, escala, animações e VFX em profundidade simulada

Leia regras e handoffs. Esta fase deve garantir que a nova apresentação visual não quebre as correções de mira, movimento e combate do AUX-10.

## 1. Câmera e resolução

Auditar configuração do Phaser, escala do canvas, viewport CSS, device pixel ratio, camera scroll, bounds, follow e zoom. Definir resolução lógica e opções de escala coerentes com a arte (nearest-neighbor e escalas inteiras quando possível). Evitar zoom excessivo que deixa poucos elementos visíveis, e evitar múltiplas escalas acumuladas em sprite/container/camera. Não reduzir o tamanho lógico da hitbox para corrigir tamanho visual. Estudar um zoom padrão que permita visualizar ambiente e ameaças sem tornar Pokémon ilegíveis. Oferecer ajuste limitado se a infraestrutura existir; manter câmera dentro dos limites do mapa, sem jitter nem corte do HUD.

Validar 1024×768, 1280×720, 1366×768, 1920×1080, redimensionamento, tela cheia e DPI diferentes. Avaliar letterbox versus ajuste responsivo; documentar escolha. Não aplicar arredondamento da posição de renderização à simulação física. Verificar que a câmera suavizada não cause oscilação do sprite em relação ao chão e que pointer-to-world use a câmera efetivamente responsável pela cena. Manter preview da webcam e overlays em coordenadas apropriadas e fora das áreas essenciais.

## 2. Animação e elevação temporária

Validar metadados e ground anchor do AUX-12.02 em Idle, Walk, Run, Attack, Hurt, Dodge, Faint e animações disponíveis por espécie. Não reiniciar animação a cada frame. Separar movimento lógico de elevação visual de salto/voo e deslocamento artístico de ataque. Reproduzir poses com duração correta. A sombra acompanha a superfície lógica e não salta junto com o corpo. Evitar offset duplo em sprites e contêineres. Garantir que evoluções mudem o perfil de sprite sem perder posição, experiência, golpes e maestria.

## 3. Contexto de ataque e mira

Preservar snapshot de ataque do AUX-10 como autoridade de direção e targeting. Diferenciar movimento, facing, aim, direção de execução, posição de emissão, alvo e superfície. Converter mouse e cursor virtual da webcam para mundo corretamente; verificar espelhamento uma única vez, scroll, zoom e resolução. Não recalcular direções independentemente em sprite, efeito, projétil e colisão. Ataques comuns fixam direção conforme política existente; teleguiados seguem regra declarada. A orientação do sprite durante ataque não deve sobrescrever intenção de movimentação indefinidamente.

Validar ataques nas oito direções, em plano normal, próximo a parede e próximo a superfície elevada. Testar movimento norte com ataque leste. O cálculo de alcance e o dano continuam na simulação, não nas coordenadas projetadas de tela. Se houver diferentes superfícies, adotar política documentada (por exemplo, ataques comuns no mesmo plano, exceções explicitamente configuradas); não introduzir bloqueio invisível nem alcance arbitrário por diferença de elevação. Mostrar motivo de alvo inválido.

## 4. VFX integrados ao mundo

Auditar os efeitos reais da cena e as fontes selecionadas no AUX-08/09/11. Priorizar recursos específicos PMD autorizados; complementos PixelFX/PVFX e originais com identidade verdadeira. Verificar frames, pivôs, duração, ângulo nativo, rotação/flip, alpha, escala, profundidade e encerramento. Não reaproveitar spritesheets com frame slicing errado. Não chamar um efeito substituto de original PMD.

Classificar efeitos por plano: chão (ondas, áreas, poeira), corpo (aura, status), emissão (boca, bulbo, frente), projétil (posição lógica + altura visual), impacto (ponto de colisão) e atmosfera (overlay não interativo). O renderer de projétil deriva posição da simulação, e não integra uma trajetória paralela. Transformar o ponto de emissão respeitando offset e escala uma única vez. Não rotacionar indiscriminadamente sprites direcionais quando existem frames apropriados. Tratar eixo nativo de cada asset por metadado. VFX que passam atrás de árvore ou penhasco devem respeitar composição, preservando sinais de perigo essenciais. A posição visual de impacto e hitbox deve coincidir dentro de tolerância documentada, sem usar hitboxes do renderer como autoridade de dano.

## 5. Fluxo vertical obrigatório

Executar pela rota normal com Bulbasaur (Tackle/Vine Whip), Charmander (Scratch/Ember), Squirtle (Water Gun), Pikachu (Thunder Shock) e Eevee (golpe funcional). Incluir selvagens atacando, alvo selecionado, ataque sem alvo, obstáculo, impacto, derrota e troca de região. Verificar pré-carregamento: sem download, criação pesada de textura ou inferência bloqueante no ataque. Testar teclado com webcam ativa e fixtures de gesto; validação física deve ser separada.

Produzir sequência de frames para cada ataque selecionado: preparação, emissão, deslocamento, impacto, dano, recuperação. Exportar traço correlacionado do ataque, vetor, emissão, superfície e textura. Testes de coordenadas, direção, colisão, rotação, câmera, projeção, priorização de animações e recursos. Registrar assets exatos e fallbacks. Comparar baseline de performance e regressões.

## 6. Gate

A região de referência deve apresentar escala coerente e visão ampla, pés/sombra alinhados, movimento e ataques corretos independentemente do zoom, VFX integrados a camadas/altura e travessias funcionais. Se algum requisito crítico falhar, não iniciar expansão em 12.07; corrigir primeiro. Entregar relatório de câmera/escala, matriz de oito direções, evidências dos ataques, regressão de visão e handoff.
