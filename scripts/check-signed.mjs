#!/usr/bin/env node
// Fails if any commit is not Verified by GitHub.
// Input: the JSON from GET /repos/{owner}/{repo}/pulls/{n}/commits (each item has commit.verification).
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function unsigned(commits) {
  return commits.filter((c) => c?.commit?.verification?.verified !== true)
    .map((c) => ({ sha: c.sha, reason: c?.commit?.verification?.reason ?? 'no verification data' }));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) { console.error('usage: check-signed.mjs COMMITS.json'); process.exit(2); }
  let commits = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(commits)) { console.error('expected a list of commits'); process.exit(2); }
  commits = commits.flat(); // gh api --paginate may join pages
  const bad = unsigned(commits);
  for (const b of bad) console.error(`NOT SIGNED ${b.sha.slice(0, 12)} (${b.reason})`);
  if (!commits.length) { console.error('no commits to check'); process.exit(1); }
  console.log(bad.length ? `${bad.length} of ${commits.length} commits are not signed` : `all ${commits.length} commits signed`);
  process.exit(bad.length ? 1 : 0);
}
