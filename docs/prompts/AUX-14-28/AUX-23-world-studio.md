# AUX-23 — PokéMotion 3D: PokéMotion World Studio 3D

**Branch:** `experiment/3d-engine`  
**Pré-requisito:** AUX-14 a 22; ferramentas e CLI para conteúdo real.

Leia `00-regras-compartilhadas.md`, AGENTS.md e os relatórios/handoff anteriores antes de editar. Execute esta etapa integralmente, respeitando o protocolo comum.

## Objetivo
Consolidar ferramentas de desenvolvimento orientadas a agentes/Codex, usando os mesmos schemas, assets e engines do gameplay. Não construir uma segunda implementação do jogo ou exigir edição manual para tarefas automatizáveis.

## Fases de implementação
### 23.01 — Inventário de ferramentas
Mapeie Model Inspector, Animation Studio, World Inspector, VFX Studio, Move Dex, Physics Debugger, Gesture Lab e Observatory. Consolide duplicações e identifique consumidores. Defina uma shell de ferramentas lazy-loaded com navegação, permissões de desenvolvimento, seleção de contexto e persistência de preferências. Não expor comandos destrutivos na build pública.
### 23.02 — Content API e validação
Centralize leitura, schema validation, resolução de IDs, referências, dependências e versões. Separe arquivos brutos, drafts e conteúdo ativo. Defina operação create/update/rename/delete com dry-run, diff, validação e transação/backup; nunca permitir path traversal, execução arbitrária ou remoção de arquivo fora do escopo. Web usa export/import ou mecanismo local permitido; Tauri usa comandos restritos a diretórios autorizados. Não assumir escrita no filesystem do navegador.
### 23.03 — Ferramentas espaciais
Terrain Studio: altura, materiais, regiões, splatmap, perfis e seed. World Editor: placement, rotação, escala, collider, snaps, camadas, conexões e spawn. Biome Studio: regras de vegetação/encontros e catálogo. Dungeon Studio: grafo, salas, corredores, andares e validação. Navigation Studio: superfícies, navmesh/links, origem/destino e conectividade. Reutilize renderer e física real; preview não altera save ativo. Undo/redo baseado em comandos.
### 23.04 — Ferramentas de entidade e conteúdo
Model/Animation Studio: integrar AUX-14; Encounter Studio: perfis, raridade, nível, território e simulação de IA; Move/VFX Studio: AUX-19/20 e cobertura; Evolution Studio: cadeias reais, requisitos e overrides; Quest Studio: etapas, pré-requisitos, recompensas e grafo; Physics Lab e Gesture Lab: cenários reproduzíveis. Não duplicar dados PokéAPI nem regras. Mostre erros de referência, status e fonte de assets.
### 23.05 — CLI agent-driven
Exponha comandos equivalentes a `content validate`, `assets provision`, `world generate --seed`, `world validate`, `encounters validate`, `moves coverage`, `evolutions coverage`, `vfx validate` e `report export`, adaptando à CLI real. Saída humana e JSON estável, exit code não zero em erro, filtros, dry-run, paths configurados e execução offline pós-provisionamento. Documente exemplos para Codex e como reproduzir resultados; adicione skill apenas se útil e consistente com `.agents`.

## Testes e critérios de aceite
- Teste round-trip de arquivo, schema inválido, referências quebradas, undo/redo, importação maliciosa de path, falha parcial, conflito de alteração e ausência de permissão.
- Gere mapa e encontro via CLI, edite um prop via studio, valide e abra o mapa pela rota normal; confirme ID/hash e mudança real no jogo. Faça o mesmo com um preset VFX ou habilidade válida.
- Ferramentas não carregam na rota de jogo sem necessidade, não escrevem save normal e não divergem da lógica de produção. Handoff: comandos, schemas e exemplos.

## Entregáveis obrigatórios
Atualizar SPECs/ADRs pertinentes; implementar e integrar os sistemas na rota normal; produzir testes, evidências e relatório `docs/reports/AUX-23-final-report.md`, matriz de validação e `docs/reports/AUX-23-handoff.md`. Registrar problemas, causas, mudanças, comandos, resultados, limitações e arquivos modificados. Não avançar automaticamente para a próxima etapa.
