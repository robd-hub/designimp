@AGENTS.md

# Design Imp (designimp.com)

Rob's one-person studio site: fixed-price websites for small businesses (case studies: Ayuri Beauty, WellSway Dance Studio, and Rob's own sites MTDbadger and Agent Parrot at `/work/mtdbadger` and `/work/agent-parrot`), an AI website assistant demo (`/demo`), lead generation (`/lead-generation`), and **Imp's High Street** (`/play`), a walkable 3D version of Lincoln where each client, service or landmark is a building. See `HANDOVER.md` for history, what is live and open ideas.

Brand: dark with gold `#C8973A`. Owner: Rob (GitHub `robd-hub`).

## Stack

- Next.js 16 (App Router) and React 19. **This is a newer Next.js than your training data**: read the relevant guide in `node_modules/next/dist/docs/` before changing routing, config or APIs (see `AGENTS.md`).
- Tailwind CSS 4 (`@tailwindcss/postcss`), framer-motion, clsx, tailwind-merge.
- `/play` is three.js through `@react-three/fiber` and `@react-three/drei`, with zustand for game state. Everything is built from primitives, with no model or audio files.
- Resend for the mockup-request email (`app/api/lead/route.ts`, env `RESEND_API_KEY`, sends to rob@designimp.com). The chat demos use the n8n chat widget (`components/N8nChat.tsx`).
- Deployed on Vercel.

## Commands

```
npm install
npm run dev      # next dev, http://localhost:3000 ; the game is at /play
npm run build
npm run lint
```

- No test suite. Verify by running the app and looking (see "Verifying changes").
- In the cloud sandbox Turbopack fails on the Google font download, so use `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npx next dev --webpack`. On a normal machine plain `npm run dev` is fine.
- Dev-only URL switches on `/play`: `?place=<id>` opens a card, `?weather=<sky>`, `?hour=<0-24>`, `?matchday=1`, `?birds=now` (parakeet and peregrine out within seconds), `?season=xmas` or `?season=off`. Otherwise the Christmas market is only in town in December (`currentSeason()` in `places.ts`).
- Prospect links (work in production, Rob shares them himself): `/play?shop=Jane%27s%20Hair&type=salon&colour=ff7eb6` puts that shop on the main To Let plot (`&plot=<lot id>` picks another) and walks the Imp to it. `type` is one of `shop|salon|cafe|trades`, `colour` one of `SHOP_COLOURS` in `shop.ts`; the name is cleaned by `cleanName`. See `shopFromLink()` in `store.ts`.

## Repo layout

```
app/                      # routes: page.tsx (home), about, prices (/services redirects to it), get-started, work/*, demo,
                          # lead-generation, privacy, terms, play, api/lead
components/*.tsx          # marketing site sections
components/play/          # the whole game (below)
public/                   # images, logos, client assets
docs/screenshots/         # kept verification screenshots
```

### components/play (the game)

- `PlayClient.tsx` loads `Town` dynamically (client only) with a WebGL check, an error guard and the plain `StreetList` fallback. The site must stay usable without WebGL.
- `places.ts`: every building (`PLACES`), as data: kind, position, size, colours, card text, optional link. **Adding a client or landmark starts here.** `kind` picks the drawing code; `season: "xmas"` hides it outside December.
- `colliders.ts`: the town's geometry and walking rules: map edges (`BOUND` 100 west, `EAST`, `NORTH`, `SOUTH`), paved areas, `SHOPFRONTS`, `FOOTPATHS`, `CLOSE` (Castle Square), `CORNHILL`, `WITHAM`/`RIVER` bridges, `LINDUM`, `PELHAM`, the Sincil Bank streets (`CANWICK`, `SINCIL`, `SIDE_STREETS`, `TERRACES`) and the Sincil Dyke (`DYKE`, with its culverts and the `leaveDyke`/`aroundDyke` routing), `STONEBOW_STREETS`, the `APPROACH` points the Imp walks to for each place, and `crossings()` which routes walks across rivers, rails and gates, through the castle's gates and round the cathedral, the Old Palace and the Usher Gallery (`aroundClose`).
- `terrain.tsx`: ground height. `groundY(z)` depends on z only (Steep Hill `RISE` 16 units, `BAIL_RISE` 1.4), `deckY` lifts the Imp over Pelham Bridge. Anything standing on a slope must use these.
- `store.ts`: zustand store (open card, nearby place or NPC, night, street view, the cathedral tower view (`tower`, `setTower`: "Climb the central tower" on the cathedral's card puts the camera on top of the central tower, `TOWER_TOP` in `Imp.tsx`, sweeping slowly across the town side, `TOWER_ARC`, with `TowerBar` in `Hud.tsx` to turn and come down), `walkTo` routing). `npcs.ts`: townsfolk (Elizabeth, Alan, Steve, Maya, Frank, Christine/Crissy and others; Rob's two Labs AI agents are shops, `agent-report-card` and `cheap-first`, between HQ and the station; his own sites Agent Parrot and MTDbadger are shops, `agent-parrot` and `mtdbadger`, on the main road east of the station). `Townsfolk.tsx` draws and moves them (`CHAT.on=false` keeps NPC-to-NPC chat switched off).
- Scene files: `Town.tsx` (canvas, roads, shopfronts), `Landmarks.tsx` and `MoreLandmarks.tsx` (cathedral, castle, Stonebow and the rest; the castle's bailey, its Crown Court and the Medieval Wall Walk round the top of its walls are laid out as `CASTLE` and `WALL_WALK` in `colliders.ts`, with the East Gate's round-fronted towers, flags and cannons drawn by `EastGate` and `Flag` in `Landmarks.tsx`: the Imp is on the ground, the steps inside the East Gate or the walls (`WALL_WALK.level`, updated each step by `settleLevel`), `blocked()` checks the level it's on, `liftY` in `terrain.tsx` raises it, and `crossings()` brings walks down the steps first), `Bailgate.tsx` (Bailgate's shops, its To Let plot `tolet-bailgate`, and the buildings along Castle Square's north side and Minster Yard's by the Exchequer Gate, laid out as `SQUARE_FRONTS` in `colliders.ts`, with the `tolet-castle-square` plot on the corner of Bailgate), `MinsterYard.tsx` (the Exchequer Gate, the close houses, and, as scenery without cards, the Deanery, the Chancery and the Old Palace's grounds), `LindumHill.tsx`, `StMarks.tsx`, `Wharf.tsx`, `TheatreRoyal.tsx` (the Theatre Royal on Clasketgate, at the corner of Danesgate) and `MintWall.tsx` (the Roman Mint Wall by Newport Arch at the end of Westgate; the Drill Hall on Clasketgate and the Central Library on the footpath below it reuse the `exchange` and `gallery` kinds; all four are kept out of the terrace rows in `colliders.ts`, and `eastRows` counts the theatre and the hall as part of their rows), `BrayfordMarina.tsx` (drawn inside `Brayford` in `Landmarks.tsx`: the marina's pontoons and moored cruisers at the west end of the pool, `MARINA`, the made-up bar names along the north quay and their strings of lights, which glow at night; the swans in `Landmarks.tsx` paddle over to the Imp at the promenade railing, with cygnets following one of them), `Waterside.tsx` (the shopping centre, with a second entrance on its west end reached by a passage off the High Street, `WATERSIDE_WAY` in `colliders.ts`, in place of one of the shops; walks setting off from the passage step out of it first, see `outOfPassage`), `Witham.tsx`, `Railway.tsx`, `Station.tsx`, `BusStation.tsx`, `CornExchange.tsx`, `Cars.tsx` (a dozen or so cars and two buses; the `extra` routes are added traffic, and phones keep only the ones marked `lite`), `Taxi.tsx`, `Matchday.tsx`, `Scampton.tsx` (RAF Scampton, laid out as `AIRFIELD` in `colliders.ts`: fenced, with the gate barrier, guardhouse, control tower, car park, 617 Squadron's Nissen hut and a lit runway; the jet on the apron taxis out, takes off and lands again on a timer, the runway closing to walkers meanwhile through `AIRFIELD_STATE` and `atBarrier`; while it's away the nine-jet display flies over; walks in and out go through the gate via `crossings()`; spotters Ken and Val are in `npcs.ts`), `EmergencyServices.tsx` (the fire station and the ambulance station, two buildings on one site behind the stadium facing Canwick Road, laid out as `EMERGENCY` in `colliders.ts`; every few minutes the fire engine or the ambulance goes out on a call with blue lights and siren, round the block by the side streets and Sincil Bank, and reverses back into its bay; Dev the firefighter is in `npcs.ts`), `EngineShed.tsx` (the Engine Shed, between the campus and the University Bridge), `TrittonPark.tsx` (Tritton Road with its own level crossing and a bridge over the Witham, and Tritton Retail Park: generic category-named units, car park, lorry, drive-through, night lighting, and `TrittonShell` for the `tritton-unit` to-let plot, which a prospect link can fill; laid out as `TRITTON` in `colliders.ts`; its two cars are in `Cars.tsx` and Pat the shopper in `npcs.ts`), `SincilStreets.tsx` (Canwick Road, Tentercroft, Portland, Monson and Scorer Streets and Sincil Bank, with their terraces, and the Sincil Dyke), `Danesgate.tsx` (Danesgate, the cobbled lane climbing the hill east of Steep Hill from Clasketgate to Castle Square, laid out as `DANESGATE` and `DANES_FRONTS` in `colliders.ts`: shops and houses drawn with `BailgateShop` from `Bailgate.tsx`, an alley through each side, and the `tolet-danesgate` plot at the foot of its west side; walks plan round each side as one block, `DANES_ROWS` in `aroundClose`), `Michaelgate.tsx` (Michaelgate, the cobbled lane off Steep Hill's west side through the gap halfway up and down the hill to West Parade, in place of a run of West Parade's terraces: shops and houses drawn with `BailgateShop`, an alley through each side, and the `tolet-michaelgate` plot at the foot of its west side; laid out as `MICHAELGATE`, `MICHAEL_STUB` and `MICHAEL_FRONTS` in `colliders.ts`; walks plan round each side as one block, and round the West Parade houses opposite its foot, `michaelRows()` in `aroundClose`; the real lane drops south-west on a slant, here it turns square), `EastStreets.tsx` (Clasketgate east off the High Street by the Stonebow and Monks Road on past Broadgate, laid out as `CLASKET`, `MONKS` and `EAST_TERRACES` in `colliders.ts`, with the Arboretum on Monks Road's north side; walks go round the runs of houses by the road, see `aroundClose`), `Arboretum.tsx` (the Arboretum, walkable inside: in through its gates on Monks Road, winding paths past the stone lion and the pond to the bandstand and a bench along the top, laid out as `ARBORETUM` in `colliders.ts` with walks in and out through the gates by `throughPark`; four creatures to spot make up the Arboretum trail, `parkSeen` in `store.ts` (localStorage `imp-arboretum`), listed under the Imp hunt in `HuntPanel.tsx`), `Lawn.tsx` (The Lawn and its conservatory, west of the castle), `CastleStreets.tsx` (Westgate, Union Road and Burton Road round the castle, and West Parade (`WEST_PARADE`, `WEST_PARADE_TERRACES`) west off the High Street at the foot of Steep Hill, laid out as `WESTGATE`, `UNION`, `BURTON` and `CASTLE_TERRACES` in `colliders.ts`, with Ellis Mill on the corner of Westgate and Burton Road; the terraces reuse `TerraceHouses` from `SincilStreets.tsx`), `GloryHole.tsx` (the narrowboats on the Witham: one from Brayford Pool through High Bridge's arch past Waterside, one in the south half east of the bridge; the river footbridges are humped for them, see `humpY` in `terrain.tsx`), `Architecture.tsx` (the Architecture building, west of the campus; the main building and the library are drawn in `Campus` in `Landmarks.tsx`), `Christmas.tsx` (December only, mounted from `Town.tsx` while `season === "xmas"`: a second row of chalets on the cathedral forecourt, a tree and strings of lights on Castle Square, snowy awnings; the flurry of snow is in `Weather.tsx`, on whenever it's December and not raining; `?season=off` hides all of it), `Weather.tsx`, `daylight.tsx` + `sunclock.ts` (day and night follow the visitor's local clock with a smooth dusk; the sun button overrides it via `manual` in the store, and pressing it back to the real hour returns to the clock; `?hour=21` previews a time), `Ghost.tsx` (night only), `Fox.tsx` + `fox.ts` (night only: a fox trots between the waypoints of a haunt, an open stretch of pavement or grass that crosses no road and is checked against `blocked()`; it lives in the haunt nearest the Imp, sniffs now and then, bolts if the Imp gets close, and sits still under reduced motion; add a haunt by adding nodes and edges to `HAUNTS`), `Birds.tsx` (the green parakeet that lands on the Agent Parrot roof with a tappable agentparrot.app note, and the wild peregrine on the cathedral's central tower, which really nest there; both stay put at night and in rain, fog or snow, and sit still under reduced motion; their notes are an exception to `CHAT.on=false`), `Hunt.tsx` (imp hunt: the imps are in `hidden.ts` with a name and clue each; `HuntPanel.tsx` is the clue list and the found toast, opened from the counter), `Imp.tsx` (the player).
- UI: `Hud.tsx` (cards, Go-to list, buttons), `Minimap.tsx`, `Joystick.tsx`, `PlayLeadForm.tsx` and `shop.ts` (the visitor types their business name onto an empty plot's sign, then the mockup form).
- Sound: `sound.ts` (synthesised Web Audio, off by default, saved in localStorage `imp-sound`) and `Soundscape.tsx`.
- `toon.tsx`: shared toon materials. Reuse them and the existing geometry helpers; do not create materials or geometries inside render loops.

## Conventions

- Data first: describe a building in `places.ts` and reuse an existing `kind` before writing new scene code. New geometry gets its own file in `components/play/` and is mounted from `Town.tsx`.
- Axis-aligned footprints: `rot` is 0, PI or ±PI/2. Keep `colliders.ts` and the drawing in step, and add an `APPROACH` entry so click-to-walk and the Go-to list reach the new place.
- The map is deterministic (`seeded()` random), so the town looks the same on every visit.
- New landmarks also need a minimap entry (`Minimap.tsx`) and, where it has a card, either an external link Rob supplied or none. Do not invent links.
- Keep a mobile path working: touch controls, pinch zoom, street view.
- TypeScript strict, Tailwind classes inline on the marketing pages, CSS module (`play.module.css`) for the game UI. Keep code plain; do not over-abstract.
- Commit in small steps with clear messages; one PR per ask.

## Standing rules (from Rob)

- **Never fabricate client quotes, testimonials, stats or reviews.** Shop names on made-up streets must be plainly fictional.
- **Imp hunt reward is a badge only.** No discounts or offers.
- **Never mention the game in outreach** messages to prospects (Rob's call).
- **Respect real Lincoln geography**: Steep Hill climbs from the Stonebow to the cathedral and castle; castle west, cathedral east, both facing Castle Square; Sincil Bank east of the south road, RAF Scampton west; the Witham and the railway cut across the town; Brayford and the University west. When unsure, ask Rob rather than guessing, and say where the game compromises with the real layout.
- **Merge and deploy only with Rob's explicit OK** in the thread. Open the PR, say what changed, wait.
- Vercel: designimp.com and lannalabs.com are on the project **lanna-labs** (team designimp-projects), which auto-deploys production from `main` on merge. No manual deploy; after a merge just check the production deployment for the merge commit is READY. (The old project "lannlabs-website" no longer exists.)
- **designimp.com, visitlincoln.com and Facebook are blocked from the cloud sandbox** (not from Rob's own machine: designimp.com is reachable from a local Claude Code session, where `curl -L` and headless Chromium both work). In the sandbox, work from the repo. Use links Rob supplies verbatim (strip UTM tags) without trying to read them.
- Do not put secrets in the repo, in docs or in commit messages.
- PR bodies from Claude sessions carry Rob's attribution block at the top (the project's session context supplies it).

## Verifying changes

1. Run the dev server and open `/play`. Check day and night (the night button), street view, the minimap, a phone-width viewport and the "Prefer a list?" fallback.
2. Take screenshots with the pre-installed Playwright/Chromium (or `puppeteer`, already a devDependency) and look at them. For WebGL in headless Chromium use `--use-gl=swiftshader` style flags if the canvas is blank. Check the changed area from the default map camera and from street view, and walk the Imp there (`?place=<id>` or the Go-to list) to prove the route works.
3. Run `npm run lint` and `npm run build` before opening a PR.
4. Put kept screenshots under `docs/screenshots/` only when they are worth keeping.

## Marketing pages from a reference image

When Rob supplies a screenshot to recreate: write Tailwind (the site already uses it), use the supplied classes and colours verbatim, screenshot the result, compare spacing, type, colour, radii and alignment, fix and repeat at least two rounds until within about 2 to 3px. Do not add content or "improve" the design. Use `https://placehold.co/` for missing images.
