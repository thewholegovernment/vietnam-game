# Hẻm 47 rendering and diagnostics

Open **Graphics** to choose a preset or enable **Performance stats**. The menu reloads
the renderer when changing presets to release previous render targets, textures and
shader programs. The URL retains the choice and session storage carries the camera
pose through the reload. Use `?quality=Laptop&stats=1` on older Retina laptops.
**Limit to 30 FPS** can be changed without reloading via the menu. Laptop starts
with it on. Other presets leave it off by default. Direct links can override
the limit with `&fps=30` or `&fps=auto`.

| Preset | Interactive target | Pixel budget | Linear scale floor | Full mesh range | Shadow map |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile (touch default) | 30 FPS | 0.72 MP | 62% | 3.2 m, leaves 2.45 m | 2048² |
| Laptop | 30 FPS | 0.74 MP | 64% | 4.5 m, leaves 3.2 m | 2048² |
| Balanced (desktop default) | 60 FPS | 1.48 MP | 65% | 6 m | 3072² |
| High | 60 FPS | 3.2 MP | 85% | 9 m | 4096² |

All presets cap pixel ratio at 1.5 and use the original texture resolutions.
The controller measures successive movement and turn frames in windows of 24.
It checks for sustained overload at frame ten and raises resolution after five healthy windows.
The overlay measures actual rendered frames and includes the lighting resolve in
draw and triangle counts. Stationary wind redraws at most about 15 times a second.
Reduced motion allows the image to idle completely. When active, the overlay also reports
the slowest frame time and 1% low FPS over up to 120 movement frames. The latter
uses the mean interval of the slowest 1%, rounded up to a whole number of frames.
Targets depend on hardware and thermal conditions.

## Laptop and frame pacing

The limiter schedules frames on a 33.33 ms grid while still integrating movement
on each animation callback. Long stalls reset the grid. Run `node check-pacing.mjs`
for simulated displays at 40, 50, 59.94, 60, 90, 120 and 144 Hz, scale floors and recovery.
Run `node check-resize.mjs` to check that both resolution transitions draw a complete frame.

Balanced and Laptop use a contrast-guided edge filter in the existing lighting pass.
High retains 4× MSAA and the wide shadow filter. Other modes use nine weighted
shadow comparisons. Visibility changes upload only the affected span of each batch.

A paired 640 × 400 Balanced run against commit 4cb6f00 under SwiftShader measured
2439 / 1966 / 2163 ms before and 1518 / 1467 / 1383 ms after for synchronized
start, intersection and return renders. Estimated texture and render-target allocations
went from 203.1 to 163.4 MiB. CPU submission medians were 4.2 and 5.1 ms.
These are short software-renderer samples. Physical laptop performance remains unmeasured.
The tables below document the prior performance pass at fad1141.

## Older laptop checks

Run `node check-street-cost.mjs Laptop` against the Vite server, or set
`BASE_URL` to another development server. The test visits the closed room,
Hẻm 47 café and overpass approach in Chromium. It reports simulation time
per 1/30 s tick, draw count, triangles, submission time and synchronized
frame time at a fixed 360 × 240. Inspect the images in `captures/cost-*.jpg`.
Wait for close models before comparing steady draw counts. The worker
can finish during the first few frames. This small SwiftShader test isolates
scene complexity. It cannot predict native Retina GPU timing.

Run `node check-traffic-models.mjs` for transferred attributes, wheels,
visors, stands, reuse and far mesh checks. Through traffic interpolates
points spaced 5 cm apart on the original curves. The parking approaches
retain spline evaluation. The traffic step stays under 34 ms, independent
of the player vehicle integration. Run `node check-flow.mjs` with and
without `--rain` to exercise yielding, parking, passes and persistence.

## Measurement

With Chromium at /usr/bin/chromium and the Vite development server on port 5173,
run `node profile.mjs http://localhost:5173/ new`. For the original scene serve
commit 3f45ebf on another port and pass its URL and a different output prefix.
The script captures PNG files under /tmp, using a 640 × 400 touch viewport, reduced
motion, identical cameras and a WebGL2 context. Keep other render jobs idle for timing.
Run `node check-quality.mjs`, `node mobile.mjs` and `node check.mjs` for the
preset switch, touch input and street views respectively.

| Mobile measurement | 3f45ebf | Optimized |
| --- | ---: | ---: |
| Starting view draws | 241 | 66 |
| Starting view triangles | 643,124 | 384,516 |
| Intersection draws | 117 | 47 |
| Intersection triangles | 473,744 | 249,764 |
| Initial instanced shadow draws | 432 | 45 |
| Initial instanced shadow triangles | 2,695,916 | 874,328 |
| Attached geometry buffers at startup | 26.0 MiB | 16.9 MiB |
| Estimated texture and target allocations | 156.7 MiB | 143.4 MiB |
| Compiled programs at startup | 19 | 19 |

Geometry counts include unique attributes and indices attached to the scene at
the snapshot. They exclude staging arrays and deferred meshes. Texture estimates
sum immutable texture and renderbuffer allocations with approximate mip and depth
costs. These are proxies for GPU memory. The profiler also records submitted shader
source size, heap samples, GC trace events and CPU submission time. Synchronized wall
time includes a blocking pixel readback. GPU time uses disjoint timer queries where
available. SwiftShader in the test environment did not expose that extension.

## Where the savings come from

- Chunks approximately 2.5 × 3 × 3 metres across the buildings share instance
  buffers by geometry and material. Street bounds reject hidden side streets.
  Frustum tests select the remaining chunks. Only changes to the visible runs
  trigger buffer uploads. Wind frames reuse the selection for a stationary camera.
- Rings, cylinders, spheres, foliage and motorbikes use lighter distant geometry.
  A separate one-time shadow pass uses low-detail casters across the entire map.
  The first colour pass can therefore cull normally. The baked irradiance volume,
  reflection probe, leaf and signage atlases and screen-space contact lighting remain.
- The Dream near spawn is built at full detail immediately. Approaching another
  bike queues its full rig in a worker, with typed buffers transferred back. A quick
  teleport can briefly show the distant version while this finishes.
- The 1024² aggregate and 2048² repair masks store their two used channels in RG8.
  The seeded stain field uses direct pixel writes. The lighting resolve reconstructs
  perspective positions with the nonzero matrix coefficients and skips sky occlusion.

## Timing and visual checks

In one pair of isolated Chromium traces, CPU submission times for start, intersection
and return were 19.6 / 8.1 / 3.8 ms before and 3.0 / 5.9 / 5.7 ms after. Corresponding
synchronized wall times were 2533 / 1965 / 2321 ms before and 1328 / 1166 / 1166 ms
after. Initial renderer thread CPU time was 6.38 s before and 3.27 s after.
The trace recorded 192 minor/major GC events totalling 411 ms before and 103
totalling 152 ms after, including startup and capture. Tracing, compilation, worker
scheduling and shared host load affect these short samples substantially. Do not
extrapolate phone FPS or a stable timing speedup from software rendering.

[Before and after captures](qa/performance.jpg) show the spawn and junction.
The top row is the original build. The bottom row uses the optimized Mobile preset.

### Laptop comparison with b7d887a

Steady draws from the fixed-size street test with the same starting state.
The original and updated runs shared a software renderer host and briefly
overlapped, so use geometry counts for comparison rather than FPS.

| View | Before triangles | After triangles | Draws before and after |
|---|---:|---:|---:|
| Room 201 | 55,824 | 43,802 | 44 |
| Alley café | 426,481 | 288,621 | 113 |
| Overpass | 116,995 | 107,589 | 41 |

The first intersection frame can show less detail while the worker builds
the close models. The previous main-thread build stalled that frame.
The Laptop preset now starts with a 740,000 pixel budget and keeps the
30 FPS limiter. Set the preset explicitly when comparing to Mobile.
