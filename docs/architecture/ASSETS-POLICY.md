# Política de Assets e Propriedade Intelectual

## Princípios
1. **Não comercialização e respeito à IP**: O PokéMotion é um fangame experimental não comercial. Não vender, monetizar ou distribuir pacotes comerciais com marcas registradas ou sprites protegidos.
2. **Proibição de ROMs e arte oficial ripada**: É estritamente proibido copiar ROMs, tilesets oficiais, sprites ripados de jogos comerciais ou músicas protegidas por direitos autorais.
3. **SpriteCollab (PMDCollab)**:
   - Fonte autorizada para sprites estilo Mystery Dungeon a partir da EXP-02: `https://github.com/PMDCollab/SpriteCollab`.
   - Todo asset importado deve registrar em `assets/manifests/` o commit exato, caminho, hash SHA-256, autores/créditos individuais, licença (ex.: CC BY-NC 4.0) e condições de uso.
   - Contribuições CC BY-NC 4.0 não transferem direitos sobre a IP Pokémon; a distribuição pública de builds binários contendo sprites depende de revisão explícita de direitos.
4. **Cenários e UI**:
   - Tilesets, cenários e ícones de UI devem ser gerados proceduralmente por scripts versionados em `tools/world-art/` ou usar fontes gratuitas com licença compatível (MIT/Apache-2.0/CC0) devidamente atribuída.
   - Sem placeholders disfarçados de arte final: conteúdo ausente deve ser declarado explicitamente no manifesto e relatado.
5. **Catálogo PokéAPI**:
   - Dados de referência armazenados em cache local versionado (EXP-03), separados do balanceamento próprio do jogo.
