# First delivery review

A new profile starts at 07:00 facing door 201. The first order can be walked in full. The second starts near home and crosses Nguyễn Kiệm, making it useful for checking the switch to riding.

| Moment | Friction | Change |
| --- | --- | --- |
| Wake up | The room label offered WASD alone. Orders were buried behind a generic phone button. | The existing prompts show look input and identify Orders before taking a job. |
| Phone | The map and its controls pushed the offer down. Pressing P again did nothing. Accepting left the player in the paused phone. | Put the fare and stops first. P toggles the phone, acceptance closes it, and mouse look resumes if previously active and the browser allows it. |
| Door and stairs | A slightly off-axis swipe could wedge the player against the doorframe. Opening the door cancelled movement. Close appeared behind the player. | Preserve held movement, soften drift, guide straight approaches through the opening and require facing the door to close it. |
| Route | The apartment exit and side streets could point straight through walls. The bearing was tiny on a phone. | Use the passage, junctions and bends to route both the map and arrow. Keep a clear bearing to the person at arrival. |
| Pickup | Collect food opened another Collect food button alongside paid purchases. A preparation countdown in a paused dialog could never finish. | Pending pickups count down in active seconds. Compare the three tickets with the accepted number on the phone. Confirm a wrong choice keeps the bag empty and the correct choice starts delivery. |
| Leaving pickup | An inventory message replaced the route just as the next destination mattered. | The employee response uses the temporary receipt area. Navigation stays visible. |
| Customer | A thank-you appeared before the second confirmation, then the customer vanished on payment. | One handoff triggers payment, the final balance and the customer's thanks. The customer stays visible while nearby. |
| Riding | Turning around snapped the view. Holding touch controls into menus could leave stale input. Parking could strand the player behind the bike outside interaction range. | Animate turns at a stop, clear held controls on pause, and choose a clear landing towards the destination. Explain failed actions such as trying to park at speed. |
| Main road | Scooters made simultaneous U-turns where the old street used to end. A stopped scooter could block a wheel. | Continue the avenue traffic through the junction and check both ends of the player’s bike. |

[Phone view at 390 × 740](first-phone.jpg)

## Repeat the checks

Run the Vite development server on port 5173. With Chromium at /usr/bin/chromium, run each command from the repository root.

- `node check-first-run.mjs --shots`
- `node check-first-run.mjs --touch --shots`
- `node check-journey.mjs`
- `node check-network.mjs`
- `node check-simulation.mjs`
- `node check-drive.mjs`

The first-run check uses keyboard events or Chromium touch input. It starts with a new profile, completes the café delivery, returns to the Dream, turns, accelerates, brakes, parks and collects the second order. It checks the visible order labels, active objective and receipt. The journey check separately tests the longer round trip with steering inputs. The browser checks use fixed simulation steps and skip intermediate rasterization. They do not measure frame pacing or physical phone ergonomics.
