# AUX-24 — PokéMotion 3D: Spatial Audio & Sound Engine

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-21 a 23; som posicional e música adaptativa.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Criar áudio 3D coerente com posição, bioma, combate e eventos, com funcionamento Web/Tauri e controles acessíveis. Priorizar assets autorizados e evitar bloqueio de captura.

## Fases de implementação
### 24.01 — Auditoria e fontes
Mapeie áudio existente, licença, formato, duração, tamanho, consumidores e estado. Pesquise bibliotecas gratuitas autorizadas e recursos próprios para passos, água, vento, floresta, cavernas, impactos, ataques e UI. Não copiar música ou cries oficiais sem permissão aplicável. Use fallback original identificado. Defina manifest com categoria, fonte, hash, loop, ganho padrão e variantes. Pré-processe e normalize loudness sem clipping; preserve originais conforme licença.
### 24.02 — Audio Engine
Reutilize Web Audio API e Three.js AudioListener/PositionalAudio quando apropriado. Um listener por sessão; defina posição/orientação (câmera ou personagem conforme experiência). Separe buses master, music, ambient, sfx, UI e voice/cries se aplicável. Implementar desbloqueio por interação do usuário, estado suspended, foco/visibilidade, pausa, erro de decodificação, controle de volume e mute. Não solicitar microfone para reconhecimento de mãos. Evite criar AudioContext por efeito.
### 24.03 — Som posicional
Emissores por Pokémon, passos, projéteis, impacto, rio, cachoeira, objetos e NPCs. Defina distância de referência, rolloff, limite de vozes, prioridade e virtualização de fontes distantes. Use eventos de footstep/animação quando confiáveis; não emitir a cada frame. Superfícies de grama, terra, pedra, água e madeira com variantes. Projete sons de combate a partir do AttackContext; cancelamento/loop e cleanup. Oclusão acústica aproximada opcional, com orçamento.
### 24.04 — Música e ambiente
Camadas de ambientação por bioma, ciclo temporal/clima e estado de combate; crossfade sem reiniciar continuamente. Transição exploração → combate → retorno, chefe, evolução e dungeon. Evite mudanças bruscas e loops sobrepostos. Presets de áudio espacial/estéreo e redução de volume de efeitos; informações de gameplay também visuais, não exclusivamente sonoras.
### 24.05 — Ferramentas e integração
Audio Inspector com fonte, bus, estado, duração, ganho e posição; preview utiliza mesma engine. CLI valida paths/licenças e referencias. Integre eventos do clima, inventário, missões e companheiros. Configurações persistidas no adaptador experimental.

## Testes e critérios de aceite
- Teste autoplay bloqueado, ativação por clique, mute/volume, perda de foco, mudança de mapa, 20 emissores, efeito cancelado, arquivo ausente, loop encerrado e cleanup. Teste Web e Tauri quando possível.
- No jogo, caminhe de grama para ponte, aproxime-se/afaste-se do rio, ataque, entre em caverna, volte e pause. Verifique atenuação, transições, ausência de sons duplicados e nenhuma regressão da webcam.
- Documente fontes, ganhos, limites de vozes, testes de reprodução real vs mocks e métricas. Handoff: eventos e manifest.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-24-final-report.md`, matriz de validação e `docs/reports/AUX-24-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
