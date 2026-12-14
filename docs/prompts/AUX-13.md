# AUX-13 — PokéMotion 3D: Full 3D Engine Experiment, Gameplay Migration & Visual Overhaul

**Branch:** `experiment/3d-engine`

## 1. Contexto
Experimento tridimensional completo do PokéMotion utilizando Three.js, modelos GLB animados, física tridimensional (Rapier3D), cenários 3D e efeitos especiais tridimensionais, preservando integralmente a versão Phaser na branch original.

## 2. Objetivos Principais
1. Preservar integralmente a versão original em Phaser.
2. Criar e isolar a branch experimental `experiment/3d-engine`.
3. Implementar engine de renderização 3D (Three.js).
4. Importar modelos tridimensionais de Pokémon e cenários.
5. Implementar animações corporais (`AnimationMixer`).
6. Implementar física, gravidade e colisões (`@dimforge/rapier3d-compat`).
7. Corrigir contato dos personagens com o terreno.
8. Implementar câmera tridimensional.
9. Integrar controles existentes por webcam, teclado e mouse.
10. Migrar movimentação de Pokémon selvagens e combate para o espaço 3D.
11. Integrar efeitos especiais (`three.quarks`).
12. Implementar cenários e dungeons procedurais 3D.
13. Reaproveitar sistemas existentes de gameplay, evolução, aprendizado, maestria e persistência.
14. Validar desempenho no navegador e compatibilidade com Tauri.

## 3. Complemento: Integração prioritária da Pokémon 3D API
Fontes autorizadas pelo usuário para consumo no experimento:
- `https://github.com/Pokemon-3D-api/assets`
- `https://github.com/Pokemon-3D-api/api-server`
- `https://pokemon-3d-api.github.io/Showcase/`

Requisitos:
- Integrar a Pokémon 3D API ao catálogo da PokéAPI com provisionamento automatizado de GLBs.
- Identificar clipes de animação, normalizar escala/orientação/pivô, manter cache local offline e carregamento sob demanda.
- Provisionar iniciais, cadeias evolutivas completas e espécies selvagens dos mapas atuais, documentando procedência e distinguindo autorização de consumo de licença de redistribuição pública.
