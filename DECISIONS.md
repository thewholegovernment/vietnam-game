# Decisions

## Separate integration from publication

Feature PRs target work so two developers can test interactions before a release. Only a reviewed work to main PR is a release candidate. Keep production publication separate from PR verification. This costs an extra review and protects the live build from experiments.

## Keep shared behavior under one implementation

Reuse the production driving model for tests and the shared clock for activities. A second implementation can drift even if it looks right in isolation. Record exceptions with a removal plan.

## Character pipeline remains open

A shared rig, authored grips and arm IK are candidates. Compare against current behavior and mobile cost before committing to an asset pipeline. Record future choices here with date, linked issue, alternatives, evidence and consequences.
