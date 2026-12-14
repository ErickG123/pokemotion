# EXP-03 — Catálogo Pokémon offline e seleção de personagem

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-02 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar pipeline de dados PokéAPI com fetch explícito, rate limit conservador, cache, hash/versionamento, DTO mappers e validação. Relacionar espécie/forma PokéAPI com IDs PMD explicitamente; não confundir número nacional com IDs alternativos. Importar tipos, stats base, espécies, habilidades, movimentos e evolução necessários ao primeiro conjunto; preservar fonte e separar regras de balanceamento próprias (damage, HP, speed, cooldown, moveset) em content versionado. Criar seleção de starter com retrato e animação reais, detalhes de tipo e ataques, pesquisa e filtros no catálogo, indicador de cobertura e créditos. Guardar escolhas em estado de domínio sem iniciar banco definitivo antes da fase de save; fallback offline após provisionamento. Criar seed de conteúdo de teste marcada e distinta do catálogo real.

## Critérios de aceite
Cinco starters selecionáveis com sprites correspondentes, stats e tipos coerentes; fixture testa formas e mapeamentos, cache evita chamadas repetidas, seleção persiste no estado da sessão; erros de cobertura exibidos; catálogo e seleção funcionam sem rede após preparação.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-03-catalogo.md` e ADRs aplicáveis.
- `docs/reports/EXP-03-catalogo-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
