# EXP-15 — SQLite, saves e funcionamento offline

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-14 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Implementar Rust persistence com SQLite (escolher crate/plugin conforme ADR), migrations versionadas, constraints, índices, foreign keys habilitadas quando aplicável, transações e erros tipados. Persistir slots de save, jogador, party, quests, inventário, mapa/seed/RNG/estado de alterações, configurações/calibração, catálogo/manifest por versão ou referência verificável. SaveSnapshot versionado e validado, autosave em checkpoints seguros com debounce; manual save, carregar, excluir com confirmação, backup/export e import com tamanho/schema/versão verificados. Escrita atômica, recuperação de save corrompido e migração testada; nunca excluir save em erro. Adaptador navegador IndexedDB se necessário apenas para dev/preview com indicação, não prometer SQLite browser sem implementação. Caminho app local data e IPC mínimo; sem SQL arbitrário do frontend. Teste offline sem requests para CDN/PokéAPI depois de setup.

## Critérios de aceite
Fechar e reabrir app restaura posição, time, HP, inventário, quests, seed e calibração; backup round-trip, migration fixture antiga e save corrompido com recuperação; nenhum segredo/frame no banco; testes Rust e integração desktop; sessão offline completa comprovada ou limitações explícitas.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-15-persistencia.md` e ADRs aplicáveis.
- `docs/reports/EXP-15-persistencia-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
