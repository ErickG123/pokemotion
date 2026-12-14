# PokéMotion 3D — AUX-14 a AUX-28

Pacote de execução sequencial no Codex. Pré-requisito: AUX-13 (Full 3D Engine Experiment) e complemento Pokémon 3D API executados e auditados na branch `experiment/3d-engine`. O pacote não contém código do jogo nem assets de terceiros; contém instruções de implementação. A versão 2D permanece preservada. Não há merge ou publicação automática.

Extraia a pasta `AUX-14-28` do ZIP para `prompts/` no projeto. Leia `00-regras-compartilhadas.md` junto de cada etapa. Execute uma etapa por vez e revise seu relatório/handoff antes da próxima. Se houver falha crítica, corrija antes de prosseguir; não execute toda a série cegamente.

| Etapa | Arquivo | Dependência e entrega |
|---|---|---|
| AUX-14 | [AUX-14-modelos-animacoes.md](AUX-14-modelos-animacoes.md) | AUX-13 e complemento API; catálogo e animação confiáveis |
| AUX-15 | [AUX-15-terrenos-mundos.md](AUX-15-terrenos-mundos.md) | AUX-14; terreno natural e mapas conectados |
| AUX-16 | [AUX-16-fisica-locomocao.md](AUX-16-fisica-locomocao.md) | AUX-15; controle físico por capacidade |
| AUX-17 | [AUX-17-camera-cinematica.md](AUX-17-camera-cinematica.md) | AUX-16; câmera estável e controle previsível |
| AUX-18 | [AUX-18-ia-navegacao.md](AUX-18-ia-navegacao.md) | AUX-15 a 17; mundo habitado e rotas válidas |
| AUX-19 | [AUX-19-combate-avancado.md](AUX-19-combate-avancado.md) | AUX-18; combate preciso, expressivo e balanceado |
| AUX-20 | [AUX-20-vfx-studio.md](AUX-20-vfx-studio.md) | AUX-19; efeitos reutilizáveis e edição automatizada |
| AUX-21 | [AUX-21-mundo-dinamico.md](AUX-21-mundo-dinamico.md) | AUX-20; clima e tempo integrados ao gameplay |
| AUX-22 | [AUX-22-equipes-companheiros.md](AUX-22-equipes-companheiros.md) | AUX-18 a 21; equipe, recrutamento e IA cooperativa |
| AUX-23 | [AUX-23-world-studio.md](AUX-23-world-studio.md) | AUX-14 a 22; ferramentas e CLI para conteúdo real |
| AUX-24 | [AUX-24-audio-espacial.md](AUX-24-audio-espacial.md) | AUX-21 a 23; som posicional e música adaptativa |
| AUX-25 | [AUX-25-gestos-input.md](AUX-25-gestos-input.md) | AUX-17 a 24; entrada espacial robusta e acessível |
| AUX-26 | [AUX-26-aventuras-conteudo.md](AUX-26-aventuras-conteudo.md) | AUX-14 a 25; ciclo completo de aventura |
| AUX-27 | [AUX-27-performance-otimizacao.md](AUX-27-performance-otimizacao.md) | AUX-26; desempenho mensurado e recursos estáveis |
| AUX-28 | [AUX-28-auditoria-release-candidate.md](AUX-28-auditoria-release-candidate.md) | AUX-27; decisão fundamentada sobre migração |

## Comando de execução no Codex

Leia integralmente `prompts/AUX-14-28/00-regras-compartilhadas.md` e `prompts/AUX-14-28/AUX-14-modelos-animacoes.md`, AGENTS.md, `.agents`, SPECs, ADRs e relatórios do AUX-13 e do complemento Pokémon 3D API. Execute somente o AUX-14 na branch `experiment/3d-engine`. Audite o estado real, implemente, integre à rota normal de gameplay, execute os testes e entregue evidências, relatório e handoff. Preserve a versão Phaser e os saves 2D. Não faça merge, push ou release. Não avance automaticamente ao próximo prompt. Para as etapas seguintes, substitua o arquivo individual e leia o handoff anterior.

## Gates
- AUX-14–17: modelos, animação, mundo, física e câmera funcionando no jogo real.
- AUX-18–20: IA, combate e VFX integrados e precisos.
- AUX-21–26: mundo vivo, equipe, ferramentas, áudio, entrada e aventuras; preservar testes das etapas anteriores.
- AUX-27–28: benchmarks comparáveis, correções de regressões e recomendação técnica. A decisão final de merge permanece com o usuário.

Metas quantitativas são propostas condicionadas ao hardware, cobertura e permissões dos assets. Nenhuma fase foi executada pelo autor dos prompts no repositório do jogo.
