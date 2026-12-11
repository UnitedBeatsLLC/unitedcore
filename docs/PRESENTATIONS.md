# Presentations & print assets — source register

> Scope of THIS file: provenance rows for the PDFs/HTML imported into
> `docs/assets/` of the shiftbeat (unitedcore) clone. The umbrella sibling-repo
> inventory (`unitedbeats/docs/PRESENTATIONS.md`, not part of this clone) is the
> historical Nov-25 sales-asset index; this register is the in-repo,
> re-verifiable record the TODO asked for.
>
> Byte-level companion (title → source → date → bytes + print-set rules):
> [docs/assets/PROVENANCE.md](assets/PROVENANCE.md). Where the two ever disagree,
> PROVENANCE.md carries the byte counts and this file carries the thread/date +
> matching doc version — both are updated in the same commit as any asset.

**Import event (one capture, four PDFs):** 2026-11-30, Muse lane via CDP blob
capture of Bobbi's re-attached copies from the **muse.ai UnitedBeats thread**
(Bobbi's Library). Byte sizes verified at capture. Originals dated **2026-11-25**
(pre-rename historical sales assets).

**Repo-authored HTML (same folder, not a thread import):**
`shadow-week-leave-behind.html` — 2026-11-30.

## Rows (every file in `docs/assets/` except `PROVENANCE.md` itself)

| Filename | Source thread / origin | Source date | Import date | Matching doc version | Bytes | Notes |
|---|---|---|---|---|---|---|
| `pavement-binder-v5.pdf` | muse.ai UnitedBeats thread — Bobbi's Library, re-attached copy | 2026-11-25 | 2026-11-30 | **v5** (file); older STATUS prose said **v4** | 408,266 | ⚠️ Version drift: the FILE is v5 and is what would print. Robert's edition call still open (v5 file vs v4 prose). |
| `shiftbeat-print-pack-v4.pdf` | same capture | 2026-11-25 | 2026-11-30 | **v4** (file); older STATUS tier-sheet line said **v3** | 284,209 | ⚠️ Same drift class. Tier sheet lives at **p.4** — there is no standalone tier-sheet PDF (confirmed absent, not phantom). |
| `united-beats-print-packet-2026-11-25.pdf` | same capture | 2026-11-25 (filename-carried) | 2026-11-30 | dated edition `2026-11-25`; no other version number on the asset | 337,715 | Office supporting set. |
| `shiftbeat-demo-printout.pdf` | same capture | 2026-11-25 | 2026-11-30 | **unversioned** (room leave-behind demo sheet) | 239,421 | No vN in filename or in the Nov-25 umbrella index — recorded as unversioned, not invented. |
| `shadow-week-leave-behind.html` | repo-authored (not a thread import) | 2026-11-30 | n/a (authored in-repo) | source form (HTML) — print rendering is derived, not stored | 3,654 | Print ×5 per STATUS "What to print" #3. |

### Not present (explicit non-rows)

| Expected item | Status |
|---|---|
| Standalone tier-sheet PDF | **Does not exist.** Pricing tiers are folded into Print Pack v4 p.4. Confirmed against the Nov-25 umbrella index — do not chase a phantom file. |
| `docs/assets/PROVENANCE.md` | Companion provenance document, not a print asset. |

## Honest unknowns

- The capture path was "Bobbi's re-attached copies", not a first-generation export from the original authoring thread. If a fresher render exists in the muse.ai thread or the umbrella repo, it has **not** been imported here — this register describes the bytes on disk.
- `shiftbeat-demo-printout.pdf` has no version number in any available index. Row records "unversioned" rather than guessing v1/v2.
- Whether the binder to print is **v5** (file) or **v4** (older prose) is Robert's call; this register flags the drift and does not decide it.

## Re-verify a capture

Byte sizes above match `docs/assets/PROVENANCE.md` and the files on disk. To re-check
after any re-import: compare `Get-Item docs/assets/<file>.pdf | Select-Object Length`
against the Bytes column in the same commit as the asset (PROVENANCE rule 1).
