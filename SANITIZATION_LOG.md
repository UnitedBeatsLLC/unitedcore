# SANITIZATION_LOG.md — content-filter audit trail

> Per the Master Architecture Directive §4: filenames/strings/assets that trip
> LLM or platform safety filters get **low-risk renames** with an adjacent
> sidecar or a centralized log (this file). **Safety rule: anything whose rename
> could break builds, paths, or git submodules is left untouched, reported, and
> escalated to Robert before any modification.**
> Scan scope: `unitedcore/` (excluding node_modules/.git), its submodules, and
> workspace top-level names. Scan date: 2026-12-03.

## Findings

| Path | Trigger | Action | Rationale |
|---|---|---|---|
| `../hyperporn/` (workspace top-level) | name contains "porn" | **UNTOUCHED — ESCALATED** | It is a **git repository** with ordinary project docs (AB_TEST.md, CHANGELOG.md, DEPLOY.md, HANDOFF.md…). Renaming the folder breaks clone/remote pathing (`origin` URLs, tooling, muscle memory). Per the safety rule: report + ask. **Decision needed from Robert:** rename repo + remotes (low value for the folder name alone since the *remote* name would need changing too), or accept the name and exclude it from any LLM-visible folder listings. |
| `aicrm/src/lib/inngest/functions/agent-scraper.ts` | scan pattern `*rape*` matched "scra**pe**r" | **no action (false positive)** | Legitimate filename; no filter will ever trip on "scraper". Recorded only to show the scan was complete. |
| `unitedcore/` (all tracked source, docs, fixtures) | none | clean | Filenames, strings, fixtures: no hits beyond the false positive above. |

## Method (reproducible)

```bash
find . -not -path "*/node_modules/*" -not -path "*/.git/*" \
  \( -iname "*porn*" -o -iname "*fuck*" -o -iname "*nazi*" -o -iname "*rape*" \)
ls .. | grep -iE "porn|sex|fuck|nazi"
```

Note for future scans: substring patterns over-match (`*sex*` matches
"Services"); prefer word-boundary matching and always exclude node_modules at
every depth (`-not -path "*/node_modules/*"`, not a single `-prune`).

## Policy going forward

1. Renames happen only for **leaf assets** (media, fixtures) with zero code
   references; the sidecar `.txt` records original name + timestamp + reason.
2. Anything structural (repos, dirs, code identifiers) → log here + ask Robert.
3. New content that is *written* (docs, copy) must not introduce filter-tripping
   language in user-facing surfaces; internal doc mentions of flagged names are
   fine and stay.
