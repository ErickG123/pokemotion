# AUX-02 — Matriz de Validação Funcional
| Funcionalidade | Status | Evidência |
|---|---|---|
| Catálogo 30 espécies (SpriteCollab + PokéAPI) | **PASS** | `spritecollab-cli.mjs`, `pokeapi-sync.mjs`, `pokemon-domain/src/index.spec.ts` |
| Spawn seguro + IA 7 perfis + A* | **PASS** | `ecosystem.spec.ts`, `aux01-floresta-verdejante.png` |
| Combate 18 tipos + projéteis + VFX pixel-art | **PASS** | `battle-engine/src/index.spec.ts`, `PhaserHostComponent` |
| Gestos avançados + `GestureStateMachine` + Gesture Lab | **PASS** | `gesture-engine/src/index.spec.ts`, `GestureLabComponent` |
| Combate completo pela webcam física | **NÃO VERIFICADO** | Pendente de execução manual em `AUX-02-manual-hardware-validation.md` |
