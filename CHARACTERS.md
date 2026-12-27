# Character studio and population

Open [the studio](https://thewholegovernment.github.io/vietnam-game/residents.html)
or use Character studio in the graphics panel with `?dev`. Use the pose
selector, rotate around the body, and vary the sun angle and viewing distance.
Play runs the scheduled activity previews. Numbered static figures show the
vendor and traffic variants. Scheduled activities use the named cast. Some
previews deliberately let a resident try a prop outside their schedule.
For the riding courier use Anh Phúc with Travel. For the player's dining
pose choose Player. The real street uses the same meshes and material hooks.

## Geometry and motion

The adult proportions use the eye line, shoulder, hip, knee and foot
relationships in Avard Fairbanks' [figure studies](https://commons.wikimedia.org/wiki/File:Drawing_of_proportions_of_the_male_and_female_figure,_1936.jpg)
and his [head](https://commons.wikimedia.org/wiki/File:Male_Head_proportions.jpg)
[studies](https://commons.wikimedia.org/wiki/File:Female_Head_proportions.jpg).
These are drawing guides, not measurements of a Vietnamese population.
Street posture, clothing and the scale of domestic activities also draw
on the Ho Chi Minh City references described in NEIGHBORS.md.

- `anatomy.js` sweeps indexed cross sections along articulated limbs.
  The frame follows the bend. The station value along each limb supplies
  the skin weights. A twelve-transform palette covers the two arm and two
  leg chains, with separate end transforms for shoes and hands.
- `tailoring.js` builds the garments and bind pose. `portrait.js` supplies
  facial relief and a shared generated skin and hair texture. The eye
  animation displaces the atlas sample, without a separate eyeball draw.
- `local-model.js` sends the joint transforms to a single packed body mesh.
  Distant residents reuse lower-resolution geometry and update poses less
  frequently. Vendors and traffic use cheaper baked poses with procedural
  motion. The first-person player uses a view-relative rig and detailed
  hands and shoes. The seated player has a separate arm solver.
- `population.mjs` owns stable work locations, shifts, saved service
  counts and route progress. Driver identity uses a route slot shared
  across presets. Each route has a physical distance, direction of travel
  and daily activity. Offscreen traffic advances coarsely while indoors.
  Occupancy is resolved after local steering, with priority for staff
  and seated residents. Separate clearance checks protect riders.

## Limits

The anatomy uses fitted garment boundaries and overlapping seams. It is
not a single watertight full-body sculpt. At extreme bends cloth can pinch
and fingertips can drift from props. A manually retopologized base with
authored corrective shapes for elbows, shoulders, eyelids and individual
grasps would address the weakest close views. The studio is intended to
make these limitations inspectable.

Hammock, reclining chair, pet, child and household props are activity
attachments. The pet and carried toddler do not have separate life
simulations. Chores and carrying furniture are visual sequences. They
do not rearrange the permanent street. Shifts keep staff associated with
their counters, and ambient riders circulate on the established traffic
routes. Neither group walks through a private house interior. Contact
checks use estimated body radii, so they cannot guarantee clearance for
every hand, prop, passenger or parked vehicle in a crowd.

## Checks

Run `node check-anatomy.mjs`, `node check-population.mjs` and
`node check-routines.mjs`. With the dev server running, use
`node check-residents.mjs` to save inspection views to captures and measure
six figures at two distances. `node check-neighbors.mjs` checks the live
street, the five-minute café observation, persistence and body clearance.
`node check-first-run.mjs --bike-pad` exercises a delivery with simulated
gamepad input. `node check-embodiment.mjs` checks mounting and dismounting.

### Six figures in the Mobile preset

Chromium software WebGL at 480 × 540, three figures at the indicated distance
and three at 9 m. Each median includes synchronous pixel readback over 20
frames after warmup, with studio shadows off. Both builds took six draws.
These times include software rasterization and are unsuitable for predicting
device FPS. The extra mesh detail costs time, particularly in the close row.

|Front row|Before triangles|After triangles|Before ms|After ms|
|---|---:|---:|---:|---:|
|3 m|16,710|17,248|48.4|60.0|
|2 m|35,476|39,752|50.4|58.2|

The five-minute café run sampled eleven named visitors and a minimum
0.524 m center separation among local residents and occupied staff or seat
positions. This check excludes moving traffic. The neighborhood update
averaged 3.86 ms per tick in this run. The morning and night traffic
samples had 55 and 10 active riders respectively.

## Studio captures

|Front|Side|Rear|
|---|---|---|
|![Blue shirt](review/npc2front.jpg)|![Profile](review/npc2side.jpg)|![Back](review/npc2rear.jpg)|
|![Light shirt](review/npc11front.jpg)|![Profile](review/npc11side.jpg)|![Back](review/npc11rear.jpg)|
|![Portrait](review/npc2face.jpg)|![Portrait](review/npc11face.jpg)|![Portrait](review/npc14face.jpg)|
|![Hands](review/npc2hands.jpg)|![Shoes](review/npc2feet.jpg)|![Shirt](review/npc2cloth.jpg)|
|![Walk](review/npc1walk.jpg)|![Seated](review/npc5seated.jpg)|![Courier](review/npc3travel.jpg)|
|![Hammock](review/npc0hammock.jpg)|![Carrying](review/npc13carry.jpg)|![Feeding](review/npc1feed.jpg)|

[All inspection frames](review/)

## Clothing in Gò Vấp

Start with Bác Sáu at 47/10. Look for him sweeping early, shopping in a
collared shirt, fanning himself at about 13:15, and playing chess around
19:20. The timing varies by day. In the studio, select **Fan** and press
Play to see him hoist the hem while keeping the fan in his other hand.
**Walk** includes the six pedestrians from the crossings.

|Home|Work and errands|
|---|---|
|![Cooling off](review/dress-fan.jpg)|![Coffee break](review/dress-coffee.jpg)|
|![Evening chess](review/dress-chess.jpg)|![Market stalls](review/dress-market.jpg)|
|![Evening in the alley](review/dress-evening.jpg)|![Midday traffic](review/dress-junction.jpg)|
|![Heavy rain](review/dress-rain.jpg)|![Commuting](review/dress-sun.jpg)|

### In the studio

|Early sweep|Lifted T-shirt|White singlet|Claw clip|
|---|---|---|---|
|![Sweep](review/fit0sweep.jpg)|![Fan](review/fit0fan.jpg)|![Chess](review/fit14chess.jpg)|![Hair](review/fit1walk.jpg)|
|![Floral](review/fit1laundry.jpg)|![Jade](review/fit8walk.jpg)|![Dots](review/fit11standing.jpg)|![Purple](review/fit12sweep.jpg)|
|![Graphic](review/fit20walk.jpg)|![Cap](review/fit21walk.jpg)|![Hoodie](review/fit25walk.jpg)|![Uniform](review/fit5walk.jpg)|
|![Sun protection](review/fit1ride.jpg)|![Courier](review/fit3travel.jpg)|![Jersey](review/fit7ride.jpg)|![Repair](review/fit6repair.jpg)|

### Visual reference and implementation

The [Nhật Tảo photo essay](https://saigoneer.com/saigon-culture/17827-photos-inside-nhat-tao-market,-saigon-s-biggest-informal-recycling-center),
[Chợ Cũ](https://saigoneer.com/society/10843-photos-wander-through-ton-that-dam-s-chợ-cũ-at-twilight),
[Bình Tây](https://saigoneer.com/saigon-culture/15102-photos-what-s-inside-beloved-binh-tay-market-s-glorious-comeback),
[residential alleys](https://saigoneer.com/saigon-arts-culture/12683-photos-in-saigon-s-labyrinth-of-alleys,-textures-and-typographies-galore),
[early exercise footage](https://commons.wikimedia.org/wiki/File:Matena_ekzerco_en_Ho-%C4%88i-Min-urbo_01.webm)
and the supplied Quang Trung street views informed the silhouettes.
The contrast between relaxed clothing at a threshold and covered riders
on the road stood out. At market stalls, a print often continues across
both garments. The first renders had a sharp ledge at the waist and the
shirt cut through the chest. The second pass narrowed the flare, eased the
fabric over the ribs and separated the fan and shirt gestures.

`wardrobe.mjs` selects outfits from existing identities, roles and activities.
`tailoring.js` builds the shapes. `textiles.js` draws one shared 1024²
mipmapped atlas. Prints use the original garment coordinates, so they
follow joint movement. Rain adds one instanced batch for through traffic.
Near tinted visors use a separate transparent draw. The shirt uses a vertex
deformation. Clothing changes and rain layers switch at activity or weather
thresholds. There is no dressing sequence or physics simulation of cloth.
Some folds, bags and capes can intersect the underlying pose.

Run `node check-outfits.mjs` and `node check-anatomy.mjs`. With Vite on
port 5173, run `node check-wardrobe.mjs` and `node check-dress-street.mjs`
to regenerate views under `captures/`. The latter can take names such as
`junction rain fan` and follows real traffic, so framing varies.

### Wardrobe performance check

Same six-character Mobile studio setup as above. The baseline was the
previous production build at 0e53fba. The new build ran through Vite.
The browser used SwiftShader. Both used six draws.

|Front row|Previous triangles|New triangles|Previous median ms|New median ms|
|---|---:|---:|---:|---:|
|3 m|17,248|16,896|55.9|70.5|
|2 m|39,752|38,766|67.1|78.2|

The new printed materials have a measurable cost on the software renderer.
Switching from explicit texture gradients to automatic mip selection reduced
the first trial's 98.4 and 100.4 ms medians. Absolute times vary between
runs. The studio test excludes traffic, rain and the surrounding buildings.
A physical phone still needs profiling.

## Reviewing a stride

Compare Walk in the lab and character studio with the first-person view
looking down. The three rigs use the same ankle travel and lift curves in
`anatomy.js`. At phase zero the right foot passes the supporting left foot.
At a quarter cycle the right foot touches down. Check the opposite arm
moves forward, then check the mirrored half of the cycle. Run
`node check-anatomy.mjs` and `node check-cast.mjs` for both character tiers.
