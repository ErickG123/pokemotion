# ADR-0002: Seleção de Versão do Phaser e Modelo de Simulação Fixed-Step

- **Status**: Aceito (validado via spike na EXP-00)
- **Data**: 2026-12-14
- **Contexto**: O pacote `phaser` no npm possui a linha 3.x e a recém-publicada linha 4.x (`4.3.0`). O PokéMotion exige uma engine 2D estável, compatível com TypeScript `strict`, Angular 22 zoneless e arquitetura onde o domínio é a única autoridade de posição/colisão/dano.
- **Decisão**:
  - Fixar `phaser` na versão estável `3.90.0` no `package.json` e `package-lock.json` (última release estável da linha 3.x, com API madura, tipagem TypeScript completa e ecossistema consolidado para top-down 2D tilemaps/sprites, evitando quebras da linha 4.x).
  - A simulação de jogo roda em **passo fixo (`fixedDeltaMs = 1000 / 60`, ~16.6667 ms)** dentro de `@pokemotion/game-engine`, com acumulador de tempo limitado (`maxFrameDeltaMs = 100 ms` para evitar espiral da morte) e interpolação (`alpha`) apenas na camada de renderização Phaser.
  - Phaser **não** gerencia física autoritativa nem `setInterval`; ele recebe o snapshot interpolado do estado e emite apenas eventos de renderização/ciclo de vida.
  - Replay futuro usará apenas a stream de `InputIntent` por tick + seed inicial do RNG.
- **Consequências**:
  - Determinismo de gameplay independente do refresh rate do monitor (60Hz, 120Hz, 144Hz).
  - Zero mistura entre APIs de Phaser 3 e Phaser 4.
