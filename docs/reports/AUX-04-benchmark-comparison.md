# AUX-04 — Comparação de Benchmarks
- **Baseline**: Inferência síncrona na main thread em `rAF` + Signals a cada frame de inferência.
- **Pós-correção**: Inferência isolada em `vision.worker.ts` (`40.14 kB` gzipped), `inFlight <= 1`, Signals limitados a ~15Hz, IA de 10/25/50/100 Pokémon abaixo de `16 ms` em Node/Vitest.
