# Where changes belong

Read [README.md](README.md) for controls and test commands. Use [NEIGHBORS.md](NEIGHBORS.md) for resident names, times and addresses.

| Change | Start here | Check before merging |
| --- | --- | --- |
| New shop or lane | neighborhood.js, network.mjs, missions.mjs | Walk and ride both approaches. Verify map path and reachable pickup. |
| Room and stairs | rental.js, building.mjs | Match collision and rendered doors. Test old saves and touch exit. |
| Dispatch | courier.js, missions.mjs, day.mjs | Test accept, cancel, payment and reload. |
| Time and meals | world-time.mjs, needs.mjs, economy.mjs, inventory.mjs, seated.mjs | Resume a partial serving and check the ledger once. |
| Bikes | drive.mjs, garage.mjs, riding.js | Check mounting, braking, steering and dismount on the same route. |
| Residents | motion.js, block-life.js, alley-life.js | Check schedules, contact points and transitions in motion. |

Before changing a shared interface, list its callers, units, coordinate frame and save implications in the issue. For example, agree on how the rider receives handlebar positions before changing either the bike or skeleton. Land compatibility changes first, migrate consumers, then remove old paths once verified.

Vite builds relative URLs into docs/. Treat that directory as generated output. The published site lives on gh-pages. Inspect the deployed tree before changing publication because preview and production may share that branch.

Register static primitives with their world transforms before batching in solid-geometry.mjs. Use collision.mjs for walking and local contact queries and bike-body.mjs for all motorcycle footprints. Keep map bounds, interaction distances and camera clearance independent. See [COLLISION.md](COLLISION.md).
