# AUX-08 — PokéMotion: Pokémon Battle VFX Overhaul

**Dependência:** AUX-07 consolidado e handoff disponível. **Prioridade:** P0 para regressões de captura/combate, P1 para efeitos e animações. **Plataforma prioritária:** Web (Chrome/Edge no Windows); preservar compatibilidade Desktop.

## 1. Missão

Elevar o combate em tempo real do PokéMotion com efeitos animados que lembrem a linguagem de Pokémon Mystery Dungeon, reaproveitando bibliotecas/pacotes de arte e referências específicas de Pokémon quando possível. Integrar sprites PMDCollab, efeitos de preparação, projéteis, golpes direcionais, impactos, estados e áudio às habilidades reais. Não reimplementar o jogo, não substituir Phaser, não transformar combate em turnos. Preservar os cenários, escala, profundidade, controle por webcam e otimizações consolidadas no AUX-07 e AUX-04. O jogador deve conseguir mover com uma mão, atacar com outra e ver o efeito correto sem congelamento da captura.

## 2. Gate de entrada e auditoria (AUX-08.00)

Leia AGENTS.md, .agents, SPECs, ADRs, EXP e AUX-01–07, relatórios e handoff AUX-07. Verifique git status, scripts, versões instaladas, lockfiles. Preserve mudanças locais. Mantenha Angular feature-based, Signals/zoneless, TS/HTML/SCSS separados, modelos em .model.ts, engines independentes, Rust modular, PT-BR/EN, Vitest, Playwright, lint/format e SDD.

Confirme contratos de escala/unidade lógica, coordenadas de mundo/tela, camadas, posição dos pés, pontos de emissão, câmera, eventos de combate, preload e baseline. Não avance sobre falhas P0/P1 de captura, combate, licença ou build; corrija primeiro. Se uma validação física estiver pendente mas o restante demonstrar viabilidade, execute apenas passos independentes e mantenha gate final pendente.

Inventarie efeitos, definições em `content/moves`, VFX Registry, Animation Registry, tools, atlases, manifests, fontes, HUD, Move Dex, VFX Studio, Gesture Lab, áudio, projéteis e logs. Classifique cada ataque como completo, efeito genérico, sem VFX, sem animação, sem dano, sem integração, inválido ou pendente de hardware. Identifique custos do primeiro uso e do uso repetido. Baseline antes de modificar, com captura sem ataque, ataque por teclado com webcam ligada e gesto simulado/real quando possível. Registre métricas independentes de captura, preview, inferência e jogo.

## 3. Recuperar recursos dos projetos anteriores (AUX-08.01)

Antes de importar novas bibliotecas, verifique se PokeExpedition está acessível como repositório irmão autorizado ou caminho explicitamente fornecido; outros projetos apenas se acessíveis e relevantes. Faça auditoria somente leitura de package.json, lockfiles, assets, manifests, ferramentas, histórico e relatórios; procure fontes de efeitos, sprites de ataque, particles, VFX e referências a PokeBonk, Pokémon Showdown, PMDCollab e outros packs. Não varrer arquivos pessoais nem alterar o outro repositório. Não afirmar que determinada lib foi usada sem evidência. Se inacessível, registrar e seguir com fontes públicas. Reutilizar apenas código/assets cuja licença e compatibilidade permitam; não copiar engine de renderização Three.js para Phaser. Não baixar assets diretamente do PokeBonk nem extrair seus bundles; usar como referência visual, salvo autorização explícita.

## 4. Fontes e política de escolha (AUX-08.02)

Verifique as fontes primárias e as versões reais antes de provisionar:

- PMDCollab: https://github.com/PMDCollab/SpriteCollab — fonte das animações corporais e retratos; preservar metadados, créditos e restrições. Não presumir animação específica para cada golpe.
- Mystery Dungeon Attack Effects: https://www.spriters-resource.com/ds_dsi/pokemonmysterydungeonexplorersofsky/asset/85692/ — referência principal para linguagem visual, timing, silhuetas e composição. São recursos do jogo original; não provisionar/distribuir sem autorização aplicável documentada. Estudar e criar equivalentes originais quando não autorizados.
- SkyTemple: https://wiki.skytemple.org/index.php/Animation_ID — referência de categorias de animação de PMD, não presumir equivalência integral com SpriteCollab.
- Pokémon Showdown Client: https://github.com/smogon/pokemon-showdown-client e https://github.com/smogon/pokemon-showdown-client/blob/master/play.pokemonshowdown.com/src/battle-animations-moves.ts — estudar composição/timing das habilidades. O cliente tem condições próprias, distintas do servidor e dos sprites; não importar código/arte sem licença compatível e permissões necessárias. Não instalar o cliente inteiro; adaptar conceitos ao top-down real time.
- Pokémon Essentials / Gen 9 Move Animation Project: https://www.eeveeexpo.com/resources/1480/ e Elite Battle DX https://eeveeexpo.com/resources/1831/ — referências opcionais e potenciais fontes somente quando licença de código e de cada recurso for compatível. Não exigir RPG Maker nem rodar engine paralela.
- PixelFX: https://github.com/patch-gg/pixelfx e https://github.com/patch-gg/pixelfx/blob/main/skills/pixelfx/SKILL.md — código MIT (verificar NOTICE e exceções), exportação offline de spritesheets/JSON. Preferir ferramenta de build/provisionamento, não geração por frame durante combate. Confirmar requisitos reais da CLI, browser headless e dependências. Exemplo documentado upstream: `node tools/render.mjs ice/frost-nova --sheet`; não presumir que IDs locais correspondam aos upstream.
- PVFX Foundry: https://nerijs.itch.io/pvfx-foundry — biblioteca declarada CC0; importar versão autorizada, atlas/sheets, manifests, pivôs, duração dos frames e variantes. Priorizar estilo pixel art nítido e legível em escala PMD; não misturar efeitos lit e strict de forma inconsistente.
- Complementos apenas se necessários: Foozle https://foozlecc.itch.io/pixel-magic-sprite-effects e OpenGameArt https://opengameart.org/content/pixel-art-spells; verificar licença da versão real.

Prioridade artística: referência PMD específica → pacote autorizado que melhor represente a habilidade → composição original usando PixelFX/PVFX → geração própria para lacunas. Prioridade de uso efetivo: somente assets autorizados/compatíveis. Não tratar CC0/MIT de terceiros como autorização para distribuir Pokémon. Não comprar pacotes, contornar paywalls, baixar ROMs ou reupar fontes restritas. Registre por arquivo/efeito autor, URL, licença, versão/commit, checksum, transformação, permissão de distribuição e status. Separe perfil local de estudo de distribuição pública; quando incerto, excluir recurso da distribuição e usar alternativa original licenciada. Preserve créditos.

## 5. Importador e normalização (AUX-08.03–04)

Consolide VFX Engine, asset-engine e tools existentes. Crie adaptadores por fonte/formato (PixelFX exporter, PVFX manifest, sheets grid, atlas empacotado, importação local autorizada). Não criar uma engine para cada pacote. Fixar versões, hashes, cache, saída determinística, validação de caminhos e limites de extração. Se aquisição itch.io exigir interação, permitir arquivo local obtido oficialmente e documentar procedimento; nenhuma requisição externa durante gameplay. Scripts sugeridos, adaptáveis: `vfx:import`, `vfx:generate`, `vfx:build`, `vfx:validate`, `vfx:preview`, `vfx:coverage`. Não gerar todos os efeitos de um pack se apenas parte for usada.

Manifest normalizado com ID local estável, ID upstream, fonte, versão, asset, frame rectangles, frame durations, unidade temporal, fps quando uniforme, trim offsets, pivot, dimensões nativas, escala, loop, categoria, direção, blend, âncora, camada, bounding visual, licença, hash, variantes e fallback. Preservar transparência e pixel edges; não cortar frames, misturar durações, redimensionar arbitrariamente ou aplicar suavização. Teste atlas trimado e grid, frames irregulares, pivôs, espelhamento e rotação. Evite converter tudo para uma resolução única sem avaliar escala/qualidade. Se necessário, normalizar densidade de pixels e reduzir paleta de modo não destrutivo; guardar origem e transformação.

Exemplo de contrato conceitual, adaptar aos schemas do AUX-06, sem inventar IDs upstream:

```json
{
  "schemaVersion": 1,
  "moveId": "vine-whip",
  "visual": {
    "actorAnimation": "attack",
    "cast": {"effectId": "local.grass.charge", "anchor": "actor-emitter"},
    "execution": {"effectId": "local.grass.vine-whip", "anchor": "actor-emitter", "directional": true},
    "impact": {"effectId": "local.grass.leaf-impact", "anchor": "impact-position"}
  }
}
```

Esses IDs são exemplos; devem ser resolvidos para recursos reais. A definição de habilidade mantém autoridade de dano, alcance e cooldown; VFX não cria hitbox nem altera regra de combate. Use a mesma definição no Move Dex, HUD, VFX Studio e jogo.

## 6. Animation Engine e timing (AUX-08.05)

Revisar o `AnimData.xml` e spritesheets reais de cada espécie usada: dimensões, durações por frame, índices, direções, aliases, offsets, sombras e pontos de emissão disponíveis. Não assumir unidade temporal sem verificar formato. Reutilizar Animation Registry e registrar definições uma vez por espécie/forma; estado de playback por instância. Corrigir direção, tremulação, offsets e sombras, incluindo selvagens. Idle/Walk conforme deslocamento efetivo; Attack/Hurt/Dodge/Faint com prioridades e transições explícitas. Não reiniciar animação no update nem usar Walk como fallback universal. Fallback documentado e inspecionado para cada caso.

Combat Engine é autoridade da timeline lógica: comando, windup, execução, projétil/hitbox, impacto, recuperação, cooldown. A renderização consome eventos com attackInstanceId/correlationId e timestamps da simulação. Não aplicar dano via callback visual; alteração de FPS, qualidade ou animação indisponível não altera dano. Cada impacto deve ser idempotente conforme a regra da habilidade. Projéteis visuais seguem posição lógica; VFX de impacto nasce no ponto real da colisão. Efeitos persistentes acompanham o status lógico e terminam com ele. Tratar interrupção, derrota, pausa, troca de mapa, alvo removido, cena destruída e timeout. Não deixar partículas, tweens ou listeners órfãos.

## 7. Vertical slice — Bulbasaur (AUX-08.06)

Antes da expansão, implemente e valide Tackle e Vine Whip na rota real do mapa aprimorado pelo AUX-07. Tackle: preparação/ataque PMD, investida conforme regra lógica, rastro curto, impacto e poeira, reação de dano. Vine Whip: dois cipós estilizados ou composição autorizada equivalente, extensão/retração direcional, folhas e impacto sincronizado; não usar raio/círculo genérico. Teste contra alvo estático e Pokémon selvagem em oito direções, em movimento, em frente/atrás de árvores, em borda de terreno e após mudança de zoom. Em seguida implementar Razor Leaf (folhas projetadas e impacto) e Leech Seed (semente, vínculo/pulsos, encerramento). Se a habilidade lógica estiver incompleta, corrigir antes de declarar VFX concluído.

Gate vertical: gesto confirmado → um comando → ataque aceito → animação → efeito → impacto lógico → HP reduzido uma vez conforme regras → recuperação. Validar miss, bloqueio por terreno, alvo fora de alcance, imunidade e cooldown. A captura e inferência devem continuar durante toda a sequência; ataque não pode aguardar final de efeito para liberar o pipeline de câmera.

## 8. Cobertura de habilidades (AUX-08.07–09)

Preserve definições do AUX-06 e priorize as habilidades efetivamente equipadas. Implemente efeitos específicos para as 20 slots de habilidades iniciais propostos (17 nomes distintos nesta lista, devido às repetições entre espécies; deduplicar por ID real, sem contar duplicações como cobertura):

| Pokémon | Habilidades e direção visual |
|---|---|
| Bulbasaur | Tackle: investida/impacto; Vine Whip: cipós; Razor Leaf: folhas rotativas; Leech Seed: semente e pulsos |
| Charmander | Scratch: riscos de corte; Ember: projétil de fogo/brasas; Flamethrower: fluxo direcional de chamas; Fire Spin: vórtice persistente |
| Squirtle | Tackle: impacto físico; Water Gun: jato/respingos; Bubble: bolhas/estouro; Water Pulse: pulso/onda e impacto |
| Pikachu | Quick Attack: rastro de velocidade; Thunder Shock: arco curto; Thunderbolt: descarga ramificada; Electro Ball: esfera e centelhas |
| Eevee | Tackle; Quick Attack; Swift: estrelas em trajetória lógica; Sand Attack: poeira/indicador de redução de precisão |

Cobrir ataques de selvagens efetivamente utilizados: String Shot, Poison Sting, Gust, Bite, Absorb, Acid, Wrap, Peck, Fury Attack, Stun Spore, Rock Throw, Supersonic, Lick, Night Shade e demais encontrados no registry. Não criar efeitos sem consumidores. Se uma espécie utiliza habilidade não implementada, entregar comportamento mínimo integrado ou reportar bloqueio, sem atribuir falsamente dano. Reusar componentes de corte, projétil, energia, aura, impacto, cone, área, rastro, cura e status com variações que mantenham identidade. Cobertura das 18 categorias elementais: normal, fogo, água, elétrico, grama, gelo, lutador, veneno, terra, voador, psíquico, inseto, pedra, fantasma, dragão, sombrio, aço e fada. Para categorias ainda sem habilidades no jogo, fornecer pelo menos um efeito-base validado em laboratório (quando autorizado/disponível); marcar como biblioteca pronta, não ataque jogável. Não implementar centenas de golpes nem prometer cobertura de todos os Pokémon.

## 9. Direção, camadas, reação e áudio (AUX-08.10)

Utilize o handoff AUX-07: unidade de mundo, escalas por mapa, câmera, feet anchor, emitter, target/impact position e Y-sort. Orientar ataque em oito direções ou direção contínua conforme estratégia, sem confundir rotação de sprite com vetor de simulação. Teste ataque frente/atrás de árvores, sobre pontes, margens e cavernas; evitar efeitos em coordenadas de viewport ou atravessando paredes visualmente quando bloqueados logicamente. Defina camadas de chão, atores, efeito alto, partículas e HUD; preserve telegraphs e legibilidade. Efeito deve representar alcance/área lógica sem criar falsas zonas de dano. Não estender visual de ataque além da colisão de modo enganoso.

Adicione reação de Hurt/Faint, números de dano, crítico, resistência, imunidade, status, cura, ganho de experiência e sinais antecipados de ataque inimigo. Utilize áudio original/licenciado, pré-carregado, sincronizado por evento, com controle de volume e prevenção de duplicação. Respeitar desbloqueio de áudio no navegador. Não importar OST ou sons oficiais sem autorização. Presets baixo/médio/alto e opções de reduzir flashes, tremor, partículas e rastros; mesmo no baixo os ataques devem permanecer distinguíveis e avisos de perigo visíveis. Nenhum preset altera simulação.

## 10. Gestos, manual e ferramentas (AUX-08.11)

Reutilizar Gesture Registry, manual F1, Gesture Lab, Move Dex e VFX Studio. Punho = ataque básico, palma = habilidade equipada, dois dedos = esquiva, pinça = interação, apontamento = alvo, confirma/cancela conforme perfil, gestos dinâmicos somente se validados. Respeitar mapeamentos personalizados, modo uma mão, teclado e híbrido; manual deve refletir bindings ativos. Não presumir que Z monocular mede avanço real; oferecer alternativa confiável. Diferenciar gesto candidato, confirmado, comando aceito/rejeitado e cooldown. Uma ativação válida deve gerar um ataque salvo repetição explicitamente configurada. Rearme após liberação, perda de mão limpa comandos obsoletos, sem disparos na retomada. Abrir manual/pausa bloqueia comandos de combate, exige neutro no retorno.

Move Dex deve reproduzir ataque real em ambiente isolado com alvo, animação e efeito; VFX Studio inspeciona fonte/autor/atlas/frame/pivot/escala/loop/camadas, trajetória e hitbox, com preview e troca de direção. Reutilize Animation Studio para comparar transições. Não modificar save normal em laboratório. Gere previews/GIFs ou sequências de frames para habilidades realmente implementadas, sem imagens pessoais. Implemente uma matriz de cobertura espécie × golpe × animação × cast/execution/impact × licença × teste × status.

## 11. Performance e prevenção de regressões (AUX-08.12)

Geração PixelFX, conversão PVFX e criação de atlas apenas em build/provisionamento ou ferramenta de desenvolvimento explícita, nunca no caminho crítico de ataque. Pré-carregar os efeitos e animações necessários à região/equipe antes do combate; warm-up quando medição justificar, sem dano/recompensa. Não executar HTTP, gerar texturas, parsear grandes JSONs, inicializar modelos, abrir streams ou aguardar áudio no callback de gesto. Mantenha captura e inferência independentes, Vision Worker quando suportado e comprovado, no máximo uma inferência ativa, fila limitada ao frame recente e descarte/liberação corretos. Não reintroduzir loops duplicados ou `await` da conclusão do ataque no processamento visual.

Audite custo de partículas, Graphics, tweens, draw calls, overdraw, blending, texturas, garbage collection, logs, updates de Signals e timers. Pooling quando útil, limites por preset, culling de efeitos visuais seguros, referências de texturas e limpeza ao pausar/trocar mapa. Sem alterar duração lógica dos ataques por redução gráfica.

Benchmarks comparáveis ao AUX-04 e AUX-07: jogo sem câmera; câmera sem combate; ataques por teclado com câmera; ataques por gesto; 10 e 25 Pokémon (50/100 como stress opcional); primeiro uso e repetição de cada efeito; combate prolongado de pelo menos 5 minutos. Fixar seed, região, versão, navegador, hardware e configuração. Medir FPS, frame time P50/P95/P99, inferências/s, idade do último resultado, frames descartados, long tasks, latência reconhecimento→comando, instâncias de ataque, VFX ativos, recursos e memória quando disponível. Metas iniciais: 0 ataques duplicados por gesto mantido; 0 filas crescentes; nenhuma interrupção prolongada de captura/inferência causada por ataque; P95 reconhecimento→consumo até 100 ms quando viável; evitar regressão >10% de P95 no cenário equivalente ou justificar/corrigir e documentar gate. 60 FPS quando suportado, não promessa para todo hardware. Não reduzir funcionalidade nem mascarar métricas.

## 12. Testes, validação manual e entrega (AUX-08.13–14)

Testes Vitest: importadores, schemas, frame holds, trim/pivot, direções, transforms, registries, licenças/manifests, timeline, cancelamento, deduplicação, dano, status, colisão, sincronização, pooling e limpeza. Testar diferentes FPS e fixed timestep, dano invariável entre presets. E2E Playwright na rota real: escolher Bulbasaur, atacar alvo, verificar HP, efeitos, derrota/XP, caminhar durante ataque, abrir manual, usar nova habilidade, trocar mapa, repetir. Simular vídeo/landmarks apenas nos testes, incluindo fluxo completo de gesto→efeito→impacto e contadores de captura/inferência avançando durante o ataque. Inspecionar visualmente os previews e screenshots; não confundir carregamento de PNG com validação estética. Testar build Web de produção, offline após provisionamento, e desktop se ambiente permitir.

Roteiro físico: 10 punhos e 10 palmas com liberação; movimentação com mão oposta; esquiva e troca de alvo; observar inimigos atacando; usar Vine Whip perto de árvore/ponte; repetir em outro bioma; testar perda de mão/retomada; alternar presets; combate prolongado. Exportar diagnóstico sem imagens pessoais. Se hardware indisponível, declarar pendência física, não sucesso definitivo.

Documentação em `docs/reports/`: AUX-08-baseline, prior-project-asset-audit, source-license-inventory, vfx-importer-report, animation-coverage, move-vfx-coverage-matrix, visual-validation, timing-and-collision, gesture-combat-regression, performance-comparison, manual-webcam-validation, final-report. Atualizar SPECs, ADRs, AGENTS.md, .agents, README, ROADMAP, CHANGELOG. Documentar como adicionar efeito/ataque, scripts, formatos, versões, hashes, créditos, fallbacks e origem. Limpar geradores antigos/recursos duplicados apenas após provar ausência de consumidores estáticos/dinâmicos, testes e referências; não apagar saves ou dados únicos. Não remover funcionalidades válidas.

**Gate final:** todos os ataques equipados e selvagens ativos possuem VFX/anim coerentes ou pendência explícita que bloqueie conclusão; Tackle e Vine Whip e demais habilidades iniciais funcionais com identidade visual, impactos alinhados, dano correto; gestos/manual sincronizados; cenário AUX-07 preservado; Web build e regressões aprovados; sem travamentos comprovados em cenários testados; licenças rastreáveis; webcam física validada ou marcada pendente. Cobertura de biblioteca não equivale a cobertura jogável. Apresente GO/NO-GO com evidências, métricas anteriores/posteriores e matriz por requisito. Implemente efetivamente e corrija, não entregue somente documentação. Não declarar sucesso de hardware, distribuição ou autorização que não foi verificado.
