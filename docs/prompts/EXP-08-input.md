# EXP-08 — Integração webcam → exploração e tutorial

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-07 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Implementar InputPort/adapters keyboard, mouse quando relevante, gesture, replay e InputRouter com arbitragem explícita (modo teclado/webcam/híbrido, conflito resolvido por prioridade configurada; não somar vetores). InputIntent por tick, ações edge-triggered, TTL, neutralização em pause, modal, foco perdido, tracking stale, troca de mapa. Conectar sandbox Phaser; tutorial interativo: calibrar, mover, parar, percorrer 4/8 direções, interagir e atacar alvo de treino apenas se combate pronto; caso contrário, demonstrar evento de gesto em alvo diagnóstico claramente rotulado. HUD pequeno com câmera ativa, mão, direção, gesto, erro e opção esconder preview; pausa rápida via Escape e UI. Controle de câmera não deve ativar enquanto editar formulário. Registrar latência captura→intenção→aplicação e testes de repetição. Prover opção teclado de todas as ações.

## Critérios de aceite
Explorar sandbox real por webcam e teclado; nenhum movimento sem tracking válido; alternar fonte não deixa tecla/gesto preso; tutorial conclui com teclado e webcam, sem detecção falsificada; Playwright com vídeo fake + replay, câmera física como evidência separada.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-08-input.md` e ADRs aplicáveis.
- `docs/reports/EXP-08-input-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
