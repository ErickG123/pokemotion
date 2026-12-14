# AUX-18 — PokéMotion 3D: Advanced Pokémon AI & Navigation

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-15 a 17; mundo habitado e rotas válidas.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Fazer Pokémon selvagens e NPCs agir como habitantes do mundo, com navegação por superfícies, percepção, rotinas, grupos e reações ao jogador. Manter comportamento determinístico nos testes e orçamento de CPU.

## Fases de implementação
### 18.01 — Auditoria e estratégia de navegação
Mapeie grid, grafo, A*, steering e IA atuais. Compare o sistema existente com Recast Navigation JS (https://github.com/isaac-mason/recast-navigation-js) usando a versão e exemplos oficiais; só adicionar se ganho comprovado. Separe geração da malha, consultas e movimento físico. Para pontes/túneis, use superfícies distintas e links explícitos. Perfis aquático/voador podem exigir grafo próprio; não aplicar navmesh terrestre indiscriminadamente. Cache por seed/versão/chunk, invalidação por mudança de geometria.
### 18.02 — Consultas e agentes
Implemente findPath, nearest traversable point, reachability e recuperação de agente preso. Use fila limitada, prioridade, orçamento por tick e cancelamento de consultas obsoletas. Avalie worker para geração pesada; dados transferíveis sem compartilhamento mutável indevido. Evite pathfinding a cada frame. Use avoidance e steering com raio por espécie; Rapier resolve colisão final. Teste caminhos inalcançáveis e portas fechadas.
### 18.03 — Percepção e decisão
Defina perfis de temperamento, território, visão/distância, linha de visão, agressividade, curiosidade e fuga. Estados Idle, Wander, Patrol, Observe, Chase, Attack, Recover, Flee, Return, Eat, Sleep, Fainted. Use FSM hierárquica ou utility scoring se justificável. Defina histerese, cooldowns, prioridade, memória curta de alvo e critérios de desistência. Sem detecção através de paredes nem ataques fora do alcance. Dados por espécie/bioma com overrides explícitos.
### 18.04 — Mundo social
Adicione pequenos grupos, líder de grupo, distância de formação, dispersão, descanso, alimentação e retorno a território. Diferencie hostil, neutro e amigável. Recursos coletáveis têm reserva/transação para impedir consumo duplicado. Rotinas temporais/clima devem usar interfaces com valores padrão até AUX-21. Não criar relógio paralelo. Simulação distante simplificada com regras documentadas, sem farming automático ilimitado.
### 18.05 — IA de combate e diagnóstico
Reutilize estratégias do Combat Engine; selecione ataques por distância, PP/cooldown, alvo válido e perfil. Telegraph e recuperação respeitam regras iguais às do jogador. Inspector mostra estado, decisão, motivo, rota, destino, percepção, última transição e custo. Crie replay determinístico de decisões com seed e inputs sintéticos, sem dados de webcam.

## Testes e critérios de aceite
- Teste ponte/rampa/caverna, alvo atrás de parede, caminho impossível, agente preso, território, fuga, grupos, respawn, derrota, interrupção e retomada. Verifique decisões em simulação com seed fixa.
- No gameplay, observe selvagens patrulhando, reagindo e combatendo, com pelo menos cinco espécies disponíveis e comportamentos distintos. Teste carga 10/25/50 agentes, meça tempo de IA e consultas.
- Nenhum agente deve atravessar obstáculos, ficar preso indefinidamente ou atacar sem regra válida. Registre cobertura de comportamento e razões de decisões; handoff para combate e companheiros.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-18-final-report.md`, matriz de validação e `docs/reports/AUX-18-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
