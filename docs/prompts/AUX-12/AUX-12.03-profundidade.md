# AUX-12.03 — Renderização multicamadas, Y-sorting e oclusão

Leia regras e handoffs. Usar a região de referência e a ancoragem corrigida. O objetivo é dar profundidade aos objetos e personagens, não adicionar uma pilha de overlays cosméticos desconectados do gameplay.

## 1. Arquitetura de renderização

Auditar tilemap layers, containers, display lists, ordenação e cameras do Phaser efetivamente usados. Consolidar camadas conceituais: piso; bordas e decoração de chão; sombras de contato; entidades e objetos ordenáveis; partes superiores que realmente exigem sobreposição; VFX em planos apropriados; atmosfera; HUD em coordenadas de tela. Ajustar conforme a implementação. Não colocar todas as copas sempre acima de todos os atores nem ordenar sombras globais na frente de paredes.

Cada prop deverá declarar asset/frame, footprint, ponto base, altura visual, elevação/superfície, colisão, interação, partes separáveis, grupo de ordenação e política de oclusão. Não transformar toda imagem em obstáculo. Separar tronco, copa, base e sombra quando o asset permitir; para imagens indivisíveis, usar ordenação por base ou máscara adequada, sem recortar arbitrariamente. Preservar textura pixel art e transparência.

## 2. Y-sorting determinístico

Ordenar atores e objetos comparáveis pela posição projetada de contato com o solo, não pelo centro da imagem ou topo do sprite. Utilizar desempate estável (por exemplo prioridade semântica e ID estável) para eliminar flicker quando dois elementos têm mesma coordenada. Não recalcular todos os depths se não houve mudança relevante; medir. Considerar limites de containers do Phaser: ordenar objetos que precisam competir na mesma lista/grupo, ou definir mecanismo equivalente. Elevação e superfícies sobrepostas deverão usar regras explícitas de ordenação por plano e não apenas Y absoluto. Documentar o modelo escolhido e casos de exceção.

Validar árvores, pedras, paredes, baús, NPCs, grupos de Pokémon e objetos multi-tile. Ao caminhar ao norte da base de uma árvore, o Pokémon deve ficar atrás da parte apropriada; ao sul deve aparecer à frente onde a geometria permite. Objetos altos não devem impedir o jogador de passar por toda a projeção da copa. Não alterar alcance dos ataques ao mudar depth.

## 3. Oclusão contextual

Implementar política de oclusão do jogador quando uma copa, parede ou construção o encobrir de modo excessivo. Avaliar fade localizado, contorno discreto ou máscara somente na parte oclusora; selecionar abordagem compatível com a direção artística. Não tornar todo o cenário transparente. Usar histerese na entrada/saída, transição curta, alpha mínimo e restauração garantida. A política deve respeitar configuração de acessibilidade e redução de movimento. Oclusão visual não altera colisão, dano, IA ou linha de visão lógica.

Sombras devem permanecer no plano correto e ser ocultadas por objetos conforme a composição; não desenhar sombra por cima da copa. Barras de HP, retículo e indicadores devem permanecer legíveis sem quebrar a sensação de profundidade. Definir política de visibilidade para inimigos realmente encobertos, respeitando regras existentes de targeting.

## 4. Ferramentas e cenários de teste

Ampliar inspector com ground anchor, sort key, surface, footprint, layer e estado de oclusão; alternar diagnóstico sem alterar simulação. Criar percurso automatizado que passa ao redor de árvores nas oito direções, atrás de parede, na frente de construção, junto de vários Pokémon e em pontos de empate. Testar movimento contínuo, câmera seguindo, pausa, zoom e mudança de mapa. Comparar frames na mesma posição antes/depois. Verificar que não existem saltos de depth quando o sprite troca frame sem mover-se.

Testar ordem determinística, footprint menor que copa, transição de fade e restauração em remoção/reentrada, entidade derrotada, efeitos e barras. Medir custo da ordenação e quantidade de objetos. Reutilizar culling e containers existentes; não adicionar centenas de máscaras/shaders sem benchmark.

## 5. Gate e documentação

Entregar SPEC de renderização, tabela de camadas e regras de oclusão, evidências de travessia frente/atrás e relatório de testes. Na região de referência, elementos altos devem ter volume e relação espacial perceptível com personagens; sem mudança de colisão indevida. Se ordenação estiver correta mas arte plana continuar incompatível, registrar assets que precisam de substituição em 12.05/07. Não avançar para expansão sem aprovação dos cenários críticos.
