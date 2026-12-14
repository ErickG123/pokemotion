# Rule: Architecture and Workspace Boundaries

- Use npm workspaces with a single root `package-lock.json`.
- All workspace packages live under `packages/*` and expose public APIs via `src/index.ts` mapped through `@pokemotion/<pkg>`.
- Dependency direction must remain acyclic:
  - `@pokemotion/contracts` has zero internal dependencies.
  - Domain packages (`pokemon-domain`, `game-domain`) depend only on `@pokemotion/contracts`.
  - Engine packages (`vision-engine`, `gesture-engine`, `input-engine`, `game-engine`, `asset-engine`, `world-engine`, `battle-engine`) depend on `@pokemotion/contracts` and domain packages, never on Angular or Tauri.
  - `apps/desktop` orchestrates engines and UI via feature-based modules (`core`, `shared`, `features`).
- Angular features must NEVER import internal files of another feature (`features/a/*` cannot import `features/b/*`).
- Keep pure TypeScript domain logic decoupled from Angular, Phaser, MediaPipe, webcam APIs, and SQLite.
