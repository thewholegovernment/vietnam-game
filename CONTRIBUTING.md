# Working together

Both developers have the same routine workflow. Describe the desired change in game terms. The agent handles Git, testing, merging and publication. Start with [AGENTS.md](AGENTS.md). The legacy work branch and /work/ site are historical snapshots.

## Claim a task

Check [open issues](https://github.com/thewholegovernment/vietnam-game/issues) and [PRs](https://github.com/thewholegovernment/vietnam-game/pulls). Record one owner, scope, acceptance test, affected files and any dependencies. If two tasks touch the same contract, agree on merge order first. Use [ROADMAP.md](ROADMAP.md) for ideas and [DECISIONS.md](DECISIONS.md) for prior choices.

## Start clean

Use Node 22.12+ and a clean checkout. Replace the example branch with your GitHub handle and task.

```sh
git fetch origin
git switch -c yourname/42-shop-sign origin/main
npm ci
npm run dev
```

Open the Vite URL on port 5173. Follow [the first delivery](qa/first-run.md). In another terminal run the same checks as CI.

```sh
node check-network.mjs
node check-speed.mjs
node check-break.mjs
node check-courier-trust.mjs
node check-tenant.mjs
node check-alterations.mjs
node check-households.mjs
npm run build -- --outDir .local-preview
```

Keep .local-preview out of commits. Stage specific source files. For browser tests install Chromium at /usr/bin/chromium and run npm run check:views and npm run check:mobile with Vite running. Review generated images. For delivery changes run node check-first-run.mjs --shots and repeat with --touch. See README.md for more tests.

## Complete a routine change

1. Push the personal branch and open a PR targeting main. Link the issue if applicable. Record tests and attach visual evidence. CI produces a downloadable game-preview artifact. Serve it locally over HTTP if a preview is needed.
2. Inspect the complete diff and callers. Check for concurrent edits, open objections and merge conflicts. If main advanced, merge origin/main into the feature branch, resolve only unambiguous conflicts and rerun checks.
3. For your own ready, routine PR, wait for H47 verification and all required checks to pass on the latest head. Confirm the PR is mergeable and still current. Squash merge via the developer's authenticated GitHub account with the expected head SHA. No separate human sign-off is needed. Leave other people's PRs alone unless asked. If permissions block you, explain the blocker.
4. Track Publish game for the resulting main commit. It builds from source, updates the root of gh-pages and checks the public HTML and release.txt. Keep tracked docs/ out of feature PRs. Use the verified [game URL](https://thewholegovernment.github.io/vietnam-game/) in your report. A green PR check alone does not prove publication.

## Recovery

If publishing fails, check the failed job and live release marker. Rerun Publish game on the latest main after fixing the cause. If the game regresses, revert the responsible change through a tested PR. Preserve /grip-lab/ and /work/. Avoid changing production manually during a deployment.
