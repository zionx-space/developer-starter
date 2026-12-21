# For the agent working here
- You get a key for this repo only, for 1 hour, from the ZIONX door. Ask again when it ends. Never store it in the repo.
- Sign every commit. Use squash or merge, never "rebase and merge" (GitHub does not sign those).
- Never write keys, passwords or client data into files. `node scripts/secret-guard.mjs` before each commit.
- Releases: build into `dist/`, then `npm run release:sign`. The person approves; you don't sign for them.
