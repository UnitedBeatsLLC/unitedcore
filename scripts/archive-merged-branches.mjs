#!/usr/bin/env node
// Nondestructive branch cleanup: ARCHIVE merged local branches by renaming them
// to `.archived-<name>-<date>` — never delete (directive: archives over deletes).
// WHY: multi-lane work on one machine leaves stale merged branches; deleting them
// loses accident-prone history at the worst moment. Renaming keeps every ref
// recoverable (`git branch -m .archived-... <name>` restores) while getting them
// out of the working view.
// USAGE: node scripts/archive-merged-branches.mjs [--apply]   (dry-run by default)

import { execSync } from "node:child_process";

const apply = process.argv.includes("--apply");
const stamp = new Date().toISOString().slice(0, 10);

// Wrap execSync so a non-git cwd or bad ref fails with a clear message instead of
// an unhandled throw — this script runs in automation, it must degrade legibly.
const run = (cmd) => {
  try {
    return execSync(cmd, { encoding: "utf8" }).trim();
  } catch (err) {
    console.error(`command failed: ${cmd}\n${err.message}`);
    process.exit(2);
  }
};

// Branches that must never be archived, plus the branch we are standing on.
const current = run("git rev-parse --abbrev-ref HEAD");
const protectedHeads = new Set([current, "main", "master", "HEAD"]);

const merged = run("git for-each-ref --merged HEAD --format=%(refname:short) refs/heads/")
  .split("\n")
  .map((s) => s.trim().replace(/^'|'$/g, "")) // cmd.exe keeps single quotes literal on Windows
  .filter(Boolean)
  .filter((b) => !protectedHeads.has(b))
  .filter((b) => !b.startsWith(".archived-")); // idempotent: never re-archive

if (!merged.length) {
  console.log("No merged local branches outside the protected set. Nothing to do.");
  process.exit(0);
}

let archived = 0;
for (const b of merged) {
  const target = `.archived-${b}-${stamp}`;
  if (apply) {
    run(`git branch -m "${b}" "${target}"`);
    console.log(`archived: ${b} -> ${target}`);
  } else {
    console.log(`would archive: ${b} -> ${target}`);
  }
  archived++;
}
console.log(apply
  ? `\nDone: ${archived} branch(es) archived. Restore with: git branch -m <.archived-name> <name>`
  : `\nDry run: ${archived} branch(es) would be archived. Re-run with --apply.`);
