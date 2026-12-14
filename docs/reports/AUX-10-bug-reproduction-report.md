# AUX-10 Bug Reproduction Report

| ID | Problema Relatado | Evidência Observada em `charmander-ember-inspector.png` / Código | Severidade |
| :--- | :--- | :--- | :--- |
| B-01 | Pokémon parecendo flutuar / sombra desalinhada | `playerSprite.setOrigin(0.5, 0.8)` vs `playerShadow` em `interpY - 1` sobre frames 40×40 com padding transparente inferior | Alta |
| B-02 | Ataques em direção diferente da mira | `executePlayerMove` ignorava ponteiro do mouse e sobrescrevia `facing` com `activeTarget` silenciosamente, sem `AttackDirectionSnapshot` nem retículo | Crítica |
| B-03 | Caminhos e ponte desconectados / bordas de água quebradas | Em `createFlorestaVerdejanteMap()`, `trailY = 10 + sin(x*0.25)*1.1` ficava em `y=9` antes da ponte em `y=10..11`; `shoreAutotileBase` tinha linhas amarelas de grade e `bridge` repetia postes nas bordas | Crítica |
| B-04 | Falta de evolução, learnsets PokéAPI e maestria de golpes | `StarterSelect` / `AdventureStateService` não possuíam motor de evolução, aprendizado por nível ou maestria aplicada ao dano/cooldown | Alta |
