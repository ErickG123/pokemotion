# AUX-22 — PokéMotion 3D: Pokémon Team & Companion System

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-18 a 21; equipe, recrutamento e IA cooperativa.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Permitir líder e até três companheiros inicialmente, com recrutamento, formação, ordens, progressão individual e persistência, reutilizando IA e combate existentes.

## Fases de implementação
### 22.01 — Modelo de equipe
Defina Team, PartyMember, Leader, Formation, Command e RecruitOffer como contratos. IDs de instância distintos de espécies. Regras de capacidade, reserva, troca de líder, membros derrotados e restrições de mapa. Preserve HP/EXP/golpes/maestria/amizade/inventário conforme política existente. Não compartilhar estado de evolução ou PP entre membros da mesma espécie.
### 22.02 — Recrutamento
Implemente condições orientadas a dados (missão, interação, confiança ou combate, conforme design). Oferta com confirmação, recusa, capacidade cheia e elegibilidade. Transação idempotente que impede duplicação de instâncias ou recompensas. Valide disponibilidade do modelo/rig antes de ativar membro jogável. Não forçar captura de todo derrotado; deixe regra explícita. UI de equipe e reserva com dados reais.
### 22.03 — Formação e navegação
Reutilize navmesh/grafo e controlador de cada perfil. Calcule slots de formação, distância segura, adaptação a corredores, ponte, escada e água. Evite teleporte automático salvo mecanismo de recuperação documentado, sem atravessar objetivo ou barreira. Reagrupar após troca de mapa, reposicionar em spawn válido. Desative decisões obsoletas após mudança de líder/ordem.
### 22.04 — Ordens e combate
Comandos seguir, esperar, defender, atacar alvo, reagrupar, explorar área delimitada e usar golpe elegível. Defina prioridade, timeout, alvo válido, cancelamento e fallback. Não criar conflito com gestos existentes; oferecer teclado/menu radial e integração com Gesture Registry. Use mesma engine para PP, dano, hitboxes, status e cooldown. Defina friendly fire, assistência, alvo comum e combate cooperativo, sem loops de cura. EXP e maestria por contribuição/participação com regras claras; evitar exploração por ordem repetida.
### 22.05 — Progressão e persistência
Permita aprender/equipar golpe, evoluir, gerenciar membro e trocar líder em estado permitido. Troca de modelo atualiza física e sockets sem perder instância. Persista equipe, reserva, líder e estado de membros; comandos transitórios não devem reexecutar após reload indevidamente. Migre save experimental sem tocar 2D. HUD e perfil de equipe com nomes/ícones localizados e estado real.

## Testes e critérios de aceite
- Recrutar, recusar, equipe cheia, duas instâncias da mesma espécie, trocar líder, membro derrotado, alvo perdido, ponte estreita, região incompatível, evolução de companheiro e reinício. Teste comando duplicado e persistência atômica.
- No jogo normal, recrute um companheiro, atravesse floresta/ponte, ordene ataque e defesa, batalhe com equipe, troque líder, salve e restaure. Valide formação de quatro membros quando possível.
- Medir IA/física/VFX com equipe completa e webcam. Handoff: eventos de equipe, regras de recrutamento e comandos.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-22-final-report.md`, matriz de validação e `docs/reports/AUX-22-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
