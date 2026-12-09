# Structural Map — submodules, remotes, pinned commits

> Auto-generated 2026-12-09 (Executive Protocol STEP 3.3). Regenerate after pin
> changes. The gitlink pin in the super-repo is the source of truth for what
> ships; the working tree may run ahead between syncs.

| Location | Remote | Pinned commit | Date | Head subject |
|---|---|---|---|---|
| `AngelAgent` | https://github.com/UnitedBeatsLLC/AngelAgent.git | `2d4fb32a95b4` | 2026-12-09 | release: v0.43.42 - self-hosted fonts; production audit spotless (0 fi |
| `AngelAgent/HyperNexus` | (nested under AngelAgent - HyperNexus kernel pin) | `fc7022b74429` | (see HyperNexus repo log) | shared kernel pin (convoy-lane coordinated) |
| `coreconsole` | https://github.com/UnitedBeatsLLC/coreconsole.git | `75e857e0eb5c` | 2026-12-04 | feat(demo): rebuild demo-screenshots.mjs for real (self-contained CDP  |

## Rules
- **Pins are truth**: `git add <submodule>` after moving a submodule's HEAD so
  the gitlink records what ships.
- **Never blind-merge** across a history rewrite (Protocol Sync Guardrail —
  two repo wipes, ddc #277 / Simply-Love-SM5 #336). Tree-health-check every
  merge before pushing.
- Nested `AngelAgent/HyperNexus` is the shared kernel — lane-coordinated; do
  not move its pin without the convoy lane's state.
