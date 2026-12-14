# AUX-25 — PokéMotion 3D: Advanced Gesture & Spatial Input Engine

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-17 a 24; entrada espacial robusta e acessível.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Aprimorar a webcam para movimento analógico, mira independente, habilidades e ordens de equipe em 3D, preservando teclado/mouse e evitando comandos acidentais.

## Fases de implementação
### 25.01 — Baseline de pipeline
Mapeie captura, MediaPipe, delegate, worker, landmarks, handedness, espelhamento, calibração, reconhecimento, arbitragem e comandos. Meça captura/inferência/latência/drop com render 3D e combate. Defina contratos timestamp/sequence/confidence/hand ID e limite de idade dos comandos. Não usar coordenada Z monocular como distância real absoluta. Processamento local e nenhuma gravação pessoal por padrão.
### 25.02 — Calibração e movimento
Perfis de mão dominante, uma mão, duas mãos, sentado e modo híbrido. Defina zona neutra, alcance, dead zone radial, curva de velocidade, smoothing, histerese e confiança. Converter joystick normalizado em base da câmera projetada no plano X/Z. Não espelhar duas vezes. Detectar perda/troca de mãos, neutralizar movimento e cancelar comando pendente; recuperar com rearme. Preserve possibilidade de parada imediata e configuração acessível.
### 25.03 — Mira espacial
Cursor virtual normalizado com calibração, damping, limites e feedback. Use API de câmera para raycast contra superfícies e alvos; assistência configurável por cone/distância e target lock. Não mirar através de obstáculo se regra proibir. Diferencie direção de movimento, mira, alvo selecionado e snapshot de ataque. Quando mão some, cancelar intenção não confirmada e manter lock apenas se válido. Teste câmera rotacionada, zoom, tela cheia e alturas diferentes.
### 25.04 — Gestos e contexto
Preserve Gesture Registry: punho ataque básico, palma aberta habilidade selecionada, dois dedos esquiva, pinça interação, apontamento alvo, confirmação/cancelamento e preparação/liberação conforme perfis reais. Audite conflitos; menu radial de quatro golpes, ordens de companheiros e carga com intenção explícita. Máquina de estados por contexto (exploração, combate, menu, cutscene, calibração). Debounce, edge trigger, cooldown e rearme; gesto mantido não deve gerar repetição salvo ação contínua declarada. Prioridade entre teclado/mouse/webcam e cancelamento de eventos antigos.
### 25.05 — Worker e desempenho
Fila latest-frame, um in-flight por pipeline quando aplicável, descarte e liberação de VideoFrame/ImageBitmap. Não bloquear render por inferência; benchmark CPU/GPU e resoluções. Adapte taxa de inferência com limites e histerese, preservando responsividade. Trate permissão negada, câmera desconectada, aba oculta, baixa iluminação e recuperação. Não enviar frames a Tauri IPC ou servidor.
### 25.06 — Guia e laboratório
Aprimore Gesture Lab com instruções, calibração, confiança, gesto reconhecido, comando efetivo, latência, modo e motivo de rejeição. Treino usa mesma engine de produção. Perfis exportáveis sem dados biométricos; reset e teclado equivalente. Testes com landmarks sintéticos/fixtures autorizadas e sessão física separada; não guardar fotos pessoais.

## Testes e critérios de aceite
- Teste tremor, gesto sustentado, alternância de mãos, perda de tracking, espelhamento, conflito de input, cancelamento de carga, menu, mira em outro eixo que movimento, webcam negada e troca de região.
- Fluxo real: calibrar, mover 360°, parar, mirar, alternar golpe, atacar, esquivar, interagir e comandar companheiro. Controle por teclado funciona integralmente sem webcam. Teste carga de combate e clima.
- Registre taxa de falsos acionamentos em cenários definidos, latência p95, inferência e frames descartados; não inventar validação física. Handoff: perfis e comandos documentados.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-25-final-report.md`, matriz de validação e `docs/reports/AUX-25-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
