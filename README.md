# Hẻm 47 · Gò Vấp

A fictional residential alley in Ho Chi Minh City built with Three.js and procedural geometry. All dimensions are estimates. Shop names and addresses are illustrative.

Walk with WASD, hold Shift to move faster, drag to look and press R to reset. On touchscreens, drag the left half to walk and the right half to look. The two lanes meet at a junction. Exploration is limited to the street.

Use Node 22.12+ and run `npm ci` followed by `npm run dev`. With Vite running on port 5173 and Chromium installed at /usr/bin/chromium, run `node check.mjs` to capture twelve views. Run `npm run build` to regenerate the static Pages site under docs.

Visual references include [Vietnam Coracle’s alley photographs](https://www.vietnamcoracle.com/alley-walks-saigon/) and [Gò Vấp district photography](https://en.wikipedia.org/wiki/G%C3%B2_V%E1%BA%A5p_district). No reference imagery is embedded in the scene.

## Southern Vietnam photo studies

The second pass draws on Hồ Chí Minh City photo essays from Saigoneer. The folding metalwork, cable bundles, street-level shop bays, painted wall, and planting were built in code. The scene combines details from several neighborhoods.

- [Alley textures and typography](https://saigoneer.com/saigon-arts-culture/12683-photos-in-saigon-s-labyrinth-of-alleys,-textures-and-typographies-galore)
- [District 3 railway hẻms](https://saigoneer.com/society/20226-the-quotidian-hẻm-life-along-the-railway-track-in-district-3)
- [District 4 wall paintings](https://saigoneer.com/saigon-music-art/9082-photos-saigon-s-oldest-street-artist-jazzes-up-the-hẻms-of-d4)
- [Shaded Saigon alleys](https://saigoneer.com/saigon-culture/6572-photos-exploring-saigon’s-sun-deprived-hẻms)

GitHub Pages serves the root of the gh-pages branch, which mirrors the built docs directory.

## Rendering and verification

The current façades also draw on [residential listings in Gò Vấp](https://batdongsan.com.vn/ban-nha-rieng-go-vap). Photos were used for visual study only. The bike shapes are original approximations of common step-through scooters and underbones.

The layout is generated in main.js. The specialist modules build the bikes, homes, merchandise, plants and sign atlases. At startup bounce.js rasterizes architectural volumes onto a 33 cm grid. It estimates skylight and a single diffuse bounce using 18 directions per free cell near the lanes. One shared reflection probe approximates the surrounding buildings. This limits the accuracy of reflections away from the probe. Small props, thin rails and moving plants do not contribute to the volume.

The sun follows the clock, with shadows cached in half-hour steps. Clear skies show moving clouds, twilight, stars and a moon. Use the Weather selector for dry Overcast (`?weather=overcast&time=12`), showers, downpours or clearing skies after rain. Run `node check-sky.mjs Mobile` with Vite running to capture the sky sequence. Slight wind motion is disabled when the browser requests reduced motion. visibility.js culls offscreen groups and simplifies distant foliage and pipes. Touch browsers use a smaller shadow map, fewer ambient occlusion samples and a drawing buffer capped at 720,000 pixels. Sustained slow frames during touch movement reduce that cap further.

Run the Vite server on localhost port 5173. The checks use Chromium at /usr/bin/chromium and write screenshots to captures/.

- `npm run check:views` renders twelve views, including the west lane, café, motorbike and upper floors.
- `npm run check:mobile` emulates a 390 by 844 touch viewport, sends simultaneous walk and turn inputs, verifies reset and reports WebGL errors and render counts.

Chromium software rendering can validate the scene and controls. Frame timing should be measured separately on real phones.


## Close-range inspection

[Compare the five fixed camera positions before and after this pass](qa/comparison.jpg). The two columns show the same framing on each row. The screenshots are kept outside the published site.

The procedural leaf atlas in botany.js provides silhouette, veins and insect damage. garden.js bends those surfaces and attaches them to the stems. surface.js builds separate aggregate and fracture maps. The plaster shader uses local panel dimensions to concentrate runoff at edges. fixtures.js places the marks left by specific sills and plumbing, along with street-level objects. Smaller attachments use the existing distance culling, and curved scooter panels switch to simpler sections away from the viewer.

The browser checks use reduced motion for repeatable comparisons. The additional cameras inspect the canopy, a window, exposed plaster and the front of a parked scooter.

## Residents

Open [the resident viewer](https://thewholegovernment.github.io/vietnam-game/residents.html) to rotate portraits, standing and seated residents, or riders under the neighborhood's noon sun, hemisphere lighting and Mobile lens. The viewer uses a neutral background and a tighter shadow camera. The first and third rows in [the comparison](qa/residents.jpg) are the original models, followed by their replacements. [Street views](qa/residents-street.jpg) show the café and passing traffic.

With Vite running on port 5173, run `node check-residents.mjs` and `node check-life.mjs Mobile`. The former measures six residents in Chromium SwiftShader at 480 × 540 with a synchronized pixel read, five warmup frames and 20 timed frames. Three are at the stated depth and three at nine metres. This isolates character rendering without the street, shadows or lens. The second test exercises traffic and renders the actual street.

| Front row | Original triangles | New triangles | Original median | New median |
| --- | ---: | ---: | ---: | ---: |
| 3 m | 38,868 | 16,710 | 49.2 ms | 34.7 ms |
| 2 m | 38,868 | 35,476 | 27.9 ms | 27.7 ms |

Both versions used six draw calls. Baseline a766085 used the same harness with the original packed material. Software timings vary with load and shader warmup. These are neither phone timings nor whole-game frame rates. A single close-up can cost more geometry than before. The shared atlas and cached pose meshes let the scene concentrate detail within 2.8 metres and retain it until 3.35 metres to avoid repeated switches.
