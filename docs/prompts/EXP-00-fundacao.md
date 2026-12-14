# EXP-00 — Fundação, SDD e prova de compatibilidade

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
Nenhuma; fundação do projeto.

## Objetivo e implementação obrigatória
Inspecionar repositório e ambiente (Node/npm/Rust/Cargo, Windows/WebView2, browser, git); se vazio, iniciar monorepo e app sem excluir arquivos. Criar AGENTS.md que incorpore instruções globais, .agents/rules por tecnologia, skills locais úteis com instruções acionáveis e índice documental; não instalar skills remotas sem revisão. Definir boundaries, workspace scripts, tsconfig, lint/test/build e pipeline CI. Fazer spikes mínimos executáveis de Angular zoneless, Phaser canvas, MediaPipe WASM local e Tauri camera (getUserMedia somente após consentimento), inclusive restrições de protocolo/CSP. Avaliar versão de Phaser e plugin SQLite, documentar decisões e plano de fallback se câmera desktop falhar. Fixar versões efetivamente resolvidas, criar ADR de arquitetura, roadmap, política de assets e threat model. Criar app shell funcional com status de ambiente e modo teclado; nenhum asset proprietário nesta fase.

## Critérios de aceite
Build web e teste smoke passam; mapa de dependências/versions e scripts reproduzíveis; specs e ADRs presentes; câmera real verificada ou bloqueio explícito com logs; não afirmar suporte por inferência de browser. CI configurado para Windows desktop e build web, sem publicar automaticamente.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-00-fundacao.md` e ADRs aplicáveis.
- `docs/reports/EXP-00-fundacao-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
