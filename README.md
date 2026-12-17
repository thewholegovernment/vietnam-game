# Hẻm 47 · Gò Vấp

A fictional residential alley in Ho Chi Minh City built with Three.js and procedural geometry. All dimensions are estimates. Shop names and addresses are illustrative.

Walk with WASD, hold Shift to move faster, drag to look and press R to reset. On touchscreens, drag the left half to walk and the right half to look. The two lanes meet at a junction. Exploration is limited to the street.

Use Node 22.12+ and run `npm ci` followed by `npm run dev`. With Vite running on port 5173 and Chromium installed at /usr/bin/chromium, run `node check.mjs` to capture four views. Run `npm run build` to regenerate the static Pages site under docs.

Visual references include [Vietnam Coracle’s alley photographs](https://www.vietnamcoracle.com/alley-walks-saigon/) and [Gò Vấp district photography](https://en.wikipedia.org/wiki/G%C3%B2_V%E1%BA%A5p_district). No reference imagery is embedded in the scene.

## Southern Vietnam photo studies

The second pass draws on Hồ Chí Minh City photo essays from Saigoneer. The folding metalwork, cable bundles, street-level shop bays, painted wall, and planting were built in code. The scene combines details from several neighborhoods.

- [Alley textures and typography](https://saigoneer.com/saigon-arts-culture/12683-photos-in-saigon-s-labyrinth-of-alleys,-textures-and-typographies-galore)
- [District 3 railway hẻms](https://saigoneer.com/society/20226-the-quotidian-hẻm-life-along-the-railway-track-in-district-3)
- [District 4 wall paintings](https://saigoneer.com/saigon-music-art/9082-photos-saigon-s-oldest-street-artist-jazzes-up-the-hẻms-of-d4)
- [Shaded Saigon alleys](https://saigoneer.com/saigon-culture/6572-photos-exploring-saigon’s-sun-deprived-hẻms)

GitHub Pages serves the root of the gh-pages branch, which mirrors the built docs directory.
