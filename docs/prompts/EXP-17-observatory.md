# EXP-17 — Observatory, logs e métricas de visão/jogo

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-16 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar feature diagnóstico com FPS câmera/jogo/inferência separados, latências p50/p95 e amostra/intervalo, dropped frames, qualidade de tracking, tempo de neutralização, eventos por gesto, erros, memória quando mensurável e contagem de entidades. Instrumentar timestamps captura→inferência→intent→tick→render com correlação sem gravar imagem; explicitar que proxy de render não é latência física motion-to-photon. Agregação em janelas e ring buffer limitado, logs estruturados rotativos com nível e correlação, export JSON/CSV sanitizado, opção limpar métricas e retenção; não logar landmarks brutos por padrão. Dashboard ECharts ou alternativa compatível, filtros de sessão, dados reais sem números fictícios no modo normal. Criar replay determinístico de inputs e inspector de eventos de IA de NPC com motivos. Relatório de benchmark com hardware, runtime, resolução, duração e metodologia.

## Critérios de aceite
Dashboard muda com gameplay real, métricas diferenciam sem amostra de zero, export válido, buffer e logs limitados, jogo não trava ao abrir painel; testes de agregação/percentis e sanitização; benchmark baseline em condições registradas, sem inventar FPS.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-17-observatory.md` e ADRs aplicáveis.
- `docs/reports/EXP-17-observatory-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
