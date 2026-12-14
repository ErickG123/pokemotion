# EXP-19 — Auditoria global, performance e primeira versão

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-18 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Executar matriz end-to-end da instalação limpa até jogo offline: provisionar assets, escolher starter, calibrar, explorar, lutar, coletar, completar quest, recrutar, dungeon, salvar, restaurar. Auditar Angular feature-based e arquivos separados/model types, Rust modular, boundaries, dependências, licenças, CSP/IPC, migrations, privacidade, fontes/credits, i18n, acessibilidade, erros e botões. Medir baseline de 15 min por perfil hardware em 640×480 e resolução de jogo alvo, p50/p95 FPS e latency proxy, memória/process CPU quando possível, teste de 30 min/alternar cenas e câmera 20 vezes. Metas iniciais, não garantias: jogo 60 FPS ideal/30 mínimo, captura 24–30 FPS quando suportado, inferência >=15 FPS e p95 captura→intent <=120 ms, neutralização <=250 ms; degradar resolução/taxa/efeitos de forma explícita e manter movimento seguro. Corrigir causas reais (fila, GC, render, pathfinding), não mascarar. Testar Windows Tauri debug/release, browser preview e teclado offline, CI. Preparar README instalação/controles/troubleshooting, créditos, changelog, release notes e checklist legal. Gerar build local quando ambiente permitir, não distribuir/push sem aprovação e revisão IP.

## Critérios de aceite
Todas as suites críticas verdes, matriz PASS/PARTIAL/BLOCKED com evidência por requisito, teste de hardware não simulado como aprovação; build Windows identificado e executável smoke ou blocker real; nada de assets sem crédito ou dependência remota em runtime depois do setup; relatório final de desempenho, visual, arquitetura, segurança e backlog priorizado.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-19-auditoria.md` e ADRs aplicáveis.
- `docs/reports/EXP-19-auditoria-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
