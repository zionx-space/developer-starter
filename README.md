# Your project

Made from the ZIONX developer starter. This repo is yours: it lives in your own GitHub account.
Remove the ZIONX app on GitHub at any time and we're out.

- `npm test`: the tests.
- Every commit must be **signed** (shown as Verified on GitHub). The `signed` check fails the pull request otherwise.
  Simplest: sign with an SSH key (`git config commit.gpgsign true`, `git config gpg.format ssh`).
- No keys or passwords in the repo. The `secrets` check stops them.
- A release gets a ZIONX signature record, `zionx-signature.json`: `npm run release:sign` (see below).
