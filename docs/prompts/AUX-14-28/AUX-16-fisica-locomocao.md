# AUX-16 — PokéMotion 3D: Advanced Physics & Pokémon Locomotion

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-15; controle físico por capacidade.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Aprimorar Rapier e o controlador de personagens para que anatomias e capacidades distintas se comportem naturalmente em superfícies 3D, sem flutuação involuntária nem colisões incoerentes.

## Fases de implementação
### 16.01 — Autoridade física
Audite fixed timestep, integração de Rapier, unidades, collision groups, sensores, rigid bodies, atualização e interpolação. Defina uma única autoridade de posição e velocidade. Estabeleça tolerâncias de grounded, penetração e deslocamento. Separe collider, pivot visual, ground anchor, altura de olhos e sockets. Use cápsulas/convexos simples; trimesh apenas para cenário estático apropriado. Não substitua a física por raycasts visuais a cada frame.
### 16.02 — Controlador terrestre
Reutilize Kinematic Character Controller quando adequado, incluindo snap-to-ground, autostep, limites de inclinação, sliding e prevenção de tunneling. Aplique gravidade explicitamente conforme a estratégia usada. Teste rampas, descidas, degraus, bordas e paredes. Trate plataformas sobre água e superfícies em alturas diferentes; identifique suporte por surface ID. Controle aceleração, desaceleração, corrida, salto, queda, esquiva e recuperação; não dependa do FPS.
### 16.03 — Perfis de locomoção
Separe anatomia de capacidade. Perfis orientados a dados: terrestre, voador, hover, aquático, anfíbio, subterrâneo. Defina velocidades, altura, aceleração, profundidade, limites e superfícies válidas. Exemplo: Bulbasaur/Eevee terrestres; Zubat voador; Gastly hover; Magikarp aquático quando disponível; Squirtle anfíbio. Não assumir que tipo Flying ou Water determina mecanicamente todas as capacidades. Subterrâneo pode ser estratégia especial de habilidade, sem atravessar todo o mundo.
### 16.04 — Transições e física de combate
Crie máquina de estado grounded/airborne/swimming/hovering/landing/dodging/stunned, com transições explícitas, cancelamento e recuperação. Gerencie entrada/saída da água, pouso, salto em borda e rampas. Knockback e investidas devem passar pelo controlador físico, não teletransportar a entidade através de paredes. Ataques podem alterar velocidade por duração limitada; definir prioridades e invulnerabilidade no domínio. Não confundir animação de salto com mudança física.
### 16.05 — Controle, IA e navegação
Compartilhe controlador entre jogador, NPCs e companheiros. Input gera intenção; física resolve movimento; render interpola. Navegação deve consultar permissões por perfil e surface ID. Evite voo/mergulho fora dos limites ou rotas que exigem habilidades inexistentes. Adicione debug de collider, grounded, velocidade, superfície, ray/shape cast e normal.

## Testes e critérios de aceite
- Testes em 30/60/120 FPS de render com mesmo timestep: deslocamento, gravidade, step, slope, colisão, teleporte, penetração, bordas, rampas, água/ponte e knockback contra parede.
- Exercite ao menos um perfil terrestre, voador/hover e aquático/anfíbio quando assets disponíveis; verifique transições, sockets e animações. Teste duas superfícies no mesmo X/Z e spawn inválido.
- Na exploração, caminhar/correr, esquivar, subir rampa, atravessar ponte, atacar enquanto se move; nenhuma flutuação indevida ou tremor contínuo. Demonstre com vídeo/frames e debug desativado. Handoff: parâmetros por espécie e API de intenção/estado.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-16-final-report.md`, matriz de validação e `docs/reports/AUX-16-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
