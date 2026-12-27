# Tsso — 3D Island Life

Tsso is a cute, Animal-Crossing-styled **3D multiplayer island game** built with Next.js 16, React Three Fiber and Supabase.

Sign up with a nickname + password (log in with the same credentials on any device), style your avatar (age, height, weight, expression, 12 hairstyles, hats, accessories, watch, skin, top & pants colors), then enter a huge island:

- **Campfire plaza** at the centre with **24 residential lots** in a ring around it
- **Landmarks with jobs**: convenience store, supermarket, mart, parking lot (taxi), factory (office + freight), school, university (researcher + professor), airport (pilot), plus café, farm, ore mine, beach and military base
- **Homes**: rent an apartment (deposit + rent + maintenance + utilities), buy a detached house (deposit, utilities only) or buy land and build your own house by floor area (m²) — each with design + interior themes you can walk into
- **Bills**: water, gas and electricity are billed by usage; a game month is 30 minutes (1 game day = 1 minute), late payments pile up as arrears, block work for owners and evict apartment tenants after 14 days. Loans cover shortfalls.
- **10 jobs** with difficulty-scaled pay. Driving jobs (taxi, freight, pilot) spawn a work vehicle only during the shift.
- **19 vehicles** (scooters, bikes, cars, EVs, motorcycle, sports car, helicopter, private jet, fighter jet, tank + 3 work vehicles) with different speeds and prices — buy, summon, ride, sell.
- **Real multiplayer**: enter any 4-digit server number (0000–9999) to share a live island room with everyone on the same number.
- **8 languages**: English, Korean, Spanish, Portuguese, Arabic, Persian, Russian, Chinese (RTL aware).

Controls: **WASD/arrows** move, **Shift** run, **Space** jump, **drag** to orbit the camera, **wheel** to zoom, **E** to interact. On phones/tablets a joystick and jump button replace the keyboard.

## Stack

- Next.js 16 (App Router) + React 19 + Tailwind CSS v4
- `@react-three/fiber`, `@react-three/drei`, `three` for the 3D island (procedural terrain, toon shading, instanced trees, animated ocean shader)
- `zustand` for client game state
- Supabase: Auth (nickname → internal email), Postgres with RLS, Realtime `broadcast` + `presence` channels per server code

## Data model (Supabase)

| table | purpose |
| --- | --- |
| `players` | one row per account (`id` = `auth.users.id`), nickname, language, avatar JSON, money, game state JSON, `lot_id`. Owner-only RLS. |
| `homes` | public list of claimed lots (lot_id, owner, nickname, kind, size, design, interior). World-readable, owner-writable. |

Server-side economy (billing, usage, loans, eviction, purchases, shift validation) lives in `lib/game/engine.ts` and runs inside the route handlers `app/api/game/*` using the signed-in user's Supabase session.

## Local development

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # production build
```

Required environment variables (provided by the Supabase integration in v0):

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY   # only used by the signup route to create accounts
```

## Code map

```
app/                      routes, API handlers, auth callback, proxy (session refresh)
components/game/
  screens/                auth, avatar studio, world screen (R3F canvas + HUD)
  three/                  terrain, ocean, buildings, houses, interiors, vehicles, avatars, player rig
  hud/                    HUD, vehicle/job/home/server/settings panels, joystick
lib/game/
  catalog.ts              jobs, vehicles, homes, designs, interiors, avatar options
  economy.ts              time scale, utility rates, bills, loans
  engine.ts               server-authoritative state transitions
  world.ts                island layout, terrain height, roads, lots, vegetation
  i18n.ts                 translations for the 8 languages
  net.ts                  Supabase Realtime room (broadcast + presence)
  store.ts / runtime.ts   client state and per-frame simulation state
```
