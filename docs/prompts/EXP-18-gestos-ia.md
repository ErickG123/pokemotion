# EXP-18 — Gesture Studio e treinamento personalizado opcional

> Execute no Codex com o repositório aberto. Leia primeiro `00-INSTRUCOES-GLOBAIS.md` (ou as regras equivalentes já incorporadas em AGENTS.md). Se os prompts estiverem fora do repo, copie as instruções globais para o contexto. Aplique o processo SDD, testes e relatórios obrigatórios.

## Pré-requisitos
EXP-17 e suas dependências concluídas ou bloqueios explicitamente tratados.

## Objetivo e implementação obrigatória
Criar feature de coleta voluntária e explícita de landmarks derivados (não vídeo), com labels, sessão, mão, versão do modelo, condições opcionais, consentimento e exclusão/export; amostras neutras e desconhecidas, variação de sessões e condições, balanceamento e validação de qualidade. Treinar baseline estático por k-NN/RandomForest ou equivalente e gesto dinâmico por features temporais/DTW ou modelo adequado após benchmark; Python scikit-learn opcional em ambiente reproduzível, export formato seguro (JSON numérico ou ONNX compatível; não carregar pickle não confiável no app). Dividir dataset por sessão/participante quando aplicável, não por frames adjacentes, registrar seeds, hiperparâmetros, versão, matriz de confusão, precisão/recall/F1 por classe e falso acionamento em neutro; se amostra insuficiente, bloquear promoção. Model registry versionado, comparação com baseline de regras, teste ao vivo, rollback, binding de gesto customizado a ação permitida e conflito com controles; nunca autoexecutar comandos OS. Sem aprendizado automático silencioso. Documentar hipótese, resultados e limites por experimento, sem alegar generalização não testada.

## Critérios de aceite
Usuário consegue coletar e apagar dataset, treinar com amostras suficientes, avaliar modelo em sessões separadas, ativar/rollback e usar gesto customizado em ação real; modo regras continua funcionando sem Python; falsos positivos e resultados negativos registrados; teste de import inválido e modelo incompatível.

## Entregáveis
- Código funcional, testes e fixtures necessários; scripts reproduzíveis e documentação de uso.
- `docs/specifications/SPEC-EXP-18-gestos-ia.md` e ADRs aplicáveis.
- `docs/reports/EXP-18-gestos-ia-report.md`, matriz de rastreabilidade e evidências reais.
- Atualizar roadmap e listar bloqueios, decisões e riscos. Não avançar automaticamente para a fase seguinte neste prompt.
