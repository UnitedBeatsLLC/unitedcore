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
- **Daemon/process hazards (2026-12-03, cost us hours — burned into doctrine):** (1) processes spawned from tool calls DIE when the call ends — `nohup`, `disown`, `start /b` all lose; start services from the demo/owner terminal instead (the T-30 checklist is the designed home). (2) **Timed-out start commands leave zombie servers** — five `next dev` instances raced one `.next` and corrupted its manifests; recovery = kill the port owner **by PID** (`Get-NetTCPConnection -LocalPort X`) + every matching node, ARCHIVE the build dir (never delete), single fresh start. (3) cmdline pattern-matching misses some processes (`*next dev*` ≠ all Next servers) — always verify the port owner by PID. (4) `npm --prefix X install` from a parent cwd misreads workspace roots (`~/package.json` exists on this box!) and `NODE_OPTIONS=--tls-min-v1.3` (machine-wide) breaks registry TLS — install from inside the package dir with `NODE_OPTIONS=--tls-min-v1.2`.
- **Lint-runner hazards**: pi-lens STOP messages can be STALE captures racing your writes ("workspace changed since capture"); always grep current bytes before re-fixing — twice the "unfixed blockers" were already fixed and retired on re-check. Parallel edit+run tool calls race the auto-formatter (run tests in a SEPARATE call after edits land). `prefer-global-this`/`no-typeof-undefined` advisories misfire on UMD dual-context probes (`typeof module` / `globalThis.chrome`) — those are load-bearing, leave them.
- **THE EMPTY-BLOB RACE (cost us a shipped corruption — always check):** committing while markdown/lint runners show "⏳ Pending" can capture a formatter's mid-truncate write as an **empty file** (`e69de29` in `git show --stat`). After ANY commit while runners are pending, check `git show --stat HEAD` for `e69de29`/huge-deletion stats and `git show HEAD:FILE | wc -l` — re-add + follow-up commit if found. (2026-12-03: HANDOFF.md shipped empty this way; caught by auditing a suspicious "-201 deletions" stat, restored in `7db725c`.)
- **Dual-context JS files** (extension popup + Node tests): export via `globalThis.NAME = ...` — bare `module`/`exports`/`chrome` identifiers are undeclared in the other context and the linter correctly blocks them.
- **Next.js basePath gotcha**: aicrm mounts at `/aicrm` — routes 404 at bare `/api/...` and look "missing" when they're fine (`/aicrm/api/...` works). Check basePath before diagnosing dead routes.
- **fileURLToPath leaves a trailing separator on Windows** — `ROOT + sep` double-slashes and 403s everything (hit in `scripts/serve-dashboard.mjs`, fixed; remember for any path-guard code).
- Muse/other WebUI send-scripts: app-level synthetic `input` handlers can hang `Runtime.evaluate` (observed on muse.ai). Prefer CDP `Input.insertText` for typing into web apps.

## Version discipline

- Single source: `VERSION.md`; `CHANGELOG.md` mirrors; commit messages carry the version string. Never hardcode versions in app logic.
- Business-state changes must update `docs/STATUS.md` in the same commit; disputed facts get a verify-block until Robert/Bobbi rule.

## Standing directives (Robert, via main chat, Dec 22, 2026)

**Cache-cheap continuation rule** (relaxes Dec 20 no-blanket-dev-cycles hold, warm-cache continuation only):
1. Continue projects when cache makes development progress cheap — when context is warm (loaded project state, files already read, warm prompt/context cache), KEEP GOING past a natural cycle stopping point and take the cheap progress rather than idling the cache away.
2. If a cycle would NOT be cheap (cold context, no cache advantage) — PAUSE less-critical projects for now.
3. Exception: a less-critical project already primed (warm cache, state loaded, mid-thread) whose continuation is very cheap keeps running; do not pause it mid-prime just because it is less-critical.

**Boundaries that do NOT move**: no sends, billing, credentials, or irreversible actions without Robert's word; big changes still go to Robert via main; push + deploy to prod on passing tests stays as ruled Dec 21.

**Robert's cut list — FINAL CLASSIFICATION (Dec 22, superseding earlier amendments)**: ESSENTIAL — all 12 running tabs run regardless: hypernexus, hyperharness, bg, fwber, realestatecrm, unitedcore, unitedbeats, angelagent, aicrm, bible2, hyperporno, sitcom. LESS-CRITICAL: none currently. The cache rule's pause half has no live targets; it remains standing guidance for any future classification Robert makes. PAUSED (stay paused regardless) — atlas-engine, omniaudio, omnimesh, omniinput, bobmarks, bobsgame-native-bridge, chamber-law, basilisk-iii. The lane's stand-down watcher is retired — no tab is stopped under the cache rule.

**unitedcore is ESSENTIAL** — continue as normal.

**Promotion & copy directive (Robert, Dec 22, 2026)**: (1) CONTINUE DEVELOPMENT OF ALL — keep developing; do not stall waiting for a fresh go. (2) KEEP PROMOTING — promotion of properties across all channels continues inside standing outreach rules (honest live offers, prices visible, no spam, suppression lists and caps respected; sends to NEW recipients and anything billing/credential/irreversible still gate on Robert's word). (3) KEEP COPY CURRENT — copy on app websites and property pages must reflect latest verified status; when status changes, update copy in the same pass; never let public copy claim more than the verified state. Not a resume order for the 8 paused tabs.

## Windows node_modules native-binary corruption — diagnosis & repair (2026-12-05)

Symptom: tests fail with `ERR_MODULE_NOT_FOUND` on paths that "should" exist (e.g. `vite/dist/node/chunks/config.js`), or `Cannot find module .../index.node` / empty Error at `bundleAndLoadConfigFile`. Root cause class: node_modules entries have package METADATA (README/package.json) but the native/real payload (`.node`, `.exe`, dist chunks) is missing — interrupted installs. Complication: `npm install` cannot repair it here because npm's TLS stack fails against the registry (`ERR_SSL_TLSV1_ALERT_PROTOCOL_VERSION`, 4 retries) while curl reaches the same registry fine.

Repair procedure (nondestructive; recursive deletion is policy-blocked):
1. Identify the broken package dir (metadata-only listing).
2. `mv` it to `<name>.corrupt-bak` (archive, never delete).
3. Read the exact version from the sibling package that depends on it (`node_modules/rollup/package.json`, `node_modules/esbuild/package.json`, ...) — never install "latest"; natives must version-match.
4. `curl https://registry.npmjs.org/@scope/name/-/name-VERSION.tgz -o x.tgz` then `mkdir <name>.new && tar -xzf x.tgz -C <name>.new --strip-components=1`, then `mv <name>.new <name>`.
Repaired this way (all four, one session): vite dist chunks, @rollup/rollup-win32-x64-msvc 4.64.0, @esbuild/win32-x64 0.28.2 (esbuild.exe), @libsql/win32-x64-msvc 0.5.29 (index.node). Result: aicrm suite 50/50 green (matches pins CI).
