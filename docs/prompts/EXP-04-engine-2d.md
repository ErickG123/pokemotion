# EXP-04 — Engine 2D, animações e sandbox jogável

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-03 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Definir simulação tick fixo, relógio monotônico, RNG com seed, entidade, transform, collider e facing, comandos/events; escolher integração Phaser Arcade ou colisão própria sem duplicar autoridade. Phaser scenes boot/preload/world/debug, render interpolado quando adequado, y-sort pelos pés, pixel snapping, câmera follow e zoom integer quando possível. Animar Idle/Walk/Attack usando manifest real, timing por frame, transições sem restart repetitivo, offsets, sombras, 8 direções com fallback rastreável, sprite flip correto. Movimentação por teclado WASD/setas com vetor normalizado, diagonal sem aumento de speed, desaceleração definida, pausa, focus/blur neutralizado. Criar sandbox com chão, paredes e obstáculos simples originais, mapa de colisão debug e FPS, seletor de starter real. Testar loop e cleanup.

## Critérios de aceite
Jogar com os cinco starters no sandbox, mover 8 direções, parar em Idle correto, sem clipping/jitter de sprite ou atravessar obstáculos, velocidade diagonal equivalente; 100 ciclos de mudança de direção sem listeners duplicados; teste de ticks com delta variável; screenshot e vídeo manual opcional.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-04-engine-2d.md` e ADRs aplicáveis.
- `docs/reports/EXP-04-engine-2d-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
