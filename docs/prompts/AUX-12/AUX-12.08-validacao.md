# AUX-12.08 — Performance, regressão, limpeza e consolidação

Leia regras, todos os handoffs e relatórios AUX-12. Realizar auditoria final de ponta a ponta e corrigir falhas encontradas dentro do escopo. Não adicionar novas features antes de estabilizar a entrega.

## 1. Rastreabilidade funcional

Comparar baseline 12.01 com resultado atual. Verificar o fluxo real desde o menu, seleção de Pokémon, entrada em exploração, renderer, carregamento do bioma, texturas, frames, ancoragem, profundidade, elevação, iluminação, combate e persistência. Conferir que todos os mapas aprovados utilizam o novo pipeline por padrão. Mapear fallbacks, recursos ausentes e situações em que ferramentas de preview não correspondem ao runtime. Testar modo estrito de assets em desenvolvimento sem impedir recuperação apropriada em produção.

## 2. Performance Web

Utilizar builds e hardware equivalentes à baseline. Registrar navegador, resolução, zoom, seed, presets, quantidade de entidades, frequência e resolução da câmera, delegate do MediaPipe quando conhecido. Executar cenários: (A) caminhada sem webcam; (B) caminhada com webcam; (C) 10 selvagens, IA e webcam; (D) múltiplos ataques e VFX com webcam; (E) região densa com árvores/oclusão/sombras; (F) travessia de ponte e escadas; (G) trocas repetidas de mapa; (H) sessão prolongada, por exemplo 15 minutos ou mais quando possível. Adicionar cenários de estresse proporcionalmente à capacidade do equipamento, não prometer 60 FPS universal.

Medir FPS, frame time P50/P95/P99, long tasks, tempo de atualização de renderização e ordenação, draw calls quando mensurável, quantidade de sprites/texturas/partículas, memória observável, idade de resultados de visão, frames capturados/processados/descartados, latência de inferência e gesto→comando, fila e streams ativos. Distinguir preview congelado de captura/inferência congelada. Comparar webcam ativa sem combate e durante ataques; testar também ataques de teclado com webcam ativa. Registrar a definição de cada métrica. Não inferir desempenho físico a partir de landmarks sintéticos.

Metas de referência: gameplay próximo de 60 FPS em condições normais suportadas; no máximo uma inferência ativa por instância e fila limitada; zero comandos duplicados por gesto mantido; sem regressão material na latência P95 ou aumento contínuo de memória. Definir tolerância comparativa a partir da baseline; como ponto inicial, investigar piora superior a 10% no P95 de frame time ou latência quando condições equivalentes. Se houver ganho visual com custo mensurável, documentar compromisso e ajustar preset; não ocultar degradação.

Otimizar apenas gargalos medidos: culling, atualização de depth sob demanda, atlas, caches, shadows pré-computadas, reaproveitamento de sprites/partículas, carregamento por bioma, descarte de cenas, redução de overdraw e atualização do HUD. Não criar novas threads/engines sem evidência. Não remover VFX, sombras de contato, webcam ou combate para aprovar benchmark.

## 3. Matriz de testes obrigatórios

- Transformações: world↔screen↔tile, resize, zoom, DPR, câmera e espelhamento; estabilidade lógica sob mudanças visuais.
- Sprites: todas as direções disponíveis, offsets, frame slicing, poses terrestres, voo/salto, sombras, troca de espécie por evolução, NPCs e companheiros.
- Profundidade: árvores e paredes, ordenação estável, objetos multi-tile, mudança de superfície, alpha de oclusão restaurado, interações e colisões.
- Mundo: autotiling, conexões, pontes, escadas, água, portais, seeds, saves antigos, migrações e retorno de região.
- Combate: mira nas oito direções, ataque em direção diferente da caminhada, projéteis e impactos, PP/cooldown, maestria, experiência e evolução sem regressão, distinção lógica de superfície.
- Visão: perda de mão, recuperação neutra, gesto mantido, comando discreto, modo híbrido, webcam ativa em ataques, troca de mapa, encerramento e reabertura.
- Assets: licença/procedência, referências, build, runtime, consumo, fallback detectável, ausência de download/geração durante ataque.
- Interface: HUD sem cortes, configurações, idioma PT-BR/EN, acessibilidade, modo reduzido de flashes, menu de pausa, manual de gestos e telas de progressão.

Executar lint, formatação, typecheck, Vitest, Playwright, validação de conteúdo e build Angular de produção pelos comandos reais. Testar aplicação servida a partir do build, além do dev server. Executar verificações Rust/Tauri pertinentes e build desktop quando ambiente permitir. Não equiparar teste em Chrome com teste WebView2. Registrar ambiente e comandos, saídas e falhas preexistentes; não desabilitar testes para declarar sucesso.

## 4. Roteiro físico para o usuário

Preparar checklist curto: abrir Web em resolução normal; selecionar Bulbasaur e observar pés/sombra; caminhar em oito direções; passar atrás e à frente de árvores; subir/descer escadas; atravessar ponte; mirar leste andando norte; executar 10 ataques por punho e 10 por palma com rearme; observar VFX e captura; testar selvagens; mudar mapa e salvar; recarregar e repetir; observar evolução quando elegível; exportar diagnóstico sem frames da câmera. Incluir como ativar o inspector e quais contadores observar. Marcar separadamente os testes que o agente não pôde executar com webcam física. Não pedir ao usuário que grave ou compartilhe imagens de outras pessoas.

## 5. Limpeza e documentação

Auditar renderers substituídos, funções de coordenadas duplicadas, sombras antigas, manifests redundantes, sprites sem consumidores, tools repetidas, dependências e `.gitkeep`. Remover apenas com prova de ausência de referências estáticas e dinâmicas, scripts, testes, geração e requisitos. Preservar assets autorizados úteis, créditos, licenças, dados de origem, saves e fixtures. Não usar limpeza destrutiva global. Confirmar build e testes após cada conjunto de remoções.

Atualizar AGENTS.md, rules/skills, SPECs, ADRs, ROADMAP, CHANGELOG e README. Documentar autoria de assets/biomas, ancoragem, altura, ordenação, oclusão, luz, câmera, VFX, mapa e inspeção em runtime. Consolidar relatórios sem duplicação desnecessária.

## 6. Entregáveis finais

- `docs/reports/AUX-12-final-report.md` — síntese, causas confirmadas e descartadas, decisões, alterações, evidências e status.
- `docs/reports/AUX-12-visual-validation-matrix.md` — por mapa, espécie, direção, animação, objeto, camada e efeito.
- `docs/reports/AUX-12-performance-comparison.md` — baseline/final, ambiente, percentis, presets e limitações.
- `docs/reports/AUX-12-regression-report.md` — testes, comandos e resultados Web/Desktop separados.
- `docs/reports/AUX-12-manual-webcam-validation.md` — checklist e pendências reais.
- `docs/reports/AUX-12-runtime-asset-coverage.md` — origem, licença, texture key, consumidor, fallback e evidência.
- `docs/reports/AUX-12-cleanup-report.md` e `AUX-12-remaining-backlog.md`.
- Evidências em `docs/reports/assets/aux-12/`, identificadas por seed, mapa, câmera e build; GIF/frames de caminhadas, oclusão, travessia e ataques; não incluir imagens da webcam.

## 7. Definition of Done

A entrega global requer: personagens terrestres apoiados no chão; sombra alinhada e sem duplicação; perspectiva e proporções coerentes; árvores/edifícios com volume e oclusão; caminhos conectados; penhascos e pontes funcionais; VFX e projéteis no plano/direção corretos; zoom responsivo; mapas reais utilizando novos assets; progressão e saves preservados; nenhuma regressão comprovada da webcam; evidências visuais inspecionadas e testes com resultados honestos. Se houver pendência crítica, classificar como parcial/bloqueado, não concluído. Separar aprovação técnica automatizada, aprovação visual, validação física e empacotamento desktop. Apresentar prioridades P0–P3 e próxima ação para cada pendência.

Não migrar para 3D por impulso. Se o resultado ainda parecer plano apesar de ancoragem e ordenação corretas, apontar os assets e convenções que limitam a composição, demonstrar com A/B e propor um ADR específico para uma eventual etapa futura, sem substituir a engine neste prompt.
