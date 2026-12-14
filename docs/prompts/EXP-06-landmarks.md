# EXP-06 — MediaPipe local e rastreamento de mãos

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-05 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Provisionar WASM e modelo Hand Landmarker compatíveis localmente, registrar versão/hash/licença e caminho, sem CDN em runtime. Inicializar worker quando suportado; escolher delegate CPU/GPU após benchmark real e fallback. Executar detectForVideo com timestamp crescente; manter no máximo 2 mãos, landmarks, handedness e confiança/qualidade, rastrear IDs ao longo dos frames com proximidade e continuidade, lidar com cruzamento e oclusão; não confiar somente na classificação direita/esquerda em vídeo espelhado. Implementar transform único de coordenadas, overlay 21 pontos, conexão dos landmarks, estado de tracking e diagnóstico latência p50/p95. Limitar inferência adaptativamente; liberar modelo/worker. Não implementar detecção facial neste ciclo. Criar fixtures de landmarks e teste separado com vídeo permitido/sintético de mão para validar pipeline real quando possível.

## Critérios de aceite
Detectar mãos reais e overlay alinhado (manual), modelo offline depois de provisionado, resultado velho descartado, câmera e game loop independentes; 2 mãos alternam sem comandos espúrios, perda de tracking é explícita; sem crescimento de fila, erros do worker recuperáveis.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-06-landmarks.md` e ADRs aplicáveis.
- `docs/reports/EXP-06-landmarks-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
