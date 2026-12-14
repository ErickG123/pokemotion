# EXP-14 — Geração procedural de dungeons e biomas

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-13 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Implementar gerador com RNG seed, algoritmo de salas/corredores ou BSP justificado, conectividade garantida por grafo e validação BFS/A*, entradas/saídas seguras, salas de loot/spawn, dificuldade e temas configurados. Gerar mapas com camadas e assets originais, cavernas e floresta profunda; sem ruído visual incoerente. Adicionar múltiplos andares, checkpoint/retorno, seed visível/copiar, minimap explorado e eventos de descoberta. Definir retry limitado e fallback de layout determinístico validado; não entrar em loop infinito. Spawn e objetivos de missão só em posições alcançáveis. Separar geração no worker se benchmark justificar; cache por seed + versão do gerador, salvar estado de alterações do mapa. Criar ferramenta CLI para validar lote de seeds e exportar preview.

## Critérios de aceite
Ao menos 500 seeds em teste automatizado, registrar total/tempo/erros reais; todas as saídas alcançáveis ou falha controlada com fallback; mesma seed/versão gera mesmo layout, diferentes seeds variam; jogar 3 andares, coletar loot e retornar ao vilarejo; sem spawn em paredes.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-14-dungeons.md` e ADRs aplicáveis.
- `docs/reports/EXP-14-dungeons-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
