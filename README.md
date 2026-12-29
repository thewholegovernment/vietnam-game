# HẺM 47 · Gò Vấp

[Launcher, offline play, Windows packaging and local save backups](LAUNCHER.md). Create a named world or load an existing one before entering the alley.

A fictional residential alley in Ho Chi Minh City built with Three.js and procedural geometry. All dimensions are estimates. Shop names and addresses are illustrative.

Start in a rented room, take food orders and ride the neighborhood. [See the courier controls and save instructions](#courier-day).

Use Node 22.12+ and run `npm ci` followed by `npm run dev`. With Vite running on port 5173 and Chromium installed at /usr/bin/chromium, run `node check.mjs` to capture twelve views. Run `npm run build` to regenerate the static Pages site under docs.

[First delivery review and regression checks](qa/first-run.md)

## H47 MOTOR

Qua đường đối diện miệng hẻm, vào cửa hàng 47/21 và lại gần xe hoặc gặp anh Minh ở cuối lối đi. Dùng nút tương tác, chọn mẫu và màu, kéo để xoay hoặc dùng bánh xe chuột để thu phóng. Xác nhận mua sẽ thay xe riêng và giữ biển **59-G3 96669**. Xe cũ không được hoàn tiền. Nhận xe trên vỉa hè trước cửa. Dream và Vision chỉ trưng bày.

| Mẫu | Giá trong game (đồng) |
|---|---:|
| Wave Alpha 110 | 5.000.000 |
| Future FI 125 | 7.000.000 |
| Exciter 150 | 10.000.000 |
| Air Blade 160 | 13.000.000 |
| SH Mode 125 | 14.000.000 |
| SH 160i | 20.000.000 |
| SH 350i | 30.000.000 |

Xem [mô hình và nguồn tham khảo](BIKES.md), [quyền sử dụng](ASSET_LICENSES.md) và [kiểm thử](H47-MOTOR.md).

## Jobs, health and traffic

Each completed trip earns 25 XP. Open Giao Hẻm with **P** between jobs to choose a service. Level 2 (100 XP) unlocks motorcycle taxi rides. Stop on your bike to collect and drop off a passenger. Level 3 (200 XP) unlocks parcels. Food pickups still use numbered tickets. Parcel and passenger pickups use the highlighted action at the marked business.

A tenth of parcel offers on average are marked as gang jobs. These pay ten times the normal fare and tip. A surprise inspection or a witnessed red-light violation while carrying the parcel costs up to 300,000 ₫ and forfeits the job.

- Two fuel stops are 300 m apart along the road network. Select **Fuel** or **Pharmacy** on the map for directions. Only your own bike can refuel.
- A collision with a car, taxi, bus or truck costs 75 HP and 75 energy. Hitting another motorbike costs 50 of each. A pharmacy medkit costs 25,000 ₫ and restores 75 HP immediately. Finish a meal or eat bánh mì for 25 HP.
- Junction signals give each direction 17 seconds of green, 3 of yellow and 20 of red. Vehicles stop on yellow and red. Holding the horn while accelerating attempts to run a red. A patrol stops you and charges up to 50,000 ₫ for an ordinary violation.
- Visit Cà phê Hẻm 47 for a hammock (10,000 ₫, +50 energy). Park an unlocked bike on the raised pavement, dismount and open the phone beside it to rest for free (+25). A short bed rest gives +40. All three take 30 game minutes. Sleeping overnight ends your workday.

## Nguyễn Kiệm and Hẻm 182

Open the phone (P on desktop) and select **Hẻm 182**. From room 201, go downstairs and follow Hẻm 47 to Đường số 8. Turn right and continue east. Pass Hẻm 86, go underneath the flyover and turn left at the blue Hẻm 182 sign, 216 metres east of the original junction. Follow the cross lanes to return via Hẻm 196. Select **⌂ 201** for directions home.

The junction takes inspiration from the Quang Trung photographs supplied for this expansion. The through route is at street level. The flyover deck and its cross traffic are scenery. The new district has two food pickups and five customers.

- [Flyover](qa/east-avenue.jpg) · [Entrance](qa/east-gate.jpg) · [Residential alley](qa/east-alley.jpg) · [Cross lane](qa/east-branch.jpg)
- Run `node check-network.mjs` to check street clearances, navigation and orders.
- With the dev server running, `node check-journey.mjs` drives the apartment round trip with fixed input steps and GPU drawing skipped. Run `node check-east.mjs` separately for rendered views under captures.

Visual references include [Vietnam Coracle’s alley photographs](https://www.vietnamcoracle.com/alley-walks-saigon/) and [Gò Vấp district photography](https://en.wikipedia.org/wiki/G%C3%B2_V%E1%BA%A5p_district). No reference imagery is embedded in the scene.

## Southern Vietnam photo studies

The second pass draws on Hồ Chí Minh City photo essays from Saigoneer. The folding metalwork, cable bundles, street-level shop bays, painted wall, and planting were built in code. The scene combines details from several neighborhoods.

- [Alley textures and typography](https://saigoneer.com/saigon-arts-culture/12683-photos-in-saigon-s-labyrinth-of-alleys,-textures-and-typographies-galore)
- [District 3 railway hẻms](https://saigoneer.com/society/20226-the-quotidian-hẻm-life-along-the-railway-track-in-district-3)
- [District 4 wall paintings](https://saigoneer.com/saigon-music-art/9082-photos-saigon-s-oldest-street-artist-jazzes-up-the-hẻms-of-d4)
- [Shaded Saigon alleys](https://saigoneer.com/saigon-culture/6572-photos-exploring-saigon’s-sun-deprived-hẻms)

See [CONTRIBUTING.md](CONTRIBUTING.md) for the feature PR workflow. Each main update builds from source and publishes to gh-pages automatically.

## Rendering and verification

The current façades also draw on [residential listings in Gò Vấp](https://batdongsan.com.vn/ban-nha-rieng-go-vap). Photos were used for visual study only. The bike shapes are original approximations of common step-through scooters and underbones.

The layout is generated in main.js. The specialist modules build the bikes, homes, merchandise, plants and sign atlases. At startup bounce.js rasterizes architectural volumes onto a 33 cm grid. It estimates skylight and a single diffuse bounce using 18 directions per free cell near the lanes. One shared reflection probe approximates the surrounding buildings. This limits the accuracy of reflections away from the probe. Small props, thin rails and moving plants do not contribute to the volume.

The sun follows the clock, with shadows cached in half-hour steps. Clear skies show moving clouds, twilight, stars and a moon. In developer mode use the Weather selector for dry Overcast (`?weather=overcast&time=12`), showers, downpours or clearing skies after rain. Run `node check-sky.mjs Mobile` with Vite running to capture the sky sequence. Slight wind motion is disabled when the browser requests reduced motion. visibility.js culls offscreen groups and simplifies distant foliage and pipes. Touch browsers use a smaller shadow map, fewer ambient occlusion samples and a drawing buffer capped at 720,000 pixels. Sustained slow frames during touch movement reduce that cap further.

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

## Courier day

A new save opens at 07:00 in room **201** at **47/24**. Use **E** for the highlighted action, **F** for the alternate and **P** to open or close Giao Hẻm. Accepting an order puts the phone away. Touch the matching prompts on a phone. Slide the numbered door open, walk straight down the stairs to the alley, face the red Dream and press **E** to mount. Press **I** twice to insert the key and start, then **X** for first gear. The first offer takes you to the café a few metres down the lane. Select a different card to preview its stops on Map, then return to Orders to accept or decline it. Stop within 2.4 metres of the pickup. Read the order number and dish on the phone. Press E or tap Collect food and select the matching ticket from the three the vendor offers. A mismatch leaves the job open. Reopen the phone to double-check your number. Follow the minimap to the customer and hand over the food for payment. Stay mounted for both stops. The arrow follows the street route, then points at the person or counter within reach. The customer handoff takes one press.

- Walk with WASD, sprint with Shift, click for mouse look and press Escape to release or pause. Touch left to move and right to look. Phone and interaction menus pause play.
- On a standard-mapped DualSense, tap Triangle to open or close the phone, hold Triangle for 0.42 seconds to mount or park, Square honks while riding, Circle walks the bike back from rest and R1 looks behind. Use the sticks for steering and head movement and R2 / L2 for throttle and brake. Hold L2 through a stop to reverse after 0.45 seconds, or squeeze it from rest to immediately back up. Pressure sets reverse speed. Create or touchpad click opens the phone when reported by the browser. D-pad Up also opens it on foot. Options pauses. On foot Cross interacts and Square selects the alternate action. In menus use the D-pad to navigate or adjust values, Cross to select and Circle to close. On the bike, Cross collects food or hands it over when stopped within 2.4 metres of the relevant stop. Otherwise Cross turns around at a stop, L3 operates the ignition, L1 toggles the clutch, R3 switches lights and the D-pad handles gears and signals.
- On foot, tap **Space** to jump. Hold **C** (or rebind to Left Ctrl in Settings) to crouch and move slowly. Release to stand when there is room overhead. Space still brakes while riding.
- Hold Shift + W for walking pace and R for a rear view. On touch, slide down on Gas or Brake to ease pressure. The left side of the view also supports fine analog steering and throttle by dragging from a neutral point.
- W accelerates, S brakes then backs up if held through a stop. From rest, S or B backs up immediately. Space only brakes, A/D steer, H honks, T turns around at a stop, L switches lights, Z/V toggle signals. E parks at a stop unless an order interaction is available, in which case F parks. If the lane is blocked, reverse and park toward the edge. Walk near a parked bike to rest from the phone. Your red Dream comes with a key. Other parked bikes are locked. Approach a seated café or restaurant patron and use the Pickpocket prompt if they have a key. A workday also has a 10% chance of one dropped gold key on the street. Pick it up with the action button. The route points to the matching plate and the phone map marks keyed bikes in gold. Parking keeps the key. Sleeping returns the bikes and clears the keys. An empty tank ends access immediately. Only your own bike can be refuelled.
- In both modes press I to insert the key, then I to start or stop. Press X (+ on touch, D-pad Up on controller) to leave neutral on Dream, Wave, Future and Exciter. Assisted then shifts automatically. In Realistic use Q/X to shift down/up. Toggle C to disengage the Exciter clutch before starting or shifting, then toggle again to drive. Automatic scooters handle shifting. Hold Shift + W with the engine off to push. Park by the purple map dot east of the alley entrance on the north side of the main road. Pay the attendant in đồng or fill the tank. Fuel uses actual distance, throttle and engine time.
- The four bars show HP, fullness, hydration and energy. Buy food at restaurants, coffee by the café table, and bread or water near 47/3. Rest at the café or at home. Use the buttons below the map to find home, open shops or fuel. End the route to resume the current delivery. Approach the fridge for water and a daily portion of rice. Approach the bed to rest or sleep to settle the day. Confirming cancels unfinished deliveries. Rent is payable from the phone every fourteen days. There is no quota. Try talking to Minh on day one.
- A 24-hour cycle takes 40 minutes of active play. The clock continues after midnight. Sleeping advances the workday. Use `?dev=1` for manual clock and weather controls. The pause menu includes graphics, audio, controls and gameplay settings. Save from Pause. Use Load Game on the title screen to manage local IndexedDB worlds and export JSON backups. Start Game creates a separate world.

### Handling calibration

Open Pause → Settings → Map and advanced settings → Gameplay to set stick dead zones and response, trigger response, steering and look sensitivity, Invert Y axis (mouse, touch and right stick on foot and riding), vertical field of view and automatic recentering. These settings are local to the browser. Recentring starts after 0.85 seconds without look input while moving. Portrait adds 14 degrees of vertical view. Use `?dev=1` → Pause → Settings → Map and advanced settings → Developer for temporary fork, stability, response, power, brake, suspension, camera roll and anticipation adjustments. Resume to ride with the new values.

For local testing, start Vite and open `/course.html`. This overhead test bench uses the production Drive integrator in seven isolated scenarios. Pick a course and follow the gold line. It omits the first-person renderer and uses simplified obstacles. For camera evaluation use the actual neighborhood. Run `node check-curbs.mjs --street` for curb approaches and reverse exits on both commercial roads in Chromium. Run `node check-handling.mjs` for the scripted gates at 20/30/60/90/120/144 Hz. These are simulated update rates, not rendering benchmarks. Run `node check-first-run.mjs --bike-pad` for synthetic controller checks and `node check-journey.mjs` for the apartment round trip with live traffic.

### Giao Hẻm dispatch

The phone compares pay, distance to the counter and delivery distance. One job can be active at a time. Open kitchens send up to three offers during the 07–09, 11–13 and 17–20 rushes and two otherwise. Dispatch favors nearby pickups and mixes local trips with trips across Nguyễn Kiệm to Hẻm 182 and 196 or back to Hẻm 47.

After payment, cancellation or clearing the inbox, wait 12–20 seconds during peak periods or 25–33 seconds off peak. The clock pauses in menus. Unaccepted offers expire after one simulated hour or when a kitchen closes. The phone badge shows outstanding offers. Run `node check-dispatch.mjs` to check timing, saved waits, cross-neighborhood orders and the next morning.

### Implementation and checks

`day.mjs` coordinates the daily lifecycle with `economy.mjs`, `inventory.mjs`, `needs.mjs` and `world-time.mjs`. `missions.mjs` builds offers, street paths and destinations. `neighborhood.js` supplies the customer and petrol scenes. `rental.js` batches the apartment and parking area in street coordinates. `building.mjs` defines the walkable space and stair profile. Existing saves made inside the old separate room start at the new door once. `motion.js` supplies timed cues, body poses and instanced limbs. `riding.js` blends the walking and riding views over 0.94 s on entry and 0.75 s on exit. `feedback.js` draws needs and transaction receipts and synthesizes audio. `garage.mjs` defines drivetrains, permissions and fuel. `riding.js` connects the shared Drive controller to input and the assembled bike. `courier.js` coordinates the phone and interactions with `language.mjs` and `save.mjs`.

[Desktop HUD captures](qa/interface.jpg) · [Touch captures](qa/interface-touch.jpg)

Run `node check-first-run.mjs --shots` with Vite running for the desktop journey. Add `--touch` for portrait touch emulation. Run `node check-first-run.mjs --pad` separately for simulated standard gamepad input and manual save restoration. The harness steps the simulation between rendered samples and temporarily switches to night for the lighting capture.

Top speeds in km/h are Dream 72, Vision 78, Wave 82, Future 87, SH Mode 90, Air Blade 96, SH 160i 101, SH 350i 112 and Exciter 115. Run `node check-speed.mjs` for runway and alley turn tests. Run `node check-drive.mjs` and `node check-simulation.mjs` for simulation checks. With Vite at localhost port 5173 run `node check-day.mjs` for mobile emulation, `node check-shift.mjs` for desktop and `node check-shift-perf.mjs` for two fixed street views. Run `node check-embodiment.mjs` for the stair and door bounds, low hydration guidance, receipt, camera continuity and first-person captures. Both shift tests walk out from the apartment. The mobile integration test then places the player at shops and customers between interaction tests, advances preparation time and moves a bike to the pump. It does not test continuous navigation between every pair of stops.

[Courier screenshots](qa/courier.jpg) · [Bike wear comparison](qa/bike-wear.jpg)

Run `node check-wear.mjs` to inspect the nine models. Shared procedural textures in `patina.js` add paint wear, dirt and oxidation to the parked fleet, riding models and inspection scene. The old Dream gets the heaviest wear. Passing traffic retains its simpler materials.

Original courier release (83b2433), Chromium SwiftShader, Mobile preset at 460 × 310, median of five synchronized renders after three warmups, compared with 306adbb. These software timings include pixel readback and cannot predict device FPS.

| View | Draw calls | Triangles | Median ms |
| --- | --- | --- | --- |
| Alley | 94 → 87 | 406,946 → 372,452 | 968.1 → 966.8 |
| Main street | 65 → 70 | 167,526 → 167,438 | 450.3 → 439.0 |

### Apartment and movement pass

[Entrance, reach and first-person views](qa/embodiment.jpg)

Compared to 83b2433 on the same software renderer, the alley measured 87 → 90 draws, 372,452 → 373,502 triangles and 1,471.8 → 1,529.7 ms. The main street measured 70 → 70 draws, 167,438 → 167,430 triangles and 636 → 571 ms. Single runs are sensitive to system load. Physical device timing remains unverified.

The two neighboring doors are private. The player can walk through 201 from both sides. Limb motion is procedural. Steering uses wrist targets and bent elbows. Household gestures are short first-person poses and do not solve exact fingertip contact for arbitrary approach angles. The mobile test animates the initial mount and skips the transition for its bulk fleet checks.

### Coffee and meals

Walk up to Liên's café near 47/23 or a restaurant counter when open and interact on foot. While on an active pickup the exchange takes priority. Choose **Dine in** for the free stool or **Takeaway** for a short walking animation. Vendors without seating sell takeaway only. Select a default dining camera in phone settings. Cycling through the available views also remembers whether you prefer first person.

| During a break | Keyboard | Standard DualSense |
| --- | --- | --- |
| Normal or 4× time | T | Cross |
| Next view | V | Triangle |
| Finish the serving and advance to the end | F | Square |
| Leave with only the benefits already received | Esc | Circle |

Tap the matching controls on touchscreens. Water takes 4 game minutes, coffee 20, breakfast before 10 am takes 15 and later meals take 30. One real second passes 0.6 game minutes at normal speed. Time acceleration changes the world clock, needs, light, weather and dispatch while keeping local motion at real speed. The ledger records the full purchase once. The autosave retains the elapsed portion and resumes a seated order on reload.

Run `node check-break.mjs` for time, save data and spending tests. With the development server running, `node check-dining.mjs` uses Chromium with simulated time steps and staged venue positions. It writes morning, camera, rain and evening screenshots to `/tmp/dine-*.jpg` and checks payment, partial servings, camera switching, time controls and takeaway.

### Collision checks

See [COLLISION.md](COLLISION.md) for dimensions and coverage. Run `node check-collision.mjs` and, with Vite running, `node check-collision-play.mjs`. Open `?dev=1` and use F8 for collision shapes and F7 for X-ray.

## World interactions

See [WORLD-REALISM.md](WORLD-REALISM.md) for room 201 sightlines, through traffic, held reverse recovery, grips and resting poses.

## Đồ họa và thời tiết

Xem [GRAPHICS.md](GRAPHICS.md) để chọn cấu hình, kiểm tra mưa và dùng F9 trong chế độ phát triển. Nước đọng được lưu riêng cho từng thế giới.
