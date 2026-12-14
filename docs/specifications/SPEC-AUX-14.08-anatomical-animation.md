# SPEC-AUX-14.08 — Anatomical Animation Profiles, Skeletal Correction & Multi-Posture Locomotion

- **Fase**: `AUX-14.08`
- **Branch**: `experiment/3d-engine`
- **Status**: `ACTIVE`

## 1. Causa Raiz Comprovada (Auditoria de `25.glb` + Pipeline)
1. **Orientação de Importação em `25.glb` (Pikachu) e `15.glb` (Beedrill)**:
   - Os nós raiz de `assets/3d/pokemon/regular/25.glb` (`GLTF_created_0`, `Object_7..15`) possuem rotação `+90°` no eixo X (`quaternion [0.7071, 0, 0, 0.7071]`), inclinando o Pikachu de bruços (`+90°` para frente) em relação ao espaço Y-up do Three.js.
   - `glb-model-cache.ts` aplicava apenas `Box3` scale + translação sem corrigir a inclinação de eixo do modelo (`pitchCorrectionRad`), mantendo o Pikachu deitado de bruços em `Idle`, `Walk`, `Run` e `Attack`.
2. **Mapeamento Semântico e Posturas**:
   - `25.glb` possui apenas o clipe `'Impactrueno'` (ataque elétrico especial), enquanto `glb-model-cache.ts` só vinculava `idle`, `walk`, `attack` (`physical_attack`), `hurt` e `faint`, ignorando `special_attack` e `dodge`.
   - `pokemon-model-profile.ts` classificava espécies em apenas 6 classes fixas (`quadruped | biped | winged | serpent | aquatic | orb`) sem **Posturas múltiplas** (`standing`, `quadrupedal`, `crouching`, `airborne`, `swimming`, `hovering`, `burrowing`) nem limites anatômicos de inclinação/contato com o solo.

## 2. Requisitos
- **RF-01 (Anatomy & Posture Registry)**: Suportar perfis anatômicos (`biped`, `quadruped`, `facultative_biped`, `facultative_quadruped`, `avian`, `flying`, `hovering`, `aquatic`, `amphibious`, `serpentine`, `larval`, `subterranean`), posturas múltiplas por espécie (`standing`, `quadrupedal`, `airborne`, `swimming`, `hovering`, `burrowing`) e regras de contato com o terreno (`groundContactStrategy`).
- **RF-02 (Correção de Orientação & Pikachu)**: Corrigir `pitchCorrectionRad` (`-Math.PI / 2` para `25.glb` / `15.glb` com `rot.x > 0.5`) antes do cálculo de `Box3` e `sockets`, restaurando a postura bípede ereta do Pikachu em `Idle`/`Walk`, com inclinação controlada apenas em `Run`/`Quick Attack`/`Dodge` e binding completo de `special_attack` (`Impactrueno`) e `dodge` anatômico.
- **RF-03 (Validação de Esqueleto & Independência)**: Garantir `SkeletonUtils.clone`, ausência de compartilhamento mutável entre instâncias (2 Pikachus simultâneos) e atualização completa do perfil anatômico ao evoluir (ex.: Pikachu -> Raichu).
- **RF-04 (Anatomical Animation Inspector)**: Expor no Developer Mode (`Model Inspector` / `Observatory`) anatomia, postura, clipes reais vs procedurais, ossos e orientação.
