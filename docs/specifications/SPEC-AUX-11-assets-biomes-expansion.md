# SPEC-AUX-11 — Expansao da Biblioteca de Assets, Integracao PMDCollab RawAsset e Reconstrucao dos Biomas

## 1. Escopo
- Auditar e documentar fontes externas de tilesets e objetos ambientais (`PMDCollab/RawAsset`, `Otaku17/pmdm`, `SkyTemple/skytemple-dtef`, `Puny World`, `The Pixel Nook`, `Anokolisa`, `PixelHole`).
- Respeitar rigorosamente licencas: excluir rips comerciais do `PMDCollab/RawAsset` do build distribuivel e evitar copia de codigo GPL (`skytemple-dtef`), implementando parser DTEF clean-room proprio (`tools/dtef-importer.ts`).
- Expandir o atlas `assets/environment/atlases/overworld-pmd-v2.png` para `256x256 px` (16x16 tiles) combinando PixelHole local, Puny World CC0 e tiles originais multi-bioma.
- Criar catalogo semantico (`packages/world-engine/src/terrain-catalog.ts`) e expandir `createRegionMap` para cobrir biomas externos, interiores funcionais e perfis visuais de dungeon.
- Integrar troca de regioes, renderizacao semantica e interacao com baus/placas/portais (`KeyE` / `pinch`) no gameplay normal (`PhaserHostComponent` + `GameShellComponent`).

## 2. Requisitos Verificaveis
1. `tools/asset-downloader.mjs` baixa fontes CC0 autorizadas (`punyworld-overworld-tileset.png`) com verificacao idempotente e sem depender de packs pagos.
2. `tools/dtef-importer.ts` realiza parsing clean-room de diretorios DTEF (24x24 px) sem dependencias GPL.
3. `assets/environment/manifests/sources-manifest.json` classifica explicitamente `LicenseVerified`, `Imported`, `Restricted` e `PendingDownload`.
4. `packages/world-engine/src/terrain-catalog.ts` mapeia cada `TileKind` para frame index valido em `overworld-pmd-v2.png` e indica `overlayOnGround` quando aplicavel.
5. Todos os biomas, interiores e dungeons em `REGION_CATALOG` passam em `validateWorldMap()` (spawn e portais 100% alcancaveis).
6. `PhaserHostComponent` renderiza todos os biomas, interiores e dungeons e processa `KeyE` / `pinch` para baus (`+25 XP`, `+20 HP`, frame aberto `105`), placas e portais.
7. E2E Playwright (`apps/desktop/e2e/aux11-multi-biome.spec.ts`) valida troca de regioes e captura screenshots sem erros de console.

## 3. Fora de Escopo
- Redistribuicao de rips comerciais contidos em `PMDCollab/RawAsset`.
- Download automatizado de packs do itch.io que exigem interacao manual (`the-pixel-nook`, `anokolisa`).
