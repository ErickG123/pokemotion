# Pokémon 3D Asset & Animation Handbook — PokéMotion V3

Guia técnico para adicionar, normalizar, validar e animar espécies Pokémon em 3D no PokéMotion.

## 1. Provisionamento do GLB (Pokémon 3D API)

```bash
node tools/assets-3d-importer.mjs --species=25,133 --forms=regular,shiny
node tools/sync-runtime-assets.mjs
node tools/world-studio-cli.mjs animations:audit
```

Os arquivos GLB ficam em `assets/3d/pokemon/{regular,shiny}/{speciesId}.glb` (fora do Git) e são sincronizados para `apps/desktop/src/assets/3d/pokemon/` junto com o decodificador DRACO local (`/assets/draco/`).

## 2. Perfil Anatômico, Posturas e Orientação

Registre a espécie em `packages/renderer-3d/src/models/pokemon-anatomy.registry.ts` (`ANATOMICAL_SPECIES_PROFILES`) e `pokemon-model-profile.ts` (`SPECIES_PROFILES`):

### Exemplo 1 — Pikachu (`speciesId: 25`, Bípede Facultativo com correção de eixo)
```ts
25: {
  anatomyClass: 'facultative_biped',
  supportedPostures: ['standing', 'quadrupedal', 'crouching'],
  defaultPosture: 'standing',
  groundContact: 'biped_feet',
  dodgeStyle: 'side_hop',
  maxTiltRad: 0.2,
  pitchCorrectionRad: -Math.PI / 2, // compensa rotação +90° X dos nós raiz em 25.glb
  runForwardLeanRad: 0.14,
}
```

### Exemplo 2 — Eevee (`speciesId: 133`, Quadrúpede)
```ts
133: {
  anatomyClass: 'quadruped',
  supportedPostures: ['quadrupedal', 'sitting'],
  defaultPosture: 'quadrupedal',
  groundContact: 'quadruped_paws',
  dodgeStyle: 'quick_dash',
}
```

## 3. Clipes Semânticos, Root Motion e Attachments

- **Mapeamento Semântico**: `resolveSemanticAnimationMap(clips)` em `pokemon-model-profile.ts` resolve clipes reais por regex semântica (`idle`, `walk`, `run`, `physical_attack`, `special_attack`, `hurt`, `faint`, `dodge`, `jump`, `fly`) sem selecionar cegamente `clips[0]`.
- **Root Motion com Preservação de Bind Pose**: `captureBindPoseRootOffsets(cloned)` grava o offset original de `root/hips/pelvis` na instanciação e `neutralizeRootMotionXZ` neutraliza apenas a deriva de animação.
- **Attachments**: `resolveSemanticSockets` vincula `mouth`, `bulb`, `tail` e `body` a ossos reais quando disponíveis ou a offsets locais normalizados por `targetHeight`.
- **Evolução ao Vivo**: `ThreeHostComponent` atualiza `playerRig` **e** `rapierWorld.updateCharacterProfile('player', nextId, types)` para refletir novas capacidades de locomoção (ex.: `terrestrial -> flying`).
