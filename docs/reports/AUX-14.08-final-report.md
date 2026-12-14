# AUX-14.08 — Relatório Final: Anatomical Animation Profiles, Skeletal Correction & Multi-Posture Locomotion

- **Branch**: `experiment/3d-engine`
- **Status**: **PASS (Web/Vitest/E2E PASS; Webcam física pendente)**
- **Data**: 2026-12-14

## 1. Causa Raiz Identificada
- A auditoria binária de `assets/3d/pokemon/regular/25.glb` revelou que seus nós raiz (`GLTF_created_0`, `Object_7..15`) possuíam rotação `+90°` no eixo X (`quaternion [0.707, 0, 0, 0.707]`), inclinando o Pikachu de bruços no chão, enquanto `4.glb`, `7.glb` e `26.glb` usavam `-90°` X.
- Adicionalmente, o único clipe embutido em `25.glb` (`'Impactrueno'`) não estava vinculado ao estado `attack` no `glb-model-cache.ts`, e o sistema não separava anatomia, postura, contato com o solo e estilo de esquiva.

## 2. Entregas Realizadas
- **Registro Anatômico & Posturas (`packages/renderer-3d/src/models/pokemon-anatomy.model.ts` + `pokemon-anatomy.registry.ts`)**:
  - Suporte a `14` classes anatômicas (`biped`, `quadruped`, `facultative_biped`, `amphibious`, `avian`, `flying`, `hovering`, `aquatic`, `serpentine`, `larval`, `subterranean`, etc.), `9` posturas (`standing`, `quadrupedal`, `crouching`, `airborne`, `swimming`, `hovering`, `burrowing`, etc.), `groundContactStrategy`, `dodgeStyle` e `validateSkeletonCompatibility`.
  - Pikachu (`25`) configurado como `facultative_biped` (`standing` em `Idle`/`Walk`, `quadrupedal` em corrida rápida), `pitchCorrectionRad: -Math.PI / 2`, `biped_feet`, `side_hop`.
- **Pipeline GLB (`packages/renderer-3d/src/models/glb-model-cache.ts`)**:
  - Compensação de orientação (`orientationGroup` com `pitchCorrectionRad` / `yawCorrectionRad`) aplicada **antes** do `Box3` de escala e contato com o solo.
  - Binding de `special_attack` (`Impactrueno`) e fallback procedural restrito por `maxTiltRad` e anatomia.

## 3. Evidências Executadas
- `npm run ci`: **PASS** (`41/41` arquivos, `104/104` testes Vitest, `eslint`, `prettier`, `tsc`, `ng build`).
- `npx playwright test apps/desktop/e2e/aux14-08-pikachu-anatomy.spec.ts`: **PASS** (`1/1` em `33.3s`, `0` erros de console).
- Sequência visual inspecionada em `docs/reports/assets/aux-14.08/`:
  - `01-pikachu-menu-upright.png` (Pikachu ereto no menu 3D)
  - `02-pikachu-idle.png` (Idle bípede centralizado na sombra)
  - `03-pikachu-walk.png` (Caminhada ereta)
  - `04-pikachu-attack.png` (`Thunder Shock` com VFX + dano real)
