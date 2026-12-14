# EXP-02 — Importador automático SpriteCollab

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-01 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar CLI Node/TS com comandos documentados de sync, inspect, validate e build (nomes finais no README). Ler README/licença/estrutura reais do repo, fixar commit, baixar subconjunto por manifesto de arquivos (evitar clonar histórico enorme); cache, concorrência limitada, retry/backoff, hash, offline, retomada, escrita atômica e validação de caminhos. Importar inicialmente IDs 0001, 0004, 0007, 0025, 0133 e conjunto selvagem 0010, 0016, 0019, 0043, 0054, 0074, 0092 (validar existência e formas). Parsear AnimData.xml real: dimensões, durations/unidade confirmada, índices, aliases/CopyOf quando existentes, direções/ordem verificadas, offsets, arquivos Shadow e portrait quando disponíveis. Não assumir layout fixo por espécie nem 8 linhas sempre; detectar formatos e rejeitar inválidos. Gerar atlas/manifest por espécie/forma com anchor coerente, normal/shiny quando disponível, créditos por asset e diagnóstico de cobertura. Proteção XML contra entidades externas e tamanhos excessivos. Implementar viewer de assets com preview real de frames, seleção direção, velocidade e sombras, busca/paginação, exibir licença, faltantes e origem. Fallback auditável entre animações equivalentes e espelhamento apenas se semântica compatível; não inventar assets.

## Critérios de aceite
Pelo menos cinco starters reais importados com Idle/Walk e ataque quando disponível; validar todos os frames, durations e limites; relatório por animação/direção e créditos; segunda sync sem downloads desnecessários, offline funciona com cache; fixture XML com alias, frame inválido e animação faltante; falha de rede não corrompe assets. Sem retângulo como personagem final.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-02-assets-pmd.md` e ADRs aplicáveis.
- `docs/reports/EXP-02-assets-pmd-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
