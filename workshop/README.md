# Minh · independent motion study

[Open the viewer](https://thewholegovernment.github.io/vietnam-game/workshop/). This is a standalone casting and movement review. It has no NPC registry, game loop, player state, routines, save access or game animation dependency.

Choose an action, switch angles or orbit by dragging. Pinch or scroll to zoom. The timeline pauses playback for frame inspection. Face follows the head, including when Minh sits. Walking and riding use a tracking view with a moving floor. Switching clips resets the pose and props.

## Authoring

- `fit.py` reads the original CC0 MPFB source data using the hashes and URLs in [the asset register](../lab/sources.csv). It shapes the adult body, fits the joint hierarchy, cuts and subdivides a polo and trousers, adds folds and exports the bind data in metres. The base, fitting cage, game engine rig, weights, Asian male young, average and maximum weight, chin height and nose flaring targets are graphical assets. No MPFB software is bundled.
- `model.js` builds a Three.js skeleton with four influences per vertex, the surface shaders, facial details and blink shapes, footwear, hair and helmet. The body underneath covered clothing is omitted. This is a dressed study.
- `movement.js` authors the motions directly from cycle phase. It places the pelvis, spine, clavicles and neck, calculates foot roll, solves limb planes and joint rotations, and poses the fingers. Cup and steering transforms supply live reach targets. There is no second skeleton or underlying motion driver.
- `stage.js` creates a studio, stool, table and cup. The only game import is the static Vision motorcycle from `fleet.js`. The study controls wheel angle, steering and lean itself.
- This pass uses one fixed outfit and physique. The fingers have authored grip poses, not per-finger collision constraints. Clothing deforms with the rig. Contact checks are landmarks, not a collision or cloth simulation. There is no integration or performance tuning.

## Reproduction

From the repository root with dependencies installed, run `node workshop/build.mjs` to write only `docs/workshop/`. A clean main game build clears the docs directory, so rebuild the standalone viewer separately afterwards. The precomputed character is included. Recreating it requires Python 3 and NumPy. Run `python3 workshop/fit.py` with MPFB_CACHE pointing at the raw data directory, or let it fetch and verify the missing source files.

Run `node workshop/verify.mjs` for 101 sampled poses per cycle, loop closure, joint continuity, stance, cup and handlebar checks. Serve the build with `python3 -m http.server 5275 -d docs/workshop`. With Chromium installed, `node workshop/review.mjs` captures 63 views under captures/minh and `node workshop/controls.mjs` exercises the desktop and narrow touch layouts.
