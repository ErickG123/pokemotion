# Rule: SDD, Testing, and Quality Gates

- Before writing implementation code for any `EXP-NN` phase, create `docs/specifications/SPEC-EXP-NN-<slug>.md` with scope, contracts, functional/non-functional requirements, error scenarios, verifiable acceptance criteria, and traceability matrix.
- Record significant architectural decisions in `docs/adr/ADR-NNNN-<slug>.md`.
- Run real checks after changes: ESLint, TypeScript typecheck, Vitest unit tests, Playwright E2E tests, and Rust `cargo fmt --check`, `cargo clippy`, `cargo test` when Rust files exist.
- Never report a check as passing without running it after the final edit.
- Write `docs/reports/EXP-NN-<slug>-report.md` at the end of each phase with real command outputs, versions, durations, status (`PASS` / `PARTIAL` / `BLOCKED`), and update `docs/ROADMAP.md` and `docs/INDEX.md`.
