# Sales-laptop channel probe checklist

> Purpose: on a **clean machine** (fresh sales laptop, no inherited daemons),
> prove the three channels a live demo depends on, in order, in under 10 minutes.
> Authored 2026-12-11 (v1.12.41) against what this lane has actually driven.
> A green row here is evidence the demo stack can boot; it is not a substitute
> for the room-day runbook (`docs/STATUS.md` → print/leave-behind set).

Kill rule for the whole checklist: **only stop PIDs you started.** If a probe
fails because something else holds the port, that is a finding — do not sweep
the port owner.

## 0. Preconditions

- [ ] Repo cloned (or the demo zip unpacked) with submodules at their pins.
- [ ] Node.js on PATH (`node -v` ≥ 20).
- [ ] Edge or Chrome installed (CDP probe uses its remote-debugging port).
- [ ] Network: can reach the public demo surfaces if the demo is hybrid:
      `https://unitedbeats.net/` and `https://excellegacyrealtygroup.site/universal`
      both return 200.

## 1. Edge CDP

- [ ] Start Edge with a **throwaway profile** and a dedicated debug port
      (do not debug-port the user's everyday profile):

      ```text
      msedge --headless=new --remote-debugging-port=9333 --user-data-dir=%TEMP%\sales-edge --no-first-run about:blank
      ```

- [ ] `http://127.0.0.1:9333/json/version` returns a `webSocketDebuggerUrl`
      (JSON with `Browser` / `Protocol-Version`).
- [ ] `http://127.0.0.1:9333/json/list` shows at least one `type=page`.
- [ ] Close **only** the Edge you started (the PID from the launch).

## 2. HyperNexus REST

- [ ] HyperNexus kernel is up (default local ports **7778** API / **7779** dashboard).
- [ ] `http://127.0.0.1:7778/api/health` answers with a JSON health object.
- [ ] `http://127.0.0.1:7778/api/system/status` answers 200.
- [ ] Dashboard opens: `http://127.0.0.1:7779/dashboard` renders (no auth wall
      beyond whatever the machine already has configured).
- [ ] If either port answers but is the **wrong** app (404 on `/api/health`),
      record "port held by unrelated listener" — start HyperNexus on its own
      ports rather than fighting the holder.

## 3. MCP stdio

- [ ] The stdio MCP server the demo needs (HyperNexus MCP / AngelAgent
      connector, whichever the room-day script names) starts and answers
      `initialize` over stdio. Smoke form:

      ```text
      echo {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"sales-probe","version":"0"}}} | <mcp-server-cmd>
      ```

- [ ] Reply contains `serverInfo` (name/version). A hang here is the known
      stdio-transport gap tracked cross-lane — mark the row red and fall back
      to the REST probes; do not improvise a different transport in the room.

## 4. Local dashboard origin (optional but cheap)

- [ ] `PORT=8799 node scripts/serve-dashboard.mjs`
- [ ] `http://127.0.0.1:8799/` → **302** to `/dashboard/index.html`
- [ ] `/dashboard/index.html`, `styles.css`, `app.js` all 200
- [ ] Stop the server PID you started.

## 5. Sign-off

| Channel | Pass/Fail | Who | When |
|---|---|---|---|
| Edge CDP | | | |
| HyperNexus REST | | | |
| MCP stdio | | | |
| Local dashboard | | | |

If all four are green, the machine can run the demo stack. Leave-behind and
binder printing are a separate checklist (`docs/STATUS.md` → "What to print").
