# EXP-09 — Arte original, mapas e colisões

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-08 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Construir pipeline de tilesets originais gerados por código (PNG/atlas via Node ou Python de build) com paleta consistente, tamanho tile definido em ADR (16 ou 32 lógico), bordas, autotiling, variedade determinística e licenças registradas. Sem copiar tiles de ROM. Criar vilarejo inicial e floresta jogáveis conectados, lago/caminhos, vegetação, pedras, decoração, iluminação leve e água por troca de frames sem alteração de escala/posição. Camadas ground, collision, props, canopy, foreground, triggers, spawn e navigation; colisões nos pés/troncos, y-sort, oclusão coerente, bordas da água transitáveis apenas quando regra permitir, nenhuma colisão em copa visual inteira. Definir formato versionado dos mapas, spawn seguro, portais, câmera, bounds, minimap com fog básico, transições com input neutralizado. Criar debug collider/nav e validator para mapa desconectado, tiles faltantes e portais inválidos.

## Critérios de aceite
Village e floresta conectados, navegar de ida/volta, sem spawn dentro de obstáculo; contornar árvores e pedras sem bloqueios invisíveis; água anima sem pulsar de tamanho; screenshots em 3 resoluções; validação automática de caminho spawn→portal e colisão em fixtures.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-09-mundo.md` e ADRs aplicáveis.
- `docs/reports/EXP-09-mundo-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
