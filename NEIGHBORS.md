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
