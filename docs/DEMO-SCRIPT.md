# Dec 4 Demo Script — Summit Realty showcase (Dan Kennedy)

> **Owner:** Robert (delivery) · **Prep:** agent lanes · **One rule:** *no silent fallbacks.* If something is down, say so — radical legibility is the pitch, not an embarrassment. The demo runs from the **served origin** (`node scripts/serve-dashboard.mjs` → `http://localhost:4199/dashboard/index.html`) — never `file://`.

## T-30min: sales-laptop checklist

1. `node scripts/dry-run-preflight.mjs` → **must print 7/7 healthy**. Anything less = fix or call it out live.
2. `node scripts/serve-dashboard.mjs` (leave running; BelowNormal priority on shared machines).
3. aicrm up: `npm --prefix aicrm run dev` → `http://localhost:3007/aicrm` returns 200. **Then log in to aicrm in the demo browser and click Load pipeline once** — the board is login-gated by design and the route lives under the `/aicrm` basePath (cold compile ≈30s; pre-warming means the room never watches a spinner).
4. `node scripts/validate-hierarchy.mjs hierarchy/demo-summit-realty.json` → must print `OK … 7 layers, 7 flow rules`.
5. **Pre-load the seed:** open `http://localhost:4199/dashboard/import.html` → **Load Summit Realty demo seed** → confirm `IMPORTED … 7 layers · 7 flow rules`. (Rehearsed green 2026-12-02; pre-loading is your safety net if you show the import live.)
6. Open the dashboard once yourself, click through the 7 steps below once. If any step stutters, note it — you'll narrate past it.

## The 7 steps (≈5 minutes)

| # | Say | Do |
|---|---|---|
| 1 | *"This is the console your broker sees on Monday. Not a spreadsheet in sight — decisions, not dashboards."* | Open `localhost:4199/dashboard/index.html`. Linger on Home. |
| 2 | *"Your org chart becomes the system — watch: one click."* | Open **`dashboard/import.html`**, click **Load Summit Realty demo seed** (a client's real file works the same — this is their Day 0). Then open the dashboard's **Hierarchy** section: the tree shows the ROLES — Broker/Owner → Office Coordinator → four Listing Concierge roles + a Referral Partner lane with an expiry. The human names (Dana Fox, Marcus Reed…) live in the seed file — say them out loud: *"Dana Fox runs this brokerage."* |
| 3 | *"Your team approves HOW work happens — in plain English. No training. This is the whole product."* | In **Hierarchy**, the flow-rule rows read **negotiation-floor** and **lead-response** — the rows are topic IDs; the stories are YOURS to tell: *"negotiations start at $245k — anything below needs the owner"* and *"every inbound lead answered in under 2 minutes."* (The public showcase page prints those stories verbatim if you want them on screen.) One employee, one form, one tap. |
| 4 | *"Nothing leaves this building without a named human's yes."* | The **Decide** section: send/purchase/delete require the named approver (seed roles: Marcus Reed day-to-day, Dana Fox for publishes). Approval-gate labels are on every layer row; the audit trail records every action traceable to role + prompt version + approver. |
| 5 | *"Your CRM stops being a graveyard."* | **CRM Pipeline → Load pipeline** (base must read `http://localhost:3007/aicrm` — verified 2026-12-03: the board is at **`/aicrm/api/pipelines/board`**; bare `/api/...` 404s). Logged in → the board JSON renders; logged out → the honest "login-gated by design" box (use it: *"your data is never public"*). Show a lead moving stage → conversation logged automatically (acceptance criterion #2). |
| 6 | *"We don't sell hours. We sell a pass/fail."* | Pull out the one-page order form. Read the **binary acceptance test**: (1) 100% of inbound leads answered <2 min, Mon–Fri 9–6; (2) 100% of conversations logged to your CRM; (3) ≥3 qualified appointments in 30 days. Fail after one correction period → **full refund**. $5,000 fixed, no recurring, no auto-renewal. |
| 7 | *"Live in 14 days — and week two is shadow mode: your people review everything before it goes out."* | Point at the MSA's timeline: consult → setup → **Shadow Week** → live. Close with the signature line. |

## The one-sentence pitch (use it early)
>
> *"UnitedCore turns your brokerage into a system where you make decisions and the software does the work — and we only pass if your leads get answered in two minutes and three appointments land in 30 days."*

## Objection handling

| They say | You say |
|---|---|
| "We tried AI / chatbots before." | *"This isn't a chatbot. It's an org chart with rules your people approve. The test isn't 'did the AI sound smart' — it's two minutes and three appointments."* |
| "$5,000 is a lot." | *"It's fixed, half on signature, half on pass. If the test fails, you get it back. The real number to compare is what one lost lead costs you."* |
| "What about our data / other clients seeing things?" | *"Dedicated tenant, no cross-tenant memory — and that's a tested release gate, not a promise in a deck."* (True: the tenant-isolation proof pack is a shipped artifact.) |
| "What if it sends something crazy?" | *"It can't. Nothing external happens without your named approver. You can pause, redirect, or roll back any agent at any time."* |
| "We need custom integrations." | *"The pilot includes one integration of your choice. Custom work is a separate written order — no scope creep, no surprise invoices."* |
| "Why not just hire an ISA?" | *"An ISA costs $3–4k/mo and sleeps. This is $5k once to prove the machine, then you decide."* |

## If something breaks mid-demo (say it out loud)

- **Probe shows a degraded surface:** *"That's exactly why this card is here — this system never lies about itself. When a piece is down, you see it red. Most vendors hide it; we show it."*
- **A step fails entirely:** skip it, say *"we'll send you that slice recorded"*, continue to the acceptance test — the close does not depend on any single screen.
- **Never** fake success on the spot. The demo's differentiator is the opposite.

## After the demo

1. Leave the order form + MSA with them (fill `{{}}` blanks before printing).
2. Log the outcome in aicrm the same day (dogfood it).
3. Any demo friction → file it in `TODO.md` the same night, tagged `demo-dec4`.
