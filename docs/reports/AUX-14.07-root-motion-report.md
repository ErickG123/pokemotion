# AUX-14.07 — Auditoria e Neutralização de Root Motion

- `neutralizeRootMotionXZ(objectRoot)` zera deslocamentos XZ em ossos raiz (`/root|hips|pelvis|skeleton/i`) após `mixer.update(dtSec)`, garantindo que `FixedStepExplorerSimulation` + `RapierPhysicsWorld3D` permaneçam como autoridade única da posição e evitando afastamento entre modelo visual e collider.
- Validado por teste unitário em `packages/renderer-3d/src/models/locomotion-sync.spec.ts`.
