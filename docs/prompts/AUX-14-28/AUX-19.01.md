# AUX-19.1 — PokéMotion 3D: Combat Runtime Integration, Damage, Hitboxes & VFX Correction

## 1. Contexto

O PokéMotion encontra-se em desenvolvimento na branch `experiment/3d-engine`, utilizando Three.js, Rapier, Angular, MediaPipe, PokéAPI e Pokémon 3D API.

Durante os testes realizados pelo usuário na versão Web, foram identificados problemas críticos no combate tridimensional:

- Os ataques aparentemente não causam dano aos Pokémon hostis.
- A vida dos Pokémon inimigos não apresenta redução visível.
- Os ataques aparentemente não apresentam efeitos especiais.
- Não existe feedback suficiente para determinar se um ataque acertou um adversário.
- Existe a possibilidade de partes da Combat Engine original ainda estarem vinculadas à implementação 2D.

O objetivo desta etapa é investigar e corrigir integralmente a integração do combate com o ambiente tridimensional.

Não desenvolver uma nova Combat Engine sem antes auditar a implementação existente.

Não considerar o combate funcional apenas porque o Pokémon reproduz uma animação de ataque.

---

## 2. Preparação e restrições

Antes de iniciar:

- Ler AGENTS.md.
- Ler regras e skills em `.agents`.
- Ler os SPECs, ADRs e relatórios existentes.
- Revisar AUX-02, AUX-08, AUX-10, AUX-13, AUX-14.07, AUX-16, AUX-19 e AUX-20, conforme disponibilidade.
- Inspecionar a branch atual.
- Executar o jogo pela interface normal.
- Reproduzir os problemas relatados.
- Identificar quais etapas anteriores foram efetivamente implementadas.

Manter:

- Angular feature-based.
- Signals e Zoneless.
- TypeScript, HTML e SCSS separados.
- Interfaces e tipos em arquivos `.model.ts`.
- Constantes em arquivos especializados.
- Three.js.
- Rapier.
- MediaPipe.
- Pokémon 3D API.
- PokéAPI.
- Persistência existente.
- Isolamento da branch experimental.

Não realizar merge com a branch principal.

---

# FASE AUX-19.1.00 — Auditoria completa do fluxo de combate

Rastrear o fluxo real:

Input → Comando → Validação → Targeting → Attack Instance → Animação → Hitbox ou projétil → Colisão → Dano → HP → Eventos → VFX → HUD.

Investigar cada etapa individualmente.

Determinar:

- Se o comando de ataque está sendo recebido.
- Se o comando está sendo aceito.
- Se existe uma habilidade válida.
- Se o ataque realmente é criado.
- Se o atacante possui um alvo válido.
- Se a posição do alvo está correta.
- Se a hitbox é criada.
- Se a hitbox pertence ao mundo físico correto.
- Se existem colisões.
- Se o dano está sendo calculado.
- Se o dano está sendo aplicado.
- Se o HP é modificado.
- Se a alteração é propagada.
- Se a HUD recebe o estado atualizado.
- Se o VFX é solicitado.
- Se o VFX é efetivamente reproduzido.

Identificar a primeira etapa em que o fluxo deixa de funcionar.

Diferenciar problemas de simulação, física, renderização e apresentação.

Produzir um relatório de causa raiz com referências aos arquivos e métodos envolvidos.

---

# FASE AUX-19.1.01 — Auditoria da Combat Engine legada

Pesquisar dependências restantes relacionadas a:

- Phaser.
- Coordenadas 2D.
- Arcade Physics.
- Tilemaps.
- Retângulos de colisão 2D.
- Distâncias calculadas exclusivamente em X/Y.
- Direções baseadas em spritesheets.
- Eventos específicos da engine anterior.

Investigar se a Combat Engine está executando simultaneamente implementações 2D e 3D incompatíveis.

Reaproveitar regras de domínio independentes de renderização.

Adaptar somente as operações espaciais e integrações que necessitem de três dimensões.

Não duplicar fórmulas de dano, regras de tipos ou estados de combate.

---

# FASE AUX-19.1.02 — Coordenadas e direcionamento

Padronizar as coordenadas do mundo:

- X: deslocamento horizontal.
- Y: altura.
- Z: profundidade.

Auditar conversões entre:

- Coordenadas da tela.
- Coordenadas da câmera.
- Coordenadas do mundo.
- Coordenadas físicas.
- Coordenadas locais do modelo.
- Coordenadas provenientes da webcam.

Separar:

- MovementDirection.
- FacingDirection.
- AimDirection.
- AttackDirection.

Criar ou consolidar um contexto de ataque imutável contendo a direção, origem, alvo e estratégia resolvidos no momento apropriado.

Garantir que animação, hitbox, projétil e efeito visual utilizem informações espaciais coerentes.

Não permitir que um ataque direcionado para frente produza colisões atrás do personagem.

---

# FASE AUX-19.1.03 — Targeting Engine

Validar:

- Seleção manual de alvo.
- Seleção automática.
- Target lock.
- Mira pelo mouse.
- Mira por gestos.
- Ataques sem alvo explícito.
- Ataques direcionados ao terreno.

Investigar:

- Raycasting.
- Conversão de coordenadas normalizadas.
- Distância.
- Alcance.
- Linha de visão.
- Validade do alvo.
- Identificação da entidade.
- Estado de hostilidade.

Não utilizar a posição visual da barra de vida como posição física do adversário.

A identificação de um Pokémon selecionado deverá corresponder à mesma entidade utilizada pela Combat Engine.

---

# FASE AUX-19.1.04 — Hitboxes e hurtboxes 3D

Revisar a implementação Rapier.

Validar:

- Colliders.
- Sensores.
- Collision groups.
- Interaction groups.
- Rigid bodies.
- Consultas espaciais.
- Eventos de colisão.
- Identificadores das entidades.

Implementar ou corrigir volumes para:

- Ataques corpo a corpo.
- Investidas.
- Projéteis.
- Cones.
- Feixes.
- Ataques circulares.
- Áreas persistentes.

Garantir que os sensores de combate detectem as hurtboxes apropriadas.

Investigar se os grupos de colisão estão impedindo indevidamente a interação entre jogador e inimigos.

Não utilizar apenas os colliders de movimentação como representação obrigatória de todas as hurtboxes.

A geometria da hitbox deverá corresponder ao comportamento definido para cada habilidade.

---

# FASE AUX-19.1.05 — Projéteis

Revisar a implementação dos projéteis tridimensionais.

Cada projétil deverá possuir:

- Attack ID.
- Owner ID.
- Posição.
- Direção.
- Velocidade.
- Alcance.
- Tempo de vida.
- Volume de colisão.
- Política de impacto.
- Política de destruição.

Garantir que a trajetória visual corresponda à trajetória lógica.

Utilizar consultas contínuas ou shape casts quando necessário para evitar atravessamento de alvos em altas velocidades.

Não aplicar dano a partir de partículas puramente visuais.

Não criar um projétil lógico e outro visual com direções independentes.

Validar impactos contra:

- Pokémon hostis.
- Obstáculos.
- Terrenos.
- Superfícies.
- Múltiplos alvos, quando permitido pela habilidade.

---

# FASE AUX-19.1.06 — Aplicação efetiva de dano

Auditar o sistema de dano.

Validar:

- HP atual.
- HP máximo.
- Attack.
- Defense.
- Special Attack.
- Special Defense.
- Poder do golpe.
- Categoria.
- Efetividade de tipos.
- Modificadores.
- Imunidades.
- Status.
- Invulnerabilidade.
- Esquivas.

Reutilizar as regras de combate existentes.

Garantir que o dano seja aplicado à instância correta do Pokémon.

Investigar se os dados do inimigo estão sendo clonados incorretamente ou substituídos por snapshots desatualizados.

Cada Pokémon deverá possuir sua própria instância de HP.

Não modificar os atributos base da espécie na PokéAPI para representar dano recebido durante combate.

Garantir que o HP não fique negativo.

Quando atingir zero, iniciar corretamente o fluxo de derrota.

Não aplicar o mesmo dano múltiplas vezes devido à permanência da hitbox sobre um alvo.

Utilizar identificadores de ataque e políticas explícitas de múltiplos impactos.

---

# FASE AUX-19.1.07 — Sincronização do estado e eventos

Garantir uma única fonte de verdade para o HP e os estados de combate.

Investigar:

- Stores.
- Signals.
- Event buses.
- Snapshots.
- Entity registries.
- Instâncias do renderer.
- Estado físico.

A interface não deverá possuir uma cópia independente e divergente do HP.

Criar ou consolidar eventos equivalentes a:

- AttackStarted.
- AttackReleased.
- ProjectileCreated.
- AttackHit.
- AttackMissed.
- DamageApplied.
- HealthChanged.
- StatusApplied.
- PokemonFainted.
- ExperienceAwarded.
- AttackFinished.

Adaptar os nomes à arquitetura existente.

Não criar um segundo barramento de eventos caso já exista uma infraestrutura adequada.

---

# FASE AUX-19.1.08 — Barras de vida dos Pokémon hostis

Implementar ou corrigir as barras de vida contextuais.

Durante combate, apresentar:

- Nome do adversário.
- Nível.
- HP.
- Status relevantes.
- Indicador de alvo.

Garantir que:

- A barra represente o HP real.
- O preenchimento diminua quando ocorrer dano.
- A barra acompanhe corretamente o modelo 3D.
- A projeção respeite a câmera.
- Inimigos distantes não poluam a HUD.
- Pokémon derrotados não mantenham barras visíveis.

Integrar ao sistema modular especificado no AUX-29.2.

Não exibir permanentemente grandes indicadores sobre todos os Pokémon do mapa.

---

# FASE AUX-19.1.09 — Integração efetiva dos efeitos especiais

Auditar a implementação existente de:

- Three.Quarks.
- Effekseer, caso integrado.
- VFX Engine.
- VFX Registry.
- Particle System.
- Move Registry.
- Asset Loader.
- Attack Timeline.

Determinar se os efeitos estão:

- Disponíveis.
- Importados.
- Registrados.
- Carregáveis.
- Associados aos golpes.
- Instanciados.
- Atualizados pelo game loop.
- Adicionados à cena correta.
- Renderizados.
- Descartados corretamente.

Não considerar um efeito implementado apenas porque existe um arquivo JSON ou uma configuração.

Verificar:

- Materiais.
- Texturas.
- Escala.
- Orientação.
- Transparência.
- Profundidade.
- Blending.
- Emissores.
- Tempo de vida.
- Camadas de renderização.

Corrigir efeitos invisíveis, deslocados, excessivamente pequenos ou encerrados antes da reprodução.

---

# FASE AUX-19.1.10 — Pontos de emissão

Inspecionar os modelos GLB reais.

Configurar attachments apropriados para:

- Boca.
- Cabeça.
- Cauda.
- Patas.
- Braços.
- Bulbo.
- Asas.
- Centro do corpo.

Não presumir que todos os modelos compartilhem nomes de ossos.

Utilizar pontos locais configuráveis quando não existir um osso adequado.

Os pontos deverão acompanhar as transformações do modelo animado.

Garantir que:

- Ember saia da região apropriada do Charmander.
- Water Gun saia da boca do Squirtle.
- Vine Whip seja emitido próximo ao bulbo.
- Thunder Shock utilize uma origem coerente.
- Ataques físicos acompanhem os movimentos corporais.

---

# FASE AUX-19.1.11 — Integração de animações e combate

Revisar o AnimationMixer e a máquina de estados existente.

Validar:

- Idle.
- Walk.
- Run.
- Dodge.
- Attack.
- SpecialAttack.
- Charge.
- Hurt.
- Faint.
- Recovery.

Garantir que:

- O ataque não seja sobrescrito imediatamente pela animação Idle.
- O golpe respeite sua preparação.
- A emissão ocorra no momento apropriado.
- O alvo reproduza uma reação de dano.
- O Pokémon retorne à locomoção após recuperação.
- A derrota possua animação apropriada, quando disponível.

A simulação deverá permanecer como autoridade sobre os resultados do combate.

Não condicionar a aplicação de dano exclusivamente à disponibilidade de um clipe de animação.

---

# FASE AUX-19.1.12 — Primeira validação vertical: Squirtle

Priorizar inicialmente Squirtle, por ser um dos Pokémon utilizados nos testes anteriores do projeto.

Validar:

### Tackle — Investida

- Animação corporal.
- Direção.
- Deslocamento, conforme estratégia.
- Hitbox.
- Colisão.
- Efeito de impacto.
- Redução de HP.

### Water Gun — Jato de Água

- Animação corporal.
- Emissão pela boca.
- Efeito visual de água.
- Direção.
- Trajetória ou volume de impacto, conforme estratégia.
- Colisão.
- Dano.
- Reação do adversário.

### Bubble

- Emissão.
- Bolhas visíveis.
- Trajetória.
- Colisão.
- Impacto.
- Dano.

### Dodge — Esquiva

- Deslocamento físico.
- Animação.
- Direção.
- Colisão.
- Recuperação.
- Invulnerabilidade, conforme regras existentes.

Não expandir a correção para dezenas de golpes antes de validar completamente pelo menos um ataque físico e um ataque especial.

---

# FASE AUX-19.1.13 — Expansão dos ataques

Após validar Squirtle, aplicar as correções aos demais Pokémon iniciais.

### Bulbasaur

- Tackle.
- Vine Whip.
- Razor Leaf.
- Leech Seed.

### Charmander

- Scratch.
- Ember.
- Flamethrower.
- Fire Spin.

### Pikachu

- Quick Attack.
- Thunder Shock.
- Thunderbolt.
- Electro Ball.

### Eevee

- Tackle.
- Quick Attack.
- Swift.
- Sand Attack.

Considerar os golpes efetivamente disponíveis no registry e nos learnsets atuais.

Validar também os ataques dos Pokémon selvagens.

Não permitir que apenas o jogador possua combate funcional.

---

# FASE AUX-19.1.14 — Feedback de combate

Implementar ou corrigir:

- Números de dano.
- Redução visual de HP.
- Golpe crítico.
- Super efetivo.
- Pouco efetivo.
- Imunidade.
- Erro.
- Esquiva.
- Status.
- Experiência adquirida.
- Derrota.

Consumir eventos reais do domínio.

Não apresentar números de dano fictícios.

Adicionar impactos visuais discretos e apropriados.

Evitar excesso de elementos simultâneos na HUD.

---

# FASE AUX-19.1.15 — Derrota, recompensas e progressão

Validar o fluxo completo quando um inimigo atingir zero HP.

Garantir:

- Interrupção de ataques.
- Transição para o estado de derrota.
- Animação correspondente.
- Desativação de interações indevidas.
- Remoção ou desativação do collider, quando apropriado.
- Experiência.
- Maestria.
- Loot.
- Atualização de missões.
- Respawn, quando previsto.

Não conceder recompensas múltiplas pela mesma derrota.

---

# FASE AUX-19.1.16 — Combat Inspector

Criar ou ampliar a ferramenta de diagnóstico existente.

Disponibilizar exclusivamente no Developer Mode:

- Atacante.
- Alvo.
- Attack ID.
- Move ID.
- Origem.
- Direção.
- Distância.
- Hitbox.
- Hurtbox.
- Collision groups.
- Colisões detectadas.
- Dano calculado.
- Dano aplicado.
- HP anterior.
- HP posterior.
- VFX solicitado.
- VFX reproduzido.
- Animação atual.
- Eventos emitidos.
- Motivo de falhas.

Permitir visualizar trajetórias e volumes de colisão na cena real.

Não utilizar uma implementação de combate diferente dentro do inspector.

---

# FASE AUX-19.1.17 — Webcam e combate

Testar ataques utilizando:

- Teclado.
- Mouse.
- Webcam.
- Modo híbrido.

Validar:

- Rearme de gestos.
- Deduplicação.
- Seleção de alvos.
- Direção.
- Cooldowns.
- Consumo de PP.
- Ataques carregados, quando disponíveis.

Garantir que a reprodução de VFX não interrompa a captura ou a inferência do MediaPipe.

Pré-carregar os recursos necessários antes do combate.

Não realizar downloads de modelos ou efeitos durante a execução de um ataque.

---

# FASE AUX-19.1.18 — Testes obrigatórios

Criar testes unitários e de integração para:

- Ataque válido.
- Ataque inválido.
- Ataque fora de alcance.
- Colisão.
- Dano.
- Imunidade.
- Múltiplos impactos.
- Esquiva.
- HP.
- Derrota.
- Recompensas.
- Consumo de PP.
- Cooldown.
- Eventos.
- VFX.
- Atualização da HUD.

Criar teste determinístico em que:

1. O adversário inicia com HP conhecido.
2. Um golpe válido é executado.
3. A colisão é detectada.
4. O dano é calculado pelas regras existentes.
5. O HP diminui exatamente conforme o resultado.
6. A barra de vida apresenta o novo valor.
7. O VFX correspondente é reproduzido.
8. O ataque não causa dano duplicado.

Criar também testes em que o golpe erra ou encontra um alvo imune.

Nesses casos, o HP não deverá diminuir indevidamente.

Utilizar Vitest e Playwright.

Validar a integração através do menu normal do jogo.

Não utilizar apenas Combat Labs ou chamadas diretas aos métodos de dano como evidência final.

---

# FASE AUX-19.1.19 — Evidências reais

Produzir screenshots e gravações curtas demonstrando:

- HP anterior ao ataque.
- Execução do ataque.
- Trajetória.
- Impacto.
- HP posterior.
- Reação do adversário.
- Derrota.
- Recompensa.

Priorizar gravações ou sequências de frames para comprovar os efeitos animados.

Registrar também falhas intencionais de mira.

Salvar em:

`docs/reports/assets/aux-19.1/`

Não incluir imagens pessoais da webcam.

---

# FASE AUX-19.1.20 — Documentação

Produzir:

- AUX-19.1-root-cause-analysis.md
- AUX-19.1-combat-runtime-report.md
- AUX-19.1-hitbox-validation.md
- AUX-19.1-damage-validation.md
- AUX-19.1-targeting-report.md
- AUX-19.1-vfx-integration-report.md
- AUX-19.1-animation-sync-report.md
- AUX-19.1-move-coverage.md
- AUX-19.1-regression-report.md
- AUX-19.1-final-report.md

Armazenar em `docs/reports/`.

Atualizar SPECs, ADRs, AGENTS.md e regras pertinentes.

---

# 3. Definition of Done

- Ataques são realmente processados.
- Ataques físicos acertam alvos válidos.
- Projéteis possuem trajetória correta.
- Hitboxes e hurtboxes funcionam.
- Pokémon hostis recebem dano.
- HP é atualizado corretamente.
- Barras de vida refletem o estado real.
- Efeitos especiais são visíveis.
- Animações estão sincronizadas.
- Ataques possuem direção coerente.
- Pokémon hostis também conseguem atacar.
- Derrotas e recompensas funcionam.
- A webcam permanece responsiva.
- Não existem danos duplicados indevidos.
- Não existem regressões na progressão.
- Existem evidências reais de gameplay.

Não declarar o combate funcional apenas porque o personagem reproduz uma animação.

Não corrigir somente a barra de vida se o HP lógico não estiver sendo atualizado.

Não adicionar efeitos puramente decorativos para mascarar falhas de combate.

O objetivo é garantir um combate tridimensional realmente funcional, visualmente perceptível e sincronizado com a física, as animações, os efeitos especiais e o estado do jogo.