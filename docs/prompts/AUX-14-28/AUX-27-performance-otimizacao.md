# AUX-27 — PokéMotion 3D: 3D Performance & Resource Optimization

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-26; desempenho mensurado e recursos estáveis.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Otimizar a versão 3D no notebook com webcam ativa, preservando precisão e identidade visual. Medir antes de alterar, corrigir gargalos comprovados e evitar degradação silenciosa de gameplay.

## Fases de implementação
### 27.01 — Protocolo de benchmark
Registre hardware, SO, navegador/WebView2, versão de libs, resolução, DPR, preset, seed, mapa, entidades, efeitos e delegate. Rode aquecimento e três repetições comparáveis (ex.: 60s por cenário, ajustar/documentar). Cenários: idle, exploração, ponte/rampa, combate, equipe, chuva, troca de mapa e stress 1/5/10/25/50/100 entidades quando viável. Webcam desligada, simulada e física quando disponível. Medir frame time p50/p95/p99, FPS, long tasks, draw calls, triângulos, física/IA/animação, latência input→ação, inferência, drops, tempo de carga e memória mensurável. Não inferir VRAM exata de contadores Three.js; marque indisponível.
### 27.02 — CPU e simulação
Profile com DevTools e instrumentação leve. Elimine alocações por frame, trabalho Angular excessivo, duplicação de tick, pathfinding contínuo, atualização de entidade invisível sem necessidade, consultas desnecessárias e logs ruidosos. Distribua IA e navegação por orçamento; preserve fixed timestep e limite catch-up. Mantenha precisão da física e dos eventos. Worker para geração/decodificação compatível, fila limitada e cancelamento.
### 27.03 — GPU e assets
Use instancing para objetos estáticos compatíveis, merge apenas quando útil para culling, LOD de geometria/material e animação com tolerâncias. Não aplicar InstancedMesh convencional a esqueletos independentes sem solução apropriada. Otimize GLB, Meshopt/Draco/KTX2 quando ganho comprovado, com decodificadores locais e testes de rig. Limite shadow casters, resolução de mapas de sombra, luzes, transparência e overdraw. Batching/pooling de VFX, frustum/distance culling e streaming por chunk. Não alterar regras de hitbox/colisão com LOD.
### 27.04 — Concorrência com MediaPipe
Compare CPU/GPU delegates, resoluções e taxas de captura. Priorize responsividade de entrada; nunca interrompa captura durante ataques. Use backpressure, budgets e telemetria. Controle adaptativo de resolução/partículas/sombras com histerese e tempo mínimo de troca; não mudar preset a cada frame. Presets baixo/médio/alto mantêm telegraph e informações essenciais. Meta proposta: 60 FPS quando viável, preset baixo jogável com alvo 30 FPS estáveis, sem regressão significativa de input/inferência frente à baseline; formalizar limites p95 e justificar hardware.
### 27.05 — Lifecycle e robustez
Audite dispose/refcount de texturas, geometria, materiais, mixers, skeletons, emitters, listeners, workers, Rapier e áudio. Teste 20 trocas de mapa/retornos ao menu e evolução repetida; verificar tendência de crescimento pós-aquecimento, não só heap instantâneo. Trate context lost/restored, aba oculta, resize, cancelamento de download e erro de recurso; restaurar sessão ou oferecer recuperação clara. Não destruir assets ainda compartilhados.

## Testes e critérios de aceite
- Relatório antes/depois com mesma carga e critérios; comparar mediana de repetições, p95/p99 e tradeoffs. Identificar gargalos remanescentes. Testar combate, IA, evolução, save, mira, clima e áudio após otimização.
- Sem congelamentos perceptíveis em ataques, filas crescentes ou vazamento contínuo comprovado. Se meta não atingida, marcar parcial e explicar. Testar Web/Tauri quando possível. Handoff: presets, budgets e benchmark reproduzível.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-27-final-report.md`, matriz de validação e `docs/reports/AUX-27-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
