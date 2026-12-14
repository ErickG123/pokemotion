---
name: verification-and-gates
description: Run PokéMotion quality gates (ESLint, TypeScript, Vitest, Playwright, Angular build, Rust cargo checks) and record honest evidence.
---

# Verification and Gates Skill

## Commands
- `npm run lint` — ESLint across workspaces + formatting check
- `npm run typecheck` — TypeScript strict check across packages and `apps/desktop`
- `npm run test` — Vitest unit tests
- `npm run build` — Angular production web build
- `npm run test:e2e` — Playwright smoke/E2E tests against built or served web app
- `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test` inside `apps/desktop/src-tauri`

## Evidence Rules
- Record exact command, exit code, duration, and key output in `docs/reports/EXP-NN-<slug>-report.md`.
- If hardware (physical webcam) or toolchain (MSVC build tools for Tauri desktop binary) is unavailable, mark that specific check as `NÃO VERIFICADO` or `BLOCKED` with the exact error log. Never fabricate pass results.
