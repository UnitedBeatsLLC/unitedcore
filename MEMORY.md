# MEMORY.md — UnitedCore architecture observations & design preferences

> Internal notes for successor agents: what this codebase is, what it prefers, and what hurts. Keep entries terse and true. Not user documentation.

## Repo shape

- **unitedcore** = product/pilot surface over the **AngelAgent** platform (git submodule, pin policy in `docs/ai/planning/CONSENSUS_PLAN.md`). Other pins: aicrm, hyperbot, lumbros (latest-tracking). Recursion warning: recent AngelAgent pins nest `AngelAgent/HyperNexus` — full recursive init clones the entire platform repo and can take 10+ minutes; **tests do not need it** (64/64 passes without). Init it lazily.
- **Fresh-clone contract**: `git clone --recurse-submodules` + `npm ci` + `npm test` must stay green (docs/DEPLOY.md). `archive/` intentionally untracked; `node_modules/` ignored.
- `build/` keeps built binaries even on `npm run clean` (clean deliberately preserves them).

## Design preferences (baked in)

- TypeScript where types add value. Vitest is THE test framework (CJS test stack archived to `archive/`).
- React 18.2.0 is the platform-shared pin — do not unilaterally bump; re-validate `zustand` compat first (REJECTED bump to 19.x/24.x documented in CHANGELOG).
- Forms over config files; tooltips over docs; generated state must never live under `src/` (localStorage→Postgres migration rejects it).
- Destructive ops archive, never delete (`scripts/archive-merged-branches.mjs`, branch-name `.archived-` prefix).
- Print architecture: print sources live in `src/print/`; `routes.js` registers **null routes** for print (html2canvas renders in-app). Do not "fix" those routes.

## Painful lessons (don't relitigate)

- **mocked-suite honesty**: green tests masked 3 production faults (mismatched pin, MCP stdio dead, file:// CORS). Now: probe cards + degraded banners + pin-hygiene script. Never let a test's green imply production health.
- **v0.9.0 tenant-isolation flaws** (documented in VersionHistory.js) were closed per unit tests but never negative-tested cross-tenant; that suite is a release gate.
- **Multi-lane shared machine hazards**: other agent lanes share this browser (Edge CDP 9222), this Google account, and this repo. Expect: git index.lock races (WAIT, never delete the lock), CDP input-buffer collisions (tag lane identity in every prompt), formatter churn in working trees (commit generated churn as `chore(format)` only when no lane owns the file), and briefs that disagree (commit ids > version numbers).
- **fileURLToPath leaves a trailing separator on Windows** — `ROOT + sep` double-slashes and 403s everything (hit in `scripts/serve-dashboard.mjs`, fixed; remember for any path-guard code).
- Muse/other WebUI send-scripts: app-level synthetic `input` handlers can hang `Runtime.evaluate` (observed on muse.ai). Prefer CDP `Input.insertText` for typing into web apps.

## Version discipline

- Single source: `VERSION.md`; `CHANGELOG.md` mirrors; commit messages carry the version string. Never hardcode versions in app logic.
- Business-state changes must update `docs/STATUS.md` in the same commit; disputed facts get a verify-block until Robert/Bobbi rule.
