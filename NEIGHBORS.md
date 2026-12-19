# A day in Hẻm 47

These are in-game captures from the Mobile preset. The schedule uses game time. Activities run without accepting a job. Turn on ambient sound to hear voices, tools, kitchen sounds and music.

| When to visit | What to look for |
| --- | --- |
| 05:40–10:05 | Produce crates at the market. Stock arrives at 06:05 and clears at 09:20. |
| 06:57 | Produce delivery on the main road, coffee regulars in the alley |
| Around 08:30 | A lottery seller walking through the lane |
| 10:00 | A motorbike repair on odd days |
| 11:20 | Wedding canopy on day one and every third day afterward. On days 2 and 3 look for the crew rebuilding the frontage at 47/37. |
| Around 11:40 | Takeaway customers advance as the noodle counter fills orders. |
| 13:00 | A hammock break near the badminton court |
| 16:30 | Listen for the bell on the west lane. Pupils and riders turn into Hẻm 47 on separate paths. No dismissal every seventh day. |
| 17:05 | Badminton in dry weather. Approach on a bike and the children clear the lane. |
| 17:35–21:30 | The grilled corn cart sets up across from the café. Listen for the grill from 17:45 to 21:15. |
| 17:54 | Coffee on low stools across from Cà Phê Hẻm |
| 19:24 | Supper outside the shop and an onlooker near the chess game |
| 19:36–19:50 | On day two and every fourth day afterward, local lights and entertainment cut out. Headlights still work. |

![Badminton](review/day-rally.jpg)
![Meeting for coffee](review/day-tea.jpg)
![The same corner in a downpour](review/day-rain.jpg)
![Supper](review/day-beer.jpg)
![Wedding canopy](review/day-wedding.jpg)
![Produce truck](review/day-truck.jpg)
![Alley dog](review/day-dog.jpg)

## Implementation and limits

The existing resident and traffic simulations continue to run. The additional visitors use appointments derived from the saved day and time in `daily.mjs`. Their short approaches and departures are local animations. Their individual paths across town are not saved. The fruit truck is staged during unloading. Temporary structures appear and disappear on schedule. Animals have local routines and proximity reactions. Evening music is synthesized.

## Checks

Run `node check-alley-life.mjs` for the two-week simulation. With the Vite server on port 5173, run `node check-daylife.mjs` for the browser captures and `node check-flow.mjs --rain` for street traffic. The capture script sets the clock, weather and viewpoint in an isolated browser. Pass shot names such as `produce lunch school grill` to select views. Run `node check-street-audio.mjs` to verify the bell changes ears when the listener turns and stays silent after clock jumps and on days off.

# Residents of Hẻm 47

Start a normal game and watch from the second stool at Liên’s café. Around
07:00 Vũ has his coffee, Huyền checks her phone, and Hà and An leave for
school. Look near house 47/10 in the evening for a game of cờ tướng. Try
the market around noon or the guard's post near the north end after 22:00.
Appointments vary by several minutes each day.

## How it works

- `routines.mjs` owns the 16 fictional profiles. A timetable entry gives
  departure minute, destination and activity. Shared day offsets keep the
  school pair together. Home coordinates are thresholds. Occupations,
  addresses and the school stop are fictional and do not imply new rooms.
- The simulation uses the phone's route graph. It removes redundant junctions,
  then steers around local obstructions. Distant residents advance along
  segments without local avoidance. Large time jumps reconstruct progress
  from the last departure. The save contains each resident's location,
  appointment, activity and rain state. A reload rebuilds the remaining route.
  Names are save keys, so renaming a profile requires migrating the key.
- `block-life.js` connects the clock, weather, player, traffic, shops,
  registered obstacles, audio and two reserved seats. The player's seat
  remains free. The simulation advances without starting a meal.
- `local-model.js` packs each body into one draw and uses joint labels
  from `tailoring.js` to animate gait and gestures. The two detail meshes
  are built on demand and retained, with shared accessory geometry.
- `traffic.js` uses persistent staff and drivers from `population.mjs`.
  Vehicles slow down in rain and yield to nearby residents.
  Short Vietnamese phrases use a local audio sprite. Effects use Web Audio.
  No remote calls are required for behavior or audio.

## Reproducing the checks

Run `node check-routines.mjs` for a day of schedules and weather, a trip
to Hẻm 182 and back, save continuity, conversations and horn response.
With `npm run dev` on port 5173 and Chromium installed, run
`node check-neighbors.mjs` for fixed Mobile views in /tmp and 3,000
simulation steps at 100 ms each. The café check advances the normal
clock from 07:00 to 10:00 without rasterizing intermediate frames.
Use `BENCH=1` for just the two timed views, or `BASE_URL` for another server.
Run `node check-first-run.mjs --bike-pad` and `node check-dining.mjs`
for the existing mounted delivery and dining controls.

## Reference and scope

The visual references included Saigoneer street and Chợ Cũ photographs,
the supplied Quang Trung junction views and
[early exercise in Ho Chi Minh City](https://commons.wikimedia.org/wiki/File:Matena_ekzerco_en_Ho-%C4%88i-Min-urbo_01.webm).
They informed poses, proximity to traffic and groups around low stools.
All models and props are still procedural.

House interiors, the school and individual transactions are abstracted.
Only selected public seats have resident routes. Props, rain protection,
parking and mount transitions are visual approximations. Furniture and
traffic clearance is local. See [the character update](CHARACTERS.md)
for saved shifts, occupancy rules and current measurements.

## Measurements

Chromium with SwiftShader, 460 × 310 Mobile preset, median of five
render-and-readback samples after three warmups. The starting build was
8e6d1d2. The same cold-route test was run during final verification. A separate stress test was run earlier,
with the café simulation first to check busier traffic.

| View | Calls | Triangles | Median ms |
| --- | ---: | ---: | ---: |
| Morning alley before | 92 | 366,804 | 2,588.5 |
| Morning alley final | 104 | 389,960 | 2,374.8 |
| Morning road before | 79 | 204,608 | 1,236.2 |
| Morning road final | 74 | 189,218 | 1,144.1 |
| Alley after five-minute simulation | 108 | 392,286 | 2,423.5 |
| Road after five-minute simulation | 118 | 247,700 | 1,324.7 |

Traffic positions change between runs. The later road sample shows how
much extra work a busier view can require. These timings include GPU
synchronization on a shared software renderer. They cannot predict phone
FPS. The five-minute check saw 11 identities within four metres, including
the school pair. The combined resident and traffic update averaged 1.67 ms
per 100 ms simulation step in that run, excluding rasterization.

## Familiar faces and sound

Walk up and face a stationary resident, then use the existing Talk action.
A neighbor you have spoken to can call out later. Khải is the courier's
name. The game stores contacts by resident name, counter position or
customer address so two people with the same given name stay separate.
Shop purchases and collections made within 30 game minutes count as one
visit. After two visits a shop can take 2,000₫ off the most frequently
purchased item once a day. Ties favor the most recent item. Delivery
customers remember which shop you brought food from. These memories
begin when you first play this build and are included in existing saves.

Shared chats and chess encounters leave one memory per pair per day.
After getting to know each other the retirees come out earlier for chess.
These meetings depend on the existing scheduled encounters. Residents
do not invent new locations, relationships or open-ended conversations.

Street sounds in Audio controls the neighborhood mix. Use headphones,
walk out in the morning, listen around the café and market, and return
in the evening. The nearest eight passing engines share audio slots.
Real time controls sound playback even while the game clock accelerates.
Sounds use distance, stereo pan, and approximate indoor filtering.

The short Vietnamese phrases in `voices/street.mp3` are synthetic.
They were generated offline using [Piper](https://github.com/OHF-Voice/piper1-gpl)
and [vais1000 medium](https://huggingface.co/rhasspy/piper-voices/blob/main/vi/vi_VN/vais1000/medium/MODEL_CARD)
trained on the [VAIS-1000 Vietnamese Speech Synthesis Corpus](https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus)
([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
The script concatenates the original scripted phrases and encodes an MP3
with a timing index. To regenerate, install piper-tts 1.9.2 and FFmpeg,
put the model and matching .onnx.json together, and run
`python3 voices/render.py /path/to/vi_VN-vais1000-medium.onnx`.
No model download or external voice service is used at runtime.

## Watching street behavior

Start in the morning and follow Hẻm 47 out to the painted zebra crossing.
Look to the right for the raised apron where riders park. Two more local
trips visit the commercial strip outside Hẻm 182 and 196. The traffic
roster keeps the same number of motorbikes. Four existing route slots
use shorter loops with shop stops. The rider dismounts and waits with
a bag before returning to traffic. These are ambient visits, without
player orders or simulated shop stock changes.

Six additional pedestrians use fixed crossing locations. They check
for a time gap at each half of the road. If they wait too long, approaching
riders slow down to make space. The crossing progress and remaining parking
time are saved. Through riders look for passing space on either side of a
slower bike and wait for clearance to merge. These are local gap checks,
so unusual player movements or intersecting routes can still cause clipping.

Run `node check-flow.mjs` with Vite running on port 5173 for a browser
simulation of the Mobile traffic pool, including crossing distances, completed
passes, shop stops, alley exits and restoration from a saved stop.

### Street views and test runs

|Leaving Hẻm 47|Filtering past a slower bike|
|---|---|
|![Exit](review/flow-exit.jpg)|![Pass](review/flow-filter.jpg)|
|Walking across the zebra stripes|Shop stop near Hẻm 182|
|![Walker](review/flow-cross.jpg)|![Shop](review/flow-east.jpg)|

Two 140-second runs with the Mobile traffic pool in headless Chromium
produced the counts below. Use `node check-flow.mjs --rain` for the
second configuration. These are simulation checks with 25 ms physics
substeps, not a benchmark on a physical phone.

|Weather and input interval|Passes|Alley exits|Shop stops|Completed pedestrian crossings|
|---|---:|---:|---:|---:|
|Dry, 100 ms|7|10|11|19|
|Rain, 50 ms|8|10|11|19|

Both runs restored a saved parking stop and pedestrian positions.
No sampled pedestrian came within 49 cm of a traffic bike's center
segment. This does not measure clearance to every moving body part.

[Courier at the phở counter near Hẻm 47](review/flow-park.jpg)

## Courier relationships and deliveries

The phone shows peak pay in the quoted fare and the kitchen wait in game minutes. During 07:00–09:00, 11:00–13:00 and 17:00–20:00, a route over 32 m or an upstairs handoff pays an extra 3,000₫. Yến in room 202 pays a further 4,000₫ for the stairs at 47/24. Park outside, walk up, and turn left on the landing. A handoff from the street or through the wall of 201 will fail.

The delivery window begins at collection. Late deliveries still pay the quoted fare. On-time apartment and repeat customers tip 3,000₫. With three more punctual deliveries than late deliveries and post-collection cancellations combined, regulars tip 5,000₫ and some first-time customers tip too. The wallet includes tips in gross pay. Kitchens where you have completed two jobs reduce their prep time by up to two minutes. Reputation and these memories survive sleep. An older save retains its contacts and starts tracking punctuality and completed kitchen jobs with this build.

## Watch the first week

* At 47/37, an open ground-floor porch becomes an enclosed rental room. On day 2 the folding leaves come down, the sill and lower brick courses go up, and the jambs reach full height at noon. On day 3 a concrete lintel and masonry fill the span above the openings. Plaster covers the brickwork at noon.
* From day 4 the finished wall, tiled base, barred glass door and window, and metal hood remain. A notice hangs on the grille on days 4–6, changes to rented on day 7, then comes down. The renovation follows the saved day and time, including older saves. The room remains a private residence.
* On day 7 Trúc moves into 47/37. Watch for the moving box around 08:20 and meet her outside with Cô Vân around 09:15 in dry weather. Face Trúc and use the normal talk action. At noon the boxes give way to folded cloth, two pots of basil and a sewing machine behind the grille.
* On later mornings she sweeps, walks to the café and hangs out laundry. She works down the lane beside Cô Vân in the afternoon except on her weekly day off. Their morning conversations count once per day when they actually meet. Talk to them again after a second meeting to hear about their shared work.
* On the second morning of each week from 08:45 until 11:50, a utility crew closes the far end of the short spur at x=84 off Nguyễn Kiệm. The barrier waits until the player and parked bikes have cleared the work site.
* On the third evening of each week, look for a birthday cake and balloons at the supper table between 18:40 and 20:08.
* From day 5, Cô Hường runs the grilled corn cart opposite the café. Look for her name on the canopy.

## Trúc’s sewing window

Look through the grille at 47/37 around 10:00 or 14:00 from day 8 onward. Trúc works at her machine until about 15:50 in the afternoon, then heads down the lane to join Cô Vân. She takes every seventh day off.

On even workdays Bác Sáu or Bác Hai brings a bundle of trousers just before noon. They come back after the rain around 17:45, before their evening chess game. Face either person at the door to talk. The indigo bundle belongs to Bác Sáu and the ochre one belongs to Bác Hai. The same fabric goes under the needle between visits.

Run `node check-alterations.mjs` to follow both visits through saves, rain and a reload. With Vite running, `node check-renovation.mjs --sewing` captures the doorstep exchanges and the window.

![Trúc taking in alterations, working and returning the bundle](review/sewing.jpg)

Run `node check-tenant.mjs` for Trúc’s schedule, visits and dialogue. With Vite running, `node check-renovation.mjs --tenant` exercises the talk action and checks household and conversation state on reload.

Run `node check-masonry.mjs` to probe the door and window openings. With Vite running, `node check-renovation.mjs` captures each stage from the same viewpoint and reloads a day-21 save.

Run `node check-courier-trust.mjs` for tips and kitchen priority, and `node check-alley-life.mjs` for the two-week schedule and closure checks. With Vite running, `node check-landing.mjs` stages a pickup and checks the stair and landing prompts. `node check-daylife.mjs barrier birthday notice successor` captures the four street scenes.

## Street and landing captures

![Yến waiting outside room 202](review/landing.jpg)
![Birthday supper](review/day-birthday.jpg)
![Courtyard renovation at 47/37](review/renovation.jpg)
![Trúc moving into 47/37 and meeting Cô Vân](review/tenant.jpg)
![Cô Hường at the grill](review/day-successor.jpg)
![Temporary closure](review/day-barrier.jpg)

## Life through the open doors

These are private homes. Stand in the lane and look in. Times are approximate because the residents walk to their seats and can be delayed. Follow them back outside to hear about the people they met.

| Address | Time | What to watch |
| --- | --- | --- |
| 47/15 | 11:30 and 12:20 | Cô Vân sorts herbs. Huyền joins her for lunch on odd days. |
| 47/17 | 18:15 and 20:00 | Huyền works in her notebook and later reads by the window. On even days she eats lunch here. |
| 47/25 | 12:20, 18:25 and 20:15 | Chị Hà and Bé An eat together, work through a lesson, then sit down again to write and read. |
| 47/6 | 18:40 | Chú Lâm works on a desk fan. Anh Vũ visits for tea on even days. |

The seats and doorway paths follow each building’s placement. Residents take the usual street routes before entering, and only share a memory if both actually sit down. Run `node check-households.mjs` for continuous schedules, seating, dialogue and save restoration. With Vite running, `node check-homes.mjs` captures all four rooms in Chromium on the Mobile preset.

![Four front rooms in Hẻm 47](review/households.jpg)
