# Rule: Phaser and Simulation Loop

- Phaser is strictly an adapter/renderer for the pure TypeScript simulation in `@pokemotion/game-engine` and `@pokemotion/game-domain`.
- Maintain a single authority for entity position, collision, and damage inside the domain/simulation layer.
- Use fixed-timestep simulation (`fixedDeltaMs`) driven by `requestAnimationFrame` delta accumulation in the engine adapter — **never** use `setInterval` for game simulation.
- Pin the Phaser version in `package.json` and `package-lock.json` after spike verification; document used APIs in ADR and do not mix Phaser 3 and Phaser 4 APIs.
- Destroy Phaser game instances cleanly on Angular component teardown (`ngOnDestroy` / `DestroyRef`).
