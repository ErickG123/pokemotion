# AUX-28 — Comparação 2D (Phaser) vs 3D (Three.js + Rapier3D) & Recomendação

## 1. Comparação Objetiva
- **Visual e Profundidade:** A versão 3D resolve definitivamente problemas de perspectiva 2.5D, flutuação de sprites, alinhamento de sombras (sombras reais + `groundAnchorY` único) e conectividade de rampas/pontes/rios (`sampleTerrain3D`).
- **Cobertura de Assets:** Pokémon 3D API + KayKit CC0 fornecem modelos reais sem placeholders cônicos/esféricos nos biomas principais.
- **Desempenho e Bundle:** O chunk inicial permanece em `1.90 MB` graças ao lazy-loading de `three-host-component` (`5.20 MB`), com telemetria `p50/p95/p99` e controle adaptativo com histerese.
- **Manutenção:** Manter duas engines (`phaser-host` e `three-host`) aumenta o custo de evolução de UI/gameplay caso ambas sigam ativas por muito tempo.

## 2. Recomendação Fundamentada
- **Recomendação:** Promover a engine Full 3D como caminho principal após validação manual do usuário com webcam física na build Web/Tauri e conclusão da reformulação de UI (**AUX-29**). Não realizar merge automático para `main` antes da decisão explícita do usuário.
