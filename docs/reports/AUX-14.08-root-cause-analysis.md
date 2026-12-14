# AUX-14.08 — Análise de Causa Raiz: Postura Inclinada do Pikachu e Perfis Anatômicos

- **Data**: 2026-12-14
- **Modelo auditado**: `assets/3d/pokemon/regular/25.glb` (`glTF-Transform v4.3.0`, `45` joints, `1` skin `GLTF_created_0`, `1` clipe `'Impactrueno'`).

## Evidências Encontradas
1. **Rotação raiz `+90° X` (`[0.707, 0, 0, 0.707]`) nos nós de `25.glb` (e `15.glb`)**:
   - Enquanto `4.glb` (Charmander), `7.glb` (Squirtle) e `26.glb` (Raichu) possuem rotação `-90° X` (`[-0.707, 0, 0, 0.707]`) compatível com Y-up, `25.glb` possui `+90° X`, inclinando o modelo 90° para frente (de bruços no chão, confirmado visualmente no screenshot `menu-1366x768-with-save.png`).
2. **Clipe `'Impactrueno'` não vinculado a ações jogáveis**:
   - `glb-model-cache.ts` vinculava apenas `idle`, `walk`, `attack` (`physical_attack`), `hurt` e `faint`, deixando `special_attack` sem uso e `idle`/`walk`/`dodge` em fallback genérico indistinto por anatomia.
3. **Ausência de separação entre Anatomia, Postura e Contato com o Solo**:
   - O sistema não diferenciava espécies facultativas (como Pikachu: bípede em `Standing`/`Walk` e ágil inclinado em `Run`/`Quick Attack`) nem tipos aquáticos/voadores que caminham em terra (Squirtle, Psyduck, Pidgey).
