# AUX-12.02 — Ground Anchor, altura visual e sombras de contato

Leia as regras e o handoff 12.01. Reproduzir a flutuação na região de referência. Priorizar correção real de posicionamento antes de tentar ocultá-la com iluminação.

## 1. Contrato único de coordenadas

Mapear world, tile, physics, local sprite/frame, camera/screen, CSS, preview da webcam e device pixel ratio. Consolidar funções de conversão e convenções de eixo, evitando duplicação. Manter a simulação em coordenadas de mundo 2D existentes. Usar a transformação de câmera oficial compatível com a versão instalada para screen↔world. Separar ponto lógico de contato, posição física, pivô de desenho, deslocamento do frame, elevação do terreno e elevação visual temporária. A escala e a câmera não devem mudar coordenadas lógicas.

Definir contratos equivalentes a `GroundAnchor`, `VisualPose`, `SurfaceRef`, `SpriteFrameAnchor`, `ShadowProfile`. A implementação deverá reaproveitar os tipos do AUX-10. Uma formulação conceitual (adaptar às unidades reais): `spriteDraw = projectGround(anchor, surface) + frameDrawOffset - visualLift`; `shadowDraw = projectGround(anchor, surface) + shadowContactOffset`. Frame offsets e lift devem estar no mesmo espaço, ser escalados uma vez e jamais subtraídos duas vezes. `surface` identifica a superfície efetiva, não a altura do desenho de um objeto. O offset da sombra não pode compensar um erro de origem do sprite.

## 2. Auditoria PMDCollab

Ler metadados e formato real por espécie e animação (AnimData.xml, arquivos Anim/Offsets/Shadow quando presentes). Verificar dimensões, linha direcional, duração, referência entre animações, margens transparentes, semântica dos marcadores e offsets. Não assumir que um marcador de centro/mãos é posição dos pés. Verificar se o importador preserva os offsets quando recorta, espelha, redimensiona ou cria atlas. Não usar bounding box de pixels opacos a cada frame como âncora universal: movimento de cabeça, cauda e salto faria o pivô oscilar.

Quando não houver metadado direto de chão, determinar âncora estável por conjunto de animação com heurística documentada e preview, permitindo overrides por espécie/animação/direção quando comprovadamente necessários. Não editar PNGs de origem destrutivamente. Registrar origem do valor, confiança e limitações. Testar as oito direções reais, inclusive frames espelhados e animações que reutilizam outras.

## 3. Atores e sombras

Jogador, selvagens, NPCs, companheiros e evoluções devem usar o mesmo renderer/contrato. O corpo físico e a hurtbox permanecem estáveis durante troca de frame; colisão não deve seguir área opaca da cauda ou folhas. Preservar comportamento de evolução e recalcular perfil visual e físico quando espécie muda. Sombras originais por frame, se apropriadas, devem ser usadas conforme semântica; caso contrário, sombra de contato em pixel art com dimensões por perfil. Não usar sombra dupla (baked + runtime) nem elipse deslocada globalmente. Para terrestres, pés visualmente apoiados em Idle/Walk. Para voo/salto, elevação intencional explícita e sombra no chão; não forçar criatura voadora a tocar o solo. Ajustar opacidade/tamanho com altura apenas se compatível com a arte, sem alterar hitbox.

Desenhar sombra no plano de apoio (chão ou deck da ponte) e não sobre a água quando o ator estiver na ponte. A fase 12.04 fornecerá superfícies elevadas reais; preparar contrato sem simular resultados ausentes.

## 4. Diagnóstico mínimo

Ampliar Runtime Asset Inspector/Animation Studio com pontos de chão, pés anotados, pivô, offsets, frame, escala efetiva, corpo, sombra, superfície, lift, estado e direção. Mostrar distâncias medidas em pixels lógicos e permitir avanço de frame. Overlay desligado por padrão, sem logs a cada frame e sem leitura dos pixels do canvas no loop normal. Comparar A/B com sombra desligada e ligada, mesma pose e fundo.

## 5. Validação

Testes unitários de transformações, flip, escala, offset, transição Idle↔Walk↔Attack↔Hurt, posição física invariável ao mudar o frame, troca de espécie, altura temporária e ausência de sombra duplicada. Validar iniciais e todos os selvagens atualmente encontrados, não somente Bulbasaur. Testar Oddish e Weedle quando disponíveis. Gerar sequências de passos e poses de ataque. Em frames terrestres anotados, meta inicial de gap artificial até 1 pixel lógico, com tolerância justificada para arte estilizada; não penalizar saltos reais. Não corrigir um único screenshot com deslocamento arbitrário.

Executar E2E pela rota real com teclado e fixtures de visão; comparar posições lógicas antes/depois para mesmas entradas. Entregar matriz por espécie/animação/direção, evidências de pés e sombras, relatório de causas, cobertura e handoff. Gate: nenhum erro sistemático de flutuação nas espécies terrestres da referência; pendências de outras espécies explícitas. Se falhar, corrigir antes de aplicar a expansão global.
