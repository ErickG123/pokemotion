# AUX-14 — PokéMotion 3D: Pokémon 3D Asset & Animation Engine

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-13 e complemento API; catálogo e animação confiáveis.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Consolidar o pipeline de modelos reais da Pokémon 3D API, com identificação de formas e clipes, anatomia, contato físico e qualidade visual verificáveis. O modelo deve funcionar no jogo e não apenas no viewer.

## Fases de implementação
### 14.01 — Inventário e resolução de identidade
Audite manifests e GLB efetivamente carregados. Resolva species ID, pokemon ID, form ID, variantes regionais/shiny e URLs conforme o contrato real da API. Não use nome aproximado como chave definitiva. Valide os cinco iniciais, cadeias evolutivas e todas as espécies usadas em encontros. Registre modelo, hash, rig, clipes, materiais, dimensões, origem e consumidores. Importe incrementalmente as lacunas autorizadas; evite descarregar o catálogo inteiro. Preserve arquivos brutos e gere manifest versionado.
### 14.02 — Normalização geométrica e materiais
Implemente normalizador offline para escala, eixo frontal, pivô, unidades, transformações negativas e bounding box de pose de referência. Use tamanho relativo coerente, não torne todos os Pokémon do mesmo tamanho. Separe pivot visual e collider; não recentralize bounding box animada a cada frame. Valide color space, alpha, texturas embutidas, UV, normal e double-sided por material. Compare modelo original/processado; não perca skin weights, morph targets ou clipes na otimização. Mantenha overrides por espécie/forma com justificativa.
### 14.03 — Anatomia e attachments
Crie perfis ortogonais de anatomia (bípede, quadrúpede, alado, serpentino, aquático etc.) e capacidades de locomoção. Identifique ossos por hierarquia, nomes e pose; registre confiança e permita override. Defina sockets semânticos de boca, cabeça, patas, cauda, asas, centro, pés e bulbo; fallback local explícito. Visualize sockets na pose e em movimento. Não derive capacidades exclusivamente do tipo Pokémon.
### 14.04 — Máquina de animação
Reutilize AnimationMixer, SkeletonUtils e clipes reais. Resolva Idle, Walk, Run, PhysicalAttack, SpecialAttack, Charge, Hurt, Faint, Dodge, Sleep, Fly, Swim, Jump, Eat, Celebrate quando existentes. Defina prioridades, crossfade, interrupções, tempo de recuperação, loop e retomada. Cada instância tem mixer/esqueleto independente; compartilhe somente recursos imutáveis. Resolva root motion: extraia ou neutralize deslocamento que conflite com a autoridade física. Sincronize velocidade de passada com deslocamento sem aceleração visual exagerada.
### 14.05 — Retargeting e animações secundárias
Teste retargetClip somente em rigs compatíveis, com mapeamento e rest pose documentados. Rejeite deformações, inversões e perda de contato dos pés. Não transfira animações humanas para quadrúpedes indiscriminadamente. Para lacunas, use clipes próprios simples, procedurais com limites de articulação ou fallback semântico claramente identificado. Adicione respiração/cauda/asas apenas se não conflitar com clipes; não modifique esqueleto compartilhado. Avalie IK de pés como melhoria opcional com benchmark, não requisito de dependência adicional.
### 14.06 — Viewer e runtime
Aprimore Model Inspector para exibir nomes reais dos clipes, rig, sockets, collider, escala, eixo e origem; preview com pausa, frame e troca de animação. Gere thumbnails offline ou por render compartilhado. No gameplay, valide duplicatas da mesma espécie animando independentemente, mudança de forma e evolução sem perder estado. Carregue próximo modelo antes da troca e libere recursos antigos com referências contadas.

## Testes e critérios de aceite
- Teste GLB inválido, modelo ausente, mapping ambíguo, clipe ausente, rig incompatível, shiny/forma não disponível, instâncias independentes e troca repetida de espécie.
- Valide cinco iniciais, cinco selvagens distintos e pelo menos duas evoluções quando disponíveis; contabilize por espécie/forma e clipe, distinguindo real, adaptado, fallback e bloqueado.
- No mapa real, ande, corra, ataque, receba dano, derrote um inimigo e evolua; confira pés, sombra, sockets e ausência de teleportes. Capture sequência antes/depois e matriz de cobertura.
- Não marque GameplayReady se modelo/texturas/locomoção mínima/ataque/derrota não forem funcionais. Documente tolerância de contato em unidades do mundo e resultados. Handoff: manifest, convenção de eixos, perfis e contratos para física e VFX.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-14-final-report.md`, matriz de validação e `docs/reports/AUX-14-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
