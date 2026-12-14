# AUX-14.08 — PokéMotion 3D: Anatomical Animation Profiles, Skeletal Correction & Multi-Posture Locomotion

## 1. Contexto

Durante os testes da versão tridimensional do PokéMotion, o usuário identificou problemas na animação e postura corporal do Pikachu.

O Pokémon apresenta uma postura aparentemente inclinada ou incompatível com o comportamento esperado.

Existe a suspeita de que a Animation Engine esteja utilizando regras genéricas de movimentação, sem considerar adequadamente as diferenças anatômicas entre Pokémon bípedes, quadrúpedes e espécies capazes de assumir múltiplas posturas.

O problema também poderá estar relacionado à importação dos modelos GLB, seleção dos clipes, orientação dos ossos, root motion, retargeting, blending ou correções procedurais de contato com o terreno.

Investigar a causa real antes de realizar correções.

Esta etapa complementa:

- AUX-13 — Full 3D Engine.
- AUX-14 — Pokémon Asset & Animation Engine.
- AUX-14.07 — Animation & Locomotion Synchronization.
- AUX-16 — Advanced Physics & Locomotion.
- AUX-19.1 — Combat Runtime Correction.
- AUX-30 — Angular Architecture.

Executar exclusivamente na branch `experiment/3d-engine`.

---

# ETAPA A — INVESTIGAÇÃO DA CAUSA

## FASE AUX-14.08.00 — Reprodução do problema

Executar o jogo pela interface normal.

Selecionar Pikachu e reproduzir:

- Idle.
- Caminhada.
- Corrida.
- Mudanças de direção.
- Esquiva.
- Ataque físico.
- Ataque especial.
- Recebimento de dano.
- Recuperação.
- Parada após movimentação.
- Movimentação em rampas.

Identificar exatamente em quais estados a postura incorreta acontece.

Registrar o comportamento antes das alterações.

Não concluir que o problema é anatômico apenas com base na screenshot fornecida.

## FASE AUX-14.08.01 — Auditoria do modelo original

Localizar o GLB efetivamente utilizado pelo Pikachu.

Verificar:

- Origem na Pokémon 3D API.
- Identificador da espécie e forma.
- Hash do arquivo.
- Versão.
- Modelo original.
- Modelo processado.
- Esqueleto.
- Hierarquia de ossos.
- Bind pose.
- Rest pose.
- Skin weights.
- Inverse bind matrices.
- Morph targets.
- Escala.
- Orientação.
- Transformações.
- Clipes disponíveis.

Comparar o modelo em quatro condições:

1. GLB original, sem animação.
2. GLB original, reproduzindo seus clipes individualmente.
3. GLB processado pelo pipeline do PokéMotion.
4. Modelo instanciado no gameplay real.

Identificar em qual estágio a postura incorreta é introduzida.

Caso o modelo original já apresente problemas, investigar uma variante adequada disponibilizada pela fonte.

Não modificar destrutivamente os arquivos originais.

## FASE AUX-14.08.02 — Auditoria da Animation Engine

Investigar:

- AnimationMixer.
- AnimationAction.
- AnimationClip.
- SkeletonUtils.
- Retargeting.
- State machine.
- Animation Registry.
- Locomotion profiles.
- Root motion.
- Bone mapping.
- Crossfade.
- Animation blending.
- IK.
- Ground alignment.
- Fallbacks.

Identificar se o Pikachu está utilizando:

- Um clipe original da espécie.
- Um clipe de outra espécie.
- Uma animação procedural.
- Uma animação retargeted.
- Uma combinação de clipes.
- Um fallback genérico.
- Uma pose estática incorreta.

Registrar os nomes reais dos clipes e as respectivas origens.

---

# ETAPA B — PERFIS ANATÔMICOS

## FASE AUX-14.08.03 — Pokémon Anatomy Registry

Criar ou consolidar um registro anatômico dos Pokémon.

O perfil deverá considerar:

- Espécie.
- Forma.
- Estrutura corporal.
- Tipo de esqueleto.
- Quantidade de membros.
- Posturas suportadas.
- Estratégias de locomoção.
- Pontos de contato com o terreno.
- Centro corporal.
- Orientação.
- Pontos de emissão.
- Limites de inclinação.
- Animações disponíveis.

Suportar perfis como:

- Biped.
- Quadruped.
- FacultativeBiped.
- FacultativeQuadruped.
- Avian.
- Flying.
- Hovering.
- Aquatic.
- Amphibious.
- Serpentine.
- Larval.
- Subterranean.
- Limbless.
- Custom.

Não utilizar o tipo elemental do Pokémon como única referência anatômica.

Um Pokémon do tipo Voador não necessariamente permanece voando em todas as situações.

Um Pokémon do tipo Água não necessariamente utiliza exclusivamente animações de natação.

## FASE AUX-14.08.04 — Perfis de postura

Permitir que uma espécie possua múltiplas posturas.

Estados possíveis:

- Standing.
- Quadrupedal.
- Crouching.
- Sitting.
- Sleeping.
- Airborne.
- Swimming.
- Hovering.
- Burrowing.

Separar:

- Anatomia.
- Postura.
- Locomoção.
- Ação.
- Estado físico.

Uma mudança de postura não deverá necessariamente modificar o perfil anatômico da espécie.

## FASE AUX-14.08.05 — Perfil específico do Pikachu

Criar ou corrigir o perfil anatômico do Pikachu.

Investigar individualmente os clipes disponibilizados pelo modelo GLB.

Validar posturas apropriadas para:

- Idle.
- Caminhada.
- Corrida.
- Esquiva.
- Quick Attack.
- Ataques elétricos.
- Preparação.
- Salto.
- Pouso.
- Recebimento de dano.
- Derrota.
- Descanso.

Permitir transições entre locomoção bípede e quadrúpede quando suportadas pelos clipes originais ou por adaptações devidamente validadas.

Não obrigar o Pikachu a permanecer em quatro patas durante todos os movimentos.

Não obrigá-lo a permanecer em duas patas quando o clipe original representar uma postura diferente.

A postura deverá ser determinada pelo comportamento anatômico da animação selecionada.

Não rotacionar artificialmente o corpo inteiro para simular uma mudança de postura.

---

# ETAPA C — CLIPES E ESQUELETOS

## FASE AUX-14.08.06 — Mapeamento semântico de animações

Criar perfis específicos de animação por espécie e forma.

Mapear os clipes reais para ações semânticas:

- Idle.
- Walk.
- Run.
- Turn.
- Start.
- Stop.
- Dodge.
- PhysicalAttack.
- SpecialAttack.
- Charge.
- Hurt.
- Faint.
- Jump.
- Land.
- Fly.
- Swim.
- Sleep.
- Interact.

Permitir múltiplas variantes por ação.

Considerar a postura inicial e final de cada clipe.

Não selecionar animações exclusivamente pelo índice no array retornado pelo GLTFLoader.

Não presumir que todos os modelos utilizem os mesmos nomes de clipes.

Não utilizar o primeiro clipe disponível como fallback universal.

## FASE AUX-14.08.07 — Compatibilidade de esqueletos

Antes de adaptar uma animação entre modelos, validar:

- Hierarquia de ossos.
- Correspondência anatômica.
- Quantidade e função dos membros.
- Orientações locais.
- Rest pose.
- Comprimento dos ossos.
- Escala.
- Tracks utilizadas.
- Compatibilidade de movimentos.

Priorizar sempre as animações originais da própria espécie.

Não aplicar animações de Charmander em Pikachu simplesmente porque ambos podem apresentar locomoção bípede.

Não aplicar animações de Bulbasaur em Eevee apenas porque ambos são quadrúpedes.

Utilizar retargeting somente quando houver compatibilidade comprovada.

Registrar toda animação adaptada.

## FASE AUX-14.08.08 — Integridade do esqueleto

Investigar:

- Ossos ausentes.
- Tracks apontando para objetos incorretos.
- Rotações inválidas.
- Escalas negativas.
- Transformações duplicadas.
- Skeleton binding incorreto.
- Esqueletos compartilhados indevidamente.

Garantir animações independentes entre instâncias.

Testar pelo menos dois Pikachu simultaneamente executando ações diferentes.

Utilizar clonagem adequada dos modelos animados.

Não compartilhar estados mutáveis de animação entre entidades.

## FASE AUX-14.08.09 — Root motion e orientação

Separar:

- Transformação física da entidade.
- Transformação visual.
- Transformação de normalização do modelo.
- Rotação de orientação.
- Transformações do esqueleto.
- Root motion.

Investigar rotações indevidas no eixo X ou Z.

Garantir que a orientação horizontal do personagem não altere incorretamente sua inclinação corporal.

Não aplicar a mesma correção de orientação duas vezes.

A física deverá permanecer como autoridade sobre o deslocamento.

Não permitir que uma animação desloque o modelo independentemente do collider.

---

# ETAPA D — TRANSIÇÕES E MOVIMENTAÇÃO

## FASE AUX-14.08.10 — Animation State Machine anatômica

Evoluir a máquina de estados existente.

A seleção de animações deverá considerar:

- Espécie.
- Forma.
- Anatomia.
- Postura atual.
- Velocidade física efetiva.
- Direção.
- Estado de combate.
- Estado de locomoção.
- Contato com o terreno.
- Clipes disponíveis.

Não criar uma máquina de estados completamente independente para cada Pokémon.

Compartilhar infraestrutura e utilizar perfis específicos orientados a dados.

## FASE AUX-14.08.11 — Transições entre posturas

Implementar transições apropriadas quando necessárias.

Exemplos:

- Standing → Walk.
- Standing → QuadrupedalRun.
- QuadrupedalRun → Standing.
- Walk → Dodge.
- Run → Attack.
- Attack → Recovery.
- Recovery → Idle.
- Grounded → Airborne.
- Airborne → Landing.

Não combinar indiscriminadamente animações com posturas incompatíveis.

Investigar necessidade de clipes intermediários.

Quando uma transição não possuir clipe específico, avaliar alternativas suaves e compatíveis.

Evitar deformações, torções ou movimentos bruscos durante crossfade.

## FASE AUX-14.08.12 — Locomotion Speed Matching

Sincronizar a reprodução das animações com a velocidade física real.

Configurar por espécie e clipe:

- Velocidade de referência.
- Cadência.
- Limite mínimo.
- Limite máximo.
- Threshold de caminhada.
- Threshold de corrida.
- Histerese.
- Tempo de transição.

Evitar:

- Patinação.
- Pokémon andando sem sair do lugar.
- Deslocamento com Idle.
- Movimentos acelerados artificialmente.
- Trocas constantes entre caminhada e corrida.

Quando o Pokémon estiver bloqueado, adaptar a animação à ausência de deslocamento.

## FASE AUX-14.08.13 — Esquivas específicas

Revisar as animações de Dodge.

Cada espécie deverá utilizar uma esquiva compatível com sua anatomia.

Avaliar:

- Saltos laterais.
- Deslocamentos rápidos.
- Investidas.
- Recuos.
- Movimentos aéreos.
- Movimentos aquáticos.
- Esquivas serpentinas.

Não aplicar uma cambalhota universal.

Sincronizar a animação com a duração e o deslocamento físico da esquiva.

Preservar as regras existentes de invulnerabilidade e recuperação.

---

# ETAPA E — CONTATO COM O TERRENO

## FASE AUX-14.08.14 — Anatomical Ground Contact

Definir pontos de contato específicos.

Exemplos:

- Bípedes: pés.
- Quadrúpedes: patas dianteiras e traseiras.
- Serpentinos: regiões de apoio do corpo.
- Larvais: segmentos inferiores.
- Flutuantes: altura relativa ao terreno.
- Aquáticos: profundidade relativa à superfície da água.

Não aplicar o mesmo cálculo de ground contact a todas as espécies.

Não utilizar o bounding box animado como única referência de altura.

## FASE AUX-14.08.15 — Foot IK e correções procedurais

Auditar qualquer implementação existente de inverse kinematics.

Verificar se o Pikachu está sendo afetado por regras desenvolvidas para outros esqueletos.

Desativar correções incompatíveis por perfil.

Avaliar Foot IK somente quando houver:

- Identificação correta dos ossos.
- Cadeias anatômicas válidas.
- Limites articulares.
- Pontos de contato confiáveis.

Não forçar patas dianteiras e traseiras ao terreno durante uma animação bípede.

Não introduzir IK apenas para mascarar clipes incorretos.

## FASE AUX-14.08.16 — Rampas e inclinações

Revisar alinhamento dos modelos em:

- Terreno plano.
- Rampas.
- Escadas.
- Pontes.
- Superfícies irregulares.

Não alinhar indiscriminadamente todo o corpo à normal do terreno.

Separar inclinação ambiental de postura corporal.

Preservar limites apropriados para cada anatomia.

Integrar às melhorias de terreno dos AUX-15.1 e AUX-15.2.

---

# ETAPA F — FALLBACKS E COBERTURA

## FASE AUX-14.08.17 — Política de fallback anatômico

Estabelecer a seguinte prioridade:

1. Clipe original da espécie e forma.
2. Variante original compatível da mesma espécie.
3. Adaptação validada para o mesmo esqueleto.
4. Animação própria ou procedural anatomicamente apropriada.
5. Fallback seguro e explicitamente identificado.

Nunca utilizar silenciosamente uma animação de outra espécie incompatível.

Quando uma animação estiver indisponível, registrar a limitação.

Não classificar fallbacks provisórios como animações finalizadas.

## FASE AUX-14.08.18 — Auditoria global dos Pokémon

Após corrigir Pikachu, revisar os modelos já provisionados.

Priorizar:

- Pikachu.
- Raichu.
- Bulbasaur.
- Ivysaur.
- Venusaur.
- Charmander.
- Charmeleon.
- Charizard.
- Squirtle.
- Wartortle.
- Blastoise.
- Eevee.
- Evoluções do Eevee.
- Oddish.
- Caterpie.
- Weedle.
- Zubat.
- Pidgey.
- Gastly.
- Geodude.
- Ekans.
- Magikarp.
- Psyduck.

Diferenciar espécies disponíveis de espécies ainda não provisionadas.

Gerar uma matriz contendo:

- Espécie.
- Forma.
- Perfil anatômico.
- Posturas.
- Esqueleto.
- Clipes originais.
- Clipes adaptados.
- Clipes ausentes.
- Fallbacks.
- Ground contact.
- Estado de validação.

## FASE AUX-14.08.19 — Evoluções

Garantir que uma evolução possa modificar:

- Modelo.
- Esqueleto.
- Anatomia.
- Postura.
- Perfil de locomoção.
- Collider.
- Animações.
- Pontos de contato.
- Attachments.
- Pontos de emissão.

Não preservar o perfil anatômico antigo indevidamente.

Liberar corretamente o AnimationMixer e os recursos exclusivos do modelo anterior.

---

# ETAPA G — FERRAMENTAS E DIAGNÓSTICO

## FASE AUX-14.08.20 — Anatomical Animation Inspector

Aprimorar o Animation Studio existente.

Disponibilizar:

- Espécie.
- Forma.
- Anatomia.
- Postura atual.
- Estado físico.
- Estado de animação.
- Nome do clipe.
- Origem do clipe.
- Esqueleto.
- Hierarquia de ossos.
- Tracks.
- Root motion.
- Peso de blending.
- Playback speed.
- Pontos de contato.
- Correções procedurais.
- Fallback ativo.
- Motivo da última transição.

Permitir:

- Visualizar o esqueleto.
- Reproduzir clipes individualmente.
- Comparar modelo original e processado.
- Pausar.
- Avançar por frame.
- Utilizar câmera lenta.
- Desativar temporariamente blending.
- Desativar temporariamente IK.
- Inspecionar colisores.

Disponibilizar exclusivamente no Developer Mode.

Não adicionar informações técnicas à HUD normal.

---

# ETAPA H — TESTES E REGRESSÃO

## FASE AUX-14.08.21 — Validação obrigatória do Pikachu

Executar pelo menu normal uma sessão contendo:

1. Seleção de Pikachu.
2. Idle prolongado.
3. Caminhada lenta.
4. Corrida.
5. Parada.
6. Mudança de direção.
7. Movimento em 360 graus.
8. Colisão com obstáculo.
9. Esquiva.
10. Quick Attack.
11. Thunder Shock, quando equipado.
12. Recebimento de dano.
13. Recuperação.
14. Subida de rampa.
15. Travessia de ponte.
16. Movimentação por webcam.
17. Evolução para Raichu em cenário controlado.

Validar a postura durante cada ação.

Não utilizar apenas o Model Viewer como evidência.

## FASE AUX-14.08.22 — Testes automatizados

Implementar testes para:

- Resolução dos perfis anatômicos.
- Seleção de clipes.
- Compatibilidade de esqueletos.
- Transições.
- Root motion.
- Orientação.
- Ground contact.
- Velocidade.
- Esquivas.
- Evoluções.
- Independência entre instâncias.
- Políticas de fallback.

Utilizar Vitest e Playwright.

Testar casos de animações ausentes e incompatíveis.

Não utilizar mocks como evidência definitiva de qualidade visual.

## FASE AUX-14.08.23 — Evidências visuais

Produzir comparações antes e depois.

Registrar:

- Pikachu parado.
- Pikachu caminhando.
- Pikachu correndo.
- Pikachu esquivando.
- Pikachu atacando.
- Transições de postura.
- Esqueleto.
- Ground contact.
- Outros perfis anatômicos.

Utilizar gravações ou sequências de frames.

Screenshots isolados não são suficientes para validar animações.

Salvar em:

`docs/reports/assets/aux-14.08/`

Não incluir imagens pessoais da webcam.

---

# ETAPA I — ARQUITETURA E DOCUMENTAÇÃO

## FASE AUX-14.08.24 — Organização do código

Preservar as convenções do AUX-30.

Avaliar arquivos especializados como:

- pokemon-anatomy.model.ts
- animation-posture.model.ts
- anatomical-profile.model.ts
- animation-compatibility.model.ts
- anatomy-registry.ts
- animation-profile.registry.ts
- animation-transition.policy.ts
- animation-fallback.policy.ts
- skeletal-compatibility.validator.ts
- ground-contact.strategy.ts
- root-motion.util.ts

Adaptar à organização existente.

Não criar módulos duplicados.

Manter Angular feature-based, Signals e Zoneless.

Manter interfaces e tipos em arquivos `.model.ts`.

Separar constantes, configurações e funções auxiliares quando necessário.

Manter HTML e SCSS fora dos arquivos TypeScript.

## FASE AUX-14.08.25 — Relatórios obrigatórios

Produzir:

- AUX-14.08-root-cause-analysis.md
- AUX-14.08-pikachu-animation-report.md
- AUX-14.08-anatomical-profile-report.md
- AUX-14.08-skeleton-validation.md
- AUX-14.08-animation-coverage.md
- AUX-14.08-posture-transition-report.md
- AUX-14.08-ground-contact-report.md
- AUX-14.08-fallback-audit.md
- AUX-14.08-regression-report.md
- AUX-14.08-final-report.md

Salvar em `docs/reports/`.

Atualizar SPECs, ADRs, AGENTS.md e regras em `.agents`.

---

# Critérios obrigatórios de aceite

- A causa do problema do Pikachu foi identificada.
- Os clipes originais foram inspecionados.
- A postura corporal corresponde à ação executada.
- Não existem deformações indevidas.
- Animações incompatíveis não são utilizadas silenciosamente.
- A engine suporta múltiplas posturas por espécie.
- Idle corresponde ao estado real.
- Walk e Run correspondem à velocidade física.
- Esquivas possuem animação coerente.
- O contato com o terreno permanece correto.
- As transições não deformam os modelos.
- Os esqueletos são independentes por instância.
- Evoluções atualizam os perfis anatômicos.
- Outros Pokémon foram auditados.
- A webcam permanece funcional.
- Combate, física e progressão permanecem funcionais.
- Existem evidências animadas do gameplay real.
- Testes e relatórios estão disponíveis.

# Instrução final

Não corrigir o Pikachu apenas adicionando uma rotação manual ao modelo.

Não resolver o problema através de um ajuste arbitrário de altura.

Não aplicar animações genéricas a todos os Pokémon.

Não classificar todas as espécies exclusivamente como bípedes ou quadrúpedes.

Não recriar a Animation Engine sem necessidade.

Investigar o modelo original, o pipeline de processamento, o esqueleto, os clipes, as transformações, a seleção de animações e as correções procedurais.

Corrigir a causa raiz.

Utilizar prioritariamente as animações originais provenientes da Pokémon 3D API.

Implementar perfis anatômicos específicos e permitir múltiplas posturas quando apropriado.

Validar a correção durante o gameplay real.

O objetivo é garantir que cada Pokémon possua movimentação, postura, esquiva, ataques e transições naturais, respeitando sua anatomia e características individuais.
