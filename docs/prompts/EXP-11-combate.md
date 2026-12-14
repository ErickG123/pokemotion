# EXP-11 — Batalha em tempo real integrada à exploração

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-10 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar battle-domain independente: HP, nível, stats efetivos, tipos e multiplicadores, cooldown, alcance, energia, invulnerabilidade breve, hitboxes/hurtboxes, estados básicos e eventos. Regras originais configuráveis, não afirmar reprodução fiel de jogos oficiais. Implementar ataque básico, habilidade especial e esquiva com bindings de gesto/teclado; seleção/facing de alvo previsível (nearest válido no cone de visão, manual quando possível), dano apenas uma vez por ataque, telegraph dos inimigos e animações PMD com fallback. Pelo menos dois ataques por starter: ex. Tackle/Quick Attack, Thunder Shock, Ember, Water Gun, Vine Whip conforme catálogo/moveset escolhido; sprites/effects originais por tipo, projéteis, partículas limitadas, áudio provisório apenas original/licenciado se disponível. HUD HP, energia, ataques, cooldown, feedback de erro/alcance; inimigo pode atacar, desmaiar e gerar XP/drop. Implementar pausa, derrota e respawn seguro, sem duplicar loot. Separar hit timing da duração visual.

## Critérios de aceite
Batalha real vencível e perdível; inimigos causam dano, HP/cooldown corretos, gestos repetidos não quebram rate limit, ataques não atravessam paredes salvo habilidade definida; testes determinísticos de dano, tipos, colisão, morte e drop único; E2E percorre combate com teclado e replay de gestos.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-11-combate.md` e ADRs aplicáveis.
- `docs/reports/EXP-11-combate-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
