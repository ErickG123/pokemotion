---
name: sdd-phase-execution
description: Execute an EXP-NN phase of PokéMotion following Specification-Driven Development (SDD), vertical implementation, and evidence-based reporting.
---

# SDD Phase Execution Skill

## Steps
1. Read `AGENTS.md`, `.agents/rules/*`, previous reports in `docs/reports/`, `docs/ROADMAP.md`, and `git status`.
2. Verify that all prerequisites from the previous `EXP-NN` phase are satisfied; if anything is incomplete, resolve or document the blocker before proceeding.
3. Author `docs/specifications/SPEC-EXP-NN-<slug>.md` with:
   - Scope & Out-of-Scope
   - Contracts & Data Models
   - Functional & Non-Functional Requirements (`RF-XX`, `RNF-XX`)
   - Error & Fallback Scenarios
   - Verifiable Acceptance Criteria
   - Traceability Matrix (Requirement -> File -> Test -> Evidence)
4. Author or update ADRs in `docs/adr/` if any architectural decision is made.
5. Implement vertically across `packages/*`, `apps/desktop/src/app/*`, and `apps/desktop/src-tauri/*`.
6. Execute all verification gates (lint, typecheck, unit, e2e, build, cargo checks).
7. Write `docs/reports/EXP-NN-<slug>-report.md` and update `docs/ROADMAP.md` and `docs/INDEX.md`.
