# AUX-07 — PokéMotion: Environment & World Visual Overhaul

**Dependências:** EXP-00–19 e AUX-01–06, conforme estado real do repositório. **Prioridade:** P0 para regressões, P1 para a evolução visual. **Plataforma de validação prioritária:** Web (Chrome/Edge no Windows), preservando Tauri/Rust. **Próxima etapa:** AUX-08, somente após os gates definidos aqui.

## 1. Missão e escopo

Trabalhe no PokéMotion existente. Transforme os ambientes hoje predominantemente procedurais e geométricos em mapas pixel art de qualidade, próximos à linguagem visual de Pokémon Mystery Dungeon e dos RPGs Pokémon clássicos. Preserve os sprites PMDCollab, a movimentação em oito direções, a câmera, o controle pela webcam, combate em tempo real, IA, saves, missões, conteúdo e funcionalidades existentes. Não recrie o projeto nem migre para outra engine. O objetivo é trocar a produção da arte ambiental por um pipeline de tilesets de qualidade e manter a geração de layout por código.

Priorize PixelHole para o overworld; PMDM como referência técnica de importação/autotiling/dungeons; Mystery Dungeon como referência artística. Ninja Adventure não será a base visual desta fase. Use outras fontes somente para lacunas verificadas e após comparação visual, com licenças compatíveis. Não copie mapas completos de jogos oficiais. Não transforme o jogo em combate por turnos para seguir PMDM.

## 2. Protocolo obrigatório e baseline

Leia AGENTS.md, .agents, SPECs, ADRs, ROADMAP, CHANGELOG, prompts e relatórios EXP/AUX disponíveis. Inspecione git status, estrutura real, lockfiles e scripts. Preserve mudanças locais; não faça reset/clean destrutivo. Mantenha Angular feature-based, Signals e zoneless, TS/HTML/SCSS separados, tipos e interfaces em .model.ts, engines puras independentes da UI e Rust modular. Preserve PT-BR/EN, ESLint, Prettier, Husky, Vitest, Playwright e testes Rust aplicáveis. Não adicione dependências sem necessidade demonstrável.

- Inventarie mapas, tiles, geradores, atlas, manifests, animações, colisões, navegação, spawn, escalas, saves e consumidores de `content/worlds`, `assets` e `tools`. Identifique hardcodes, `.gitkeep`, placeholders e referências dinâmicas. Não presuma que AUX-06 foi concluído.
- Registre screenshots da rota real de exploração antes da alteração, no mínimo em 1366×768 e 1920×1080, com seed, zoom, região e Pokémon fixos. Não capture pessoas na webcam nas evidências.
- Meça FPS, frame time P50/P95/P99, inferência, idade de resultados, filas, draw calls quando disponíveis, memória quando mensurável e tempo de geração/carregamento. Compare com e sem câmera, com combate por teclado e com comandos simulados. Distinguir preview, captura, inferência e renderização.
- Se ainda existir congelamento no ataque ou erro crítico de animação/colisão, reproduza e corrija antes da expansão ou registre bloqueio real; não esconda falhas reduzindo funcionalidade. Use evidências reais, não números inventados.
- Defina SPEC rastreável AUX-07-Rxx e plano incremental. Produza baseline e matriz de requisitos antes de alterar a arquitetura.

## 3. Fontes, aquisição e licenças (AUX-07.01)

Inspecione fontes primárias, arquivos de licença e versão efetivamente disponível:

- PixelHole: https://pixelhole.itch.io/pixelholes-overworld-tileset — pacote inspirado no overworld Pokémon; versão gratuita tem menos tiles que a premium; permite uso pessoal/comercial, mas proíbe reupload/rebranding. Não assumir CC0, não republicar pacote bruto nem equivalentes extraíveis sem autorização. Verificar condições específicas de publicação de assets normalizados, especialmente builds Web e repositórios públicos; se incertas, manter provisionamento local privado ou usar substituto autorizado para distribuição.
- PMDM: https://github.com/Otaku17/pmdm e https://github.com/Otaku17/pmdm/blob/main/docs/ASSETS.md — estudar CLI de importação, separação lógica/render, atlas com 47 máscaras de vizinhança, células de dungeon de 24 px, variantes, e tilesheets de cidade de 16 px. Verificar licença de cada módulo antes de reutilizar código. Não instalar o kit como nova engine. Não assumir que os recursos de terceiros estão cobertos pela licença do código. A documentação consultada indica que a importação de paletas de animação de água ainda não é suportada; resolver essa lacuna no PokéMotion quando necessário.
- SkyTemple: https://wiki.skytemple.org/index.php/Dungeon_Tileset — estudar os formatos e distinguir blocos de 24×24 de subtiles de 8×8. Não exigir ROM nem extração de recursos protegidos.
- Mystery Dungeon: https://www.spriters-resource.com/ds_dsi/pokemonmysterydungeonexplorersofsky/ — referência visual. Recursos extraídos e sheets SilverDeoxys563 formatados para PMDM continuam sujeitos a direitos de terceiros. Somente importar recursos quando houver autorização aplicável documentada, sem presumir que uso não comercial basta. Não automatizar scraping indiscriminado ou downloads de ROMs.
- PMDCollab: https://github.com/PMDCollab/SpriteCollab — manter sprites atuais, créditos individuais e restrições aplicáveis. Não prometer autorização de distribuição da franquia.
- Tiled: https://www.mapeditor.org/ — ferramenta opcional de inspeção/importação/exportação; não exigir edição manual dos mapas.

Implemente um manifesto de fontes com ID, autor, URL, versão/commit, checksum, arquivo de licença, permissões, restrições de redistribuição, status de autorização, origem, transformações e destino. Separe código, assets brutos, cache local e assets de runtime. Preserve atribuições. Fixe versões e hashes. Não comprar a versão premium nem solicitar credenciais; se necessária, permita importação manual do arquivo oficialmente obtido e documente o bloqueio. Automatize aquisição somente por caminhos oficiais permitidos; caso o itch.io exija interação, ofereça comando de importação local idempotente. Não tornar download externo requisito de cada build ou gameplay. Faça fallback para arte original/licenciada, não para tiles extraídos sem permissão.

## 4. Pipeline de ambiente (AUX-07.02)

Reutilize asset-engine, registries e schemas do AUX-06. Crie adaptadores por formato, não loaders duplicados por mapa. Estrutura de referência (adaptar, sem diretórios vazios): `assets/environment/{tilesets,props,animated,atlases,manifests,licenses}`, fontes privadas ignoradas pelo Git quando necessário, `content/worlds/{maps,biomes,regions,generation-rules}`, ferramentas em `tools/environment-importer` ou equivalentes.

- Inspecione dimensões, margens, espaçamento, transparência, tiles vazios, variantes, atlas, anchors, footprint, colisões, camadas, frames e duração de animações. Valide dados reais da versão do pack; não invente coordenadas nem índices.
- Normalize nomes/IDs sem apagar autoria. Permita atlas grid e atlas com regiões explícitas; preserve pixels, transparência e bordas. Evite recorte de tiles vizinhos e bleeding; padding/extrusão se adequado.
- Defina resolução de referência, unidade lógica de mundo, escala de renderização, escala da câmera e conversão de alcance dos ataques. Compare 16×16 overworld e 24×24 dungeon junto aos cinco Pokémon iniciais. Não misturar escalas implicitamente nem esticar arte com interpolação. Prefira manter resolução nativa por perfil de mapa, com transformações explícitas e escala inteira quando viável. Não alterar atributos ou hitboxes por acidente.
- Crie manifest versionado e mapeamento semântico: ground, grass, path, shore, water, wall, cliff, tree, rock, building, bridge, shadow, decoration; propriedades walkable, collision footprint, occlusion, animation e material. Índices de tiles devem ser dados, não regras espalhadas.
- Implemente comandos de provisionamento/importação/validação/preview usando scripts do monorepo (nomes sugeridos `environment:import`, `environment:build`, `environment:validate`, `world:preview`). A saída deve ser determinística e consumida no jogo real. Valide integridade e caminhos, limite extração e rejeite path traversal. Não executar código arbitrário vindo de manifests.
- Exporte mapas/tilesets em formato próprio versionado ou Tiled JSON compatível com Phaser; escolha com ADR. Se usar Tiled, tratar IDs globais, flags de flip, caminhos e propriedades, e declarar subconjunto suportado.

## 5. Autotiling e geração natural (AUX-07.03)

Implemente ou evolua autotiling orientado a dados. Para tilesets de dungeon compatíveis com formato blob, use oito vizinhos com diagonais condicionadas aos vizinhos cardinais, normalizando para as 47 configurações válidas. A associação de máscara → frame deve vir da legenda real ou mapeamento validado; não assumir ordem universal. Teste todas as máscaras, bordas, cantos internos/externos, mapas mínimos, ilhas, paredes, água e vizinhança fora do mapa. Para PixelHole, analise cobertura real; use Wang/terrain rules, combinação de camadas ou conjunto menor quando não houver 47 tiles. Nunca preencher lacunas com índices arbitrários.

Separe mapa lógico (terreno, passabilidade, altura, conexões, spawn) da composição visual. Use PRNG com seed, variantes estáveis por coordenada e peso; evitar troca de tile a cada frame. Gere caminhos com curvas/ramificações, rios contínuos, lagos, margens, áreas de vegetação e clareiras. Use ruído e distribuição espacial apenas onde melhorarem o resultado; preserve conectividade e acessibilidade. Implemente validação de flood fill e conectividade entre entrada, saída, NPCs, objetivos e pontos de spawn. Não faça geração pesada no loop de jogo.

## 6. Vertical slice — Floresta Verdejante (AUX-07.04)

Reconstrua primeiro a região real usada pelo jogador, preservando ID, conexões, objetivos e saves compatíveis. Use PixelHole disponível e autorizado como base, composição inspirada em PMD e complementos originais quando necessários. Elimine texturas de ruído excessivo, flores gigantes, árvores circulares genéricas, rios retangulares, caminhos rígidos e pontes sem acabamento. Crie clareira inicial, trilhas orgânicas, margens, ponte funcional, vegetação variada, pedras/troncos, pontos de interesse e regiões de encontros. Garanta leitura dos Pokémon e do HUD em meio ao ambiente. Evite misturar paletas e perspectiva incompatíveis.

Aprovar visualmente a floresta antes de expandir. Gere comparação antes/depois no mesmo zoom e seed, além de imagens de detalhe de margens, árvores, ponte, sprites e colisões. A cena normal `/play` ou rota equivalente deve usar os novos tiles, não somente o laboratório. Caso o pack gratuito não possua os elementos necessários, registrar a lacuna e gerar complemento original coerente, sem bloquear o restante.

## 7. Profundidade, colisão, câmera e água (AUX-07.05–06)

- Defina camadas: terreno, transições, água, decoração baixa, sombras, entidades, objetos com ordenação Y, copas/oclusão, efeitos e HUD. Ordene pela posição dos pés, inclusive para Pokémon selvagens e companheiros. Separe âncora física, visual, sombra, ponto de emissão e área de interação. Oclusão de copas opcional e estável, sem esconder alvos essenciais.
- Colisão por footprint real (base de árvores, pedras, paredes, água e pontes), não pelo retângulo completo da arte. A mesma representação de passabilidade deve alimentar física, spawn, navegação A* e projéteis conforme suas regras. Teste diagonais e corte de cantos, travessia de pontes, obstáculos, mudança de mapas e rotas de NPCs.
- Preserve câmera suave e responsiva, zoom coerente, pixel art nearest-neighbor, viewport sem cortes involuntários, HUD e preview dentro da área útil; teste resize, fullscreen e DPI. Sem alteração do tamanho físico do jogador por efeito de zoom.
- Água: frames de textura ou troca de tile com geometria e colisão constantes, fase temporal estável, animação de margens/espuma/cachoeira quando houver recursos, sem oscilação de escala. Se o pack não contém frames, gere animação original compatível e documente. Não duplicar texturas ou timers por tile; use grupos/atlas/atualização compartilhada.
- Adicione sombras de contato e detalhes ambientais discretos sem simular flutuação. Teste PMD Idle/Walk/Attack nas oito direções disponíveis sobre o novo terreno, sem alterar frames originais destrutivamente.

## 8. Expansão dos biomas e dungeons (AUX-07.07–08)

Mapeie regiões existentes antes de criar outras. Atualize Vila Inicial, Floresta Verdejante, Clareira dos Ventos, Rio Cristalino e Caverna Rochosa (ou equivalentes reais). Cada região deve ter perfil visual, terreno, regras de navegação, encontros, POIs e conexões coerentes. Não duplicar mapas do AUX-06. Preserve missões, inventário, NPCs, progressão e salvamentos. Se IDs ou coordenadas precisarem mudar, implemente migração e posição segura, com teste de save anterior. Não apague saves.

Para dungeons, estudar PMDM/SkyTemple como formato de referência; adaptar a engine procedural existente para salas/corredores, paredes detalhadas, variações de pisos, água e decoração. Implementar pelo menos um perfil visual de dungeon realmente jogável nos andares existentes; caso a base ainda não exista, criar fatia mínima conectada com entrada, saída e validação, sem inventar cobertura. Validar seeds múltiplas, sem salas inacessíveis ou spawn bloqueado. Não importar lógica de turnos do PMDM. Priorizar florestas, vilarejos e cavernas antes de expandir para biomas não previstos.

## 9. Ferramentas e atmosfera (AUX-07.09–10)

Consolide ferramentas existentes, sem construir editores redundantes. Tileset Studio: atlas real, máscaras, variantes, animações, footprint, IDs, licenças e erros. World Generator: seed, perfil, preview, regeneração determinística, exportação de definição validada. Navigation Lab: passabilidade, caminhos, spawns, entradas e conectividade. Environment Lab: camada visual, zoom, Pokémon de referência, água, sombras e presets. Todas devem reutilizar a engine real e não alterar o save de jogo por acidente.

Adicione iluminação ambiente leve, tonalidade por região, partículas de folhas/poeira e variações de horário apenas se não prejudicarem legibilidade e performance. Chuva/neblina, grama interativa e pegadas são complementos opcionais após o gate principal, não dependências da floresta funcional. Presets baixo/médio/alto devem preservar passabilidade, hitboxes e avisos de perigo. Evitar flashes, efeitos pesados de shader e filtros de suavização que descaracterizem a pixel art.

## 10. Performance, integração e testes (AUX-07.11)

- Precarregue assets da região e espécies necessárias; liberar recursos ao sair, respeitando referências compartilhadas. Não carregar todos os packs nem gerar imagens/atlas em combate. Culling/chunks apenas se profiling indicar benefício; não comprometer o determinismo do mapa.
- Preserve o Vision Worker e backpressure do AUX-04, máximo de uma inferência ativa por instância, descarte de frames antigos, comando discreto por ativação/rearme e desacoplamento entre captura e combate. Não iniciar loops duplicados. Web funciona sem Rust; desktop consome mesmos manifests e adaptadores existentes.
- Testes Vitest de importador, máscaras, variantes, coordenadas, schemas, IDs, referências, conectividade, colisões, saves e determinismo (mínimo 20 seeds por perfil procedural). Testes Playwright na rota real: seleção, floresta, ponte, NPC, spawn, combate, transição, retorno e reload. Teste com fixture de landmarks exclusivamente em ambiente de teste. Valide builds Web dev e produção e, se ambiente permitir, desktop; não confundir Playwright com webcam física/WebView2.
- Repetir baseline com mesma seed, zoom, hardware, navegador, quantidade de entidades, duração e configurações. Registrar capturas, P95, long tasks, taxa de inferência, recursos ativos e memória quando disponível. Metas iniciais: jogo próximo de 60 FPS quando suportado, sem congelamentos atribuíveis à mudança, sem fila crescente, sem regressão superior a 10% em P95 de frame time/inferência sob cenário equivalente (ou justificar e corrigir com gate explícito). Não inventar medidas nem assumir sucesso físico.
- Validação manual: andar oito direções; atravessar ponte; testar margens/árvores; observar Pokémon selvagens por 2 minutos; usar ataques com webcam ativa; entrar/sair de regiões e dungeon; reabrir save; ocultar preview sem interromper captura; testar baixa confiança e perda de mão.

## 11. Documentação, limpeza e gate para AUX-08

Produza em `docs/reports/` (pode consolidar sem perder conteúdo): AUX-07-baseline, asset-source-license-inventory, import-and-atlas, autotiling-validation, scale-coordinate-contract, visual-before-after, world-navigation, biome-dungeon-coverage, performance-comparison, regression-matrix, manual-webcam-validation, final-report e handoff-AUX-08. Atualize SPECs, ADRs, AGENTS.md, .agents, README, roadmap e changelog. Documente comandos, versões, hashes, licenças, opções de aquisição local e como adicionar um novo tileset/bioma/mapa. Remova apenas geradores, placeholders, assets e `.gitkeep` comprovadamente obsoletos após verificar consumidores dinâmicos, builds, testes e requisitos; preserve saves e fontes únicas.

**Gate obrigatório:** floresta real utiliza assets PixelHole autorizados ou substitutos originais justificados; transições sem falhas visíveis; Pokémon e sombras alinhados; oito direções e colisões consistentes; pelo menos um perfil de dungeon validado ou bloqueio real documentado; conteúdo anterior acessível; Web build e testes relevantes verdes; nenhuma regressão crítica na captura; licenças rastreáveis. O handoff deve informar unidade lógica, escala/zoom por perfil, mapa de camadas, anchors/emitters, unidades de tempo, contrato de eventos, regras de oclusão, política de preload, benchmark e pendências. Não declarar AUX-07 aprovado se falhas P0/P1 impedirem uso real. Se webcam física indisponível, marcar validação manual pendente e não declarar sucesso definitivo.

**Instrução final:** implemente, teste, inspecione visualmente e corrija; não entregue apenas planejamento. Faça alterações incrementais e apresente matriz requisito → implementação → evidência → teste → status. Pare no final do AUX-07, sem iniciar AUX-08 automaticamente.
