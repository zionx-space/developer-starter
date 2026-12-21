#!/usr/bin/env node
// Make the ZIONX signature record for a release, with pokana-release, and check it at once.
//   node scripts/release-record.mjs --key KEY --name AGENT --tag v1.0.0 [--dir dist] [--out zionx-signature.json]
// pokana-release is found at POKANA_RELEASE_DIR, or ~/lantern/pokana-release.
// The record covers the built folder (tree fingerprint) and, inside a git repo, the commit too.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { values: o } = parseArgs({ options: {
  key: { type: 'string' }, name: { type: 'string' }, tag: { type: 'string' },
  dir: { type: 'string', default: 'dist' }, out: { type: 'string', default: 'zionx-signature.json' },
  repo: { type: 'string', default: '.' }, 'no-commit': { type: 'boolean' },
} });
for (const k of ['key', 'name', 'tag']) if (!o[k]) { console.error(`--${k} is needed`); process.exit(2); }

const tool = join(process.env.POKANA_RELEASE_DIR ?? join(homedir(), 'lantern', 'pokana-release'), 'bin', 'pokana-release.js');
if (!existsSync(tool)) { console.error(`pokana-release not found at ${tool}`); process.exit(2); }
if (existsSync(resolve(o.out))) { console.error(`${o.out} exists already: one record per release`); process.exit(2); }

let project = 'project';
try { project = execFileSync('git', ['-C', o.repo, 'remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim().replace(/\.git$/, '').split(/[/:]/).slice(-2).join('/'); } catch {}
const inGit = !o['no-commit'] && spawnSync('git', ['-C', o.repo, 'rev-parse', 'HEAD']).status === 0;

const run = (args) => spawnSync(process.execPath, [tool, ...args], { stdio: 'inherit' }).status;
const deliver = ['deliver', '--key', o.key, '--name', o.name, '--deal', `release:${project}@${o.tag}`,
  '--dir', o.dir, '--note', `release ${o.tag}`, '--log', o.out, ...(inGit ? ['--repo', o.repo, '--commit', 'HEAD'] : [])];
if (run(deliver) !== 0) process.exit(1);
process.exit(run(['verify', o.out, '--dir', o.dir]) === 0 ? 0 : 1);
