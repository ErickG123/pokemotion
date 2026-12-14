# SPEC-AUX-29.03 — Main Menu 3D Cinematic Scene & Visual Fidelity

- **Fase**: `AUX-29.3` (`AUX-29.03`)
- **Branch**: `experiment/3d-engine`
- **Status**: `ACTIVE`

## 1. Escopo
Substituir o fundo SVG/CSS geométrico e o sprite 2D do Bulbasaur no `HomeComponent` por uma cena cinematográfica real em **Three.js** (`MainMenuSceneComponent`, carregada via `@defer` para preservar o budget do bundle inicial `< 2.50 MB`).

## 2. Requisitos
- **RF-01 (Cena 3D Real)**: Terreno com elevação, caminho e rio, modelos ambientais CC0 (`KayKit` via `preloadEnvironmentModels3D()` + `buildWorld3D()`), iluminação (`HemisphereLight` + `DirectionalLight` com sombras + `Fog` + `ACESFilmicToneMapping`).
- **RF-02 (Pokémon 3D Animados)**: 3 a 4 modelos 3D reais (`instantiatePokemonModel3D`) entre `0001` (Bulbasaur), `0004` (Charmander), `0007` (Squirtle), `0025` (Pikachu), `0133` (Eevee), priorizando o líder do save quando houver save válido, com comportamentos `idle` e `walk` sobre o terreno.
- **RF-03 (Câmera Cinematográfica & Acessibilidade)**: Movimento suave de contemplação focado na região centro-direita, respeitando `reducedMotion` / `prefers-reduced-motion` e qualidade gráfica.
- **RF-04 (Organização da Interface)**: Manter o gradiente lateral esquerdo legível, logotipo `PokéMotion` / `3D ADVENTURE`, ações principais do jogador, estado real de save (`Continuar` / `Nova Aventura`), remover o indicador técnico `Navegador Web (Fallback)` da tela inicial e agrupar ferramentas técnicas em acesso discreto de Modo Desenvolvedor.
- **RF-05 (Ciclo de Vida)**: `DestroyRef` encerra `requestAnimationFrame`, `ResizeObserver`, rigs, `world3d` e `WebGLRenderer` ao sair do menu; fallback estático apenas se WebGL falhar.
