# Hẻm 47 character study

[Phase 2 animations and crowd measurements](PHASE2.md)

[Open the standalone study](https://thewholegovernment.github.io/vietnam-game/study/lab.html?time=8). Select a resident and a pose, drag to orbit and slide the time to compare the same face in different daylight. Choose Neutral, Natural or Smile. Play animates blinks, gaze, facial expression in Natural mode, and small head and torso movements. Shoes gives a low camera angle for checking foot contact. Reset returns the camera to its starting angle.

![Standing](../review/lab/standing.jpg)
![Portraits](../review/lab/portraits.jpg)
![Seated](../review/lab/seated.jpg)
![Footwear](../review/lab/shoes.jpg)

## Scope

The lab uses the neighborhood's daylight, sky and Balanced lens pass with a local shadow frustum. The courtyard is a separate inspection set. It does not run the neighborhood simulation or read player saves. The gallery uses 08:00. Each binary contains one fitted, clothed body and rig, with four normalized influences per vertex. Eyes, hair, glasses, helmet and footwear are generated separately. The six bodies load on demand.

These are experimental character designs. The stock demographic morphs are starting shapes with additional individual variation. The designs have not undergone likeness or cultural validation. Inspect cuffs, shoe contact, eyewear, hair edges and hand placement before retargeting motion. The study runs in isolation. Dialogue lip sync remains outside its scope.

## Phase 3 · Neighborhood integration

New characters are the default on every preset. On Laptop, open Pause → Graphics → Characters and choose Original to restore the previous crowd. Changing the setting reloads the game like a preset change. The browser remembers the Laptop choice. Links with `?quality=Laptop&characters=classic` or `?quality=Laptop&characters=modern` override the stored choice. Other presets always use New.

The six fitted bodies are reused across the population with outfit colors from the existing wardrobe. People still follow their own schedules and carry the simulation's props. In New mode, traffic uses empty chassis with independently posed drivers and passengers. The player and the historical pose inspector are separate from this NPC switch.

The small meshes load first. Nearby characters share progressively loaded geometry and close-up rigs are recycled by body type. Lower tiers retain a continuous hair or helmet shell. The measurements in PHASE2.md describe the earlier isolated study, before this change. They do not measure the playable neighborhood.

Run `node check-cast.mjs` for poses and model selection, and `node check-cast-ui.mjs` against the Vite server or a static build specified by BASE_URL for Laptop switching.

## Reproduction

- Run `node lab/test-fit.mjs` to check sole lengths, ground contact and blink weights for all six rigs.

- Use Node with the project's dependencies and open /lab.html using the Vite dev server.
- The precomputed files are included. To regenerate them, run `python3 lab/bake.py` with NumPy installed. Set MPFB_CACHE to a local MPFB data directory or allow the script to fetch the pinned source files. It checks SHA-256 before use.
- Run `node_modules/.bin/vite build --config lab.vite.mjs` to build only docs/study. Repeat this step after a clean build of the main game, which clears docs.
- Run `node check-lab.mjs` and `node lab/test-ui.mjs` with Chromium installed. Set LAB_URL to test a deployed build instead of the dev server. The first script writes 24 images into captures/lab.

## Provenance

[sources.csv](sources.csv) lists each source asset, pinned revision and CC0 evidence. [MPFB bundled assets, section C](https://github.com/makehumancommunity/mpfb2/blob/232321450cb8f1090efb30dd70465c6749dc94d6/LICENSE.md) covers the base mesh, targets, rig and weights. The script uses the data directly and includes no MPFB application code. No Blender runtime is required.
