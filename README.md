# Eco Quest · The Green Frontier

You arrive on Greenhaven as an Eco Guardian. Start with the flooding near the bakery, or take a trail into one of the other five regions. Hear the three residents involved in each project, compare who benefits from each plan, then make an agreement and test it. Find their routes and workplaces on the map and read their recorded positions in the Field Journal. Every regional outcome carries into the island-wide storm.

## Play locally

Use Node.js 24 or later. From this folder, start the game server.

```sh
node server.mjs
```

Open [Eco Quest](http://localhost:3000). **New Game** starts a guest expedition and **Continue** loads the guest save in that browser. **Ranked Play** lets you create an account or sign in. A static HTTP host can also serve guest play. Publish the HTML, CSS, JavaScript modules and `assets/` together.

On Windows, extract the game files into your project folder, open that folder in PowerShell, and run the same Node command. If an earlier game server is still running, stop it with Ctrl+C before launching the update. Guest progress stays in the browser and older player locations are mapped onto the larger island when continuing.

- Click the island to walk. Click a resident, nametag, landmark, marked tool, or work site to approach and interact. Hovering highlights the interactive sprite. WASD or the arrow keys move, and E interacts with what’s nearby.
- Dialogue appears letter by letter. Click to reveal the rest of the line, then click again to advance. The typewriter has its own setting.
- Residents tell you how each problem affects them and answer the Guardian’s questions. After you choose a plan, their reactions reflect that choice.
- Use **Show steps** in the goal box for a short checklist. **Mark on map** puts a pin on that step, and **Walk to pin** takes you there. In the forest, follow the dotted arrows from the woods above the road to the tunnel exit below.
- Click the handset at the bottom left or press P to open it. Read regional chats, consult the island map or call a taxi. Walk to the pickup, board, and ride along the roads to your stop.
- Esc opens the in-game menu. The Field Journal keeps observations about the projects. Settings include music, sound effects and reduced motion.

A promise and a real test are saved for the rest of the expedition. The test scores the quality of your work and applies the agreement’s benefits and drawbacks to specific restoration metrics. Optional follow-up jobs can help offset those trade-offs. Failed tests still count toward unlocking the finale.

## Deploy on Render

[Deploy to Render](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2FShaurya-Panpatte%2Fpblgreeninfrastructure)

Connect the repository in Render and deploy the Blueprint. Open the service's HTTPS URL after the deploy finishes. The free web service can take a moment to wake after inactivity.

Guest saves live in each player’s browser. Ranked accounts and scores use the PostgreSQL database in `DATABASE_URL` when that variable is set. For the free Render service, create a free Neon project, copy its pooled connection string, and save it as `DATABASE_URL` in the service’s **Environment** settings. Set the **Build Command** to `npm ci --omit=dev && node --check server.mjs` for manually configured services.

A new PostgreSQL database starts with empty ranked boards. Local play uses SQLite by default. A paid Render service can also keep SQLite on a persistent disk mounted at `/var/data` with `ECO_DB=/var/data/ranked.sqlite`.

## Host ranked play

Run the same Node server behind an HTTPS reverse proxy. Set `ECO_DB` to a SQLite file inside a persistent, writable directory. SQLite uses write-ahead logging, so persist the directory with its companion files.

```sh
HOST=127.0.0.1 PORT=3000 ECO_DB=/var/lib/greenhaven/ranked.sqlite ECO_SECURE_COOKIE=1 node server.mjs
```

Use the loopback address when the proxy runs on the same machine. Bind to `0.0.0.0` if the hosting platform forwards traffic into the process. For local play, the server defaults to port `3000` and stores ranked data at `.greenhaven/ranked.sqlite`. Serve the game and its `/api/ranked/` routes from the same origin.

The server records the start time, consultations, promises, work, tests and final submission for each ranked expedition. Pauses, time away from the game and taxi trips all count toward the clock. Guest progress stays in browser storage. Each completed ranked expedition can qualify for Overall, Time and Restoration, and each board keeps one best entry per account for the current season. The larger island and scoring changes start season `greenhaven-frontier-2`. Existing accounts carry forward and earlier ranked records stay in the database under their original season.

Restoration adds Biodiversity, Water Quality, Air Quality and Climate Resilience for a maximum of 400. Overall adds `20 × 600 / (600 + elapsed seconds)` and caps any run below 400 restoration at 405 overall. The season identifier in `server.mjs` separates boards when map, mechanics or scoring changes affect competition.

## Verification

- Tested all 64 agreement combinations with strong projects and all follow-ups. Restoration ranged from 392 to 400. A weak campaign still reached the storm and a fragile ending.
- Verified that all 74 named destinations have walking approaches and all 36 ordered pairs of taxi stops connect. Tested collision at a building, the inland greenbelt, and moving traffic.
- Chromium checks covered the dialogue typewriter with reduced motion enabled, Urban City’s three consultations, the courtyard roof test and restoring the outcome after reload. The phone opened on 320px and 390px touch viewports.
- Two ranked API expeditions with excellent projects recorded 400 and 392 restoration respectively. The server rejected a commitment made before consultation, an unrelated resident and a duplicate submission. All three boards received their entries.

The game uses DM Sans and Silkscreen, bundled under their SIL Open Font Licenses. License texts are in `assets/`.
