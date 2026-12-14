# AUX-21 — PokéMotion 3D: Dynamic World, Weather & Time

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-20; clima e tempo integrados ao gameplay.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Criar relógio de mundo e clima determinísticos, com mudanças visuais, encontros e regras de jogo explícitas, sem sobrecarregar render e webcam.

## Fases de implementação
### 21.01 — World Clock
Defina tempo de simulação e calendário lógico, taxa configurável, períodos manhã/dia/tarde/noite e pausa. Não misture relógio de sistema, frame time e tempo de mundo. Persistir estado/seed; definir política de avanço offline (preferir pausado salvo decisão documentada). Eventos são emitidos apenas em transições relevantes. Integre regras temporais de evolução e IA; condições desconhecidas não passam automaticamente.
### 21.02 — Weather Registry
Defina perfis clear, rain, storm, fog, snow, wind, sandstorm quando adequados aos biomas. Cada um tem duração, probabilidade, intensidade, regras ambientais e recursos visuais/sonoros. Selecione deterministicamente por seed/tempo/região e permita overrides por evento de gameplay. Separe clima natural de modificador de combate (Sunny Day, Rain Dance etc.); defina precedência, escopo, duração e restauração. Não alterar dados oficiais brutos da PokéAPI.
### 21.03 — Apresentação 3D
Interpole iluminação e cores sem mudanças abruptas; ajuste céu/fog, luz direcional e sombras. Chuva/neve/poeira em volumes próximos à câmera, com pooling; água e superfícies molhadas por material leve. Vento por shader ou animação ambiental com limites. Evite luzes e pós-processamento caros. Preset baixo mantém legibilidade e indicadores mesmo com partículas reduzidas. Respeite opção de reduzir flashes e movimento; tempestade não deve usar estrobos rápidos.
### 21.04 — Simulação e conteúdo
Integre encontros diurnos/noturnos, rotinas de descanso e abrigo, disponibilidade de recursos, missões dependentes de tempo e clima. Defina regras de status/modificadores e imunidades explicitamente; não alterar física de toda a região sem decisão clara. Não bloquear progressão obrigatória por clima aleatório indefinido. Evite recompensa repetida por manipulação de relógio.
### 21.05 — UI e diagnóstico
HUD discreto de período/clima; opção de mostrar detalhes. Ferramenta de simulação temporal isolada do save real, com seed, avanço controlado, override de clima e log de transições. Integre eventos de áudio a serem consumidos no AUX-24; sem engine sonora duplicada.

## Testes e critérios de aceite
- Teste fronteiras de período, salvar/restaurar, pausar, mudar região, clima natural e habilidade climática concorrentes, duração, recuperação e encontros condicionais. Teste evolução que exige horário com regra real.
- Mostre a mesma floresta em dia/noite/chuva e uma segunda região com clima coerente; valide combate e mira em cada condição. Meça impacto de partículas/sombras e webcam.
- Relógio é único, clima persiste conforme política e não há mudança de regras por preset gráfico. Handoff: eventos, schema e matriz de interação.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-21-final-report.md`, matriz de validação e `docs/reports/AUX-21-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
