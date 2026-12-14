# EXP-16 — Polimento visual, usabilidade e áudio

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-15 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Revisar jogo real antes de alterar: screenshots em 1024×768, 1366×768, 1920×1080 e scaling Windows, perfis câmera/teclado. Modernizar menus com tokens, depth, contraste, HUD não invasivo, minimap, ações/cooldown legíveis, fonte pixel apenas onde legível, menus de pausa e settings agrupados com pesquisa quando útil. Ajustar câmera, zoom, animações, ancoragem, água, sombras, y-sort, efeitos de ataque, transições e feedback; sem sacrificar pixel-art. Implementar mixer master/music/SFX, assets sonoros originais gerados por código ou fontes licenciadas, manifest de créditos, preload e pooling; tratar autoplay e mute/pause/focus, volume persistido. Acessibilidade: reduced motion, contraste, opções de mão e teclado, sem depender apenas de cor, atalhos documentados. PT/EN completo.

## Critérios de aceite
Nenhum elemento crítico cortado nas resoluções alvo, gameplay ocupa área principal, preview câmera opcional; áudio toca após gesto de usuário e respeita mute/volume; 3 screenshots antes/depois; testes de UI e i18n; checklist visual com defeitos remanescentes e evidência real.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-16-visual-audio.md` e ADRs aplicáveis.
- `docs/reports/EXP-16-visual-audio-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
