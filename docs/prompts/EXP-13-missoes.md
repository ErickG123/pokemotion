# EXP-13 — Missões, companheiros e ciclo de exploração

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-12 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar quest engine orientada a dados: aceitar, acompanhar, concluir/entregar, cancelar quando permitido; objetivos explorar, coletar, derrotar e resgatar NPC. Quests iniciais conectam village/floresta; garantir objetivos acessíveis, reward idempotente e progresso por eventos do domínio, não por contadores da UI. Implementar diário de missões, marcador no minimap e diálogo. Recrutar companheiro via resgate/amizade (mecânica própria, sem modo Capture independente), party inicial até 2 aliados, follow com pathfinding, distância segura, catch-up sem teleporte através de paredes visível salvo recuperação explícita, combate simples e estados de aliado desmaiado. Gestão do time e troca de líder se viável com contratos; fallback explícito se asset ausente. Criar loop de exploração de 15–30 minutos como alvo de design (medir depois).

## Critérios de aceite
Aceitar missão, explorar, resgatar/recrutar, retornar e receber recompensa uma vez; companheiro acompanha sem travar corredor e não bloqueia jogador; NPC/quest persistíveis via snapshot; testes de progressão, cancelamento, recompensa duplicada e companheiro indisponível.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-13-missoes.md` e ADRs aplicáveis.
- `docs/reports/EXP-13-missoes-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
