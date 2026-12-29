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

## City services and work progression

Measure the 300 m pump interval with the same road graph as phone directions. The two pharmacies reuse the An Khang storefronts. HP and energy use the same 100-point scale. Damage has a three-second cooldown to avoid charging repeatedly for a single impact. Zero HP remains playable so a rider can reach treatment.

The junction clock runs in active real seconds, independent of the accelerated workday. Each approach has a 20-second countdown. The last three seconds of the open phase are yellow. Vehicles already in the intersection clear it. The flyover is grade-separated. Two of three junctions receive officers each workday. Patrol locations survive reloads. A deliberate horn-and-throttle override lets the rider risk a red light.

XP is awarded at settlement. Old saves default to food delivery, zero XP and full HP. A taxi uses the player's current motorbike and street-level destinations. The 10% special parcel roll belongs to each offer. The 20% inspection roll is made once at pickup and uses travel distance, so frame rate and standing still do not change the odds. Enforcement caps the charge at available cash. The special penalty replaces the regular ticket.

Short rests charge once and advance the clock by 30 minutes. Set the final energy from its pre-rest value to avoid subtracting fatigue twice. Sleeping overnight retains the existing day transition. Rest and dining use the same camera input lock. Held food uses the shop menu and persists through the existing seated activity's venue ID.

Use `node check-city.mjs` for routing, traffic, health, jobs and recovery. With Vite on port 5173, run `node check-city-play.mjs` for staged interactions and visual checkpoints, `node check-dining.mjs` for the seated sequence and `node check-first-run.mjs --touch` for the initial delivery.

## Collision units and ownership

Keep environmental dimensions in metres without actor padding. The moving body owns clearance. Query a static grid before local oriented tests and use current poses for vehicles and sliding doors. Preserve Drive's 120 Hz clock and save format. See [COLLISION.md](COLLISION.md) for validation.

## H47 MOTOR

Keep one private bike record (garage slot 2) for the campaign. Changing the
model replaces its meshes, handling and parked pose without replacing the
object held by jobs and UI. The fictional registration belongs to Khải.
Dealership stock has no garage entry. Assignment, key theft, lost keys and
overnight returns exclude private and display bikes. No trade-in credit is
awarded. Prepare geometry first, then store cash, purchase and bike data
in a single save before installing the model. See [H47 MOTOR](H47-MOTOR.md).

Keep separate steering and body lens sockets through packing. Read the
actual matrices when drawing lights. Traffic has an explicit six-model
order so adding a showroom model cannot change a rider's identity.

## On-foot movement

Jump and held crouch use transient stance state shared by the camera, legs and walking cylinder. Low ceilings delay standing. Vehicle braking still owns Space when mounted.

## Traffic officers

Junction officers use the resident animation and detail tiers with a dedicated yellow uniform and helmet. The patrol pose drives the baton from the hand. Distance culling affects rendering only. The daily unwatched junction still determines enforcement.

## Shared lot boundaries, contact recovery and through lanes

Reserve the cross-alley setback before baking geometry. Compare penetration per section and per obstacle, with a short verified escape path only on held reverse. Keep each direction of heavy traffic in its own ordered lane beyond the playable boundaries. Share grip corrections and rest anchors between presentation and motion. See [WORLD-REALISM.md](WORLD-REALISM.md) for tests and limits.

## Share the HẺM 47 launcher across web, PWA and desktop

The title screen uses a disposable neighborhood. A one-use sessionStorage selection recreates the game from a specific IndexedDB record, keeping the existing simulation and ownership code shared. Browser and desktop profiles are independent. Transfer worlds explicitly with JSON. The purchase path requires a synchronous durable write, so retain a short-lived per-world journal until the IndexedDB transaction commits. See [LAUNCHER.md](LAUNCHER.md).

Crouch defaults to C on foot. Left Ctrl remains optional because browsers may reserve Ctrl combinations even during pointer lock. Keep clutch and brake bindings while riding.

## Keep the GLSL renderer and separate rain from surface water

Retain WebGL 2 while custom shader hooks depend on its depth, instancing and lighting chunks. Adapter discovery does not select a WebGPU renderer. Share one static height texture across rain, wet materials and road reflections. Persist film and puddle levels per world. See [GRAPHICS.md](GRAPHICS.md).
