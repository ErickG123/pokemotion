# PokéMotion — AUX-12 | 2.5D World Rendering & Visual Depth Overhaul

## Objetivo

Consolidar a aparência de três quartos (3/4) dos sprites do PMDCollab com ambientes pixel art inspirados em Pokémon Mystery Dungeon. Permanecer com Phaser e simulação 2D, acrescentando profundidade visual, ancoragem, camadas, elevação e iluminação coerentes. Não migrar para Three.js, isométrico ou 3D real nesta etapa.

## Pré-requisitos

Executar depois do AUX-11. Verificar os resultados de AUX-04 (webcam/performance), AUX-09 (assets em runtime), AUX-10 (mira, ancoragem, conectividade, evolução e golpes) e AUX-11 (biblioteca ambiental). A existência de um relatório não prova a conclusão de uma funcionalidade. Corrigir bloqueios diretamente relacionados; registrar os demais.

## Ordem

| Arquivo | Escopo | Correspondência ao plano preliminar |
|---|---|---|
| AUX-12.01-perspectiva.md | Auditoria, direção artística e cena de referência | 00–01 |
| AUX-12.02-ancoragem.md | Coordenadas, altura visual, pés e sombras de contato | 02–03, 06 |
| AUX-12.03-profundidade.md | Camadas, Y-sorting e oclusão | 04–05, 07 |
| AUX-12.04-elevacao.md | Penhascos, escadas, água e pontes | 08–09 |
| AUX-12.05-iluminacao.md | Iluminação e composição | 10 |
| AUX-12.06-camera-combate.md | Câmera, zoom, VFX e animações | 11–12 |
| AUX-12.07-mundos.md | Reconstrução dos mapas e procedural | 13 |
| AUX-12.08-validacao.md | Performance, regressão, documentação e limpeza | 14–15 |

Copiar esta pasta para `prompts/AUX-12/` no repositório. Ler `00-regras-compartilhadas.md` em **todas** as execuções. Cada prompt é um checkpoint, não uma solicitação para executar todos os próximos automaticamente.

## Comando para o Codex

Leia integralmente `prompts/AUX-12/00-regras-compartilhadas.md` e `prompts/AUX-12/AUX-12.01-perspectiva.md`. Leia AGENTS.md, regras e skills em `.agents`, SPECs, ADRs e relatórios relevantes. Implemente efetivamente a etapa no repositório existente. Execute as validações, produza evidências do gameplay normal e entregue o handoff. Não avance para o próximo prompt. Se houver bloqueios, corrija os que forem viáveis e registre os restantes sem declarar aprovação.

Nas execuções seguintes, trocar o nome do arquivo pelo próximo da tabela e exigir leitura do handoff anterior. Se houver uma pendência física da webcam, ela deve permanecer explícita; não impede trabalho automatizado independente, mas impede afirmar validação física completa. Se o checkpoint técnico essencial falhar, resolver antes de expandir.

## Checkpoint visual antes de expansão

A mesma região, seed, câmera e atores deve ser capturada em baseline e após as mudanças. A cena precisa existir na rota normal do jogo, não somente em laboratório. Validar a posição do pé/sombra, árvores à frente e atrás, elevação navegável, ponte com água abaixo, VFX seguindo a mira e captura contínua. O AUX-12.07 só expande depois que os critérios críticos da região de referência estiverem comprovados nos AUX-12.02 a 06.

## Limitações

Estes arquivos são especificações, não alterações já executadas. Não houve inspeção do repositório atual. A causa da flutuação não está comprovada; a perspectiva pode reforçar o problema, mas não substitui a correção dos offsets. Licenças, formatos, versões e disponibilidade dos recursos deverão ser verificados no repositório e na documentação oficial da versão instalada. Nenhuma compra, migração de engine ou alteração global de perspectiva está autorizada por estes prompts.
