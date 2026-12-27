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

## Temporary keys and cold starts

Use the parked bike ID as the key identity. A fresh workday rolls once
for a lost key and assigns available bikes to seated regulars and visitors.
Store key access and fuel with the physical bike. Ignore obsolete blanket
loan permissions. Keep the player's Dream and its fuel across sleep.
Neutral is an engagement flag separate from the positive transmission ratio
used by Drive. Assisted shifting begins after the rider engages first.
Run `node check-bike-keys.mjs` with Vite running to exercise access,
ignition, pump restrictions, fuel exhaustion and sleep.

## Numbered pickup tickets

Use the saved dispatch serial for the ticket number, dish and counter choices.
This keeps the result stable across language changes, closing a dialog and
reloading an existing job. The kitchen board and order tickets use the same
three dishes per restaurant. Wrong choices leave the job and payment intact.
The delivery window starts only after a successful match. Check menu coverage
with `node check-tickets.mjs` and run `node check-first-run.mjs --touch --tickets`
to capture the phone and counter interaction.
