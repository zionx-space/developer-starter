#!/usr/bin/env node
// Stops keys and passwords from going into the repo. No network.
// With no arguments it checks every file git tracks; with arguments, those files.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const PATTERNS = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY( BLOCK)?-----/],
  ['GitHub key', /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})/],
  ['AWS key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Slack key', /\bxox[abposr]-[A-Za-z0-9-]{10,}/],
  ['AI key', /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}/],
  ['Stripe live key', /\b[sr]k_live_[A-Za-z0-9]{16,}/],
  ['password line', /\b(?:password|passwd|secret|api[_-]?key)\s*[:=]\s*["'][^"'\s]{8,}["']/i],
];

export function findSecrets(text) {
  return PATTERNS.filter(([, re]) => re.test(text)).map(([name]) => name);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.length > 2 ? process.argv.slice(2)
    : execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  let found = 0;
  for (const f of files) {
    let text;
    try { text = readFileSync(f, 'utf8'); } catch { continue; }
    for (const what of findSecrets(text)) { console.error(`SECRET? ${f}: ${what}`); found++; }
  }
  console.log(found ? `${found} possible secrets: remove them before committing` : `no secrets found in ${files.length} files`);
  process.exit(found ? 1 : 0);
}
