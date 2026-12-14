# SPEC-AUX-19.1 — 3D Combat Runtime Integration, Hitboxes, Damage, Targeting & VFX

- **Fase**: `AUX-19.1`
- **Branch**: `experiment/3d-engine`
- **Status**: `DRAFT -> ACTIVE`

## 1. Escopo e Objetivos
Corrigir e consolidar o fluxo completo de combate 3D em `ThreeHostComponent` e pacotes compartilhados (`@pokemotion/battle-engine`, `@pokemotion/physics-3d`, `@pokemotion/renderer-3d`, `@pokemotion/game-domain`):
`Input -> Comando -> Validação -> Targeting -> AttackContext3D / CombatExecutionController -> Animação + Socket -> Hitbox/Projétil 3D -> Colisão -> Dano -> HP -> Eventos -> VFX -> HUD (Barras Contextuais + Números de Dano + Combat Inspector)`.

## 2. Requisitos Funcionais (RF)
- **RF-01 (Separação de Direção e Mira)**:
  - Mover o mouse passivamente sobre o canvas NÃO pode sobrescrever `activeTarget` ou `facing` em ataques por teclado/webcam. A mira por mouse só deve ser usada quando acionada explicitamente (clique/arrasto ou modo de mira por mouse recente dentro de janela ativa) e nunca bloquear `activeTarget` quando o jogador usa `Space`/`Q`/`E` ou gestos.
  - Consolidar `AttackContext3D` imutável via `CombatExecutionController` + `CombatCommandDeduplicator` antes de consumir cooldown.
- **RF-02 (Hitboxes, Hurtboxes e Estratégias 3D)**:
  - Diferenciar estratégias reais de golpe:
    - `melee`: volume frontal/cilíndrico 3D (`range`, `areaRadius`) com detecção imediata na fase ativa + proteção contra dano duplicado por `attackId` (`hitIds`).
    - `directional` (`water_gun`, `vine_whip`, `thunder_shock`, etc.): feixe/cone direcional 3D com checagem de segmento contra paredes (`isSegmentBlockedByWall`) e alcance real do golpe.
    - `projectile` (`ember`, `electro_ball`, `razor_leaf`, `bubble`, etc.): projétil 3D contínuo com checagem de segmento contra obstáculos/paredes e hurtboxes 3D dos alvos (`radius + hurtbox`).
    - `area`: raio ao redor do atacante/alvo.
  - Garantir que ataques do jogador acertem Pokémon selvagens e ataques de Pokémon selvagens hostis acertem o jogador (respeitando `playerInvulnUntilMs` na esquiva).
- **RF-03 (Emissão por Sockets e VFX 3D)**:
  - Resolver ponto de emissão 3D usando `playerRig.attachments` (`mouth`, `head`, `tail`, `center`) quando disponível, com fallback local coerente.
  - Renderizar efeitos elementais 3D visíveis para `cast`, `projectile`/`beam` e `impact` via `VfxEngine3D` + malhas/feixes elementais 3D sincronizados com a trajetória lógica.
- **RF-04 (HP, Barras Contextuais, Feedback de Combate e Recompensas)**:
  - Uma única fonte de verdade para HP de jogador e selvagens; `hp` nunca negativo; derrota (`hp === 0`) desativa collider/visibilidade, dispara animação/VFX de derrota, concede XP/maestria uma única vez e agenda respawn.
  - Projetar barras de vida contextuais 3D -> tela para inimigos engajados/próximos (ocultando distantes e derrotados) e exibir feedback real de dano (`damage`, `critical`, `effectiveness`, `missed`, `fainted`).
- **RF-05 (Combat Inspector — Developer Mode)**:
  - Expor snapshot de inspeção em tempo real no Developer Mode (`Observatory` / painel dev na exploração) contendo atacante, alvo, `attackId`, `moveId`, origem, direção, distância, hitbox, hurtbox, colisões detectadas, dano calculado/aplicado, HP antes/depois, VFX solicitado e eventos emitidos.

## 3. Fora de Escopo
- Merge de `experiment/3d-engine` para `main`.
- Alterações na engine 2D Phaser legada.

## 4. Critérios Verificáveis de Aceite
1. Testes Vitest determinísticos cobrindo ataque válido, fora de alcance, erro/imunidade, sem dano duplicado por `attackId`, ataque inimigo ao jogador, esquiva invulnerável, emissão por socket e VFX.
2. Teste Playwright E2E no fluxo normal (`Menu -> Starter -> Exploração 3D`): executar ataque contra Pokémon selvagem próximo, comprovar redução real de HP, exibição da barra contextual/dano/VFX e derrota com ganho de XP, além de erro intencional fora de alcance sem reduzir HP.
3. `npm run ci` verde (`0` erros de lint, format, typecheck, testes e build).
