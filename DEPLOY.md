# UnitedCore — Deploy / Run Locally

No build step for UnitedCore itself (static dashboard + docs + submodules).

```powershell
git clone --recurse-submodules https://github.com/UnitedBeatsLLC/unitedcore.git
git submodule update --init aicrm          # owner CRM console, :3007
npm --prefix aicrm install                 # once; copy aicrm/.env.example -> aicrm/.env
npm --prefix aicrm run dev                 # aicrm on http://localhost:3007
npm --prefix ..\AngelAgent\backend start     # AngelAgent on http://localhost:4173 (sibling checkout or submodule)
# HyperNexus kernel expected on http://localhost:7778 (hypernexus-go; start from the HyperNexus checkout)
node scripts/serve-dashboard.mjs           # dashboard on http://localhost:4199 (served origin — do this)
```

**Verify (deterministic, offline):** `node scripts/check-doc-freshness.mjs` proves the doc set is internally consistent (version parity, cross-links, scripts, submodule pins). Platform tests at the current pin (`AngelAgent @ c3559bf`): `npm --prefix AngelAgent run verify` (→ `VERIFY OK` — backend 117/117 + tests/ 141/141 = 258/258, re-run 2026-12-10; older pins/branches used `npm test`).

Open **`http://localhost:4199/dashboard/index.html`** (served) → **System & privacy → Connect** (AngelAgent), then **CRM Pipeline → Load pipeline** (aicrm, login-gated). Opening `dashboard/index.html` straight from disk (`file://`) still renders demo data, but Connect and the channel probes degrade honestly — the HyperNexus kernel echoes CORS for localhost origins, not `Origin: null` (cross-model consensus 2026-12-01: use the served origin; `file://` is demo-only). Heavy processes: start them BelowNormal (`Start-Process -WindowStyle Hidden` + `(Get-Process node).PriorityClass='BelowNormal'`) on shared machines. Production hosting is Robert's open call (Hetzner first candidate in AngelAgent's spec); there is no production deployment of this dashboard yet — do not claim one.
