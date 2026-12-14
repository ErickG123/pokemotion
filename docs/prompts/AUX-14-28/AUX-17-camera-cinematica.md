# AUX-17 — PokéMotion 3D: Advanced Camera & Cinematic Engine

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-16; câmera estável e controle previsível.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Consolidar câmera ortográfica de exploração, enquadramento de combate e câmeras contextuais, preservando a relação entre entrada, mira e espaço 3D.

## Fases de implementação
### 17.01 — Contratos e baseline
Audite CameraController, projeção, pointer/raycast e modo relativo à câmera. Defina perfil base ortográfico inclinado com escala em unidades de mundo, yaw/pitch, zoom, damping e limites. Não use ângulos fixos sem comparar legibilidade dos Pokémon. Centralize transformação de coordenadas CSS/canvas/NDC/raio/mundo; inclua DPR, resize, fullscreen e viewport.
### 17.02 — Acompanhamento e oclusão
Implemente follow target pelo ground anchor, suavização independente de FPS, dead zone e limites por mapa. Evite jitter de interpolação, recortes near/far e zoom excessivo. Use consultas entre câmera e alvo para detectar bloqueio; escolha transparência contextual, ocultação de copas ou correção de posição conforme perfil. Preserve materiais compartilhados (não alterar opacidade global de todas as árvores); restaure quando desbloquear. Não ocultar barreira que ainda seja fisicamente relevante sem feedback.
### 17.03 — Perfis de câmera
Implemente exploração ortográfica padrão, terceira pessoa opcional (experimental), combate com enquadramento de alvo, close-up de diálogo, evolução, apresentação de chefe e fotografia. Cada perfil tem entrada/saída, limites, transição, política de controle, cancelamento e retorno à câmera anterior. Modo foto pausa apenas conforme regra de sessão; não conceder vantagem indevida em combate. Câmera livre só para ferramentas. Respeite redução de movimento e opção de desabilitar cutscenes dispensáveis.
### 17.04 — Controle e cinematografia
Use máquina de estados para transições. Defina se input é bloqueado, enfileirado ou permitido em cada estado; nunca execute ataque antigo após cutscene. Não rotacionar câmera abruptamente durante gestos ativos. Recalcule base de movimento no momento apropriado; mantenha direção de ataque fixada após emissão. Implemente alvo perdido, morte, troca de mapa, evolução interrompida, resize e retorno ao menu. Mantenha HUD e barras projetadas consistentes.
### 17.05 — Ferramentas
Aprimore inspector com perfil, alvo, ângulos, zoom, bounds, occluders, raio de mira e posição de hit. Permita editar presets em dados versionados, reset e validação. Preview usa o mesmo controlador. Não manter dezenas de câmeras renderizando simultaneamente.

## Testes e critérios de aceite
- Teste conversões e mira com zoom, yaw, resize, DPR, tela cheia, terreno elevado e ponte; compare ponto selecionado e hit real. Teste retorno ao modo exploração, câmera atrás de árvores e cutscene cancelada.
- Fluxo real: andar em floresta, passar por copa, selecionar alvo, atacar em direção diferente da marcha, evoluir e trocar região; câmera não inverte controles nem perde jogador. Compare filmagem de câmera antes/depois, latência de mira e frame time.
- Documente presets e compatibilidade de gestos por perfil. Handoff: contrato de projeção/entrada e eventos de câmera.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-17-final-report.md`, matriz de validação e `docs/reports/AUX-17-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
