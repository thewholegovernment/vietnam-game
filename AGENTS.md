# Hẻm 47 agent instructions

Start from [CONTRIBUTING.md](CONTRIBUTING.md). Read [VISION.md](VISION.md), [ARCHITECTURE.md](ARCHITECTURE.md) and the relevant parts of README.md and NEIGHBORS.md. Check [KNOWN_ISSUES.md](KNOWN_ISSUES.md) before revisiting old work.

1. Check the assigned issue, open PRs and current branch. Identify overlapping files and agree on shared interfaces before changing them. If GitHub is unavailable, disclose that and keep changes isolated.
2. Handle Git for either developer. Create a personal feature branch from the latest origin/main. Preserve unrelated edits. Never push directly to main or gh-pages, rewrite shared history or use the retired work branch for integration.
3. Keep the diff focused. Preserve save compatibility, Vietnamese diacritics, mobile controls, controller support and the feel of the Dream. Verify licenses before adding assets. Keep secrets and private references out of Git.
4. Run the checks in CONTRIBUTING.md. Inspect actual renders for visual changes and moving sequences for animation. Report skipped tests and limitations. Leave generated docs/ and incidental captures out of feature commits.
5. Update relevant guides and DECISIONS.md when behavior or interfaces change. Open a focused PR into main. Follow CONTRIBUTING.md through merge and production verification for routine implementation requests. Neither collaborator must approve the other's routine work.
6. Respect explicit review-only or no-publish requests. Leave drafts, unresolved conflicts, failing checks, significant design choices and destructive changes for discussion. Never bypass repository protections. Explain outcomes in plain language with a playable link and what to try.
