# AUX-28 — PokéMotion 3D: Global Audit & Experimental Release Candidate

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-27; decisão fundamentada sobre migração.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Auditar a versão Full 3D como candidata experimental, corrigir bloqueios e produzir evidências para o usuário decidir se migra definitivamente. Não realizar merge, push, tag ou publicação oficial.

## Fases de implementação
### 28.01 — Baseline e rastreabilidade
Consolidar requisitos AUX-13/complemento até AUX-27, relatórios e handoffs. Verificar branch e commit de origem, integridade da versão 2D e isolamento de saves. Criar matriz requisito × implementação × consumidor × teste × evidência × status. Inspecionar código e execução normal; não aceitar relatório anterior como prova suficiente. Classificar P0 (perda de dados, crash, webcam travada, combate impossível), P1 (fluxo crítico quebrado), P2 (polimento) e dependências externas.
### 28.02 — Auditoria técnica e correções
Revisar arquitetura feature-based, TS/HTML/SCSS, models, domain boundaries, Rust modular, dependências, segurança de importação, CSP, Tauri capabilities, logs sem dados de webcam, paths locais, versões, lockfile e CI. Remover duplicações/legado somente com referência/teste. Não remover engine Phaser da branch original. Validar licenças por asset, créditos, cache, arquivos restritos, ausência de segredos e política de build público. Não distribuir modelos não autorizados.
### 28.03 — Cobertura funcional
Executar rota normal em Web: menu, seleção, câmera, movimento, terreno, ponte, mudança de região, IA, combate, mira, VFX, equipe, clima, áudio, missões, dungeon, aprendizado, maestria, evolução, inventário, save e reload. Testar teclado/mouse, híbrido e webcam; registrar validação física separada. Verificar acessibilidade, PT/EN, telas pequenas, resize, foco, pausa e navegação. Testar falhas de assets e recuperação de contexto gráfico.
### 28.04 — Compatibilidade e persistência
Valide build de produção e execução offline após provisionamento; não confundir servidor dev com build. Tauri/Windows WebView2, WASM, loaders, workers, permissões, SQLite, backup/restauração, migrations e instalação local se ambiente permitir. Simule interrupção durante evolução/recompensa e corrupção recuperável, sem mexer no save pessoal. Não declarar desktop aprovado se não executado. Verifique rollback por retorno ao branch 2D, sem conversão automática de saves.
### 28.05 — Comparação e RC local
Compare 2D e 3D com cenas/controles equivalentes quando possível: visual, fluidez, input, desempenho, manutenção, cobertura de modelos, tamanho do build, licença e estabilidade. Reuse protocolo AUX-27. Prepare checklist de instalação/provisionamento/teste, artefato local experimental apenas se licenças permitirem e comandos reais de build. Não criar tag/release remota. Indicar opção de build sem recursos restritos, com cobertura explicitamente parcial.
### 28.06 — Decisão e documentação
Entregue release-readiness matrix PASS/FAIL/BLOCKED/NOT RUN, P0/P1 remanescentes, riscos, custo de manter duas engines e proposta de próximos passos. Recomende uma opção fundamentada: migrar 3D, manter experimento, híbrido ou permanecer 2D. A decisão de merge é do usuário. Atualize README, ROADMAP, CHANGELOG e ADR de arquitetura na branch experimental. Registre comandos, resultados e hashes.

## Testes e critérios de aceite
- Nenhum P0/P1 crítico aberto para declarar RC aprovado; bloqueios externos/documentados impedem aprovação do fluxo correspondente. Todos os testes relevantes executados ou explicitamente NOT RUN com motivo.
- Evidências reais de gameplay e comparação, matrizes de assets/anim/ataques/biomas/progressão, métricas e licenças. Saves 2D intactos, branch original sem alteração destrutiva e nenhuma publicação automática.
- Entregar `AUX-28-final-report.md`, `AUX-28-release-readiness.md`, `AUX-28-2d-vs-3d-decision.md` e handoff final. Não declarar migração concluída; solicitar decisão do usuário somente após apresentar resultados.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-28-final-report.md`, matriz de validação e `docs/reports/AUX-28-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
