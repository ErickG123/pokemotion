# AUX-20 — PokéMotion 3D: Pokémon 3D VFX Studio

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-19; efeitos reutilizáveis e edição automatizada.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Consolidar a biblioteca tridimensional de efeitos e uma ferramenta que configure e valide os mesmos efeitos utilizados pelos golpes reais. Priorizar Three.Quarks ou Effekseer conforme decisão/benchmarks do AUX-13, não manter dois runtimes ativos por padrão.

## Fases de implementação
### 20.01 — Auditoria de cobertura e fontes
Inventarie efeitos, texturas, materiais, presets, licenças, hashes e consumidores. Avalie exemplos oficiais autorizados dos runtimes e assets complementares. Não afirmar disponibilidade de efeitos originais Pokémon em pacote universal. Diferencie importado, adaptado, original e fallback. Inspecione em runtime os VFX ativos por golpe; corrija efeitos registrados que não aparecem no gameplay.
### 20.02 — Schema de efeitos
Defina schema versionado e validado, com ID, runtime, fonte, emitter, bursts, lifetime, curva, cor, alpha, tamanho, velocidade, gravidade, trail, textura, blend, material, orientação, espaço local/mundo, socket, fases e orçamento. Restringir valores, paths e tipos; nada de execução de código arbitrário recebido de JSON. VFX não é autoridade de dano. Defina adaptação de escala e eixo frontal conforme model registry. Importações/exportações reproduzíveis por CLI, dry-run e validação.
### 20.03 — Runtime e composição
Integre efeitos charge, cast, projectile, beam, trail, impact, persistent, aura, heal, shield, status e evolução. Reuse pooling/batching; reset completo ao reutilizar objeto. Prefira materiais compartilhados e parâmetros por instância; evite mudar material global. Pré-aqueça shaders e texturas sem bloquear webcam. Attachments acompanham animação; projétil visual segue entidade lógica; efeito no chão resolve superfície correta. Limite luzes, partículas e efeitos persistentes. Limpeza em cancelamento, derrota e mudança de mapa.
### 20.04 — Biblioteca elemental
Defina presets reconhecíveis para os 18 tipos; distinguir forma, movimento e impacto, não apenas recoloração. Implemente variantes para fogo (Ember/Fire Spin/Flamethrower), água (Water Gun/Bubble), grama (Vine Whip/Razor Leaf), elétrico (Thunder Shock/Thunderbolt), físico (Tackle/Scratch/Quick Attack) e demais golpes jogáveis. Vincule ao catálogo do AUX-19. Sem inventar golpes oficiais ou assets proprietários. Intensidade de maestria só altera geometria de gameplay se a regra do combate determinar.
### 20.05 — Studio e CLI
UI com seleção de Pokémon/golpe/preset, preview 3D, timeline, emissor/socket, edição de curvas, partículas, textura, cor, tamanho, direção, trajetória, duração, impacto e áudio referenciado. Pause/step/replay; mostre limites físicos sobrepostos. Salve draft separado, valide, compare diff e publique localmente para conteúdo só mediante ação explícita. Undo/redo e reset. CLI para listar/validar/gerar presets, importar recursos autorizados e rodar smoke tests; adaptar aos scripts reais. Nenhuma ferramenta pode salvar diretamente dados arbitrários em caminhos fora do projeto.

## Testes e critérios de aceite
- Schema inválido, path inválido, emitter ausente, socket ausente, cancelamento, pooling, múltiplas instâncias, troca de mapa, oito direções e ângulos intermediários. Compare editor e gameplay pelo mesmo ID e hash.
- Demonstre pelo menos os 18 presets e os golpes prioritários efetivamente jogáveis, registrando quais são base reutilizável vs efeito final. Capture preparação, emissão, trajetória e impacto em sequência.
- Benchmark com 1/5/10 emissores simultâneos e webcam ativa quando disponível; documente orçamento e degradação visual sem alterar hitboxes. Handoff: schema, presets, comandos e cobertura.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-20-final-report.md`, matriz de validação e `docs/reports/AUX-20-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
