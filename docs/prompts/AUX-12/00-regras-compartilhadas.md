# AUX-12 — Regras compartilhadas e contrato de execução

Este arquivo é obrigatório em todas as fases. Aplicar às instruções de cada prompt.

## 1. Fundação e limites

- Ler AGENTS.md, `.agents` (rules/skills), README, SPECs, ADRs, ROADMAP, CHANGELOG, prompts e relatórios anteriores disponíveis; verificar `git status` e preservar alterações do usuário. Mapear o renderer realmente utilizado pelo menu de exploração, não presumir nomes de módulos, nem recriar engines existentes.
- Angular 22 conforme versão e padrão efetivos do projeto, feature-based, Signals, zoneless, TypeScript estrito, templates `.html`, estilos `.scss`, interfaces e tipos em `.model.ts`; utilitários organizados por responsabilidade. Manter Rust modularizado, Tauri e adaptadores de plataforma. Não duplicar simulação no Rust; não alterar versões principais sem ADR e evidência.
- Phaser é o renderer. Preservar mapa lógico, grid de navegação, física, fixed-step, input, mira, IA, combate, experiência, evolução, maestria, missões, saves e integrações existentes. Não aplicar projeção isométrica, perspectiva de câmera 3D ou transformação global de eixos. A aparência 2.5D é simulada em 2D; distinguir altura de sprite, elevação física e altura visual temporária.
- Prioridade Web (Chrome/Edge no Windows). Desktop deve permanecer compatível, com validação nativa registrada separadamente. PT-BR/EN, acessibilidade, sem emojis na interface, ESLint/Prettier/Husky/Vitest/Playwright e SDD. Não exigir hardware físico para testes automatizados.
- Não gerar assets ou realizar downloads durante ataques ou frames. Não bloquear o Vision Worker, acumular inferências, recriar câmera ou disparar comandos duplicados. Preservar processamento local, sem áudio capturado nem armazenamento de imagens pessoais da webcam. Não incluir imagens de pessoas em evidências.

## 2. Fontes e direção artística

- Pokémon: https://github.com/PMDCollab/SpriteCollab e https://sprites.pmdcollab.org/.
- Ambientes: biblioteca autorizada já provisionada pelo AUX-11, priorizando coerência PMD/DTEF e PixelHole, Pixel Nook e complementos selecionados. https://github.com/PMDCollab/RawAsset, https://github.com/Otaku17/pmdm, https://wiki.pmdo.pmdcollab.org/, https://wiki.skytemple.org/index.php/Dungeon_Tileset são referências de formatos e arquitetura; verificar condições por arquivo e versão.
- Não assumir que todo recurso de um repositório público é livre; licença de código não cobre necessariamente imagens. Não contornar downloads, pagamentos ou restrições. Separar recursos autorizados para distribuição de recursos exclusivamente locais; não colocar privados no public ou no Git. Se não houver recursos autorizados, adotar alternativa original/licenciada e documentar o bloqueio. Não rotular um substituto como PMD original.
- Direção 3/4 em pixel art: superfícies superiores e faces frontais/laterais coerentes, iluminação artística consistente, sombras de contato, oclusão, volumes e referências visuais de escala. Não presumir que todo tileset Pokémon tem a mesma projeção. Não adotar Ninja Adventure como base principal. Não desenhar geometrias genéricas como acabamento definitivo; debug geométrico é permitido.

## 3. Contrato de execução e evidências

Para cada etapa: auditar → reproduzir → planejar → implementar → testar → executar rota real → inspecionar evidências → corrigir → relatar. Cada recurso visual deve ser rastreável da origem e hash ao manifesto, build, Texture Manager, frame, consumidor e renderização. Identificar fallbacks explicitamente. Não usar uma galeria como única prova de integração.

Utilizar a região de referência iniciada no AUX-12.01. Manter seed, versão do conteúdo, resolução, zoom, posições e comandos controlados nas comparações; incluir A/B com alteração isolada de uma variável. Registrar valores medidos, ambiente, comandos e arquivos. Exportar evidências para `docs/reports/assets/aux-12/<fase>/`, sem gravação da webcam. Para animações produzir sequência temporal/GIF quando possível, não somente screenshot isolado. Testes de fixtures não equivalem a testes físicos.

Cada etapa gera `docs/reports/AUX-12.<NN>-report.md` e `docs/reports/AUX-12.<NN>-handoff.md`, incluindo matriz: requisito | causa ou hipótese | implementação | arquivos | teste | evidência | resultado | limitações. Estados: aprovado automatizado, aprovado visual, pendente físico, parcial, bloqueado, falhou, não aplicável com justificativa. Atualizar SPECs, ADRs, regras e roadmap pertinentes. Não inventar resultados. Não remover testes ou funcionalidades para passar no CI. Usar comandos reais do repositório, documentar adaptações e falhas preexistentes.

## 4. Restrições de escopo

Evitar novas ferramentas independentes: ampliar Observatory, Runtime Asset Inspector, World Inspector, Animation Studio ou VFX Studio existentes se necessário. Criar ferramenta mínima apenas se inexistente. Diagnóstico deve consumir estado real e não modificar saves normais. Sem pastas vazias, manifests sem consumidores, duplicação de registries ou refatoração total. Não executar comandos destrutivos como `git clean -fdx`; preservar dados, licenças e recursos únicos. Não fazer push, publicar release nem distribuir assets não autorizados.

## 5. Metas de validação

Metas iniciais, não resultados: ausência de gap artificial de pés/sombra em poses terrestres estáveis (tolerância proposta de até 1 pixel lógico para frames anotados, ajustável com justificativa), invariância de posição lógica ao alterar escala/animação, zero falhas de ordenação nos cenários de teste, zero pontes obrigatórias inacessíveis e zero divergências de direção lógica/visual nos testes de ataques. Gameplay ideal próximo de 60 FPS quando suportado, sem regressão material de latência da visão, sem filas crescentes, sem vazamentos após transições. Comparar baseline em hardware e configuração equivalentes; definir tolerâncias mensuráveis antes da implementação e justificar diferenças. Não declarar aprovação quando houver bloqueio.
