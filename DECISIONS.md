# Decisions

## One integration branch

Short-lived branches target main. Either developer’s agent may merge its own routine PR after verification. Main publishes automatically. This replaces the work branch and owner-only releases. Keep the legacy preview available for comparison.

## Keep shared behavior under one implementation

Reuse the production driving model for tests and the shared clock for activities. A second implementation can drift even if it looks right in isolation. Record exceptions with a removal plan.

## Character pipeline remains open

A shared rig, authored grips and arm IK are candidates. Compare against current behavior and mobile cost before committing to an asset pipeline. Record future choices here with date, linked issue, alternatives, evidence and consequences.

## Share stride timing across character rigs

Use the existing distance phase for ankle travel and lift. Squared positive
cosine eases both ends of the airborne interval. Keep reach distances and
joint solvers specific to each rig so first-person limbs, packed characters
and skinned actors can share timing without sharing proportions.
