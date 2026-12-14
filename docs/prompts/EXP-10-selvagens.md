# EXP-10 — Pokémon selvagens, NPCs e IA de mundo

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-09 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar spawn tables por bioma, nível, peso, horário opcional, limite regional, distância mínima do jogador e cooldown/respawn; RNG seed. Instanciar sprites PMD reais do catálogo, sem duplicar entidades por frame; nav grid e A* ou alternativa justificada, recomputação limitada, steering local, detecção de stuck e recuperação segura. FSM/Utility AI inicial: idle, wander, observe, approach, flee, chase, combat-ready (integrar ataque na fase seguinte), return; personalidade simples configurável, percepção por distância/linha de visão, sem path através de paredes. NPCs amigáveis com interação por pinça/tecla, retrato e diálogo localizável. Exibir identificação/nível só quando pertinente. Otimizar atualização por distância sem alterar regras críticas. Adicionar debug de spawn, estado e caminhos; documentar IA como regras, não ML treinado.

## Critérios de aceite
Floresta gera ao menos 4 espécies visíveis com sprites reais e comportamento distinto; nenhum spawn em água/obstáculo, limites de população respeitados; NPC fala e interação não duplica; 10 min de simulação testada sem crescimento ilimitado de entidades; seed reproduz configuração inicial.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-10-selvagens.md` e ADRs aplicáveis.
- `docs/reports/EXP-10-selvagens-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
