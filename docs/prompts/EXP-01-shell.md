# EXP-01 — Shell desktop, design system e fluxo inicial

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-00 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar tela inicial com Novo jogo, Continuar (desabilitado com motivo enquanto sem save), Configurações, Diagnóstico, Créditos, Sair desktop; navegação real, estados vazios e erros. Design game-like pixel art para gameplay, UI legível com contraste, cards, divisões, focus visível, menus responsivos e sem emojis. Implementar i18n PT/EN, tokens, tema persistível por adapter local inicial, atalhos, fullscreen opcional, acessibilidade. Estruturar feature exploration/game-shell com host Phaser criado/destruído uma única vez por sessão, resize e cleanup. Usar canvas pixel-perfect sem CSS blur; overlay UI independente. Criar contrato de settings e adapter teclado inicial. Configurar Tauri janela, ícones originais e CSP mínimo.

## Critérios de aceite
Navegação/voltar/resize funcionam em 1024×768 e 1920×1080; nenhum texto de UI fora do i18n salvo nomes próprios; sem templates inline; E2E smoke e screenshots reais; sair e reentrar sem canvas duplicado ou listeners vazando.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-01-shell.md` e ADRs aplicáveis.
- `docs/reports/EXP-01-shell-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
