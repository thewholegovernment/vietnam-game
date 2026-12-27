# Working together

Start on work, even if the default checkout opens main. Give your agent the issue number and ask it to read [AGENTS.md](AGENTS.md) before planning.

## Claim a task

Check [open issues](https://github.com/thewholegovernment/vietnam-game/issues) and [PRs](https://github.com/thewholegovernment/vietnam-game/pulls). Record one owner, scope, acceptance test, affected files and reviewer. If two tasks touch the same contract, agree on merge order first. Use [ROADMAP.md](ROADMAP.md) for ideas and [DECISIONS.md](DECISIONS.md) for prior choices.

## Start clean

Use Node 22.12+ and a clean checkout. Replace the example branch with your GitHub handle and task.

```sh
git fetch origin
git switch -c yourname/42-shop-sign origin/work
npm ci
npm run dev
```

Open the Vite URL on port 5173. Follow [the first delivery](qa/first-run.md). In another terminal run the same checks as CI.

```sh
node check-network.mjs
node check-speed.mjs
node check-break.mjs
npm run build -- --outDir .local-preview
```

Keep .local-preview out of commits. Stage specific source files. For browser tests install Chromium at /usr/bin/chromium and run npm run check:views and npm run check:mobile with Vite running. Review generated images. For delivery changes run node check-first-run.mjs --shots and repeat with --touch. See README.md for more tests.

## Review

Push your branch with git push -u origin HEAD. Open a PR with base work. Reference the issue with Refs #42. If templates are unavailable on the default branch, copy [.github/pull_request_template.md](.github/pull_request_template.md). For a task use [.github/ISSUE_TEMPLATE/task.md](.github/ISSUE_TEMPLATE/task.md).

Merge origin/work into your branch if it advances, resolve conflicts with the other owner and rerun affected tests. The second developer checks the diff, tests the acceptance case and approves after CI passes. For significant changes ask their agent for a separate review. Address findings before merging. Squash feature PRs and close the issue after verification.

## Release and recovery

Brad decides when to release. Open a same-repository work to main PR, review the combined changes and merge with a merge commit to retain ancestry. Smoke-test the built artifact under a server with relative URLs. The manual Pages workflow becomes available once on main. Brad runs it from main and selects work for /work/ or main for the root. Confirm the Pages deployment finished. If the Actions token push does not trigger a Pages rebuild, request a rebuild as the owner with `gh api --method POST repos/thewholegovernment/vietnam-game/pages/builds`. Verify room 201, one delivery, the other site and /grip-lab/ after publication. The workflow overlays generated files and leaves unrelated files intact. Old hashed assets may accumulate. For rollback, revert the faulty change via PR, rebuild and publish again.

## Repository settings for the owner

After the first successful PR run, protect work and main in Settings → Rules → Rulesets. Require a PR, one independent approval, dismissal of stale approvals, resolved threads and H47 verification. Block deletion and force pushes. Keep the release branch in sync without requiring work to include a main-only merge commit before each release. Confirm a draft PR shows the expected checks. Enable the approval requirement once a second reviewer has write access so the owner can still land setup. Keep gh-pages writable for the publishing workflow. Documented policy alone cannot enforce these settings.
