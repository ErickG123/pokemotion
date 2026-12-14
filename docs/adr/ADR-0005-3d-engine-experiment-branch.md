# ADR-0005: Experimentacao 3D Isolada (Three.js + Rapier3D + Three.Quarks)

- **Status**: Proposed (Experimental on `experiment/3d-engine`)
- **Contexto**: As fases EXP-00..AUX-12 consolidaram um dominio puro em `@pokemotion/*` desacoplado do Phaser, com Phaser atuando apenas como adaptador de renderizacao 2D/2.5D. O usuario solicitou avaliar uma versao Full 3D sem perder a base Phaser de `main`.
- **Decisao**:
  1. Isolar todo o experimento na branch `experiment/3d-engine` (mantendo `main` intacta).
  2. Reaproveitar integralmente os pacotes de dominio (`@pokemotion/contracts`, `@pokemotion/game-domain`, `@pokemotion/pokemon-domain`, `@pokemotion/world-engine`, `@pokemotion/battle-engine`, `@pokemotion/input-engine`, `@pokemotion/vision-engine`, `@pokemotion/gesture-engine`, `@pokemotion/content-engine`).
  3. Criar novos modulos desacoplados `packages/renderer-3d` (Three.js + Three.Quarks) e `packages/physics-3d` (`@dimforge/rapier3d-compat`), mantendo a alternancia limpa no `GameShellComponent` sem inicializar Phaser e Three.js simultaneamente.
- **Consequencias**:
  - Zero duplicacao das regras de combate, IA, evolucao, learnsets, maestria, gestos ou Vision Worker.
  - Decisao final de migracao permanece com o usuario apos benchmarks e comparacao 2D vs 3D.
