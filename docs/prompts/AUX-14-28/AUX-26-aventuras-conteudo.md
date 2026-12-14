# AUX-26 — PokéMotion 3D: Content Expansion & Adventure Systems

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-14 a 25; ciclo completo de aventura.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Expandir o jogo para um ciclo consistente de exploração, expedições, resgates, batalhas, recrutamento, evolução e recompensas, aproveitando a infraestrutura 3D já validada.

## Fases de implementação
### 26.01 — Auditoria e design de progressão
Mapeie mapas, biomas, NPCs, quests, itens, dungeons, encounters, golpes e cadeias já jogáveis. Identifique lacunas reais e recursos autorizados. Defina progressão inicial/intermediária por nível, equipe, requisitos e dificuldade; nenhuma missão obrigatória pode exigir espécie/golpe/asset indisponível. Use PokéAPI para dados de referência e regras próprias para recompensas. Meta proposta: 5 regiões distintas, vila, 3 interiores, dungeon de 3 andares, 12 missões, 3 resgates, 2 chefes, 15 conquistas; contar conteúdo existente validado, não duplicar para atingir números.
### 26.02 — Quest Engine
Consolide schema para objetivos de visitar, conversar, coletar, derrotar, resgatar, escoltar e concluir dungeon. Estados disponível/aceita/em progresso/concluída/falha/cancelada, pré-requisitos, cadeia, objetivos opcionais, prazo lógico quando aplicável e recompensas. Eventos tipados e idempotência. Salvar/restaurar progresso e evitar recompensa duplicada. Valide grafo sem ciclos involuntários, IDs, NPCs, destinos e itens. Interface de diário e tracking discreto.
### 26.03 — Expedições e dungeons
Contrato de expedição com seed, dificuldade, equipe, objetivos, regras de entrada/saída, checkpoints e retorno. Salas especiais, recursos, resgates, armadilhas, escadas e encontros; bosses com telegraph e fases do AUX-19. Valide caminho acessível em cada andar e que o retorno não apaga progresso. Falha deve possuir política de recuperação clara; evite perda de save ou bloqueio permanente.
### 26.04 — Guilda, economia e recompensas
NPCs e painel de missões, classificação de aventureiro, lojas, centro de recuperação e treinamento. Integre itens de cura/evolução, baús, materiais e recompensas reais. Defina preços, fontes/sinks e limites, sem compras com dinheiro real. Transações atômicas, inventário cheio, quantidade inválida e repetição. Recrutamento/amizade/evolução devem ser acessíveis por gameplay real, não apenas por comandos debug.
### 26.05 — Pokédex, eventos e desafios
Registre descoberta, observação, encontro e recrutamento por espécie/forma. Eventos condicionados por clima/tempo quando implementados; oportunidades repetíveis com cooldown e fallback para conteúdo obrigatório. Conquistas baseadas em eventos únicos. Crie desafios de combate e treinamento que usem golpes e maestria reais. Adicione conteúdo localizado PT/EN; não inventar texto oficial quando for lore próprio.
### 26.06 — Validação de conteúdo
CLI/World Studio validam referências, acessibilidade e cobertura de assets. Gere matriz de região × missão × espécies × recompensas × requisitos. Teste novo jogador e save avançado; nenhuma quest fica impossível por escolha de inicial. Metas não atendidas por licença ou capacidade devem ficar explícitas, não preenchidas com recolorações/quests vazias.

## Testes e critérios de aceite
- Fluxo real: escolher inicial, aceitar missão, sair da vila, combater/coletar, recrutar, retornar, receber recompensa, entrar dungeon, resgatar, vencer chefe, aprender golpe, evoluir, salvar e restaurar. Testar pelo menos duas rotas iniciais e falha/retomada.
- Teste inventário cheio, objetivos fora de ordem, recompensa duplicada, requisito impossível, seed inválida, abandono de expedição, troca de líder e falta de assets.
- Matriz com conteúdo jogável, evidência e bloqueios. Handoff: catálogo e jornada reproduzível.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-26-final-report.md`, matriz de validação e `docs/reports/AUX-26-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
