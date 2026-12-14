# AUX-10 Root Cause Analysis

1. **Ancoragem e Sombras (`B-01`)**: `origin(0.5, 0.8)` em spritesheets PMDCollab (`40×40` / `48×48`) alinhava o rodapé do frame abaixo dos pés reais do sprite, enquanto a sombra permanecia em `interpY - 1` sem considerar elevação de espécies voadoras/flutuantes.
2. **Mira e Direção de Ataques (`B-02`)**: ausência de conversão `screenToWorld` para o cursor do mouse, ausência de `AttackDirectionSnapshot` imutável por instância de ataque e ausência de indicador visual de mira no HUD/cena.
3. **Conectividade de Caminhos, Ponte e Água (`B-03`)**: curva senoidal `trailY` desalinhada da entrada da ponte (`y = 10..11`) + máscaras de margem `32..47` no atlas `overworld-pmd-v2.png` mantendo linhas de grade do gerador base.
4. **Progressão Pokémon (`B-04`)**: `pokemon-domain` possuía apenas atributos base e 4 golpes iniciais fixos, sem curvas de crescimento, cadeias evolutivas, pedras evolutivas, learnsets por nível ou maestria de golpes.
