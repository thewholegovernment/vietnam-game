# Hẻm 47 agent instructions

Start from [CONTRIBUTING.md](CONTRIBUTING.md). Read [VISION.md](VISION.md), [ARCHITECTURE.md](ARCHITECTURE.md) and the relevant parts of README.md and NEIGHBORS.md. Check [KNOWN_ISSUES.md](KNOWN_ISSUES.md) before revisiting old work.

1. Check the assigned issue, open PRs and current branch. Identify overlapping files and agree on shared interfaces before changing them. If GitHub is unavailable, disclose that and keep changes isolated.
2. Use one personal branch per task from origin/work. Preserve unrelated local changes. Never push to work, main or gh-pages, force-push shared history, merge a PR or publish a build on your own.
3. Keep the diff focused. Preserve save compatibility, Vietnamese diacritics, mobile controls, controller support and the feel of the Dream. Verify licenses before adding assets. Keep secrets and private references out of Git.
4. Run the checks in CONTRIBUTING.md. Inspect actual renders for visual changes and moving sequences for animation. Report skipped tests and limitations. Leave generated docs/ and incidental captures out of feature commits.
5. Update the relevant guide when behavior or interfaces change. Record lasting choices in DECISIONS.md. Open PRs against work and leave approval to a different human.

For review, inspect the diff and its callers independently. Report reproducible regressions with file locations and steps. An agent review never counts as human sign-off.
