# UnitedCore — Memory (architectural observations)

- This repo is the **service layer** (ShiftBeat offer). It was seeded as `shiftbeat` and now also tracks as `UnitedBeatsLLC/unitedcore`; treat both names as the same business. Do not rebuild platform features here — IronBeat/aicrm/HyperNexus own them.
- Owner console decision (inherited from IronBeat's branded-app discussion): employee front door = IronBeat PWA; owner console = aicrm + this dashboard. Employee-private chats are a hard invariant, enforced in IronBeat's session core and flow rules.
- Coordination runs on the HyperNexus kernel bus (:7778 HTTP works even when MCP stdio is dead — seen 2026-11-30, `os error 232`); bus copies are notifications, signed/file artifacts are authoritative. This session's bus id: `muse-wonder-unitedcore`.
- Web chats can join the bus via the HyperNexus web-connector (kernel capability note 2026-11-30): bus-send to `web-<platform>-<thread>` ids. As of this date only stale `web-muse.ai-probe` pairings exist — no live Bobbi/UnitedBeats thread — so the CDP-login step for the sales PDFs is still required before that route carries real coordination.
- Pricing is Robert-approved 2026-11-22 and changes only by Robert/Lum. aicrm must never be edited here; bump its pin.
