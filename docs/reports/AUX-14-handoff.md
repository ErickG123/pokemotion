# AUX-14 -> AUX-15 Handoff Tecnico

- **Branch**: `experiment/3d-engine`
- **Manifest ativo**: `assets/3d/manifests/pokemon-models.manifest.json` (`80` GLBs locais da Pokemon 3D API em `/assets/3d/pokemon/{form}/{speciesId}.glb` + decoder Draco em `/assets/draco/`).
- **Convencao de eixos**: `X` horizontal, `Y` altura (`Box3.min.y = 0`), `Z` profundidade.
- **Contratos prontos para Fisica/Terrenos (AUX-15/16)**:
  - `resolvePokemonModelProfile3D(speciesId)` fornece `colliderRadius`, `colliderHalfHeight`, `canWalk`, `canFly`, `canSwim` e `baseElevationY`.
  - `LocomotionAnimationController3D` consome `effectiveSpeed` pos-colisao para evitar caminhada contra paredes.
- **Pendencias**: `12` variantes shiny ausentes na API; validacao fisica de webcam e desktop WebView2 pendentes.
