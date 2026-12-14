# AUX-28 — Release Readiness Matrix (Experimental 3D RC)

| Área / Fluxo | Status | Evidência | Observação |
| --- | --- | --- | --- |
| Build Web & Lazy Chunking (`1.90 MB` inicial) | `PASS` | `npm run ci` (`ng build`) | `three-host-component` em chunk lazy |
| Content Validation (`20` moves, `5` regiões, `12` quests) | `PASS` | `node tools/validate-content.mjs` | `0` issues |
| Modelos Pokémon 3D (`Pokemon-3D-api` cache) & Locomoção | `PASS` | `vitest` + E2E `aux16` | Animação sincronizada à velocidade real |
| Assets Ambientais 3D (`KayKit CC0`) & Terreno | `PASS` | `environment-3d-importer.mjs` + E2E `aux15-01` | `15/15` validados, `0` 404s |
| Física Rapier3D (`1/60s` fixo) & Perfis de Locomoção | `PASS` | `packages/physics-3d/src/index.spec.ts` | Determinismo 30/60/120 FPS |
| Câmera, Oclusão por Instância & Projeção | `PASS` | `camera-controller-3d.spec.ts` + E2E `aux17` | Sem mutação global de material |
| IA, A*, Linha de Visão & Combate 3D | `PASS` | `navigation-3d.spec.ts` + `combat-execution.spec.ts` | `10/50` agentes no orçamento |
| VFX 3D (`three.quarks`, 18 tipos) & Áudio Espacial | `PASS` | `vfx-3d-engine.spec.ts` + `spatial-audio.spec.ts` | Teto de emissores e 12 vozes |
| Clima/Tempo, Equipe, Studio CLI & Telemetria | `PASS` | `dynamic-world`, `team-companions`, `world-studio`, `performance-monitor-3d` | `40/40` arquivos de teste |
| Rust / SQLite (`src-tauri`) | `PASS` | `cargo test` (`9/9`) | Migrations v1/v2 e backup validados |
| Webcam Física & Tauri Windows Bundle | `NOT RUN` | — | Requer dispositivo físico / build local Windows |
