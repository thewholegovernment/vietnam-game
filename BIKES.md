# Hẻm 47 motorbikes

Run `node check-bikes.mjs` to check wheelbase, length, ground contact and detail reduction.
Run `npm run dev` and open [the local inspection scene](http://localhost:5173/inspection.html).
With Chromium at /usr/bin/chromium and ImageMagick installed, `node inspect.mjs` renders
[the comparison sheet](qa/motorbikes.jpg). Columns show side, front, rear and three-quarter views.
Rows follow the table below. The viewer uses neutral studio lighting and leaves registration
numbers off. The street adds local plates, accessories, steering and stand poses, and the alley light probe.

| Model and photo source | Length × width × height (mm) | Wheelbase (mm) | Seat (mm) | Front / rear |
|---|---|---|---|---|
| [Honda Vision Sport](https://www.honda.com.vn/xe-may/san-pham/vision) | 1925 × 686 × 1126 | 1277 | 785 | 80/90-16 / 90/90-14 |
| [Honda Wave Alpha 110](https://www.honda.com.vn/xe-may/san-pham/wave-alpha-110) | 1913 × 689 × 1076 | 1224 | 770 | 70/90-17 / 80/90-17 |
| [Honda Air Blade 160](https://www.honda.com.vn/xe-may/san-pham/air-blade-160125) | 1887 × 686 × 1086 | 1286 | 775 | 90/80-14 / 100/80-14 |
| [Honda SH Mode 125](https://www.honda.com.vn/xe-may/san-pham/sh-mode-125) | 1950 × 668 × 1110 | 1304 | 765 | 80/90-16 / 100/90-14 |
| [Yamaha Exciter 155 VVA](https://yamaha-motor.com.vn/xe/exciter-155-vva-phien-ban-tieu-chuan-mau-moi-b5vj/) | 1975 × 665 × 1105 | 1290 | 795 | 90/80-17 / 120/70-17 |
| [Honda Dream, HCMC resale photos](https://muaban.net/xe-may/ban-xe-may-honda-dream-ho-chi-minh) | ~1890 long | ~1210 | ~750 | ~2.50-17 / 2.75-17 |

Dimensions are reference targets. The discontinued Super Dream 100 row uses estimates.
Body sections, colours, mirrors and accessories are hand fitted from photos. No photos ship as textures.

## Geometry and rendering

`motorcycle(name, options)` builds a fresh Group. The origin lies on the road halfway between
axles. Local coordinates use millimetres with +Z forward, +Y up and X across the axles.
The root converts to metres. Steering contains Fork and Front wheel. Swingarm contains Rear
wheel. The rideable Dream retains those pivots when packing the animated parts.

`pack` consumes a disposable rig and merges indexed triangles into opaque and lens passes.
Vertex attributes carry colour, roughness, metalness and grain. The alley renderer adds its
existing indirect lighting and reflection probe. The distant rig reduces profile and wheel
resolution and omits small fasteners, spring coils, tread and piping. Parking presets live in
bikes.js. The game uses two examples per model.

## Riding the Dream

Walk up to the maroon Dream on the left by the green gate. Press E or tap Ride.
The bike rolls clear of the curb on the first mount. Stop and press E or tap Park
to leave it in place. The bike stays there until reset or page reload.

| Action | Keyboard | Touch |
|---|---|---|
| Accelerate | W | Gas |
| Steer | A / D | Left and right arrows |
| Brake | S or Space | Brake |
| Push backward | B | Back |
| Horn | H | Horn |
| Look | Mouse | Swipe the right side above the buttons |

R resets the rider and Dream. The alley speed limit is 32.4 km/h. The four
ratios shift automatically. Engine and horn audio are synthesized with Web Audio.
The steering model uses a 1.21 m wheelbase and steps of at most 1/120 second.
Suspension movement, clutch response and lean are approximations. Collision uses
a chain of circles against street bounds, static fixture boxes and parked bikes.
Mirrors use the alley reflection probe. They don't show live rear camera views.

Run `node check-drive.mjs` for the motion tests. With the development server on
port 5173, run `node check-ride.mjs` and `node check-ride.mjs --touch` in Chromium.
