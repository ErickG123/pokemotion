# Asset Provisioning Handbook — PokéMotion V3

## 1. Fontes e Scripts Automatizados

| Recurso | Comando | Manifest & Hashes | Licença |
|---|---|---|---|
| **Ambiente 3D KayKit** | `node tools/environment-3d-importer.mjs` | `assets/3d/manifests/environment-models.manifest.json` (29 entradas SHA-256) | `CC0-1.0` |
| **Pokémon 3D API (GLB)** | `node tools/assets-3d-importer.mjs --preset=starters-and-wilds --forms=regular,shiny` | `assets/3d/manifests/pokemon-models.manifest.json` | Experimental local (não redistribuir) |
| **Sincronia Runtime & DRACO** | `node tools/sync-runtime-assets.mjs` | Copia `assets/3d`, `draco`, `content`, `wasm` para `apps/desktop/src/assets/` | Automatizado em `prestart`/`prebuild` |

## 2. Validação de Integridade e Cobertura

```bash
node tools/world-studio-cli.mjs assets:coverage
node tools/world-studio-cli.mjs animations:audit
npm run content:validate
```

## 3. Política de Qualidade e Proveniência

- `BuiltWorld3D` reporta separadamente `kaykitInstances` (assets CC0 externos), `originalAssetInstances` (geometrias estilizadas multi-parte originais: flores, cogumelos, samambaias, berries, cristais, cactos, placas) e `fallbackInstances` (apenas quando um modelo externo falha ao carregar).
- Recursos externos de terceiros que exijam download manual não são declarados como adquiridos sem verificação binária de cabeçalho (`glTF` / JSON / `PNG`).
