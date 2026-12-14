# EXP-07 — Calibração e motor de gestos

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-06 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar wizard para mão dominante, espelho, posição neutra, amplitude confortável, mão de movimento/ação, escala da palma, dead zone, sensibilidade, smoothing (EMA ou One Euro após comparação), histerese, dwell e cooldown por gesto. Implementar joystick relativo usando centro da palma e normalização; clamp e magnitude, direção em oito setores com histerese, retorno ao neutro. Gestos da mão de ação: punho, palma, pinça, polegar, paz; geometria normalizada e confiança, classe neutra/desconhecida, eventos begin/end, debouncing e rearmamento; swipe/esquiva por janela temporal e velocidade relativa com limiar ajustável. Definir default: gesto mantido gera um evento; repetir só com opção explícita. Modo uma mão com clutch/modo alternável, teclado para pausa e menus; opção inverter mãos. Dados de calibração locais, reset e visualização ao vivo; nenhum frame armazenado. Definir timeout inicial de tracking ~250 ms ajustável, perda de foco imediata. Criar replay de landmarks com sequência neutra, ruído, espelho, mão perdida e cruzamento.

## Critérios de aceite
Dead zone não move; diagonal normalizada; perda de mão neutraliza dentro do timeout; pinça não dispara várias coletas; palma não ativa ataques durante calibração; teste de duas mãos, uma mão e reversão; manual sentado em iluminação normal e fraca, registrar limitações sem inventar acurácia.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-07-calibracao.md` e ADRs aplicáveis.
- `docs/reports/EXP-07-calibracao-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
