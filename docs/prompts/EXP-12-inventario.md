# EXP-12 — Itens, coleta, inventário e progressão

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-11 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar catálogo de itens original/configurado, drops e objetos coletáveis no mundo, berry de cura, recurso de missão e inventário com slots/stack/capacidade, usar/descartar com confirmação e transações no domínio. Pinça/tecla interage com alvo próximo por prioridade consistente; não confundir pinça de UI. XP por inimigo e missão, níveis com curva própria versionada, stats recalculados, desbloqueio de moves conforme regra, evolução opcional por critérios explícitos e asset disponível; não transformar sem animação/catalog mapping válido. HUD, menu inventário, detalhes/quantidade, feedback de cheio e item indisponível. Criar tutorial de coleta e cura. Eventos auditáveis para XP, item adquirido/usado e level up.

## Critérios de aceite
Coletar, curar, descartar, ganhar nível e equipar habilidade quando elegível; inventário nunca negativo, HP não ultrapassa máximo, item não duplica ao reentrar em mapa; testes de capacidade/XP/evolução elegível e bloqueada; integração batalha→loot→inventário→cura.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-12-inventario.md` e ADRs aplicáveis.
- `docs/reports/EXP-12-inventario-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
