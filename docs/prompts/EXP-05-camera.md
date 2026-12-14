# EXP-05 — Captura real da webcam e diagnóstico

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-04 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar abstração CameraPort com MediaDevices API, selecionar dispositivo depois de permissão, resolução/FPS negociados (640×480 a 30 FPS como alvo inicial), espelho visual configurável, preview opt-in, estados idle/requesting/active/denied/unavailable/error/stopped. Não pedir áudio. Tratar devicechange, camera ocupada, track ended, constraints indisponíveis, perda de janela e retomada explícita. Transferir frames para worker com ImageBitmap/VideoFrame quando runtime suportar; latest-only, max uma inferência pendente, fechar recursos mesmo em erros; timestamps monotônicos. Separar captura da renderização. Implementar indicadores de FPS real, dimensões e frames descartados; fake camera em testes com fixture, jamais confundir com hardware real. Testar permissões no navegador e Tauri/WebView2 empacotado; se falhar, registrar causa concreta e alternativa de browser/teclado sem desligar CSP.

## Critérios de aceite
Iniciar/parar/reiniciar câmera por botão, tracks liberadas após sair, erro de permissão não bloqueia jogo, nenhuma transmissão externa nem áudio; preview espelhado sem distorção; testes fake media + checklist físico pendente se necessário.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-05-camera.md` e ADRs aplicáveis.
- `docs/reports/EXP-05-camera-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
