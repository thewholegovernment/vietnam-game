# Phase 2 · Motion and crowds

[Try the activities](https://thewholegovernment.github.io/vietnam-game/study/lab.html?time=8) or [compare crowds on Laptop](https://thewholegovernment.github.io/vietnam-game/study/crowd.html?quality=Laptop&count=18). Keep the benchmark visible and choose Compare all three. Each row samples eight seconds of browser frame pacing after warmup. Run several times on the same device and look for changes in the median and slowest frames (P95).

![Twelve activities at 08:00](../review/lab/motion.jpg)

The lab uses the existing action controller and props in local-model.js. An optional motion-only path skips the original body. The adapter in motion.js takes gait, posture and hand targets and solves the new rig's limbs against each resident's own rest lengths. The lab drives actions in place. It does not run routes, traffic, partners, furniture placement or the full neighborhood schedule. Hand contacts and foot planting still need checking against real locations and moving vehicles.

## Isolated crowd measurements

Chromium on SwiftShader, using the game's lens pass, preset pixel budgets and a fixed lineup. Automated timing includes a one-pixel synchronous readback after each frame, with three warmup frames. Pose CPU measures only pose and matrix updates over 240 steps at simulated 60 Hz. These short software-rendered samples are useful for comparing workloads. They cannot predict MacBook or phone FPS.

| Preset | Residents | Resolution | Version | Frames | Median ms | Pose CPU ms | Draws | Triangles |
|---|---:|---|---|---:|---:|---:|---:|---:|
| Laptop | 18 | 480×270 | adaptive | 10 | 275.1 | 0.2 | 35 | 52,459 |
| Laptop | 18 | 480×270 | original | 10 | 247.6 | 0.1 | 35 | 57,798 |
| Laptop | 18 | 480×270 | full | 10 | 1200.5 | 0.4 | 233 | 838,002 |
| Laptop | 18 | 1146×644 | original | 5 | 947.7 | 0.1 | 35 | 57,798 |
| Laptop | 18 | 1146×644 | adaptive | 5 | 1108.3 | 0.2 | 35 | 52,459 |
| Laptop | 36 | 480×270 | original | 8 | 338.6 | 0.3 | 69 | 115,276 |
| Laptop | 36 | 480×270 | adaptive | 8 | 335.9 | 0.4 | 69 | 87,818 |
| Mobile | 18 | 480×270 | original | 6 | 239.1 | 0.2 | 35 | 57,798 |
| Mobile | 18 | 480×270 | adaptive | 6 | 263.8 | 0.2 | 35 | 52,459 |

Laptop and Mobile use full geometry within 2.65 m, street geometry to 5.4 m and far geometry beyond. Street and far meshes combine the accessories and skin, share geometry across instances, omit facial morphs and update poses at up to 30 and 15 Hz respectively. The nearest row starts at 3.24 m. Six use street detail and the rest use far detail. This fixed lineup excludes close approaches and transitions between levels. The test freezes the shadow map after initialization.

Keep the current residents in production. The adaptive version matched the draw count and reduced triangles, but its median frame took 17% longer near Laptop's pixel cap with 18 people. Test close passersby and the complete street on actual hardware before rollout.

## Reproduce

Run Vite locally on port 5173 and use Chromium at /usr/bin/chromium for browser tests.

```sh
node lab/test-motion.mjs
node lab/test-fit.mjs
node check-anatomy.mjs
node lab/test-ui.mjs
node lab/capture-motion.mjs
node lab/bench.mjs 480 10 Laptop 18
node lab/bench.mjs 1146 5 Laptop 18 original,adaptive
node lab/bench.mjs 480 8 Laptop 36 original,adaptive
node lab/bench.mjs 480 6 Mobile 18 original,adaptive
```

To regenerate the lower detail files after changing the six original bodies, install the MIT-licensed offline simplifier with `npm install --prefix /tmp/hem-opt meshoptimizer@0.24.0`, then run `node lab/reduce.mjs`. The browser uses only the generated assets. Build the two isolated pages with `node_modules/.bin/vite build --config lab.vite.mjs`.
