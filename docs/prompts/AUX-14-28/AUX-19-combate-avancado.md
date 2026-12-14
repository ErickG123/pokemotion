# AUX-19 — PokéMotion 3D: Advanced Combat & Battle Engine

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-18; combate preciso, expressivo e balanceado.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Consolidar combate em tempo real com estratégias 3D, mira confiável, estados de ataque e efeitos consistentes, aproveitando dados PokéAPI e progressão própria.

## Fases de implementação
### 19.01 — Auditoria e contrato de habilidade
Mapeie todos os golpes aprendidos/equipáveis, fonte, learnset/version group, estratégia, animação, VFX, PP, cooldown, alcance, status e testes. Separe valores PokéAPI (incluindo nulos) de parâmetros próprios. Não disponibilize golpes sem implementação. Defina MoveDefinition e AttackContext com IDs, snapshots de emissão/mira, direção, superfície, timestamps de simulação e política de homing. Simulação é autoridade; render nunca aplica dano diretamente.
### 19.02 — Máquina de execução
Implemente estados windup, active, recovery, interrupted, cancelled e completed. Defina janelas de input buffer, carga mínima/máxima, canalização, custo/consumo, cooldown e cancelamento. Deduplique comandos/eventos por ID; defina política de reembolso e persistência. Combos devem ser regras de sequência com janela e limite; não executar ataque duplicado por gesto mantido. Esquiva tem janela de invulnerabilidade explícita, custo e recuperação.
### 19.03 — Estratégias espaciais
Consolide melee, dash, projectile, beam, cone, AoE radial, ground-target, persistent zone, multi-hit, homing explícito e buffs/status/cura. Use consultas swept/shape casts para evitar tunneling, linha de visão e filtros de equipe. Defina altura, diferença de superfície, obstáculos, range e política de múltiplos impactos. Snapshot da direção para ataques comuns; atualizar alvo só em estratégias de rastreamento. Knockback passa pela física. VFX, collider e trajetória consomem o mesmo contexto.
### 19.04 — Habilidades e equilíbrio
Valide Tackle, Quick Attack, Scratch, Ember, Flamethrower, Fire Spin, Water Gun, Bubble, Water Pulse, Vine Whip, Razor Leaf, Leech Seed, Thunder Shock, Thunderbolt e Swift como exemplos verticais; adapte nomes/learnsets à política existente. Expanda aos golpes realmente disponíveis no catálogo. Defina telegraphs para inimigos, timings de impacto, status, dano/critério de acerto e efeito de maestria. Não tornar um golpe mais forte só por VFX. Preserve ganhos de EXP/maestria por eventos válidos sem duplicação.
### 19.05 — Chefes e cooperação
Crie contrato de fases de chefe, ataques telegrafados, pontos de recuperação e escalonamento controlado. Uma luta inicial jogável com padrões distintos, sem depender de dezenas de efeitos inéditos. Prepare equipes/assistência via contrato para AUX-22; sem sistema paralelo de combate. Adicione histórico de eventos e debugger visual de hitbox, hurtbox, ray, alvo, direção, dano e fontes de dados.

## Testes e critérios de aceite
- Oito direções e ângulos intermediários, alvo móvel, câmera girada, ataque em movimento, alvo atrás de parede, ponte/terreno elevado, projétil rápido, friendly fire, esquiva, cancelamento, cooldown, PP e duplicação. Teste números nulos e golpes de status.
- Teste fluxo real: escolher golpe, mirar, atacar, esquivar, causar dano, receber EXP e maestria, derrotar inimigo e chefe inicial. Compare hits visuais/lógicos com tolerância declarada. Teste webcam simulada e física se disponível.
- Nenhuma habilidade marcada Playable somente por dados importados. Matriz por golpe com estratégia, VFX, animação, status e evidência. Handoff: eventos e AttackContext para VFX.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-19-final-report.md`, matriz de validação e `docs/reports/AUX-19-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
