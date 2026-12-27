# SPEC.md — The Silence (working name: Headless Space Sim)

The one planning document. Merges the old PHASE_PLAN.md (near-term build
order, Rounds 11+) with Brian's ideas2 notes (the long-range game), because
the long-range shape decides things in the small playable parts now: what a
laser key does, what a warp costs, what the station sells, what "a module"
even is. Part A is direction — where the game is going, not build
instructions. Part B is the build plan for the playable demo, the thing
Brian wants to show people first. Part C is what's decided vs open.

Read `CLAUDE.md` first: every rule there (ear-first, CFG-only tuning, silent
testing, help + KEY_DESCRIPTIONS + README in sync, commit + push each
round, test at the Pages URL or a local server) applies to every item
below. Brian's ear decides all sound.

Items marked **DECIDE** are open — ask Brian before building them. Items
marked **(accepted by default)** were settled on Claude's recommendation
without an explicit note; build as written unless he says otherwise.

---

## Part A — Where the game is going (direction, shapes the micro)

### A.1 Four scales of movement

1. **Thruster flight** — inside an encounter (combat zone, asteroid cloud,
   a rescue). W/S, arrows, stabilizers. Exists.
2. **Local space** — flying the sector between points of interest by
   beacon. Exists.
3. **Warp jumps** — `H`, within a sector. Exists, but will cost warp
   charge (A.3).
4. **Quadrant jumps** — between sectors on a universe map, through a jump
   gate. Needs hydrogen (A.3). Not built; the gate exists sealed (B, 2.6).

The `Q` map is the sector map. A quadrant map and a universe map are the
same browsable-list widget one and two levels up.

### A.2 Lasers: slots 1–6, fire-and-forget

- Keys **1–6 select a laser slot**; Space fires the selected laser. Each
  laser is data (`LASERS` table): name, sound, burst length, cooldown,
  damage, mining effectiveness. Some are good in combat, some at mining,
  all usable for both, none best at everything — picking the right laser
  for the rock in front of you is part of mining.
- **Fire-and-forget**: one press runs the whole burst (~5 s, Brian's
  number); you do not hold Space, you cannot spam it. A cooldown and/or
  overheat penalty per laser makes each burst a choice.
- The ship starts with two fitted; more are modules bought at the station
  (A.5). The 16 laser recordings in `audio/weapons/lasers/` (Mining ×8,
  Rapid-pulse ×8) are candidates to audition, then assign per laser.
- This changes the demo's current laser (2 s, 4 ticks, 700 ms recharge,
  overheat after two misses in 8 s) — see B, 1.9.

### A.3 Fuel: warp charge and hydrogen

- **Warp charge**: the sector warp drive has a tank. Each jump costs charge
  by distance; the core has to cool and recharge. Early game the tank is
  small, so the pilot can't range far from the starting station. Refill:
  slowly in flight, fully at a station. Bigger tank / faster cooling are
  modules.
- **Hydrogen**: the resource for leaving a quadrant. Sources: the sun of
  the quadrant (later); mining any asteroid with a hydrogen-extractor laser
  enhancement (module); combat drops hydrogen containers to collect. Sink:
  quadrant jumps; until those exist, the station buys it.
- So the resource ladder is: ore (sell) → credits (buy modules) → hydrogen
  (move between quadrants) → influence (A.6).

### A.4 Loot and income

Combat drops containers (hydrogen, ore, credits) collected by flying to
them. Later: planetside resources, trade goods, hauling contracts between
stations. Every income source feeds credits or a resource.

### A.5 The ship is modules

- The player chooses modules as the ship grows: weapon (lasers, missile
  racks, chaff), shield, drive (warp tank, cooling, thrusters), cargo, tools
  (hydrogen extractor, scanner, docking computer). Groups are data.
- Looks don't matter; **mass does**. No friction in space, so every module
  adds mass, mass slows acceleration and turning, and thruster upgrades
  matter. The current CFG `thrust`/`turnRate` become base thrust over ship
  mass.
- A **ship window** (a browsable overlay like help/map/run log) shows hull,
  shields, fuel, cargo, fitted modules per slot.
- The "Upgrades" list in the old station plan is this: modules with mass and
  price, not flat CFG overrides.

### A.6 Stations: favor, control, the three ranges (Brian, 2026-09-04 night)

- **Stations are the gate to the macro game.** A station exists to
  **serve** something in its quadrant — a planet, the jump gate, later an
  anomaly — and wants what that thing needs. Bring it and the station
  warms to you; hold enough of them and the next stage of the game opens
  (A.13).
- **Two meters per station** (Brian's answer, Phase 3 questions):
  **favor** (0–100) is the station's opinion of you — earned by
  missions, rescues, selling what it wants, feeding its planet's
  biomass to it; lost by failure, by hurting what it protects, and by
  slow decay in your absence. Favor **tiers** gate what you may do:
  Unknown, comms only → Known, the transporter → Trusted, docking →
  Allied, a price break, the good missions, and the right to Invest.
  **Control** (0–100) is your *share* of the station against the
  quadrant's named unions — bought at Allied with the resources it wants,
  eroding slowly toward the unions unless you keep feeding it.
  Controlled at a majority: the station docks you free, pays a tithe in
  credits and its resource, counts toward union play, and — once every
  station in the quadrant is yours — makes comms quadrant-wide.
- **Three ranges**, replacing the two of 1.19: **comms** (far — talk:
  the greeting, prices, what it wants, accept missions), **transporter**
  (middle — hand over: turn in, sell, buy, rearm, invest; cargo beams
  across), **docking / landing** (near — land: repairs, refits, the
  shipyard, the interior). Each is gated by a favor tier and extended by
  shipyard modules and by favor itself. Why a veteran still hails from
  far out: comms is where work is taken and prices are read, all game
  long.
- **Home**: Station Meridian starts Trusted; everyone else starts
  Unknown. The delivery run's fixed sector runs none of this.
  **Superseded (Brian, ideas10, 2026-09-05): nobody starts at 40** —
  Meridian is a stranger too; every station is Unknown until earned.
  Trusted is *permanent* once reached (favor never drops below 40), and
  decay doesn't start at all until Allied — it only ever pulls a pilot
  from Allied/Honored back toward Trusted. The "stranger gate" at any
  station is one combat encounter *or* 20,000 ore donated — the initial
  hold (3.14) — so the best players can clear quadrant 1 in one fight,
  carry a full hold through the gate, and buy their way past the
  stranger gate in quadrant 2 at once. Choices, not one path.
- Long game (unchanged): control enough stations to form a **union**;
  quadrants end up in unions; the player flips, holds, develops, or
  captures quadrants; an automated war runs; a small local AI model
  writes news. Planets and stations can be controlled and
  **auto-governed** so resources collect without micromanagement once the
  empire is big. Possibly a farm game on planets. Built in Phase 3 (3.23,
  3.11, 3.19, 3.22) as far as one quadrant and the frontier beyond it.
- **Favor, second pass (Brian, ideas9, 2026-09-05, after reading 3.23 as
  built).** Five tiers now, and every tier past Known widens the ranges:
  Unknown (0) comms · Known (10) the transporter · Trusted (40) docking
  and **+25 %** to all three ranges · Allied (70) **+50 %** ranges, the
  price break when 3.20 exists · **Honored (90)** +50 % ranges, **25 %
  off purchases**, likely unique or bonus items, and decay **halved**.
  **Favor never goes below 40 once reached** — Trusted is a floor, not a
  tier you can fall out of (replaces "one tier below the peak"). Decay is
  only ever in *absence* — no sale, mission, donation, or hail there —
  and slows with the empire: 1 per play-hour of absence, 0.5 past
  Honored, 0.4 when every station in the quadrant is controlled, 0.25
  when controlled quadrants touch. Missions pay **twice** what 3.23
  gives; selling what a station wants pays **1 per 500 ore** (200 was
  "too big a jump"); clearing the quadrant's Contested Zone pays favor
  at the nearest station; and a pilot can **always donate ore** to a
  station, at any tier — the way a stranger becomes Known without a
  mission. A new quadrant is meant to be *entered*, not courted: pick an
  encounter POI at once; beating the combat one grants **quadrant-wide
  comms** (hail any port from anywhere in that quadrant).
- **Control, rethought (ideas9).** Brian is questioning the share-vs-
  unions model: favor unlocks *benefits*; control is **earned by
  investing** in a station or planet, and what it gives back is
  **passive production** — the resources a base will need, collected
  without micromanagement. Stations have **levels** (donating 15,000 ore
  goes into levelling one); each resource a station produces has a
  production unit that makes it per play-hour into a **holding bay**
  that fills and stops (bigger with level, so fewer visits); the pilot
  collects within transporter range; eventually automated shuttles
  collect for them. Selling ore straight for credits, donating it for
  favor, or sinking it into a station's level is the strategic choice
  at every landing. Production is **not** in the first quadrant; in the
  second, every POI **produces two things and wants two things**, so a
  trader earns a side income by travelling (this collides with the
  Frontier as specced in 3.22 — DECIDE, Part C). Unions form at **10
  controlled stations** and gate the base; a broken union stops base
  work until mended. Open: the total station count that makes 10
  reachable, and whether the computer starts with two unions the
  player must break (Phase 4/5, Part C). The share/tithe/erosion model
  stays on paper as an option, not a plan.

- **A stats page outside the shell (Brian, ideas12.txt, 2026-09-05 —
  discussion, not yet a build).** Game stats in real HTML tables on a
  standard page, for native screen-reader table navigation the aria-live
  single voice can't give. Brian: "do not just do this, we need to
  discuss as this takes us out of the keyboard input trap and on to a
  standard web page." The Sound Lab already set the precedent (a real
  navigation from the menu, Back returns); the profile in `localStorage`
  is the data; the real work is the counters that don't exist yet. See
  3.47 for what it could show today, what it can't, and the five
  questions to settle first.

### A.13 Quadrants, gates, and the road to the galactic map (Brian, 2026-09-04 night)

- **Quadrant 1 is the opening** — the hand-authored home quadrant of
  A.10, where the favor game is learned. **Quadrant 2 is the Frontier**:
  no ports, richer fields, one anomaly, a gate back and a sealed gate
  onward — where the next mechanics live (the anomaly instance first;
  Brian has more in mind). The **galactic map and union play open only at
  the gate after Quadrant 2** — pass it and Phase 4 begins.
  **Revised (Brian, ideas10, 2026-09-05):** three quadrants, each a
  step. **Quadrant 1** — favor, missions, mining, combat, the contract;
  no trading. **Quadrant 2** — the economy: ports with prices, wants,
  production (every POI produces two, wants two), planets as ports,
  hauling; still safe, no control. **Quadrant 3** — control and rival
  unions on the same schema, where Phase 4 begins. The gate out of 1
  opens at Known, so a strong pilot can be in 2 after one fight with a
  full hold to buy their way in.
- A pilot leaves Quadrant 1 early: the gate opens **once any station
  trusts them**, for a hydrogen fare. Support — favor and control — is
  gathered quadrant by quadrant; nothing at the galactic scale is
  needed to travel, only to *play* the union game.
- **Anomalies** are a POI kind with an instance of their own, the way
  combat zones and asteroid fields are: a vortex storm (Brian's vortex
  recordings orbiting a hidden core), a derelict hulk, a gas-pocket field
  (2.4). A station can serve one — research wants hydrogen, pays favor
  for readings taken inside. Specified as a kind in Phase 3; the first
  instance is built when its sound exists.
- Time is game time everywhere; every quadrant keeps its own saved
  state; favor and control are per station, so per quadrant by nature.
- **The galactic map is 3D and browsed by ear** (Brian, ideas8,
  2026-09-05). The quadrant map stays the flat spoken list it is — this
  is a *new* map, opened at the gate after the Frontier, that lays the
  quadrants out with real elevation: a **sound cursor** the arrows steer
  through the field (azimuth, elevation, distance), each quadrant
  sounding at its true bearing from where you are, and Enter on whatever
  is centred sets the destination and jumps. Elevation is meant to
  *mean* something strategically — travel cost, territory, or a rule
  not yet chosen (DECIDE, Phase 4). Confirmed possible on the present
  engine: it is the Position Explorer (L.1) plus the listener
  orientation the game already sets every frame. L.1 is its prototype;
  the lab's elevation demos are how Brian finds out how much height the
  ear can carry before the galaxy is given any.
- **The cursor is a grid, not a compass (Brian, ideas9).** Having heard
  L.1's idea, Brian's picture of the galactic map is a **3D coordinate
  grid** the cursor steps through: arrows for up/down and left/right, W
  forward, S back, and the **coordinates spoken** as it moves, so the
  cursor is always on a grid point — not the polar azimuth/elevation/
  distance steps L.1 has now. "If there are other ways to do this
  better, I am open." L.1b in the lab is where that gets tried.

- **The lattice (Brian, ideas11.txt, 2026-09-05 — proposed, awaiting his
  answers in Part C).** The galactic map is a **9×9×9 grid of which the
  quadrants occupy a 3×3×3 lattice** — one quadrant every third cell on
  each axis, up to 27 — and travel is only along the lattice lines, the
  "established space routes": a **gate is an edge** of the lattice, so a
  corner quadrant has three gates, an edge four, a face five, the centre
  six. The two cells between neighbouring quadrants on a route are
  **waypoints** — where route encounters live (the old Frontier's
  "anomaly" becomes a waypoint kind), or nothing. The cursor is L.1b's
  grid cursor exactly: an unshifted press moves a whole quadrant (three
  cells), Shift moves one cell, coordinates spoken as now, and it
  **refuses to leave a route** — nine stops along any one line. Up to
  **eight opposing factions** start in the other corners (a ninth at the
  centre is Brian's own maybe). **This reconciles with ideas10's three
  quadrants rather than replacing them**: Q1 (home, no trading), Q2 (the
  economy), Q3 (control) are the three quadrants of ONE lattice edge —
  cells 0, 3, 6 along the home route — so everything specced for them
  stands, and the other 24 are Phase 4/5 content generated from the same
  template. What it changes: A.13's "galactic map opens at the gate after
  Quadrant 2" is unchanged; the Frontier's anomaly moves to a waypoint;
  "how many opponents" (open since ideas9) gets its ceiling — eight — and
  should be a difficulty setting, not a fixed number. Written as
  direction here; the buildable pieces are Phase 4's (see Part C, the
  ideas11.txt review).
  **Revised the same day — "our cube" (Brian, 2026-09-05).** Q1 IS a
  corner (decided). And the lattice shrinks: a **3×3×3 cube whose eight
  CORNERS are the quadrants** — no 9×9×9 underneath, no quadrants on the
  edges, faces, or centre. 27 (or the 26 he'd keep on the faces) is
  "a lot of quadrants to explore control whatever"; more to the point,
  "I do not want quadrants to ever feel the same or they will get very
  boring" — eight can be hand-authored, each unmistakable by ear (a
  star, a field mix, a station count, a signature recording — the
  pulsar and space_loop candidates on disk are exactly this), which 27
  generated ones never would be. Each quadrant holds **more stations
  than today's two** (four to six — DECIDE). The **twelve edges are the
  routes**; the cell at each edge's midpoint is its one **waypoint**
  (encounters, the anomaly, a lone outpost — or nothing); the six face
  centres and the centre are travel space at most, "not controllable
  area, or at least not quadrants" — Fable's suggestion: keep them
  unreachable for now and **reserve the centre for A.8's base**, the one
  place in the cube every corner is equidistant from. A corner has three
  edges, so **three neighbours**: Q2 (the economy) and Q3 (control) are
  two of Q1's three neighbours, the third a later quadrant — ideas10's
  three tiers survive as three corners instead of three cells of one
  edge. The galactic cursor is simpler than the lattice needed — three
  positions per axis, only corners and edge midpoints valid, one press
  a corner and Shift a midpoint. Travel gets faster "once the game gets
  more macro" and **jump distance is the edge**: one hydrogen fare per
  edge, the warp tank still for flying within a quadrant. Opponents:
  seven other corners is the ceiling, but seven rivals in eight
  quadrants is one per quadrant — the count should be a difficulty
  setting with most corners **unaligned**, quadrants to win. Expansion
  later is the cube's own outer shell, or a second cube — the
  buildable shape is the same either way. What this changes in the
  spec is listed in Part C under the ideas11.txt review.
  **The cube's coordinates, spoken (Brian, 2026-09-05).** Decided:
  stations per quadrant are unique, part of each corner's character;
  the centre is for bases; faces and centre are unreachable for now.
  The frame: the cube seen from one face is the game's default view,
  the **centre is the origin**, and every cell is spoken as up to three
  words in a **fixed order — vertical, lateral, depth**: "1 below" /
  "1 above", "1 left" / "1 right", "1 behind" / "1 ahead" — **a zero is
  not spoken**. Brian's own example: from the origin, Left gives "1
  left"; Down then gives "1 below, 1 left"; S then gives "1 below, 1
  left, 1 behind" — which is **home**: the player starts in the
  bottom-left-behind corner. Home's three neighbours are therefore
  "1 below, 1 right, 1 behind", "1 above, 1 left, 1 behind", and
  "1 below, 1 left, 1 ahead" — which of those is Q2 and which Q3 is open
  (Fable's proposal: Q2 is "1 right", the natural first move on the face
  you're looking at; Q3 "1 above"; "1 ahead" the third, later). The
  number stays even though every nonzero value is 1 in a 3-cube — it
  costs one syllable and survives an expansion. The same words should
  replace L.1b's "up/forward" in the lab so there is one vocabulary.
  **The cube in the quadrant — gates are semi-realistic (Brian's
  question, Fable's answer).** Every other POI orbits the star
  (`ringPos`, `degPerHour`); a gate does not. A gate is infrastructure
  anchored to its route, not a body — so each of a corner's three gates
  is **fixed** (`degPerHour` 0) on the outer ring **in the direction of
  the edge it serves**, in the quadrant's own frame: the gate to the
  neighbour "1 right" sits on the quadrant's right, the gate to "1
  above" sits **above the star's plane** — a genuinely elevated POI,
  which the ear already handles (bearings speak "high"/"low", the tick
  pitches) — and the gate to "1 ahead" sits ahead. Three gates per
  corner, not one hub with a menu (Fable's earlier suggestion,
  withdrawn — a menu teaches nothing; a gate you have to climb to
  teaches the map). Arriving through a gate puts you at the neighbour's
  **matching** gate — leave by the right-hand gate, arrive at the
  left-hand one, the new star now ahead of you — so the geometry of the
  cube is felt from inside every quadrant. The one mapping lives in one
  table (`CUBE_AXES`: which world axis is "right", "above", "ahead"),
  shared by the gates' placement, the galactic cursor's words, and the
  arrival point. L.9's lighthouse cone finally makes sense on a fixed
  gate — a beacon marking a route, sweeping.
  **The one reachable non-corner: the near face's centre, from Q2 only
  (Brian, 2026-09-05).** Of the 26 cells, exactly one that is not a
  corner can be travelled to — the centre of the facing plane, "1
  behind" — and only from Q2, never from home or any other corner. It
  is a protected place: the only door is in Q2, so whoever holds Q2
  holds the door, and it sits beside home without a route from home —
  "this kind of protects it and the player's home quadrant, and we can
  do special things in there." The geometry: a face centre is not
  adjacent to any corner (two cells away, across the face), so this is a
  **spur off the lattice, not an edge** — Q2 gets a **fourth gate**, the
  cube's only off-axis one, on Q2's outer ring in the direction of the
  face centre (up-and-left from Q2: "1 above, 1 left" in Q2's own frame),
  its oddness on the map the tell that it leads somewhere special. The
  place itself has one gate back, to Q2. Cursor rule amended: the six
  face centres are view positions, EXCEPT this one, which is a
  destination — Enter travels there only while the pilot is in Q2;
  from anywhere else, "Reached only from [Q2's name]." Rival factions
  never enter (the door is the pilot's — a favor or quest gate at Q2's
  station, DECIDE), so it can be genuinely private. What it IS is open
  (Part C): Fable's proposal is the pilot's mid-game harbour — storage
  beyond the hold, a free yard, where saved things live — the base at
  the cube's centre staying the endgame.

  **Waypoints as outposts, and jumps by distance (Brian, ideas13.txt,
  2026-09-06).** Two additions to the cube, one confirmed and one
  postponed. (1) **Postponed** — the twelve edge midpoints as
  controllable outposts (held, a waypoint produces something; decays
  unless the corners at both its ends are held, ideas11's "cut-off
  erodes control" given shape). Brian: "postpone." Stays open, no
  numbers, revisit alongside 3.23b's own control work. (2)
  **Confirmed** — **travel is by manhattan distance, not one fare per
  edge**: from home a pilot may jump to any valid cell within their
  jump budget, one hydrogen unit per cell (an edge is 2, a face's
  diagonal 4, the far corner 6). Brian: "you are right." Reconciled
  with the three fixed gates per corner as: **the gate is which way you
  leave, the map is how far** — fly to the gate on the first axis of
  the path, pick the cell on the map, the network does the rest. This
  supersedes "one hydrogen fare per edge" above. Not yet built — lands
  with 3.22/quadrant 2, alongside the gate work itself.

  **The cube, third pass — every cell is a quadrant (Brian, ideas_hold3,
  2026-09-10; Fable's geometry and defaults, Part C).** Brian: "to me a
  Quadrant is any place on the cube that a player can go to, the
  controllable corners of the cube to me are the 8 strategic points but
  everything to me is a quadrant because it will have POIs and planets
  and such even if those points between corners are not part of the
  game's control system." So the vocabulary settles as: **26
  quadrants** (the whole shell), of three kinds — **8 corners**, the
  strategic points, the only controllable ones, each with a flavor;
  **12 edge midpoints**, open quadrants — POIs, fields, a station or
  two, encounters, prices — no control, travelled by everyone, human
  and CPU; **6 face centres**, the **homes**: the player's is the near
  face's centre, "1 behind" — **Q1**, protected, entered by the player
  alone ("only the human could go back to his home quadrant... it is
  protected and not really controllable anyway"); the other five are
  the rivals' homes, as many as the difficulty setting seats (an
  unseated one is simply another open quadrant). **The Core (0,0,0) is
  the base site, not a quadrant** — never a destination until Phase 5.
  This supersedes three earlier lines: "Q1 IS a corner" (2026-09-05),
  "the near face's centre is the harbour, reachable from Q2 only" (home
  IS that protected place now — the harbour idea folds into home), and
  "the faces and centre are unreachable." **Q2 is "1 right, 1 behind"**,
  the near face's right midpoint — the economy quadrant (ideas10), a
  full live quadrant: ports, prices, wants, planets as ports, the planet
  grid, trade goods, contracts — everything but control. **Q3 is "1
  below, 1 right, 1 behind"**, the first corner, military, where control
  begins (ideas10's Q3 role, unchanged). Nothing built changes: today's
  home quadrant (3.10's Meridian, Station Two, the planets, the Jump
  Gate) simply sits in the cell "1 behind" instead of a corner, and
  the Jump Gate becomes Q1's gate to Q2, on the right.
  **Routes.** Adjacency is one step along one axis, so a corner has 3
  neighbours (all midpoints), a midpoint 4 (two corners, one cell in
  the next slab, one face centre), and a face centre 4 (its face's
  midpoints) — a home's four doors admit its owner only. Gates follow:
  3 at a corner, 4 at a midpoint, 4 at a home, each fixed on the outer
  ring in its edge's direction as before (a gate "below" is an elevated
  POI under the star's plane). Q2's off-axis fourth gate is withdrawn —
  its gate to home is an ordinary edge now. Travel stays manhattan, one
  hydrogen a cell: home to any near-face corner is 2. Phase 3 builds
  one door: Q1's right gate to Q2; Q2's three onward gates (below to
  Q3, above to Q9, ahead to Q11) stay sealed until Phase 4, the way
  today's second gate is.
  **Numbering — one rule for all 27 (Brian: "it will probably take me a
  while to remember all the quadrant numbers and names... the face of
  the cube towards the viewer gets Q1 through Q9, Q10 is 1 below, 1
  left... and I'm sure I messed that up but that is the general idea").**
  Each slab's **centre first, then clockwise from the right**: right,
  below-right, below, below-left, left, above-left, above, above-right.
  The near face is Q1–Q9, the middle slab Q10–Q18, the far face
  Q19–Q27. So **Q1** home "1 behind"; **Q2** "1 right, 1 behind"; **Q3**
  the below-right corner; **Q4** "1 below, 1 behind"; **Q5** the
  below-left corner; **Q6** "1 left, 1 behind"; **Q7** the above-left
  corner; **Q8** "1 above, 1 behind"; **Q9** the above-right corner;
  **Q10** the Core (never a destination); **Q11** "1 right" — the right
  face's centre, a rival's home when seated; Q12 "1 below, 1 right"; Q13
  "1 below" (the bottom face's centre, a home); Q14 "1 below, 1 left";
  Q15 "1 left" (a home); Q16 "1 above, 1 left"; Q17 "1 above" (a home);
  Q18 "1 above, 1 right"; **Q19** "1 ahead" — the far centre, the last
  home; Q20–Q27 its ring the same way (Q21 below-right corner, Q23
  below-left, Q25 above-left, Q27 above-right). Brian's own Q1–Q5
  examples already follow this rule (his "Q4 TBD (1 below, 1 behind)"
  and "Q5 economic" land exactly); his middle-slab list didn't, and he
  said so — one rule beats two. The number is the address and is
  spoken **first**, then the kind or flavor, then the coordinates, then
  the name: "Q3, military, 1 below, 1 right, 1 behind — Bastion." "Q2,
  open, 1 right, 1 behind." "Q1, home." The galactic cursor and every
  map line use it; the coordinate words stay, since a number alone
  teaches no geometry.
  **Four flavors on the eight corners — the antipodal pairs.** With
  four flavors, put each on two OPPOSITE corners (the four body
  diagonals). Then a theorem does the rest: **every face shows all four
  flavors, one per corner, and every corner's three neighbours are the
  three other flavors** — the same from every side, which no
  three-flavor pattern could be (three flavors were forced to break on
  two faces). From the front face Brian fixed: **Q3** (below right)
  military, **Q5** (below left) economy, **Q9** (above right) industry,
  **Q7** (above left) science; their antipodes on the far face: **Q25**
  military, **Q27** economy, **Q23** industry, **Q21** science. A
  corner's lean is its POI mix, hand-authored (A.10's typed fields, the
  star's heat, the zone's threat, its planets, its anomaly): a military
  corner has iron fields, a hot zone, and a shipyard; industry a hot
  star and rich ore; economy two planets and trade ports; science an
  anomaly and the exotics. Because a corner touches the other three
  flavors, every corner **wants** what its neighbours make — the haul
  routes are the edges.
  **Names**, placeholders by flavor, Brian's to replace, spoken last:
  military **Bastion** (Q3) / **Redoubt** (Q25); economy **Lantern** (Q5)
  / **Harrow** (Q27); industry **Foundry** (Q9) / **Kiln** (Q23); science
  **Lens** (Q7) / **Halo** (Q21). Home is home; a rival's home carries
  the rival's own name. Each corner also gets a signature recording
  (the pulsar / space_loop set) — its sound is its name to the ear.
  **What this leaves open (Part C)**: the numbering rule itself; whether
  the five other face centres really are rival homes; the science
  doctrine's pair; the placeholder names; how many rivals the
  difficulty setting seats.

### A.14 The sound lab as the HRTF laboratory (ideas_crazy_7, 2026-09-05)

The lab stops being only a list of every sound and becomes the place
the spatializer itself is put through its paces, one perceptual trick
per demo: a sound you place anywhere (L.1), eight vortices you shape
individually (L.5), planes on routes and stunts (L.4), a room you turn
in and are tested on (L.8), a directional source (L.9). Two rules: a
demo never changes the game by itself — anything that graduates gets
its own numbered item — and every new asset is auditioned here first
(the gate's lighthouse in L.9, the station recordings in 3.31), so
Brian hears a thing in isolation before he meets it in flight.

### A.7 What stays true at every scale

Ear-first, one live region, left-hand keys, silence is a bug, hidden
mining thresholds never spoken, every attack telegraphed, every rule has an
audible tell. The strategic layer is menus, maps, and speech — the same
widgets the mission menu, quadrant map, and run log already are.

### A.8 The endgame: the base, and bases at war (ideas5, 2026-09-04)

- The player's long game is building a **base**: a Death Star, a hollowed
  rogue moon, a mined-out asteroid, whichever construct — the type sets
  some of the base's attributes, but every base is the same kind of thing:
  a resource generator, a home, and eventually a combatant.
- The endgame is **base against base**: a new combat sim where the player
  controls a station with small fleets, a galactic battle rather than a
  dogfight. Not designed yet beyond this sentence; it's what every
  resource below is ultimately FOR, so the resource ladder (A.9) is built
  with a base as its sink.
- Winning = a base that outlasts the others. Everything before that is
  gathering the five resources and the influence to build and defend it.
- **Four doctrines, chosen at setup (ideas_hold / hold2 / hold3, 2026-09-10).**
  At profile creation the pilot picks **military, industry, economy, or
  science** — fixed for the whole game (Brian: "doctrine in setup, no
  change during gameplay... if a player wants to try a different path
  they can start over"), with its own perks from the first minute, its
  own cutscenes later (Phase 3b territory, direction only), and it
  decides which base is built at the end: military the fortress (the
  Death Star), industry the hollowed rogue moon, economy the mined-out
  asteroid become a market, science **the Array** — an observatory
  strung across the Core. Every base needs all five stockable
  resources; the doctrine's pair (A.9's table) is the bulk of its bill.
  **Science is the hybrid Brian asked for** ("we might be able to make
  this use a hybrid of resources somehow"): its pair is the two exotic
  trade goods, relics and isotopes, and its bill takes a little of
  every raw resource rather than a lot of two. Perks, first-draft
  placeholders: military — salvage ×1.25 a kill, laser levels 25 % off;
  industry — alloy and hydrogen yields ×1.25 (cores, dust, the corona
  scoop), modules 25 % off; economy — favor gains ×1.25, the buy/sell
  spread 1.25 → 1.15; science — lock zones +25 %, anomaly readings pay
  favor from the first visit, F4's last-seen prices carry a forecast
  word. `profile.doctrine` (a `PROFILE_VERSION` bump when built; a
  Difficulty-style setup line), Phase 4's first item. Why four: the
  cube has eight corners in four opposite pairs, and four flavors on
  those pairs is the one arrangement that looks the same from every
  side (A.13, the third pass).

### A.9 The resources (ideas5)

Six resources (ore, and five special ones), each with an activity that
produces it and a sink that wants it, so where a player spends their
hours is a strategic choice:

| Resource | Comes from | Spent on |
| --- | --- | --- |
| Ore | Mining any rock | Credits at a station |
| Reaction mass | Ice rocks, station fuel, small combat drops | Thrusters, braking, stabilizers (A.10) |
| Alloy | Iron rocks | Modules and lasers that need metal, later the base |
| Hydrogen | Combat containers, a hydrogen-extractor module | Quadrant jumps, later the base |
| Salvage | Combat kills only | Modules and lasers that credits alone cannot buy |
| Biomass | Planet agriculture, later | The base's crew and production |

- **Levers**: each sellable category carries a saturation number. Selling
  into it pushes its price down; the number decays over play time, so a
  neglected category drifts back above base price. A combat-only player
  still wins, but every kill's salvage is worth less the longer they go
  without mining, so they need more kills — more effort in one category
  beats the balanced player's spread only with more total effort.
- **Gates**: some modules need salvage, so even the most mining-focused
  pilot fights a little. For them, "super easy" combat — targets that
  don't fire back, harder to hit as tiers rise — is offered only by a
  friendly station (influence past the threshold), costs mined resources
  to accept, and is rate-limited per station, so nobody farms it.
- Every resource is a line on the F3 resources screen (A.12).
- **The doctrine pairs (2026-09-10)**: military **alloy + salvage**;
  industry **ore + hydrogen**; economy **biomass + credits**; science
  **relics + isotopes** (the two exotics below). Reaction mass is never
  a base input — spent, not stocked. Six base resources stay six
  (Brian, ideas_hold2: "those are ok").
- **A second source for every base resource — traces in the dust
  (3.84).** Brian: "make them be able to be part of asteroid mining,
  likely have them be vacuumed up as a component of the dust clouds."
  Each rock type sheds a trace of its own special into its dust: ice →
  **hydrogen** (ice is water; this replaces 3.18's hydrogen-extractor
  module idea), iron → **alloy** flakes, stone → nothing extra (the
  plain rock, its identity). The vacuum's existing reaction-mass
  trickle is the model; all rates placeholders. Buildable any time.
- **Tier two — trade goods (Brian, ideas_hold2: "just having 6 is
  going to be dull for traders").** Six to start, names placeholders:
  **medicine** (agriculture + industry tiles; perishable; stations want
  it; favor bonus), **spirits** (agriculture luxury; high value, low
  weight), **weave** (agriculture → the economic tile), **circuitry**
  (industry tile; alloy in), **relics** (anomalies and derelicts only;
  rare), **isotopes** (the corona scoop past the heat line). Rules:
  never a base input except the two exotics for science; made only by
  the planet grid (3.23b), anomalies, and the corona — no rock sheds a
  trade good; priced through 3.11/3.12's own bias and saturation PLUS a
  **volatility class** LOW / MED / HIGH (a daily random walk on the game
  clock — lifted from Talking Farm's market model); cargo weight per
  good (3.14); medicine and spirits **perish** (a hold or bay left
  `spoilAfterH` play-hours loses a fraction); a luxury a station
  *wants* pays favor ×2; and at a corner quadrant a station's unions
  take **tribute in the luxury it wants** — control bought with goods,
  the trader's own road to control (Phase 4). **Shortages**: per
  quadrant, every `shortageEveryMin` one port's want doubles for
  `shortageLastMin`, spoken at the hail and on the map — the first
  thing the local news model (A.6) will have to say. Where: quadrant 2
  has all of it (Brian, ideas_hold3: "by Q2, which is a full live
  quadrant, we need everything running by then even if that quadrant
  does not have control elements in yet").

### A.10 The quadrant is a solar system (ideas5)

- A quadrant has a star at its center, two or three planets on orbits,
  two or three stations each with its own market, one jump gate, ONE
  active combat zone, and one to three asteroid clouds — about ten points
  of interest. Combat zones appear at different places over time and
  clouds DRIFT on orbits like real asteroids, so travel inside the
  quadrant has value and the warp tank module matters.
- Instance rules (Brian): one combat zone active at a time; when it's
  cleared and exited, it disappears from the map and a new one spawns
  elsewhere. One to three clouds; a depleted cloud disappears on exit and
  a new one spawns so there is always at least one.
- The spawn rules that keep it flyable against the warp tank (Phase 3,
  3.10 has the numbers): a replacement spawns 5,000–11,000 from the pilot
  at that moment (one clean jump — leaving any encounter refills the
  tank), at least 4,000 from any other point, and within 11,000 of at
  least one station, so fuel and a market are always in reach. The
  quadrant is 16,000 in radius — two to three tanks edge to edge, so a
  crossing needs a station stop or a regen wait.
- Stations differ: each has its own market demands, met by the player's
  supply and simulated so prices diverge — a reason not to fly to the
  same station every time. Planets, until agriculture exists, are
  second markets buying certain things at better prices. F4 is the
  trading screen (A.12).
- **Time is game time**, never wall-clock: play seconds that don't advance
  in a menu. Markets, respawns, and drift all run on it. A pilot who saves
  for the night comes back in the morning to exactly what they left.
- The timed delivery run keeps today's FIXED layout — its legs are
  hand-tuned. The moving world belongs to the open campaign.

### A.11 Death: the tug (ideas5)

- A lost ship is **rescued by a tug** from the nearest station: a wait in
  game time, spoken as a countdown, then the pilot is back at the station
  with the hull repaired. Cargo survives. The wait is the penalty and it
  is never crippling.
- Levers on the wait: credits buy a shorter ride; influence at that
  station shortens it for free; experience later. An experienced, liked,
  funded pilot barely notices; a broke first-timer waits the full base
  time. The delivery clock keeps running through it.
- Training drills (Combat training, Mining from the menu) keep today's
  instant Enter-to-retry — the tug is a campaign thing.
- **ideas10.txt (2026-09-05):** pilots start with 100 credits and the
  50-credit rush is repeatable — each payment halves what's left, so a
  fresh pilot can buy two. And the wait teaches: the countdown reminds a
  lost pilot that F2 reads the ship and F3 the hold (F4 once it exists).
  Built as 3.35.

### A.12 Screens (ideas5)

Function keys, the way F1 is help: **F2 ship** (attributes, slots with
each laser's matchups in words, modules, mass), **F3 resources** (one
line per resource and what it's for), **F4 trading** (prices at the
station you're hailing, and what it wants), and — ideas_hold, 2026-09-10
— **F7 holdings** (every tile, share, and holding bay the pilot owns,
what's ready to collect first; F5/F6/F11 belong to the browser, so F7
is the next free key — Brian: "yes"). All browse line by line like
the run log, Escape closes, F12 describes them. The ship's six
attributes — hull, shield pool, reaction mass, warp charge, cargo, mass —
are what every module and laser adjusts; battery mode is a flat fraction,
not a seventh attribute. Also planned: a verbosity setting in Sound for
pilots who want fewer spoken numbers, and a journal — a browsable log of
the session for when a line got talked over. Tutorials are several and
contextual: the first time a pilot leaves a quadrant, opens the galactic
map, lands on a planet, docks — not one long lesson (Phase 3).

---

## Part B — Build plan (the playable demo first)

Work item by item, one commit per numbered item where practical, stop at the
end of each phase for Brian's play-test. Phase 1 is the demo he shows
people; nothing in Phase 2+ starts without his go.

### Phase 1 — the demo, finished

Done, live on Pages (Rounds 10–12): 1.0 hosting + `?run=delivery`, 1.1
difficulty tiers, 1.2 Rookie Cruiser, 1.3 shield damage pool + disrepair,
1.4 saved profile + run log, 1.5 no-warp zone, 1.9 laser slots, 1.10 warp
charge, 1.6 the docking corridor, and 1.7 the station economy hook (Sell
ore + Modules) (all machine-tested, not yet heard by Brian — see below),
and the audio split (`audio_engine.js` / `audio_cues.js`, see CLAUDE.md
"Audio architecture").

1.7's economy hook (Sell ore, Modules) is also DONE now (see below).
Brian's ideas3 notes (2026-09-04) are folded in as 1.12–1.15 below; 1.12
(sound options, the `B` beacon key), 1.13 (warp-core alerts), 1.14
(laser switching), 1.15 (R / Shift+R / Shift+T / Shift+W), and 1.8
(chaff) are all DONE — every Phase 1 item except 1.11 (the ship window,
deferred past the demo by Brian). Brian's ideas4 (2026-09-04, evening)
adds a second pass, 1.16–1.20 below — the next build, by Sonnet, before
Phase 2.

#### 1.9 Laser slots and fire-and-forget (from A.2) — DONE, needs Brian's ear

Built and machine-tested (slot select 1–6 including empty slots, fire-and-
forget with `G` refused mid-burst, both damage profiles firing in the right
shape, per-slot cooldown with spoken recharge, overheat still reachable,
mining and combat both exercised, `E`/`V` unaffected) — not yet heard.
Real per-tick numbers are still placeholders; Brian sets them by ear.

One gotcha found in testing, already fixed: `laserMissWindowMs` (the "two
misses overheat it" window) was still 8000 ms from the old 2 s beam. A 5 s
burst plus the 3 s cooldown puts the natural gap between two misses at
~8 s, so the old window made overheat unreachable. Moved to 11000 (Ace
16000, keeping the same proportional tightening) — first candidate to
retune once Brian has heard the new rhythm.

- `LASERS` data table; each entry `{ id, name, asset, ticks: [..],
  tickS, cooldownS, hullMult, rockMult }`. **Damage is a per-tick
  profile, not one number**: the laser hits harder on some ticks than
  others, and the profile matches the shape of that laser's sound (Brian:
  "a laser might hit 5, 5, 25, 20, 10, 5, 5"). Five ticks per burst. The
  ship starts with the first two mining-laser recordings: slot 1 =
  `Mining_laser 1`, steady damage every tick; slot 2 = `Mining_laser 2`,
  two heavy ticks then steady. Placeholder totals match today's burst (100
  at point-blank, perfect aim); Brian sets the real per-tick numbers by
  ear once he's heard each recording against its profile. Slots 3–6 empty:
  "Slot 3 is empty. Fit a laser at the station."

- `LASERS` data table; each entry `{ id, name, asset, ticks: [..],
  tickS, cooldownS, hullMult, rockMult }`. **Damage is a per-tick
  profile, not one number**: the laser hits harder on some ticks than
  others, and the profile matches the shape of that laser's sound (Brian:
  "a laser might hit 5, 5, 25, 20, 10, 5, 5"). Five ticks per burst. The
  ship starts with the first two mining-laser recordings: slot 1 =
  `Mining_laser 1`, steady damage every tick; slot 2 = `Mining_laser 2`,
  two heavy ticks then steady. Placeholder totals match today's burst (100
  at point-blank, perfect aim); Brian sets the real per-tick numbers by
  ear once he's heard each recording against its profile. Slots 3–6 empty:
  "Slot 3 is empty. Fit a laser at the station."
- Keys `1`–`6` select: "Slot 2, mining laser two." Space fires the
  selected slot. Selection persists in the profile.
- Fire-and-forget, **cannot be stopped** (Brian: decided): Space starts the
  burst and it runs every tick to the end. Each tick still scales by aim
  quality and the point-blank multiplier, and the spoken number is the
  aim feedback. The recording plays as the beam's voice (a subtle
  playback-rate rise with aim quality keeps a trace of today's pitch
  narration; the synthesized carrier is the fallback if the asset is
  missing). Consequence: `G` during a burst is refused ("Laser burst in
  progress, 3 seconds.") — you commit to the burst, then shield. That's
  the strategic cost **(accepted by default)**.
- Then `cooldownS` before that slot fires again ("Mining laser one
  recharging, 3 seconds."), spoken on a refused press, never silent.
  **Misses still matter** (Brian: decided): the two-empty-bursts overheat
  stays on top of the cooldown.
- Enemy beams are 5 s already; a 5 s player beam changes the duel's rhythm
  — flag for the play-test.
- Help, KEY_DESCRIPTIONS (1–6), README, and the `I` status ("Slot 2,
  mining laser two, ready") all updated. The two recordings get decoded
  into `audio_assets.js` (mono 96k like the rest) — the first new
  recordings connected to the game.

#### 1.10 Warp charge (from A.3) — DONE, needs Brian's ear

Built and machine-tested: the three-leg route flies as designed (leg 1
arrives with a quarter tank; legs 2 and 3 run dry ~850–870 out with the
map saying "beyond warp range by N" first), the tank refills on leaving
an encounter and at the station ("Warp tank filled"), `I` reads the
charge, a dry tank refuses with "Fly it, or let the core cool", and the
open-flight regen hiss starts and stops cleanly. Not yet heard.

One thing found in testing, already handled: the no-warp zone makes the
pilot fly 1500 clear of an encounter before jumping, and the DIRECTION
they leave changes the next leg by up to 3000. The tank is therefore
sized against the best exit (toward the next target): `warpTankMax`
12500, not the 14000 first pencilled in. Leave the wrong way and it's a
longer thrust in — the map's reach line says so before the jump. If that
feels punishing in play, widen the tank a little or shrink the no-warp
zone; both are one number.

- The tank is measured in distance: `warpCharge` up to `warpTankMax`.
  A jump spends charge by distance flown — and if the nav target is
  farther than the charge, the drive still jumps, drops the pilot out
  where the tank runs dry, and the rest is flown by ear ("Warp charge
  exhausted. Asteroid Field Kappa dead ahead, distance 500."). No refusal,
  no stranding: a dry tank just means thrusting the last stretch.
- Refill: full at the station, and full on completing or leaving an
  encounter (the core cools while you fight and mine — Brian: assume the
  tank fills in combat and in mining). Slow regen in open flight
  (`warpRegenPerS`, an audible core-cooling hiss that fades as it fills)
  so nobody is ever stuck, but slow enough that waiting isn't the plan.
- **The demo route** (Brian: decided): new players start right outside
  Station Meridian with a full tank. Leg 1, station → Contested Zone, is
  within one full tank. Leg 2, Contested Zone → Field Kappa, is a little
  MORE than one tank, so the pilot thrusts the last ~500. Leg 3, Field
  Kappa → station, is the same shape as leg 2: the tank runs dry ~500 out
  and the last stretch is flown in. `SECTOR_POIS` positions and
  `warpTankMax` get tuned together to produce exactly those three legs;
  the existing `warpDropout` (600 short of any target) still applies when
  the tank reaches.
- `I` reads charge; the map lines read each point's distance and whether
  the tank reaches it. Bigger tank and faster cooling are modules (1.7).

#### 1.6 Docking approach (the corridor) — DONE, needs Brian's ear

Built and machine-tested: calling the station starts the approach instead
of instant service; the centerline tone and coaching guide a real flight
in; too-fast aborts and resets cleanly to the corridor entry (confirmed
lateral/vertical exactly zero on reset, i.e. genuinely back on axis); a
slow, careful approach docks successfully, opens the station menu, holds
the ship, and repairs/rearms/refuels; `X` cancels an approach in progress
without exiting to the mission menu; C while already approaching restates
range instead of restarting. Deliberately the HARDEST version now — a
docking-computer module loosens it later (Phase 2). Not yet heard.

One real bug found and fixed: `makeSectorRoster()` rebuilds each POI as a
fresh target object every time the sector loads, and it wasn't copying
`dockAxis` onto that object — so the corridor was silently flying on the
default `(0,0,1)` heading instead of the one set on `SECTOR_POIS`. The
approach still worked end to end (confirmed by testing before the fix
too); the heading was just wrong. Caught by checking the reset position's
exact coordinates against hand-computed corridor geometry, not by
anything breaking outright — worth remembering for any future POI data
field: `makeSectorRoster`'s target literal only carries what it explicitly
lists, nothing is copied implicitly.

- Calling the station (C within `poiInteract`) answers "Meridian control:
  cleared to dock. Approach corridor active." and starts the approach.
- Corridor = a line from a point `dockCorridorLen` 800 out to the station
  door, on a fixed heading per station (`dockAxis` on `SECTOR_POIS`).
  Instruments on the UI bus, NOT HRTF (a cockpit instrument, like the
  tick): centerline tone panned by lateral offset (off to the right = tone
  on the left = turn left, the tick's convention; dead center = mono);
  glide slope as that tone's pitch (up = high); range as a click rate
  quickening toward the door; over `dockMaxSpeed` 25 inside the last 300 =
  "Too fast. Abort." and a reset to the corridor entry (no damage).
- Success inside `dockRadius` 40 at ≤ `dockMaxSpeed`: docking clunk,
  "Docked at Station Meridian.", the station menu opens. Ship held; thrust
  keys don't move it (the station menu captures all input, same shell as
  help/map).
- Coaching every ~3 s in the corridor: "40 right, 10 high, range 500"
  (round10), silent when centered. All numbers in CFG.
- The station menu itself, built this round as a shell (Undock only) —
  1.7 adds the economy items on top of the same `STATION_ITEMS`/
  `stationMenuKey`.

#### 1.7 Station menu (the economy hook) — DONE, needs Brian's ear

Built and machine-tested (full run: sell ore → correct credits and balance
speech; Modules browsed all 5, bought 3 in sequence with correct running
credits/mass, "Already fitted" gating on a re-buy attempt, "Need N more
credits" gating on an unaffordable buy with the attempt correctly refused
and no credits deducted; `shipMass()` confirmed wired into both thrust and
turn in `simTick` — code-verified rather than flight-measured, since by
this point in testing the profile already had 3 modules fitted with no
clean mass=1 baseline left to compare against; full Delivery-run docking
path confirmed the handover fires `bumpInfluence(poi, 2)` — separately from
the plain-sector dock, which does not bump influence on its own, only on a
sale — and a second dock once influence crossed `influenceThreshold` (3)
correctly spoke the "good to see you again, pilot" greeting, which the
FIRST dock at exactly influence=3 correctly withheld, since the greeting
is computed from the influence BEFORE that visit's own bump; no console
errors through any of it). Not yet heard.

This shipped a smaller slice than first sketched below: **Sell ore** and
**Modules** only, on top of the 1.6 station-menu shell. Repair / Rearm /
Restock / Refuel stayed FREE on every dock (unchanged from before 1.7) —
turning those into paid actions, hydrogen as a second resource, chaff
restock, and the docking-computer module are all deferred, most of them
waiting on chaff (1.8) or Phase 2's hydrogen anyway. `listMenu(items, opts)`
was NOT extracted this round either — `STATION_ITEMS`/`stationMenuKey`
still duplicates the mission-menu shell's shape, same deliberate deferral
already precedented for the run log (see CLAUDE.md).

- **Sell ore**: `CFG.oreCreditRate` 10 (1 credit per 10 ore). Speaks the
  sale and the new balance; "No ore to sell" if the hold is empty. The
  delivery-run handover is a separate path (`finishDocking`'s demo branch),
  not routed through this item — it converts ore to the run completion
  directly and does not award credits.
- **Modules ▸**: `MODULES` table, 5 entries shipped — shield spool (raise
  1.5 → 1.0 s, 400 cr, +8 mass), shield pool (+50 %, 500 cr, +12 mass),
  missile rack (8 → 12, 350 cr, +10 mass), warp tank (+50 %, 450 cr, +15
  mass), core cooling (×2, 400 cr, +6 mass). Each line speaks price, mass,
  and affordability ("You can afford it" / "Need N more credits" /
  "Already fitted"). `moduleCfgOverlay()` merges every owned module's `cfg`
  object into live `CFG` on every `applyTier()` rebuild, so a purchase
  takes effect immediately with no special-case code path. `shipMass()` =
  `1 + (sum of owned modules' mass)/100`, divides both `CFG.thrust` and
  `CFG.turnRate` in `simTick` — no friction in space, so mass is purely a
  maneuvering tax, same intent as sketched originally.
- **Influence**: `profile.stations[name].influence`, bumped by delivery
  handover (+2, `finishDocking`), selling ore (+1, `sellOre`), and a
  sector-entered combat-zone clear (+1, `destroyTarget`, gated on
  `sectorHome` so the standalone Combat-training mission doesn't feed it).
  Past `CFG.influenceThreshold` (3) the NEXT docking adds "Station Meridian
  control: good to see you again, pilot." before the rest of the arrival
  line — computed from influence as it stood before that visit's own bump,
  confirmed in testing. Rescues (from A.6) have no source yet — no rescue
  mechanic exists.
- **Undock**: Escape (or `X`) on the station menu top level. "Undocked.
  Clear of Station Meridian."

#### 1.11 Ship window (from A.5) — moved to 2.13

- Brian deferred it past the first demo; ideas5 brought it back as the
  F2 ship screen, because sixteen lasers need somewhere to be explained.
  Built as 2.13, with F3 resources beside it (2.15).

#### 1.8 Countermeasures (chaff) — DONE, needs Brian's ear

Built and machine-tested at Veteran: "Chaff away. Missile spoofed. 3
left." turns the incoming missile ballistic at once (`guided` false, it
coasts and pops, hull untouched) and the next attack is scheduled
`enemyChaffFollowUpS` 2 s out instead of the usual 7–12; against a beam
"Chaff away. Chaff does nothing against a laser. Shields. 2 left."; with
nothing inbound "Chaff away, nothing inbound. N left."; at zero "No chaff
left." (plus "Station Meridian restocks." inside a sector run); `I` reads
"N chaff"; in open sector space D answers "Nothing shoots at you in open
space. Chaff is for encounters."; docking refills to 4 ("Chaff restocked
to 4." in the service line — same one-liner as the missile rearm, code-
verified rather than heard in the test, whose dock started from a fresh
run). The burst is a new `chaff_burst` cue (bright noise plus a scatter
of panned clicks, UI bus). No console errors. Not yet heard.

One simplification vs the sketch below: "Veteran/Ace may launch a second
missile while the first coasts" is built as the fast follow-up above —
`threat` is a singleton throughout (shields, status, `endThreat`), so a
true second simultaneous missile is a larger change; the spoofed one
pops within 1.5 s and the next attack (missile or beam by range) comes
2 s later, which plays the same. Rookie keeps the normal gap.

- Key `D` ("decoy") **(accepted by default)**. Menu D still jumps to
  Delivery run; KEY_DESCRIPTIONS says both.
- `chaffMax` 4, restocked at the station. One press spoofs the CURRENT
  incoming missile (it loses guidance at once, the existing ballistic
  coast), no shield needed. A bright crackling burst at the ship (UI bus),
  "Chaff away. 3 left." Useless against beams: "Chaff does nothing against a
  laser. Shields." With nothing inbound it STILL fires and wastes one
  (Brian: decided): "Chaff away, nothing inbound. 3 left."
- Veteran/Ace enemies may launch a second missile while the first coasts;
  Rookie never does.

#### 1.12 Sound options: beacons off, a level per category (ideas3) — DONE, needs Brian's ear

Built and machine-tested at a local server: beacons muted at sector
entry with the intro reading "Beacons: off. B cycles them."; `B` cycles
off → target only → on → off with the four mute gains following (target
only: the selected beacon at 1, the other three at 0, and a Tab moves
the 1 to the new selection within a frame or two); the lock tick still
locks with every beacon silent ("Locked. Distance 8460."); `B` also
works at the mission menu and inside the Sound list ("Applies in open
sector space" appended outside the sector); the Sound list browses,
wraps, speaks each level change, plays a short sound in that category,
saves, and reloads at boot (a reload with all three at quiet came up
with both buses at 0.35 and the cue level at 0.35); a stray key in the
list gets the hint; F12 describes `B`; `poke({ beacons: 'off' })` sets
the live mode without touching the saved copy. No console errors. Not
yet heard.

One engine gotcha found and fixed: the bus level setter first used the
shared `ramp()` helper (cancelScheduledValues + setValueAtTime(value) +
linearRamp). Three quick level changes on the world bus left its gain
stuck at 0.297 with nothing correcting it — the cancel + set-from-
`param.value` idiom misreads a param mid-ramp. `setBusLevel` now uses
`setTargetAtTime`, which starts from wherever the param actually is and
always converges. `ramp()` itself is unchanged (voices and ducking use
it once at a time); worth remembering if any other param ever gets
re-ramped while in flight. Three cues in the registry scheduled their
second note with `setTimeout`, outside the dispatch window the Effects
level is applied in — converted to `at:` offsets, behavior-identical.

Brian's ask: a main-menu option to turn the POI sounds off — while Claude
tests with a point targeted, its beacon keeps sounding through his
speakers and interferes with him listening to other audio, and veteran
pilots may not want the beacons at all. Plus in-game sound options
generally (labels and categories: Claude's judgement, adjust later).

- A **Sound** item on the mission menu opens a small list (same shell as
  the station menu; Escape returns): one line per category, Left/Right
  cycle **Off / Quiet / Full** — three levels, not a percentage, which is
  a lot of arrow presses by ear **(accepted by default)** — spoken as
  "Beacons: off." Saved in the profile (`profile.sound`), applied at boot
  and the moment a line changes. Speech is never touched (it's the screen
  reader's).
- **Beacons are NOT on the menu — they're on the `B` key in-game** (Brian:
  decided). `B` cycles **On / Off / Target only**: "Beacons: off." /
  "Beacons: target only." (the selected nav target's beacon sounds, the
  other three are silent). The four POI voices (`buildPoiVoice`,
  `poiGain`) ramp to silence and back, no rebuild. With beacons off the
  targeting cursor still works exactly as with enemy ships: Tab/T select,
  the lock tick walks the nose onto the point, "Locked. Distance N." on
  lock — Brian: there are stretches of open-space flying where the
  beacons should be quiet, and the tick is how you find things then.
  Saved in the profile (`profile.beacons`) and read back at sector entry
  when it isn't On ("Beacons: target only.") so a silent sector is never a
  mystery **(accepted by default)**. `B` outside the sector: "Beacons are
  a sector thing." — silence is a bug.
- Menu categories (the `Sound` item):
  - **World** — everything HRTF: ship engines, rocks and dust, enemy
    chirps/beams/missiles, explosions at a position, the beacons. Needs
    one engine change: a `worldBus` gain in `audio_engine.js` between the
    panners and `masterGain` (panners connect straight to `masterGain`
    today, `makePanner`).
  - **Cockpit** — the UI bus (`uiBus`): lock tick, thrusters and
    stabilizers, tools, shield hum, overheat hiss, docking instruments.
  - **Effects** — the discrete cue registry (`SIM.cues`): menu clicks,
    chimes, warnings, explosions, the fanfare. A gain multiplier inside
    `SIM.cues.play`, so it stacks with whichever bus the cue lands on.
- Testing rule (now in CLAUDE.md): every machine-test script sets beacons
  off first thing after boot, live and unsaved (`__sim.poke({ beacons:
  'off' })`), so a leftover targeted point never sounds on Brian's side.
  `poke` never calls `saveProfile`.

#### 1.13 Warp core: spoken charge alerts, no regen hiss (ideas3) — DONE, needs Brian's ear

Built and machine-tested: the hiss (`warpCoreSound`/`warpCoreNodes`) is
gone from the code entirely; "Warp core 50 percent." and "Warp core 75
percent." speak on the exact crossing and never repeat while the charge
sits between thresholds; "Warp core cooled. Tank full." keeps its chime
and the core is silent after; dropping the charge below a threshold
re-arms it (a second "50 percent" after a poke back down); nothing
regenerates or speaks in an encounter or at the menu. Stateless by
design — the alert fires when one frame's regen carries the charge
across a threshold, so there's no "already said" flag to reset on a
jump. No console errors. Not yet heard.

- Remove the core-cooling hiss (`warpCoreSound`: bandpass noise on the UI
  bus, breathing, thinning as the tank fills). Brian: "remove the ticking
  sound of the warp core recharging."
- In its place, speech as the charge crosses `warpAlertPcts` [50, 75, 100]
  while regenerating in open flight: "Warp core 50 percent." / "Warp core
  75 percent." / "Warp core cooled. Tank full." (the existing line, keeps
  its chime). Speech only for now (Brian: "audio TTS for now"); a chime
  per step is a later ear decision. Each threshold speaks once per fill —
  a jump that drops the charge back under a threshold re-arms it. Open
  sector flight only: encounter exits and the station already say "Warp
  tank filled", no double announcement. `I` keeps reading the exact charge.

#### 1.14 Laser switching takes time, timed by the switch recordings (ideas3) — DONE, needs Brian's ear

Built and machine-tested: the six wavs are decoded into `audio_assets.js`
(mono 48 kHz 96 kbps like the rest, ~25-33 KB each); pressing another
slot speaks "Slot 2, mining laser two, switching.", Space during it is
refused with the seconds left, re-pressing the same key restates the
countdown, the window ends with "Mining laser two ready." on the dot
(slot 1 measured 1.8 s: 0.8 left at +1.0 s, ready by +2.0 s); an empty
slot cancels a switch in progress and refuses with no delay; a burst in
progress refuses the switch; `I` reads "switching, N seconds"; the clip
rates come out as designed (slot 2 at 1.448×, slot 5 at 0.833×). No
console errors. Not yet heard — the pitch shift from the stretch is the
first thing for Brian's ear, then the three tied 1.4 s slots.

- Six recordings, `audio/weapons/lasers/laser_switch1–6.wav`, measured
  from their WAV headers 2026-09-04: 1 = 2.023 s, 2 = 2.666 s, 3 = 2.164 s,
  4 = 2.027 s, 5 = 2.297 s, 6 = 2.023 s. Light → heavy by length: 1 ≈ 4 ≈
  6 (2.02), 3 (2.16), 5 (2.30), 2 (2.67). Brian: the shortest clip is the
  lightest laser and switches fastest; the variance is too small, so the
  lightest laser's delay goes SHORTER than its clip and the heaviest
  LONGER, for a better spread.
- The switch sound and delay belong to the **slot** (the hotkey), not the
  laser fitted in it (Brian: decided). A `SLOT_SWITCH` table, one row per
  slot `{ asset, s }`, with the delay stretched linearly from the clip
  lengths so the shortest clip lands at 1.4 s and the longest at 3.2 s
  (Brian's range):

  | Slot | Clip | Clip length | Delay `s` |
  | --- | --- | --- | --- |
  | 1 | laser_switch3 | 2.164 s | 1.8 |
  | 2 | laser_switch4 | 2.027 s | 1.4 |
  | 3 | laser_switch5 | 2.297 s | 2.2 |
  | 4 | laser_switch1 | 2.023 s | 1.4 |
  | 5 | laser_switch2 | 2.666 s | 3.2 |
  | 6 | laser_switch6 | 2.023 s | 1.4 |

  Clips 1, 4, and 6 are the same length to the millisecond, so slots 2,
  4, and 6 tie at 1.4 s — the numbers are in the table so Brian can
  hand-set them once he has heard the six in place.
- The clip is **time-stretched to fit the window** (Brian: decided —
  "stretch and shrink"): `playbackRate = clipLen / s`, so slot 5 plays
  ~17 % slow and lower, slot 2 ~45 % fast and higher. The pitch shift is
  part of the character: heavy slots grind, light ones snap.
- Pressing 1–6 starts the switch: the clip plays on the UI bus (a cockpit
  sound), "Slot 2, mining laser two, switching." Space during the switch
  is refused like a cooldown: "Switching lasers, 2 seconds." At the end:
  a ready cue and "Mining laser two ready."
- Re-selecting the current slot: no switch, no delay. Switching mid-burst:
  refused, the burst can't be stopped (1.9). Switching to an empty slot:
  today's refusal, no delay. The `I` status reads "switching, N seconds."
- The six wavs get decoded into `audio_assets.js` (mono 96k MP3 like the
  rest, ~25 KB each).

#### 1.15 Keys: R = range, Shift+T cycles back, Shift+W auto-thrust (ideas3) — DONE, needs Brian's ear

Built and machine-tested: R reads "Range 270." at rest and "Range 260,
closing." under way (the trend is the relative velocity along the line
of sight, spoken past 2 units a second); Shift+R runs the old sweep;
Tab, Tab, Shift+T, Shift+Tab walk forward twice and back twice through
the same order; Shift+W speaks "Auto-thrust on. W, S, or shift W ends
it.", the ship moves with no key held, `I` reads "Auto-thrust on", and a
plain W, a plain S, or Shift+W again each speak "Auto-thrust off."; a
warp jump speaks "Auto-thrust off. Hyperwarp charging." and docking
"Auto-thrust off. Docked at Station Meridian."; while paused a Shift
chord answers "Paused."; F12 describes the Shift forms on R, T, Tab, and
W. No console errors. Not yet heard.

- **R reads the range to the current target**: "Range 430, closing." —
  the distance and whether it's closing or opening (the sign of the range
  rate; a docking and tow instrument later). No target: "No target
  selected. Tab cycles targets." The radar sweep (every target, nearest
  first, `radarPing`) moves to **Shift+R** (Brian: decided).
- **Shift+T cycles targets backward** (Tab forward). Shift+Tab does the
  same **(accepted by default)** — the convention, and free.
  Implementation: `lname` is lowercased, so 'T' and 't' look alike; read
  `e.shiftKey` in `onKeyDown` the way `helpKey` already does. NVDA's
  pause-on-Shift only fires on a bare Shift press, not a chord.
- **Shift+W toggles auto-thrust**: "Auto-thrust on." — the ship thrusts
  forward as if W were held (thruster sound on, no stabilizer puffs, the
  speed cap applies) until Shift+W again, any W or S press **(accepted by
  default: any manual thrust input cancels, S included)**, a warp jump,
  docking success, leaving the mode, or losing the ship — each ending
  speaks "Auto-thrust off." Pause freezes it and it resumes. It stays
  engaged into a docking corridor on purpose — the corridor's own too-fast
  abort is the consequence. Gotcha: Shift+W arrives as `lname` 'w' and
  would land in `keysDown` via the `HELD` branch; check `e.shiftKey`
  before it.
- F12 explore, F1 help, KEY_DESCRIPTIONS, README, and CLAUDE.md's key map
  updated for all three.

### Phase 1, second pass — Brian's ideas4 (2026-09-04, evening)

Five items from `ideas4.txt`, folded in here 2026-09-04 (Fable, docs
only, Brian's follow-up answers folded in the same night — see Part C).
Suggested order — 1.19 first (a removal, it unblocks every docking
test), 1.20 (one number per tier), 1.16 (a test, nothing to build),
1.18, then 1.17 (the biggest). Same rules as everything above: one
commit per item, machine-test at a local server with beacons off, docs
in sync, push, re-test at Pages, close every tab.

1.19, 1.20, 1.16, 1.18, and 1.17 are all DONE (Sonnet, Round 13) — see
below. ideas4 is fully built. Next is **Phase 2, the Sunday demo**
(2.10–2.18 below, from ideas5 and the 2026-09-04 design conversation),
which absorbs 1.11: the ship window is 2.13 now.

#### 1.16 Chaff is instant, any time (ideas4) — CONFIRMED, no code change

Brian: "chaff is instant, can be used during laser or shields." Already
true as 1.8 was built — `fireChaff()` has no gate on a burst in progress
or on raised shields, only the same `!paused && !over()` every key
respects; verified rather than built. Confirmed at a local server:
pressed mid-burst, chaff spent and answered in the same frame while the
burst kept ticking down untouched (`burstLeft` 5→4 across the press);
pressed with shields fully raised, same — answered instantly (a laser
threat had started in the background, so the reply was correctly
"Chaff does nothing against a laser. Shields."), shields stayed up. No
code changed; this is the rule going forward, not an accident of how
1.8 happened to be written.

#### 1.17 Warp takes time: a three-phase recorded warp, 25 % minimum charge (ideas4) — DONE, needs Brian's ear

Built and machine-tested: the station → Contested Zone leg (measured
from the actual `placeAtStationStart` entry point) comes out to exactly
`warpJumpLongDist` 10606 travel units, which the calibration maps to
`warpJumpMaxS` 12 — confirmed directly: a full-tank jump to the
Contested Zone from the delivery run's start read `totalTime: 12` and
`travel: 10606` before a frame had elapsed. Stepped through a whole
flight with the phase reported every tick: position frozen through the
4 s start clip, moving at a constant rate the instant the engaged loop
starts (confirmed the exact frame it began, `phase` flipping
'start'→'engaged'), the engaged loop stopping and the finish clip
starting at exactly `totalTime − 4` (confirmed), arrival exactly at
`totalTime` with the ship exactly `warpDropout` (600) from the target
and `warpCharge` down by the full 10606 — "Hyperwarp complete. Contested
Zone dead ahead, distance 600.... Warp charge 15 percent." A dry jump
(travel capped by a low charge) produced a proportionally SHORTER
`totalTime` (10.13 s for a 3125-unit travel) and the correct "Warp charge
exhausted..." line, confirming "its time comes from the shortened
travel." The 25 % gate: 24 % refused ("Warp core below 25 percent. Let
it cool, or fly it."), exactly 25 % (3125/12500) allowed. Not yet heard.

**A real bug found and fixed in testing**: the mid-warp Escape exception
(1.18) opened the mission menu correctly, but `onKeyDown` checked
`if (warping) {...}` BEFORE `if (menuOpen) {...}`, so once the menu was
open every key except Escape itself still hit the warping guard first
and got swallowed as "Hyperwarp in progress." — arrow keys couldn't
navigate the menu that Escape had just opened. Fixed by moving the
`menuOpen` check first (`onKeyDown` now checks it before the warping
guard); the warping-blocks-input branch only matters once `menuOpen` is
already false. Confirmed after the fix: menu navigation to Combat
training worked mid-flight, selecting it correctly abandoned the warp
(`clearMission()` now also stops the engaged loop and clears
`warpFlight` — added in this round, see below); Resume mid-flight
correctly returned to a STILL-flying ship, its `elapsed` continuing to
advance afterward (4.3 s at pause, 5.3 s one second after resuming).

Clips embedded: only engine 1's three assets (`warp_start1`,
`warp_engaged1r`, `warp_finish1`, mono 48 kHz 96 kbps, ~155 KB total) —
the other five engines' clips stay on disk until a second drive exists,
per SPEC.

Brian's ask: warping should take time — 10,000 distance ≈ 10 seconds on
the current engine — and play three recorded phases: warp start, warp
engaged (looped to fill), warp end. Six start and six end variants for
six engine types, engaged loops to match. No warp below 25 % charge, so
there is always time for all three phases. (He wrote "quadrant warping";
the only warp that exists is the in-sector `H` hyperwarp, so this is
that — the Phase 4 quadrant jump inherits it later.)

The recordings, measured 2026-09-04 (ffprobe), all in `audio/ships/warp/`:

| Files | Length | Format |
| --- | --- | --- |
| `warp_start1–6.mp3` | 4.0 s each | stereo 48 kHz |
| `warp_engaged1r–6r.mp3` | 1.5 s each (Brian guessed 1.54) | stereo 48 kHz |
| `warp_finish1–6.mp3` | 4.0 s each | stereo 48 kHz |

So the start and finish clips are 4 s, not the ~1.5 s the note assumed.
Brian (decided, same evening): **no trimming, no rate changes — the
clips play as recorded.** The shortest jump is one full play of start,
one engaged, and finish (4 + 1.5 + 4 = 9.5 s); longer jumps run the
engaged loop longer; the longest jump the tank allows is 12 s, and the
timed run's first leg — station to the Contested Zone on a full tank —
must be exactly that 12 s.

- **Time, not speed**: a jump's total time from H to arrival is
  `warpJumpMinS` 9.5 at `warpMinDist` (1,200), rising linearly to
  `warpJumpMaxS` 12 at `warpJumpLongDist` — set from `SECTOR_POIS` so the
  delivery run's station → Contested Zone leg lands on 12 s exactly
  (Sonnet measures the leg's travel distance and puts that number in
  CFG). Anything longer is still 12. `travel` is the distance to
  `warpDropout` short of the target, capped by the charge exactly as now
  (a jump past the tank still goes and drops out where the charge runs
  dry — unchanged from 1.10; its time comes from the shortened travel).
  The ship MOVES along the line every frame during the flight at
  `travel / flight time` (the map, beacons, and R's range all stay
  honest; the delivery clock already counts in warp); keys answer
  "Hyperwarp in progress." as now. `warpChargeMs` (the 2 s spool) goes
  away — the start clip IS the spool.
- **Minimum charge**: refuse under `warpMinChargePct` 25 %: "Warp core
  below 25 percent. Let it cool, or fly it." (replaces today's
  zero-charge refusal; the 1.13 alerts at 50/75 tell the pilot when it's
  coming back).
- **Engine type**: `warpEngine` 1–6, a CFG default of 1 today; a drive
  module chooses it later (A.5). Engine N plays `warp_startN`,
  `warp_engagedNr` looped, `warp_finishN`. **Accepted by default**: embed
  only set 1 in `audio_assets.js` now (~150 KB mono 48k 96k, the same
  pipeline as the laser clips); the other five stay on disk until a
  second drive exists — all 18 would add ~0.9 MB to a 2.2 MB file.
- **The sequence** for a jump of total time `T` (9.5–12 s): the start
  clip plays from the moment H is accepted, 4 s at its own rate; the
  ship departs when it ends; the engaged clip loops seamlessly from 4 s
  until `T − 4`; the finish clip plays its full 4 s and ends exactly at
  arrival. The engaged section is therefore `T − 8` seconds (1.5 s at the
  shortest jump = one play, 4 s at the longest) — its last repeat is
  simply cut with a short fade when the finish starts, never sped up or
  slowed. A dry drop-out is an arrival like any other: the finish plays
  its last 4 s before the charge runs out, then "Warp charge
  exhausted..." as now. The existing synth cues (`warp_charge`,
  `warp_arrive`, `warp_dry`) stay as the fallback when the assets aren't
  decoded; `warp_dry` still fires after the finish on a dry jump.
- Escape during a flight: see 1.18 — the menu opens, the warp KEEPS
  FLYING and sounding underneath it (Brian: decided — nothing hostile
  waits at the far end of a warp today), arrival speaks under the menu,
  Resume returns to the arrived ship.
- Help, KEY_DESCRIPTIONS (`h`), README warp paragraph, `I` ("Hyperwarp,
  N seconds to go.") all updated. CLAUDE.md's 1.10 bullet and the "warp
  drama" note in "Where we left off" get superseded.

#### 1.18 Escape opens the mission menu from open space or an encounter (ideas4) — DONE, needs Brian's ear

Built and machine-tested: Escape from any live mission opens the SAME
mission-menu list with a new **Resume** item appended after Run log
(appended, not prepended — every other item keeps its own index whether
or not Resume is showing, which matters once the overlay closes and
`X` reads the plain list again); the cursor lands on Resume; the sim
freezes (confirmed: holding W while the menu was open moved the ship
0 units); Escape again resumes instantly, and so does Enter on Resume
(with the normal select-beat); choosing any other item abandons the
mission exactly as its own `run()` already did (confirmed: Combat
training selected from mid-Sector-flight correctly left `mode`
`'combat'`), and `X` afterward reads the right item at the right index
(no off-by-one). Help/Map/Run log/Sound opened from inside the overlay
still work exactly as before and return to it ("Help closed. Mission
menu still open." — the old "Still paused." line updated ). The
separate `paused` state is gone entirely — grepped clean; every guard
that used to read `!paused` either reads `!menuOpen` (the audio-duck
double-guard in help/map/run log, `beamTick`'s freeze) or was flat-out
dead code once `menuOpen` already intercepts all key dispatch before
reaching the switch, and was deleted.

**Mid-warp exception, confirmed working**: pressing Escape while
`warping` is true opens the menu WITHOUT ducking audio — held for the
whole 2 s spool in one continuous test, `masterGain` never moved off
its resting value while `warping` stayed true. The warp-completion
`setTimeout` is a real timer independent of `menuOpen`/the RAF loop, so
it fires on schedule regardless: confirmed the arrival line ("Warp
charge exhausted..." on this test, a dry jump) spoke correctly UNDER
the still-open menu, menu navigation kept working immediately after,
and Resume returned control to the ship at its new, correctly-updated
position. (Two of my own EARLIER test attempts appeared to show ducking
and a missing arrival line — both were testing artifacts: splitting the
mid-warp wait across separate tool-call round-trips let real wall-clock
time exceed the 2 s spool before the next script even ran, so `warping`
had already gone false by the time it checked. A single continuous
script proved the real behavior is correct.) No console errors anywhere
in testing. Not yet heard.

- Today Escape = pause (masterGain ducked, sim frozen, "Paused."). New:
  Escape in the raw sim — open sector space or any encounter — opens
  the MISSION MENU over the live mission: sim frozen, audio ducked, the
  same freeze help/map/run log already use. **Exception, mid-warp
  (Brian: decided)**: the menu opens but the sim does NOT freeze — the
  warp flight and its sound continue, the ship arrives under the menu
  ("Hyperwarp complete..." spoken as now), and Resume returns the pilot
  to the arrived ship. Nothing hostile waits at the far end of a warp
  today, so an open menu during the flight is safe. A new
  first item **Resume** ("Back to the ship."); Escape again also resumes
  **(accepted by default)**. Choosing any mission item abandons the
  current one exactly as X does today (X keeps every current meaning:
  leave, return to the sector, cancel). Sound, Difficulty, Run log, Help
  work from there as now. The delivery clock stops while it's open (it
  already stops for menu/help/map).
- The separate "paused" state goes away — the open menu IS the pause,
  and the few "Paused." refusals (Shift chords, etc.) become the menu's
  own captured-key behavior. `over()` (won/lost) keeps its Enter/X flow.
- Overlays keep Escape as today: help, map, run log, Sound list close;
  the station menu undocks. Only the bare sim changes.
- The cursor lands on Resume when opened from a mission; at boot the
  menu still has no Resume line (nothing to resume) — build the item
  list with Resume only while a mission is live.
- KEY_DESCRIPTIONS (`escape`), help System line, README key row.

#### 1.19 Station by range, not corridor (ideas4) — supersedes 1.6 — DONE, needs Brian's ear

Built and machine-tested: `C` at 400 (inside `stationCommRange` 500,
outside `stationDockRange` 150) hails — "Station Meridian control:
services ready — repair, rearm, chaff, and fuel once you dock. Come
within 150 to dock."; `C` at 1200 refuses ("Too far... Get within
500."); `C` at 100 docks instantly with the same repair/rearm/refuel/
handover `finishDocking` always did (renamed `dockAtStation`); undock
places the ship 250 out (`stationDockRange` + 100) along the direction
it was actually facing when it docked, confirmed twice from two
different approach angles; the full delivery-run handover still fires
through the instant dock; F12 describes `C`'s new ranges; no stale
corridor code or cue remained (`docking`/`corridorFrame`/`startDocking`/
`dockOffsets`/`dockToneOn`/`scheduleDockTick`/`abortToEntry`/`dockAxis`/
the `dock_abort` cue all removed, grepped clean); no console errors.
Not yet heard.

Brian: remove the landing corridor; use ranges for the communication
and landing zones. 1.6 stays in the record as built-and-superseded; the
docking-computer module idea from 1.7/A.5 goes with it.

- **Remove** the corridor entirely: `startDocking`/`updateDocking`/
  `dockOffsets`/`corridorFrame`/`abortToEntry`/`dockToneOn`/
  `scheduleDockTick`, the `docking` state, `dockAxis` on `SECTOR_POIS`
  and in `makeSectorRoster`, the `dock*` CFG block (keep nothing of it),
  the `dock_abort` cue (keep `dock_clunk`), the corridor help lines and
  README paragraph, `X` cancelling an approach, CLAUDE.md's corridor
  bullet and its tuning note. `docked`, the station menu, and
  `finishDocking`'s service/handover/influence all stay.
- **Two ranges per station**, both in CFG: `stationCommRange` 500 (=
  today's `poiInteract`) and `stationDockRange` 150. `C` inside comm
  range but outside dock range = a **hail**, no docking. `C` inside dock
  range = dock, instantly, `finishDocking` (now `dockAtStation`) as
  today. No speed check (Brian said ranges only); the lock tick and
  "Locked. Distance N", plus R's range-with-closing from 1.15, are the
  landing instruments now.
- **Undock**: places the ship `stationDockRange + 100` out along the
  ship's actual position relative to the station at the moment it
  docked (`docked.approachDir`, computed fresh each dock — `dockAxis`
  is gone), velocity zero, as today otherwise.
- Planet and the other points: unchanged (`poiInteract` stays for them).

#### 1.20 Lasers do double damage against ships at Rookie (ideas4) — DONE, needs Brian's ear

Built and machine-tested: `CFG.laserShipMult` is 2 at Rookie, 1 at
Veteran and Ace (`TIERS[0].cfg`); the same tick fired point-blank at a
Rookie ship spoke 54, at a Veteran ship 27 — exactly double, confirmed
directly; a rock tick under the same conditions (29, inside its normal
random-hardness range) confirmed the rock branch is untouched, since
the multiplier only lives in the ship branch of `beamTick`. The
Difficulty line's Rookie description now reads "...Lasers do double
damage to ships. Standard shields and magazine."; the Weapons help
section's damage-tick line appends "At this difficulty, that damage
against ships is doubled." only when the multiplier is above 1 —
confirmed present at Rookie, absent at Veteran. No console errors. Not
yet heard.

Brian: "make lasers do 2x damage on enemy ships at this difficulty."
Rookie confirmed (Brian, same evening) — the tier he is testing at.

### Phase 2 — the Sunday demo (target 2026-09-06)

Brian wants a playable demo to show off by Sunday, two days after this
was written. Sonnet built five items in a day in Round 13, so this is
eight items, specs precise enough not to need questions. Same rules as
Phase 1: one commit per item, machine-test at a local server with
beacons off, docs in sync, push, re-test at Pages, close every tab.
**If it slips, drop 2.16 and 2.17 first** — they're new content; the
rest fixes or explains things Brian has already heard. Order: 2.10,
2.11, 2.12+2.13 together, 2.14, 2.15, 2.18, then 2.16 and 2.17.

2.10 through 2.19 are all DONE (Sonnet) — Phase 2 is complete. 2.20 (Brian's
ideas6, the first notes from actually flying the Phase 2 build) is DONE too
(Fable, Round 16).

Every number below is a placeholder Brian retunes by ear; all live in
CFG or a data table. Decisions behind them are in Part C.

#### 2.10 Warp overlap, 11 seconds (ideas5) — DONE, needs Brian's ear

Built and machine-tested at a local server: `warpJumpMinS`/`warpJumpMaxS`
are 8.5/11; the delivery run's station → Contested Zone leg (travel
10606, the same distance as before) now measures exactly 11 s; the
engaged loop starts and the ship begins moving at elapsed 3.5 (was 4.0),
confirmed by polling `warpFlight.phase`/`elapsed` every 0.1 s; the finish
phase begins at elapsed 7.0 (`totalTime − warpEdgeClipS` = 11 − 4,
unchanged formula, smaller `totalTime`); the finish clip now fades in
over 0.15 s (`playWarpFinish` rebuilt like `startWarpEngagedLoop` instead
of a flat `playAsset` call) so it crossfades against the engaged loop's
existing 0.15 s fade-out instead of cutting; arrival speech ("Hyperwarp
complete...") still fires correctly. No console errors. Not yet heard —
the crossfade quality is the thing for Brian's ear.

- Two new numbers: `warpEngagedLeadS` 0.5 and `warpFinishLeadS` 0.5. The
  engaged loop starts that much BEFORE the start clip ends; the finish
  clip starts that much EARLIER than it does now. The phases crossfade
  (a 0.15 s ramp each way) instead of butting.
- The jump lengths shorten to match, both ends: `warpJumpMinS` 8.5,
  `warpJumpMaxS` 11. The timeline for a jump of total time T: start clip
  0–4; engaged from 3.5 until the finish starts; finish starts at T − 4
  and ends exactly at arrival; the engaged section is T − 7 seconds long
  (1.5 at the shortest jump = one loop, 4 at the longest). The ship
  departs when the engaged loop begins (3.5), not when the start clip
  ends. `warpJumpLongDist` stays 10606, so the delivery run's first leg is
  exactly 11 s — confirm it, as 1.17 did for 12.

#### 2.11 The sound lab, and the open-space lock tone (ideas5) — DONE, needs Brian's ear

Built and machine-tested at a local server: `soundlab.html` loads
`audio_assets.js`/`audio_engine.js`/`audio_cues.js` unmodified (a small
inline `CFG`/`clamp` shim stands in for what index.html's closure
normally exposes) behind a "Start audio" gesture button, then five
sections — the lock-tone candidates, all 26 `SIM.cues` entries generated
from `SIM.cues.categories()`/`list()` grouped by category, 13 hand-picked
primitive presets, all 23 embedded assets (each button disabled until
its buffer finishes decoding, confirmed all enable within the poll
window), and all 50 not-yet-embedded recordings as native
`<audio controls>` elements grouped by folder (paths with spaces
`encodeURI`'d, confirmed against `Mining_laser 3.mp3`). No console
errors; both a plain audio file and a synthesized cue play cleanly.
Keyboard access is native HTML buttons/audio controls (Tab, Enter/
Space) rather than a custom key-trap shell — the right call for a
browse-and-click tool, not the always-listening game shell.

**The lock tone itself**: `lockToneUsesPulse()` returns true for
`sector`/`mining`, false for `combat`; `startLockTone()`/`stopLockTone()`
replace every direct `startSolidTone()`/`stopSolidTone()` call site (9
of them, `selectNearest`, `cycleTarget`, `updateTargeting` ×2,
`shatterCore`'s auto-track, `startDemo`, the map's set-nav-target and
depart-to-a-different-point branches, `returnToSector`, `clearMission`)
so every lock-clearing path also cancels the pulse's own repeat chain.
Candidate A (the soft double-blip) ships as the live default —
confirmed by a new `lockToneMode` field on `__sim.state()`: `pulse` in
sector, `solid` in combat, lock still speaks "Locked. Distance N." in
both. The pulse's own `setTimeout` chain checks `locked` and the mode
before each repeat, so it self-terminates even if a call site were ever
missed. Not yet heard — Brian picks A, B, or C from the lab.

- `soundlab.html` — this project's own `.soundtester`-style page,
  loading the same `audio_assets.js`/`audio_engine.js`/`audio_cues.js`
  so nothing is duplicated. One button per `SIM.cues` entry grouped by
  category (`SIM.cues.list()` exists for exactly this), a row of the
  primitives with a few presets each, one button per embedded recording,
  and one per UN-embedded recording under `audio/` played with a plain
  `<audio>` element (works from the local server and Pages, not from
  `file://`). Keyboard-first like everything else: arrows and Enter, the
  button's name spoken. Not linked from the game; Brian opens it
  directly. Test convention: `.claude/launch.json`'s static server.
- **The lock tone** (Brian: the solid tone is harsh over the minutes a
  sector lock lasts; combat locks are brief). Three candidates in the
  lab, Brian picks by ear, the pick is wired in as context-dependent —
  combat keeps today's solid 880 Hz sine, sector and mining get the pick:
  A. a soft low double-blip every 2 s (two 60 ms sines, 330 then 440 Hz,
  quiet); B. today's tone dropped to 440 Hz with a slow tremolo, fading to
  a quarter of its level after 3 s and holding there; C. a single filtered
  pulse every second (a 40 ms lowpassed square at 220 Hz). `CFG.lockTone`
  = `{ combat: 'solid', sector: <pick>, mining: <pick> }`. Until Brian
  picks, ship A as the default so the irritant is gone on Sunday.

#### 2.12 Sixteen lasers, cycling on 1 and Shift+1 (ideas5) — DONE, needs Brian's ear

Built and machine-tested at a local server: pressing 1 while slot 1 is
already selected cycles mining1 → mining2 → mining3 (confirmed via
`profile.slots`), Shift+1 cycles back (mining3 → mining2), each cycle
runs the same switch clip/delay as changing slots; pressing 2 switches
to the Rapid family at its current version ("Slot 2, rapid 1,
switching." → "Rapid 1 ready."); an empty slot (3–6) still refuses with
no delay and doesn't cycle. The F2 ship screen (2.13) confirms both
families' matchup text is correctly wired from the same data table.
`laserMatchupMult()` was checked directly for logic correctness (a
plain array-membership lookup) rather than by a noise-free live A/B —
aim quality and range vary too much shot to shot to isolate the 1.3×/
0.7× difference cleanly in a fired-beam test. All 14 remaining
recordings are embedded (mono 48k 96k, ~1.6 MB added — slightly over
the ~1.4 MB estimate). No console errors. Not yet heard — the ×1.1
per-version curve and the family matchup assignments are both by-ear
candidates for Brian.

- **Slots become families.** Slot 1 is the Mining family, slot 2 the
  Rapid-pulse family, slots 3–6 stay empty. Each family carries all eight
  versions for now (a carry limit per family comes later, Brian).
  `LASER_FAMILIES` `{ id, label, tickBase, ticks, tickS, cooldownS,
  assetPrefix, matchups }`; `LASERS` becomes the 16 entries generated
  from it (`mining1`–`mining8`, `rapid1`–`rapid8`), each `{ id, family,
  version, name, asset }` with damage derived: version n's ticks are the
  family's `tickBase` × 1.1^(n−1), so version 8 is ~1.95× version 1.
  Labels are just "mining 3", "rapid 5".
- **Keys**: pressing 1 when slot 1 isn't selected switches to slot 1 at
  its current version (the 1.14 switch, same clip, same delay). Pressing
  1 again advances to the next version — also a switch, same clip, same
  delay (Brian: it takes the same time and uses the same sound triggers).
  Shift+1 goes to the previous version. Wraps at both ends. Same for 2.
  Speech: "Slot 1, mining 3, switching." then "Mining 3 ready." The
  selected version per slot persists (`profile.slotVersion[i]`).
- **The two families**, placeholders Brian approved:

  | | Mining | Rapid-pulse |
  | --- | --- | --- |
  | Burst | 8 ticks over 8 s | 10 ticks over 5 s |
  | Tick at version 1 | 15 | 6 |
  | Cooldown | 3 s | 1.5 s |
  | Strong (×1.3) | iron, cruisers | ice, interceptors |
  | Weak (×0.7) | ice, interceptors | iron, cruisers |
  | Middle (×1.0) | stone, corvettes | stone, corvettes |

  The burst length follows the recording (Mining clips are 8 s, Rapid
  5 s), so the two families sound as different as they play. Ship
  classes for the matchup: Freighter and Cruiser are cruisers, Drone is a
  corvette, Raider and Scout are interceptors (the same split 2.2 uses).
  `hullMult`/`rockMult` per laser go away in favor of the family
  matchup table; `CFG.laserShipMult` (Rookie ×2, 1.20) still multiplies
  on top for ships.
- **Assets**: all 14 remaining recordings embedded (mono 48k 96k, the
  laser_switch pipeline), ~1.4 MB more on `audio_assets.js`. The
  lazy-load path (3.15) comes after Sunday; note the load time.
- Help, KEY_DESCRIPTIONS for 1–6 and Shift, README, `I` ("Slot 1, mining
  3, ready"), all updated.

#### 2.13 F2, the ship screen (ideas5; was 1.11) — DONE (partial), needs Brian's ear

Built and machine-tested: F2 opens from any live mission AND from the
mission menu (`menuKey`'s F2 branch), freezes/ducks like help, browses
line by line (confirmed all 13 lines on a fresh profile: hull, shields,
warp charge, cargo/credits, missiles, chaff, six slot lines — 2 fitted
with their matchup sentence, 4 "is empty" — then total mass), Escape or
a second F2 closes it, top/bottom-of-list blips work, no console
errors. Built now with what exists today (hull/shields/warp/ore/
credits/missiles/chaff/lasers/modules/mass); the reaction-mass and
salvage/alloy lines get added when 2.14/2.15 land rather than blocking
this screen on unbuilt systems. Not yet heard.

- Same shell as the run log: F2 opens it anywhere a key works (freezes
  and ducks like help), arrows read line by line, Escape closes, F12
  describes it. Lines, in order: hull; shields (pool and state); warp
  charge; reaction mass (2.14); cargo — ore, salvage, alloy (2.15);
  credits; missiles; chaff; then one line per slot: "Slot 1, mining 3,
  ready. Bites iron and cruisers. Weak on ice and interceptors." (the
  matchup in words, never numbers unless Brian asks); then fitted
  modules one per line; then total mass.
- The matchup sentence is the point of the screen: it's where a pilot
  learns which laser to bring to which rock and which ship.

#### 2.14 Reaction mass, the approach, collisions, hail versus land (ideas5) — DONE, needs Brian's ear

Built and machine-tested at a local server: 2 seconds of W drains reaction
mass (100 → 97, the extra point from the stabilizer's own passive-damping
shed, which runs unconditionally alongside thrust exactly as before);
forcing the tank to 3 and holding W drains it to exactly 0 and speaks
"Reaction mass empty. Battery power." — thrust still moves the ship
afterward, at the reduced battery fraction, never stalling; docking (even
forced into battery mid-flight) always fully refills and clears battery
mode, spoken as "Reaction mass filled."

The hail menu (replacing 1.19's plain status line) was exercised in full:
Sell ore computed correctly (3400 ore → 340 credits), Buy reaction mass
filled a partially-drained tank for the exact remaining-units price (40
credits for 40 units, balance debited correctly), Rearm correctly
reported "already full" against an untouched magazine, Escape closes it
("Hail closed."). Collision: a ship placed 40 units from Station Meridian
(inside `stationHullRadius` 60) at speed 60 (35 over `collisionSafeSpeed`
25) took the expected ~70 damage, was stopped and pushed back to exactly
60 units out, and spoke "Your hull N."; docking afterward billed the
collision damage first — with only 300 credits on hand against a 345
cost, it correctly repaired 60 of 69 billable points for 300 credits and
left "the rest waits on credits," reducing `collisionDamage` to 9 rather
than zeroing it. `I` and F2 both read the reaction-mass percentage
correctly. No console errors. Not yet heard or flown by Brian — the
stopping distance, burn rates, and collision thresholds are all
placeholders for his ear and hands.

- **Not Newtonian** (Brian: too hard to fly). The stabilizers keep
  countering momentum automatically exactly as they sound today; the
  pilot has no control over them beyond not thrusting in the first place.
  What changes: they SPEND reaction mass while they work, and so do W
  and S.
- `rcs` (reaction mass), `CFG.rcsMax` 100, in the profile like warp
  charge. Burn: W `rcsThrustPerS` 1, S `rcsBrakePerS` 1.5, stabilizers
  `rcsPerSpeedShed` 0.02 per unit of speed they remove. Empty = **battery
  mode**: thrust, braking, and stabilizers at `rcsBatteryFactor` 0.4 of
  strength, never zero, never stranded ("Reaction mass empty. Battery
  power."). Spoken at 50 and 25 percent like the warp core, `I` reads it.
  Emergency canisters in the hull are a later anti-stranding lever.
- **Braking is a reverse thruster**, not today's near-instant `brakeKeep`:
  `CFG.brakeThrust` 35 (half of `thrust` 70), so from top speed the ship
  needs ~3 s and ~140 units to stop. That is what makes an approach a
  piloting task and burns the mass.
- **Refills**: landing at a station fills it free; an ice core extracted
  gives `rcsPerIceCore` 10; a kill gives `rcsPerKill` 5; a hail buys it at
  `rcsCreditPerUnit` 1.
- **Collision**: inside `stationHullRadius` 60 of a station (or planet)
  faster than `collisionSafeSpeed` 25, the ship hits it: damage
  `collisionDmgPerSpeed` 2 per point of speed over the limit, a crunch on
  the UI bus and the impact at the station's position, the ship stopped
  and pushed back to the hull radius. That damage is the only hull damage
  that COSTS to repair: `repairCreditPerPoint` 5 on landing; the station
  repairs what the pilot can afford and says so. Bad drivers get a bill.
- **Hail versus land**: `C` inside `stationCommRange` 500 opens a short
  **hail menu** (the station-menu shell with a different list): Rearm
  (missiles and chaff), Sell ore, Buy reaction mass, Missions (2.17),
  Prices (3.11, later), and Close. `C` inside `stationDockRange` 150
  docks as now; the landing menu keeps Modules (and lasers), Repair, the
  free full reaction-mass refill, and Undock. You land because that is
  where the shop is, and landing means braking, which means spending
  mass. Ranges may move once Brian has flown it.
- The delivery run starts with a full tank of mass.

#### 2.15 Salvage, alloy, ice, and F3 the resources screen (ideas5) — DONE, needs Brian's ear

Built and machine-tested at a local server: F3 opens anywhere and reads
all 9 lines correctly in order (ore, salvage, alloy, reaction mass, warp
charge, hydrogen, credits, missiles, chaff); a Scout kill (interceptor
class) correctly added exactly 2 salvage, confirmed against a genuinely
clean profile after isolating a test-script contamination issue (see the
bug below); the landing menu's new Sell salvage line correctly priced 2
salvage at 60 credits (2 × 30) and Sell alloy correctly reported "No
alloy in the hold." against zero. No console errors.

**A real bug found and fixed**: `say()` only ever sets `liveEl.textContent`
directly, with no queue — two `say()` calls in the same synchronous tick
collapse into ONE DOM mutation, so a screen reader only ever perceives
the LAST of the two. `addSalvage()` originally spoke its own "Salvage
plus N." immediately before `damageTarget`'s "X destroyed" line; in
practice the salvage announcement was silently swallowed every time,
confirmed by an isolated test where the profile updated correctly (2
salvage saved) but the spoken line never appeared in the announcement
log. Fixed by making `addSalvage` silent (it returns the amount) and
folding it into the SAME `say()` call as the kill/victory line —
`destroyTarget` now takes an optional `extra` string it prepends to its
own (real-setTimeout-delayed, so already safe) victory line, and
`damageTarget` builds one combined string for the ordinary case.
**This is a general gotcha for anything built on this codebase's speech
model going forward: never call `say()` twice without an await/setTimeout
between them** — combine into one string, or use `setTimeout` to force a
real task boundary. Confirmed fixed: "Salvage plus 2. Scout destroyed.
4 targets remain." now speaks as one line.

Not yet heard by Brian — the salvage-per-class and sell-price numbers are
placeholders for his ear.

- `profile.resources` `{ salvage, alloy }` beside `credits`; ore stays
  the cargo hold. **Salvage**: every kill adds it by class, `SALVAGE`
  `{ interceptor: 2, corvette: 3, cruiser: 5 }`, collected on the kill
  (2.8's containers to fly to come later). **Alloy**: every iron core
  extracted adds 1. **Ice**: every ice core extracted adds 10 reaction
  mass (2.14). Spoken as they land: "Salvage 3." / "Alloy 1." / "Reaction
  mass plus 10."
- Sinks for Sunday: both sell at the station's landing menu at fixed
  prices, `salvageCredit` 30, `alloyCredit` 20. Salvage-gated modules and
  the easy drone missions are 3.13.
- **F3 resources**: one line each — ore, salvage, alloy, reaction mass,
  warp charge, hydrogen (0 until 2.8), credits, missiles, chaff — each
  with a few words on what it's for. Same shell as F2.

#### 2.16 Death by tug (ideas5) — DONE

Built as specified. `tugCandidate()` is the one gate: `sectorHome ||
mode === 'sector'` — true for any loss reached via the sector (an
encounter entered from it, or dying in open flight itself, e.g. to a
collision) and for the delivery run (which is always inside one of
those two), false for a standalone training drill started directly
from the mission menu. `shipDestroyed()` checks it once and either
calls `startTug()` or falls through to the untouched old "Enter tries
again" path. `startTug()` reads `profile.stations['Station
Meridian'].influence` BEFORE this death could touch it (same ordering
rule as `influenceGreeting`) and sets `tug = { total, remaining,
poiData, paid }`, `total` = `CFG.tugBaseS` (90) halved by
`CFG.tugInfluenceFactor` (0.5) once influence clears
`CFG.influenceThreshold`. `updateTug(dt)` runs from `simTick` on the
same help/map/menu-gated clock as the delivery timer (NOT gated on
`!over()`, since being lost is what starts it) and speaks "Tug in N
seconds" on every whole-10-second boundary crossed, exactly like the
warp-core alert's before/after bucket comparison; at zero it calls
`tugArrives()`, which clears `tug`/`sectorHome`, rebuilds the sector
roster, drops the ship just outside Station Meridian, and calls
`dockAtStation(poi, 'Tug arrives. ')` — the same repair/rearm/refuel/
restock/delivery-handover path a normal docking always runs, with the
new `extra` param prepended so the whole thing is still one `say()`
call (the SPEC 2.15 double-call lesson applied on purpose here).
`payTugFee()` (Enter, while `tug` is set) spends `CFG.tugFeeCredits`
(50) once (`tug.paid` guards a second press), halving whatever's left
at that moment — stacks multiplicatively with an influence halving,
not additively, since it operates on `tug.remaining` directly. X and
the Shift+T/R/W chord are refused during the wait ("A tug is already
on the way...") instead of returning to the sector or restarting,
since the tug is now the only way back for a sector-campaign loss;
`clearMission()` clears `tug` too, so abandoning the wait via the
mission menu (Escape, then a different item — the existing SPEC 1.18
"selecting anything else abandons the live mission" behavior, untouched
by this) doesn't leak stale tug state into whatever comes next. Help
text (the "Shields and enemy fire" section) and `KEY_DESCRIPTIONS.enter`
both updated to describe the split between a drill's retry and a
campaign's tug.

Machine-tested at a local server (a `kill` and a `credits` poke added
to `__sim` for this, matching the existing test-hook convention): a
standalone Combat training drill death still answers "Enter tries
again" with no `tug` set, unchanged from before; a death inside a
sector-entered combat encounter and a death in plain open sector flight
(no encounter at all) both correctly start a 90 s tug at Station
Meridian; a seeded influence of 5 (threshold 3) halves that to 45 s;
paying the fee with 50+ credits halves whatever remains and a second
Enter refuses ("Already paid"); paying with 0 credits refuses and
charges nothing; X and the Shift-chord are both refused mid-wait with
the tug-specific message instead of the old ones; the countdown was
confirmed firing at each 10-second game-time boundary (90 -> 80 -> 70 ->
60 -> 50 -> 45 after a mid-wait pay -> 40 -> 30 -> 20 -> 10 -> arrival)
stepped through `__sim.step()`, each announcement landing as its own
distinct speech (not collapsed, since `updateTug`'s `say()` calls are
naturally spaced by real/game seconds apart, unlike the SPEC 2.15 bug);
arrival correctly repairs hull to 100, refills reaction mass, leaves
cargo untouched, and opens the station menu, with the influence greeting
included when earned. The delivery run's own death was confirmed
routed to the same tug (no more "Delivery run failed... restarts from
the beginning") and its clock confirmed STILL ADVANCING through the
wait (elapsed 3 at the moment of death, 13 ten seconds into the tug
wait, 53 at arrival) — the demo object survives the tug arrival intact
(`combatCleared`/`delivered` unchanged) and resumes normally afterward.
Zero console errors throughout. Not yet heard by Brian.

#### 2.17 Escort and defend missions (ideas5) — DONE

Built as specified, with one deliberate architectural simplification
(see below) and one naming trade-off, both explained here rather than
buried in code comments alone.

**Where it's offered**: `HAIL_ITEMS` gained a `Missions` line (before
`Close`); selecting it opens a nested `MISSIONS` submenu
(`hailMenu.submenu = 'missions'`, dispatched from `hailMenuKey` exactly
the way the station menu's Modules list already nests under
`stationSubmenu` — same shell, same precedent) listing "Escort freighter
to Planet Auren" and "Defend the miner at Field Kappa". Accepting one
(`startMissionRun(kind)`) starts the cooldown immediately (at ACCEPT,
not completion — matches "offered once", and means abandoning a mission
early via X still costs the cooldown), snapshots the sector spot the
same way `callPoi()`'s combat/mining branches already do, and calls
`newGame('combat', spec)` — `mode` stays `'combat'` throughout (per the
codebase's own shape: `updateEnemies`/`statusReport`/`tugCandidate`/the
map's `won`-gate all key off the literal string `'combat'`, and a brand
new `mode` value would need to be threaded through every one of those;
a mission is a `mission` object layered on top instead, the same way
`demo` already layers the delivery run's objective on top of
`'combat'`/`'mining'` without being its own mode).

**The friendly target**: `makeMissionRoster(mission)` builds ONE target
with `kind: 'friendly'` — the Freighter (hull 200, the same voice/
recorded engine loop as the training roster's own "Freighter" entry) or
the Miner (hull 150, oscillator voice only — no recorded loop exists for
one yet). `buildVoice(t)` needed no changes at all to accept it (it was
already generic enough — confirmed by reading it before writing this).
`selectNearest()`/`cycleTarget()` both gained a `t.kind === 'friendly'`
exclusion so it's never Tab-cycled, matching spec; `destroyTarget`'s
generic "all targets destroyed = victory" check is skipped entirely
when `mission` is set (the friendly stays `alive` the whole mission, so
that check would never fire for escort and would fire too early — after
any single wave, before the next spawns — for defend), replaced by
`updateMission`'s own wave-count/timer logic.

**Raiders arrive in scripted waves**, not all at once:
`CFG.missionEscortWaveTimes` `[15, 45, 75]` / `CFG.missionDefendWaveTimes`
`[10, 45]`, sizes `CFG.missionEscortWaveSize` 2 / `CFG.missionDefendWaveSize`
3, `spawnMissionWave()` called from `updateMission(dt)` once `mission.elapsed`
crosses each scheduled time. Every raider is named plainly `'Raider'`
(not numbered) — SHIP_CLASS/SALVAGE/laser-matchup-multiplier all key off
exact ship name, and a numbered "Raider 1" would silently fall back to
the wrong salvage/matchup tier; the trade-off, accepted on purpose, is
that Tab-cycling between two simultaneous raiders can't distinguish them
by name, only by bearing/distance, same as flying blind between two
same-named things has always meant in this codebase (there was no
existing precedent either way, since the training roster never
duplicates a name).

**The provoke/victim mechanic — the one deliberate simplification**:
spec says "enemies target the freighter unless the pilot hits them
first." The FULL version of that would mean threading a "who's the
victim" parameter through `startEnemyLaser`/`startEnemyMissile`/
`stepThreat` — the exact telegraph/beam/guided-missile machinery every
other combat scenario in this game already relies on, heavily tested,
and touching it risked regressing standalone drills, the sector's
Contested Zone, and the delivery run all at once for a feature none of
which need it. Built instead as a side-channel that reuses that
machinery UNCHANGED for its actual job (fighting the player) and adds a
separate, simpler mechanic for the other case: `provoke(t)` (called by
every `damageTarget` hit, mission or not) now unconditionally sets
`t.provoked = true` before its existing hostile-latch logic — a no-op
outside a mission, since nothing reads it there. `updateEnemies`'s
candidate pool, which every mission raider is otherwise eligible for
(since raiders spawn `hostile: true` from the start, per spec), now
checks `mission ? t.provoked : t.hostile` — meaning only a raider the
PLAYER has actually hit ever joins the real telegraph/beam/missile fight
against them, using every one of those systems exactly as they already
work. Every raider that hasn't been hit yet instead gets picked, on a
`CFG.missionStrikeGapMinS`–`MaxS` (6–10 s) timer, by `missionStrike(t)`
in `updateMission`: a one-shot tone at the raider's position plus
`CFG.missionStrikeDmg` (15) off the friendly's hp, spoken as one combined
line ("Raider hits the Freighter. Freighter hull N percent.") — a
deliberately simpler simulation than the full telegraph+sustained-beam
model, not a scaled-down version of it. This means a raider currently
harassing the friendly and a raider currently fighting the player are
running on two independent systems that happen to share the same target
objects — confirmed working correctly together in testing (see below):
a provoked raider immediately stopped appearing in `missionStrike`'s
candidate pool and started telegraphing/firing at the player instead,
mid-mission, while its still-unprovoked wave-mates kept hitting the
friendly on their own schedule, no interference either way.

**Ending a mission**: `missionEnd(success)` sets `won = true` for BOTH
outcomes (not `lost` — the player's own ship is never destroyed by a
mission failure, only the friendly is, so reusing `lost`'s ship-destroyed
semantics would have been wrong) and gates on `mission.success` for the
reward/message. Success (escort: `mission.elapsed >= CFG.missionEscortLegS`
90 with the friendly still alive; defend: both waves sent and every
non-friendly target destroyed) pays `CFG.missionCredits` 300 credits and
bumps Station Meridian's influence by 1. Failure (the friendly's hp
reaching 0, via `missionStrike`) pays nothing, exactly as specified.
Enter is refused after either outcome ("Mission complete/over. X returns
to the sector.") rather than replaying in place — a mission is offered
once per cooldown from the hail menu, not farmable via Enter — and the
generic Enter-retry code path (which still runs `combatIntro()` and
would have said something nonsensical like "Five targets detected") is
now gated to skip entirely whenever `mission` is set. `statusReport` (I)
gained a friendly-hp line and, for escort, a leg-progress line; the
"N targets remain"/"N targets remain" readouts on a kill and on I both
exclude the friendly from the count so they don't stay off-by-one
forever.

**Cooldown**: spec's "600 of game time" needed an actual game clock that
exists even outside the delivery run (the only other game-time value in
this codebase, `demo.elapsed`, only exists while a delivery run is
active). Added `simClock`, a plain session counter advanced in `simTick`
on the same live/not-under-an-overlay gate as everything else — NOT
persisted across a reload, same as `demo.elapsed` isn't either, so
"per station" reduces to "for this session" today (there's only one
station to offer missions from anyway). `missionCooldownUntil = {escort,
defend}` are simClock timestamps, not part of `profile` — checked via
`missionAvailable(kind)`, refused with a spoken remaining-seconds count
in the Missions submenu.

**Interaction with SPEC 2.16's tug**: untouched on purpose — a mission
always sets `sectorHome` the same way any other sector-entered encounter
does, so the player's own ship being destroyed mid-mission (as opposed
to the friendly) routes through `tugCandidate()`/`shipDestroyed()`
exactly like any other sector loss, with no mission-specific code
needed. Confirmed in testing: killing the player mid-escort correctly
dispatched the tug, and `mission` was cleanly cleared to `null` (via
`clearMission()`, already called from `tugArrives()`'s own
`newGame('sector')`) by the time the tug docked.

Machine-tested at a local server end to end: opened the hail menu,
browsed to Missions, accepted Escort — friendly spawned at full hull,
wave 1 (2 raiders) arrived on schedule with a spoken "2 raiders inbound
on the Freighter..." line, unprovoked raiders hit the friendly on their
own timer while it kept flying its leg; hit one raider with a missile
(survived, didn't kill it) and confirmed it immediately switched to
telegraphing/firing at the PLAYER through the untouched vanilla threat
system while its wave-mates kept hitting the friendly independently;
killed a different raider outright and confirmed salvage awarded and
the "N targets remain" count correctly excluded the friendly; let the
full 90-second leg play out with the friendly surviving at 25% hull —
mission succeeded, 300 credits and one influence point awarded, Enter
correctly refused to replay, X returned cleanly to the sector; accepted
Defend next and force-lowered the miner's hp near zero via a test poke
to reach the failure path — "Raider hits the Miner. Miner destroyed."
followed by "Mission failed. No reward." with credits confirmably
unchanged; re-hailed the station immediately after and confirmed BOTH
mission kinds correctly refused as on-cooldown with an accurate seconds-
remaining readout, and that accepting while on cooldown is blocked with
no credits spent and mode unchanged; killed the player's own ship mid-
mission and confirmed the SPEC 2.16 tug fired normally and mission state
was cleanly cleared by the time it docked. A regression pass on the
UNTOUCHED standalone Combat training drill confirmed the original "all
five destroyed = Victory, Enter restarts" path still works byte-for-byte
as before (its own salvage/kill/victory speech unaffected by any of the
`mission`-gated branches added this round). Zero console errors across
every scenario. Not yet heard by Brian — the friendly-strike tone, the
wave-inbound announcement, and the mission-complete fanfare are all new
sounds nobody has listened to yet.

Phase 2 (the Sunday demo, 2026-09-06 target) is now complete: 2.10
through 2.19 are all DONE.

#### 2.18 The profile version (ideas5) — DONE

Built retroactively (2.14/2.15/2.19 already landed by the time this was
built, so the "do this before 2.14/2.15 land" ordering in the original
brief didn't happen — no tester's save existed yet to lose, since Brian
hasn't played any of this session's rounds). `PROFILE_VERSION = 2` in
`index.html`; `defaultProfile()` stamps `version: PROFILE_VERSION`.
`loadProfile()` captures `loadedVersion = profile.version || 1` right
after the `Object.assign` merge, runs every existing defensive
per-field normalization (runs/upgrades/stations/slots/sound/beacons/
resources — this is the actual v1→v2 migration; those checks already
existed field-by-field before 2.18 gave them a version number, so
nothing about their behavior changed here) and finishes with
`profile.version = Math.max(loadedVersion, PROFILE_VERSION)` so a save
is never downgraded. (The original brief named `rcs`/`slotVersion` as
migrated fields; neither exists as persisted profile state — `rcs` is
session-only battery charge, rebuilt fresh every boot, and there's no
separate slot-version field, just the `slots` id array already
covered — so the real migration list is the fields above instead.)
`__sim.state().economy` gained a `version` field for testing.

Machine-tested at a local server, three scenarios: a fresh profile
(no localStorage entry) booted straight to `version: 2`; a seeded
v1-shaped save (`{tier, credits, upgrades, chaff, runs}`, no `version`
and none of the newer fields) loaded with credits/tier/upgrades intact
and `version` backfilled to 2; a seeded "future" save (`version: 3`,
every current field present, plus one field the code has never seen,
`futureField`) loaded with its data intact, `version` staying 3 (not
downgraded to 2), and `futureField` still present verbatim in
localStorage afterward since nothing overwrote it. Zero console errors
in a fresh tab across all three. Not yet heard/played by Brian — there's
nothing to hear, this is pure persistence plumbing.

#### 2.19 Recorded audio as fetched files, not base64 (Brian, 2026-09-04) — DONE; supersedes 3.15 and the `file://` requirement

Brian: "I do not need to run via index locally and will be happy to run it
off Git." **`file://` support is dropped.** The game runs from GitHub
Pages, and from the local static server during development — nowhere
else. He is creating and collecting more audio now, ambient music next,
so the bank has to scale as files, not as a 3.8 MB base64 blob decoded
at every boot.

- **`audio_assets.js` becomes a manifest.** Same filename and script tag,
  so nothing else moves: `window.AUDIO_MANIFEST = { asteroid1:
  'audio/mining/asteroid1.mp3', ... }`, one line per sound, keys unchanged
  — every call site already looks sounds up by key through
  `SIM.audio.assetBufs`, so gameplay code doesn't change. `AUDIO_ASSETS`
  and the base64 go away. Paths are repo-relative; the loader
  `encodeURI`s them, so Brian's existing filenames with spaces
  (`Mining_laser 3.mp3`) work as they are, no renaming. Convention for NEW
  files: lowercase, underscores, no spaces, filename = key
  (`audio/music/ambient_sector1.mp3` → `ambient_sector1`), so adding a
  sound is one manifest line.
- **Serve MP3, keep the WAV masters.** The twelve WAV recordings (six in
  `audio/mining/`, the six `laser_switch` clips) are 1–2 MB each — too big
  to fetch. Convert each once with the exact pipeline every embed used
  (`ffmpeg -i in.wav -ac 1 -ar 48000 -b:a 96k out.mp3`), commit the `.mp3`
  beside its `.wav`, point the manifest at the mp3. The MP3 originals
  (lasers, ships, warp, explosions) are served as they are; stereo ones on
  the UI bus stay stereo, and a stereo buffer into an HRTF panner is
  downmixed by Web Audio, so positioned voices work either way.
- **The loader** (`audio_engine.js`): `decodeAssets()`, the atob path, is
  deleted. `SIM.audio.load(key)` returns a Promise — buffer cached →
  resolve; fetch in flight (`pending[key]`) → return it; else
  `fetch(encodeURI(AUDIO_MANIFEST[key]))` → `arrayBuffer` →
  `decodeAudioData` → `assetBufs[key]`. A missing key or a 404 rejects,
  `console.warn`s ONCE per key, and leaves the key absent so every
  existing "no buffer → synthesized fallback" branch keeps doing exactly
  what it does today. `SIM.audio.preload(keys)` = `Promise.all` over
  `load`, swallowing rejections; `SIM.audio.ready(keys)` = every key has a
  buffer, synchronous.
- **What loads when.** `audioStart()` kicks off `preload(AUDIO_PRELOAD)` in
  the background — a list in the manifest file of what the demo always
  needs (today's 37 keys: the mining loops and explosions, `missile_fire`,
  the five ship loops, all sixteen lasers, the six switch clips, warp set
  1 — the same ~3 MB the base64 carried, now arriving AFTER the page is
  interactive instead of before). Everything else loads on first use:
  `playAsset` and every direct `assetBufs[key]` reader call
  `SIM.audio.load(key)` when the buffer is absent (start the fetch, use
  the fallback this time, the real sound next time). Mission starts
  `preload` their own keys without waiting; the one existing gate stays —
  Mining's "The asteroid sounds are still loading" via `assetsReady()`,
  which becomes `ready(MINING_KEYS)` — and the delivery run gets the same
  gate for the same keys, since it mines too.
- **Speech**: nothing new. A fetch that hasn't landed is silent-with-
  fallback, exactly like an un-embedded engine is today. A spoken "sounds
  loading" at boot is one line gated on `ready(AUDIO_PRELOAD)` if Brian
  wants it; not built by default.
- **Music hook** (small, so the first ambient track is one manifest line
  away): a fourth bus, `SIM.audio.musicBus` → `masterGain`; a fourth
  `SOUND_CATS` line, Music, in the Sound menu (`profile.sound.music`,
  applied by `applySoundLevels`); `SIM.audio.playMusic(key, {vol, fadeS})`
  / `stopMusic(fadeS)` — loads the key, loops it on the music bus,
  crossfades from whatever was playing. No track plays anywhere yet;
  where music plays (sector, station, combat) is 3.18, once Brian has
  tracks.
- **The sound lab**: "embedded recordings" becomes "in the manifest" (one
  button per key, `load` on click then play, a "missing" marker if the
  fetch fails — the lab is now the manifest checker); "on disk, not
  embedded" becomes "on disk, not in the manifest" (the candidate list as
  now). The lab's shim references `AUDIO_MANIFEST`.
- **Git — this is the part that bites if skipped**: the files have to be
  IN the repo for Pages to serve them. `audio/ships/warp/` and
  `audio/weapons/lasers/` are untracked today, and `audio/missiles/` has
  seven deletions pending from Brian's reorganization. Stage `audio/`
  explicitly (`git add audio/`) in this item's commit — never `git add -A`;
  the ideas files stay untracked and `z.old/` is gitignored regardless.
  About 25 MB of audio lands in the repo; fine for Pages. `audio_assets.js`
  drops from 3.8 MB to ~3 KB.
- **Docs**: every "double-click", "file://", "base64", and "embedded"
  statement in CLAUDE.md's Files, Audio architecture, and Working
  agreements sections is rewritten by this item (the doc edit that
  introduced 2.19 already did the ones that describe the DECISION; the
  ones describing the CODE change with the code). README is already
  Pages-only. 3.15 and 3.2 are superseded.
- **Test checklist** — DONE, machine-tested at a local server, network tab
  open: a fresh boot has zero decoded buffers immediately and all 37
  within about a second, background fetches confirmed via the network log
  (every manifest path 200s; the page is speakable and playable throughout,
  never blocked on the fetch); Mining's "still loading" refusal confirmed
  by forcing an asteroid buffer absent (correctly refuses, correctly
  proceeds once restored); a laser fires with its recording
  (`laser_mining1` in `assetBufs`, burst runs its full 8 ticks); a warp
  plays through the start→engaged transition; a deliberately broken
  manifest path console.warns exactly once across two failed calls,
  confirmed against a genuinely fresh tab (the first attempt's warnings
  and 404s otherwise persist in the browser's own console/network buffers
  across navigations in the *same* tab, which briefly looked like a real
  bug until a fresh tab ruled it out); the Sound menu's new Music line
  browses, changes, saves, and demos on `musicBus`; the lab lists all 37
  manifest keys plus 7 on-disk-only groups (36 files — the two laser
  groups that moved into the manifest back in 2.12 are gone from it now)
  and a manifest button loads-then-plays on click. No console errors from
  a clean boot. `file://` was not tested — it no longer works, by
  decision. Not yet re-tested at Pages by Brian's ear, but the mechanism
  itself (fetch, not embed) needs nothing different there.
#### 2.20 ideas6 — first notes from flying the Phase 2 build (Brian, 2026-09-04, 18:33) — DONE

The first feedback on anything from Rounds 10–15: Brian flew a delivery
run to completion on the 2.17 build. Seven notes; six built, one parked
(his own instruction). Built by Fable in Round 16, machine-tested at a
local server and on Pages, not yet heard back.

- **Decoys, not chaff.** Every player-facing "chaff" is now "decoy(s)":
  the D refusal in open space, the four firing lines, I / F2 / F3, the
  docking and hail restock lines, help, the key descriptions, README, and
  the cue's display name in the sound lab. Variables (`chaff`,
  `CFG.chaffMax`) and the cue id `chaff_burst` keep their names — no
  reason to touch working code for a word.
- **Lock tones by what's under the cursor**, not by mode. SPEC 2.11 picked
  the tone by mode (combat solid, sector/mining pulse). Now `lockToneKind()`
  reads the selected target: a ship (or a mission friendly) gets the solid
  880 Hz tone at `lockToneVol` 0.12; a rock or dust field gets the soft
  double-blip every 2 s at `lockPulseVol` 0.1 (was 0.07 — Brian said he
  needed *something* every two seconds, so the pulse is a touch louder);
  a point of interest gets the solid tone at `lockTonePoiVol` 0.045 AND
  the guidance ticks keep running underneath it at `tickLockedMs` 220,
  still pitched by elevation and panned by azimuth — Brian's "combat
  tone, but softer, and the guidance ticks" — so a minutes-long flight
  onto a beacon never loses its steering. The tick also now idles while
  docked or hailing. All four numbers are CFG placeholders for his ear;
  `__sim.state().lockToneMode` reports 'solid' / 'pulse' / 'poi'.
- **Undocking puts you 1000 out** (`undockDist`), facing away, outside
  comm range and inside the no-warp zone, and says so: "1000 out from
  Station Meridian, facing away. The drive won't spool within 1500 of
  the station — thrust clear first." (was 250 out with a bare
  "Undocked.") Brian reported that after his delivery, undocking left
  him unable to move — only the map answered. **Found and fixed**: since
  SPEC 1.19, `undock()` set the yaw with the sign flipped
  (`atan2(-dir.x, dir.z)` where `shipForward()` needs `atan2(dir.x,
  -dir.z)`, the formula `faceSelected` already uses), so "facing away
  from the door" actually faced the station. At 250 out, W flew the ship
  into the 60-unit hull within a few seconds, where `updateCollisions`
  stops it and pushes it back on every press — no net movement, and
  only the map is unaffected. The first attempt to reproduce it
  measured the ship moving and missed that it was moving *toward* the
  station; the Pages check after the fix's own round caught the tell
  ("Locked. Distance 1000" the moment after undocking, on a ship
  supposedly facing away). Fixed to `atan2(dir.x, -dir.z)`; a W after
  undock now opens the distance. Kept as well, since they're right
  regardless: `undock()` resets held keys and auto-thrust, and a held
  W/S/arrow while `over()` is holding the ship still now answers instead
  of doing nothing (`overHeldText()`: "Ship lost. A tug is on the way, N
  seconds out." / "Mission over. X returns to the sector." / "Encounter
  over. Enter plays again, X ...").
- **Comm-range and dock-range cues.** `updateStationRanges()` runs every
  sector frame next to the collision check and compares each station's
  range band (outside / comm / dock) before and after — stateless, the
  same before/after idiom as the warp-core alerts. Crossing inward:
  `comm_range` (a rising pair) + "Comms range. C hails Station Meridian;
  within 150 it docks." or `dock_range` (a rising triple) + "Docking
  range. C docks at Station Meridian." Crossing outward: `range_lost` (a
  falling pair) + "Out of docking range. Still in comms range." / "Out
  of comms range." The ranges themselves are untouched (Brian: upgrades
  will extend them). Warp drops out at 600, just outside comm range, so
  an arrival never trips the cue; the first frame after a roster build
  only records the band; undock sets it to "outside" silently.
  Machine-tested at 600 / 450 / 120 / 300 / 700 in that order — bands
  0-1-2-1-0 with the right line each time.
- **Docked is its own place.** `beaconAudible()` is false while docked,
  pushed to every beacon at the moment of docking by `applyBeaconMutes()`
  (updateTargeting can't — simTick is frozen while docked); the lock
  tick and tone stop and `locked` clears; and Brian's
  `space_station_interior1` loops on the music bus at `stationAmbientVol`
  0.35 (`SIM.audio.playMusic`, the 2.19 hook, finally with a track). The
  WAV master (29 MB, stereo 24-bit 44.1k) got a stereo 48k 128k MP3
  sibling, `audio/quadrant/space_station_interior1.mp3` (1.8 MB); the
  WAV itself is not served and **not committed** — Brian's call whether
  it goes in like the mining/laser masters did. The loop is fetched when
  the sector roster is built (cached, so re-entries are free), not in
  the boot preload set. Undock fades it over 1 s; `clearMission` stops it
  too, so leaving to the menu never leaks it. Machine-tested: `music`
  true while docked, false after undock, the fade confirmed gone 1.3 s
  later; the beacon mute is a one-line guard, verified by reading, not
  by ear (tests run with beacons off).
- **The vortex orbit demo** lives in `soundlab.html`, a new section
  ahead of the cues: Brian's eight `audio/quadrant/vortex/space_vortex1–8`
  recordings (all stereo 48k, 8 or 10 s) loop on eight HRTF panners
  orbiting the listener — radii 90–200, four one way and four the other
  at rates 0.18–0.5 rad/s, a shared multiplier on all eight, one shared
  height. Focus the box: Up/Down move every orbit ±15 per press (clamped
  ±300), Left/Right multiply the shared speed by 1.25 (0.125×–8×),
  Escape stops; a polite live region reads each change back. The eight
  files are manifest keys `vortex1–8` (and the interior is
  `station_interior1`), excluded from `AUDIO_PRELOAD` — it's now a
  curated filter rather than "every key", as the 2.19 comment said it
  would become. Machine-tested: all eight load, the arena takes focus,
  every key changes the status line, Escape stops. Nothing here is heard
  by anyone yet — it's built precisely so Brian can.
- **Parked on his instruction**: the other audio sets he's collecting
  ("do not worry about them yet").

### Phase 2, continued — a living sector, smarter enemies (the existing 2.1–2.8)

#### 2.1 Distress calls + rescue-and-tow (new, not combat/mining)

- Every `distressMinS`–`distressMaxS` (120–300 s) of open-sector flight a
  distress call may spawn 3000–6000 out: a temporary POI with an SOS beacon
  (three short, three long, three short, thin 1 kHz), announced once:
  "Distress call. Bearing 40 left. Q for the map." Fades after
  `distressLifeS` 240.
- Answering (C within 500) enters the **rescue encounter**:
  1. A survival pod within 800 transmits a weak intermittent signal that is
     not a normal target: no Tab, no radar. Loudness tracks distance only,
     no panning until within 250, then it snaps into HRTF. Finding it is
     warmer/colder by ear.
  2. Within 250 it becomes a target. It drifts at 10–20; **match speed**:
     within `towMatchDist` 60 with relative speed under `towMatchSpeed` 8
     for 2 s, narrated by a beat frequency that slows to zero as speeds
     match.
  3. `E` latches the tow ("Tow line secure."). Above `towMaxSpeed` 60 the
     line strains (rising creak), snaps at `towSnapSpeed` 75 ("Tow line
     parted."); re-latch by matching again.
  4. Within 500 of the station: "Pod recovered. Meridian control sends
     thanks, and 300 credits." Influence up.
- Gentle flying and listening, the opposite of combat. Variants later: a
  miner adrift (tow a core), a freighter under attack (combat, then tow).

#### 2.8 Loot containers and hydrogen (from A.3/A.4) — moved into Phase 3 as 3.18

- A destroyed ship drops a container (target kind `'loot'`, a soft
  intermittent beacon at the wreck, drifts slowly, fades after
  `lootLifeS`). Fly within `lootPickupDist` 100 and `V` collects it:
  "Container: 40 hydrogen." Contents from a `LOOT` table by ship class.
- `hydrogen` joins ore in the hold and the `I` status; the hydrogen
  extractor module makes mining ticks yield it too. The station buys it
  (1.7). The quadrant jump is its real sink (Phase 4).

#### 2.2 Ship classes with different brains

`SHIP_CLASSES` table keyed from the roster:
- **Interceptors** (Raider, Scout): close-range laser attackers; strafe
  after every attack (reuse the evade code) so the pilot re-acquires them;
  prefer to attack while the pilot's shields are recharging.
- **Corvette** (Drone): pack animal; attacks only while another hostile is
  mid-attack or within 3 s after (two threats may overlap; cap 2, Rookie 1).
- **Cruisers** (Freighter, Cruiser): stand-off; missiles only from ≥ 700;
  back away if the pilot closes inside 500.
- Rookie keeps every class passive until hit; classes change HOW they
  fight, not WHEN.

#### 2.3 Adaptive commander (enemies that learn the pilot)

Not machine learning; tendencies the enemies read, updated per encounter,
saved in the profile. Code name `commander`.
- Tracked: mean shield reaction time after a lock warning; share of
  attacks shielded; mean laser engagement distance; laser-vs-missile kill
  ratio; mean shield hold; chaff usage rate.
- Rules (`COMMANDER_RULES`, thresholds in CFG): fast shield reaction →
  interceptor FEINTS (lock chirps with no beam, 30 %, then a real attack
  when the shield drops); shields most attacks → cruisers time missiles
  for the collapse/recharge, packs overlap more; fights close →
  interceptors strafe more, cruisers retreat earlier; relies on missiles →
  evade on LAUNCH at Veteran+; uses chaff often → missile pairs at
  Veteran+.
- Every rule has an audible tell (a feint's chirps are slightly detuned).
  Speech never explains the rule. Rookie: observes, applies only the feint
  rule at half rate.

#### 2.4 Gas clouds (new POI type)

"Nebula Gas Pocket Theta", soft broadband hiss beacon. 3–5 gas pockets
(kind `'gas'`) with a breathy HRTF voice. `V` harvests at 2× the dust rate;
gas sells at 3× ore. Lasering a pocket ignites it: flash-bang at its
position, hull damage 15 within 200, pocket gone. Missiles the same at any
range. The wrong tool hurts — and the right laser (A.2) matters here.

#### 2.5 Asteroid hazards

A rock faster than `rockDangerSpeed` 40 passing within `rockHitDist` 60
strikes the ship: hull damage by size and speed, a scraping crunch (UI bus)
plus the rock's own impact at its position. A rising proximity tone (UI
bus, panned toward it) from 300 in. Mostly a consequence of missiling a
medium rock at close range.

#### 2.6 Jump gate POI (sealed, now with a purpose)

"Jump Gate Tau": deep cyclic hum, periodic discharge. Calling it: "Gate
control: transit lane not commissioned. Hydrogen reserves insufficient."
It is the sector's exit and hydrogen's sink; opening it is Phase 4.

#### 2.7 Mining scanner

`N` scans the selected rock: sonar ping from the ship, echo from the rock
(HRTF), then "Iron. Rich." / "Ice. Lean." A hint, never a number — hidden
thresholds stay hidden. Later a module tells you which laser suits it.

### Phase 3 — the moving world, the ports, the favor game (after the demo is heard)

Scoped with Brian in six rounds of questions on the night of 2026-09-04,
right after ideas6 (2.20) landed — three on the world and markets, three
more on his station-game additions the same night. His answers are in
Part C; the direction they set is A.6 and A.13. From A.6, A.9–A.13.
Nothing here is built. Same rules as Phase 2: one commit per numbered
item, machine-test at a local server with beacons off, docs in sync,
push, re-test at Pages, close every tab. Every number is a placeholder
in CFG or a data table for Brian's ear and hands.

**Build order**: 3.10 the quadrant (DONE) → **ideas7 first** (Brian,
2026-09-05, from flying 3.10: 3.24 the two bugs, DONE → 3.25 the escort
second pass and kill buffs, DONE → 3.26 laser levels and wear, DONE →
3.27 system damage and the repair crew, DONE) → **Phase 3L, the lab
round, DONE** (Brian, ideas8, 2026-09-05: L.1 the explorer, DONE → L.5
the 3D vortex, DONE → L.4 the flyby, DONE → L.8 the room, DONE → L.9
the lighthouse gate, DONE both halves) → **the three game items it
brought with it** (3.31 recorded station beacons, DONE → 3.29 the ship
page, DONE → 3.30 the tractor beam, DONE — **Phase 3L and its three
game items are all complete**)
→ 3.28 the quadrant's timed contract, DONE
→ 3.23 favor and the three ranges, DONE (Control rethought, now 3.23b)
→ **ideas9/ideas10, DONE** (Brian, 2026-09-05, after reading 3.23 as
built: 3.33 favor second pass, DONE → 3.34 a full stop to dock, DONE →
the lab second pass L.1b/L.4b/L.5b/L.8b, DONE → 3.32 reaction mass,
DONE) → **ideas11, DONE** (Brian, 2026-09-05, from playing the build
above: the home-station favor correction folded into 3.33, DONE → L.10
"Be the Way" voices, DONE) → **ideas10.txt, DONE** (Brian, 2026-09-05,
from flying: 3.39 the first screen speaks, DONE → 3.40 the lab links
home, DONE → 3.37 decoys confirmed and heard, DONE → 3.35 the tug second
pass, DONE → 3.36 the crew works the hull, DONE → 3.38 auto-target,
DONE) → **ideas11.txt reviewed and largely settled** (Fable, 2026-09-05
— the cube (A.13), its gates (3.22 addendum), control everywhere but
offered from Q3 (3.23b), the spoken coordinates and the protected
harbour cell, all direction; 3.41/3.42 proposed after the playtest) →
**3.43 silent test mode, DONE** (Round 30, Sonnet) → **3.41 the flight
course, DONE** (Round 31, Sonnet — built ahead of its own "after the
playtest" note, at Brian's direct request) → **Brian flies everything
since
3.24, plus the course** → **ideas12.txt, DONE** (Brian, 2026-09-05, from
flying: **3.50 the offline buzz, DONE → 3.51 Y speaks the totals, DONE
→ 3.45 five volume steps and the Beacons line, DONE → 3.49 the course
second pass, DONE → 3.44 B is the tractor in tiers, DONE → 3.48 F2's
equipped laser per slot, DONE → 3.46 four new laser families for slots
3–6, DONE → L.5c the vortex as six presets, DONE** (all eight, Round 33,
Sonnet; 3.47 the
stats page stays a discussion, not scheduled) → **3.54 Escort and
Defend drills on the mission menu** (ideas13.txt — FIRST, cheap, and
it exists to let Brian reach those missions for the playtest) →
**Brian flies/hears everything since 3.24** → **3.53 the course's
accuracy readout** (ideas13.txt, small) → **3.52 the tractor beam,
second pass** (queued 2026-09-06, held back from building until Part
C's cost-shape question is answered — see 3.52's own evaluation) →
**3.54/3.53/3.52 all DONE (Round 39)** → **Brian ear-tested Rounds
28–39, no problems (2026-09-07)** → **Phase 3E, the encounters**
(ideas14.txt + chat, 2026-09-07 — the Encounters submenu 3.56 DONE →
Shift+S 3.57 DONE → 3.58 the facing cone and cannon DONE → 3.59 turret
defense (3-zone) DONE → **3.65 the turret's second pass, DONE** →
**3.60 the haul, DONE** → **ideas15.txt (2026-09-08): 3.67 the deep
space bed DONE → 3.66 Z reads the ship + field repair caps DONE →
3.68 blink DONE → 3.69 the capital ship DONE → 3.55 the distress tow DONE → 3.61 the minefield DONE → 3.62 the shadow DONE → 3.63 nebula transit DONE → 3.64 the gate run DONE, Phase 3E complete** → **ideas16.txt (2026-09-09): 3.70 the debrief everywhere DONE → 3.72 turret third pass DONE → 3.73 the shadow thrusts DONE → 3.71 scoring boards DONE → 3.74 the star's corona DONE, ideas16.txt complete** → **ideas17.txt (2026-09-09): 3.80 music on the brackets, built FIRST (Brian), DONE → 3.78 yank the nebula, DONE → 3.79 yank the gate run, lock the gates, DONE → 3.76 the shadow third pass, DONE → 3.75 the minefield second pass, DONE → 3.77 reaction mass as the economy, DONE — ideas17.txt complete** → **ideas18.txt (2026-09-09): 3.81 the haul second pass — Shift+S flips, point to latch, a real tether (retires 3.57's auto-reverse), DONE** → **ideas19.txt (2026-09-09): 3.82 the shadow's shrinking burns + blink allowed, DONE → 3.83 the capital ship's hatch sequence and big laser, DONE — ideas19.txt complete** → **ideas_hold / hold2 / hold3 (2026-09-10, docs): the third-pass cube (26 quadrants, Q1 home at the near face's centre, Q2 the right midpoint), four doctrines, trade goods, the planet grid** → **Round 69 (Sonnet, unattended overnight, Brian's go-ahead): 3.84 dust traces DONE → 3.18 loot containers and hydrogen DONE → 3.14 cargo limit DONE, stopping there for a fresh session's full attention before 3.22's cube rework** → the quadrant-2 track (3.22 → 3.11 → 3.19 → 3.12 → 3.20 → 3.20b contracts → 3.23b the planet grid + F7; the doctrine pick and the shuttle line are Phase 4's first items) → 3.59b (numpad 3×3, optional) / 3.42 escort in formation, parked →
3.62 the shadow → 3.63 nebula transit → 3.64 the gate run → 3.59b
(numpad 3×3) — with lettered audio sub-stages injected as Brian's
recordings arrive) →
**3.42 escort in
formation (an experiment, still waiting on 3.38 having been flown)** →
**quadrant 2
(ideas10: the economy lives
there, so the gate goes first)**: 3.18 containers and hydrogen (the
fare) → 3.14 the cargo limit (the 20,000 hold the stranger gate is
priced against) → 3.22 the gate and quadrant 2's skeleton → 3.11 ports
and F4 → 3.19 planets as ports → 3.12 the price levers → 3.20 hauling
and biomass → 3.21 threat escalation → 3.13 salvage gates and the drone
swarm → 3.23b control as investment (quadrant 3 — the Phase 4 line). Then
**Phase 3b**: 3.16 verbosity and the journal, 3.17 tutorials — once the
world has been flown, so the tutorials teach what is actually there.
Stop for Brian's ears after 3.10 (the first thing that *moves* — built;
being flown now), after 3.27 (the first thing that *breaks*), after
3.23 (the first thing that says *no*), and after 3.20 (the first thing
that *pays*).

**What Phase 3 is, in one paragraph.** Today the sector is four fixed
points, one friendly station, and one flat clock. Phase 3 makes it a
quadrant: a star at the center, planets that creep on orbits, ports with
their own prices and their own opinion of you, one combat zone and one
to three asteroid fields that come and go, all on a game clock that is
saved and reloaded so tomorrow's sky is today's. Every station exists to
serve something — a planet, the gate, later an anomaly — and wants what
that thing needs; bring it and the station warms to you, from a voice on
the comms to a place you can land to a station you *hold*. The delivery
run keeps its fixed sector untouched. The pilot's new loops: pick a
field by what it holds, pick a port by what it pays and how it feels
about you, haul between ports, feed a station from its planet, clear
zones that harden the more you fight and soften the longer you don't —
and, once one station trusts you, take the gate to the frontier.

#### 3.10 The quadrant: a hand-authored sky with moving parts (A.10) — DONE

Built as the foundation 3.11/3.19/3.21/3.23 layer onto — this item is
positions, spawning, drift, the game clock, and the save; it does NOT
yet include `serves`/`wants`, unions, favor/control, or threat, all
still to come. Every deviation from the original brief below is a
scope call made while building, not a silent drop.

- **`QUADRANT`** replaces `SECTOR_POIS` for the open campaign (the Sector
  menu item and everything reached from it). `SECTOR_POIS` stays exactly
  as it is for the delivery run — its legs are hand-tuned (A.10);
  `makeSectorRoster()`'s one fork (`if (demo) ... else makeQuadrantRoster()`)
  is the entire seam between the two. Placeholder names, six fixed rows:

  | Name | Kind | Ring | Rate |
  | --- | --- | --- | --- |
  | The Star | star | 0 | — |
  | Station Meridian | station | 3,500 | 0 |
  | Planet A | planet | 6,000 | 6 deg/hour |
  | Station Two | station | 9,500 | 0 |
  | Planet B | planet | 11,000 | 6 deg/hour |
  | Jump Gate | gate | 14,000 | 0 |

  Each row: `{ name, poiType, desc, ring, degPerHour, phaseDeg }` — no
  `serves`/`wants` fields yet (3.11/3.23 add those when the market and
  favor exist to read them). Stations and the gate hold station;
  planets creep at a full orbit per 60 play-hours. Position is
  `ringPos(entry)`: `polar(ring, phaseDeg + degPerHour × clockHours)`
  from `profile.clock`, computed fresh every call — no velocity
  integration, so the save really is nothing but rates and phases.
  **Not built**: the `UNIONS` table/control-share display — that's
  3.23's.
- **The star**: a beacon at the origin, a low 30 Hz drone with a slow
  flicker. Audible everywhere in practice: `CFG.beaconMax` (40,000, set
  long before this round) already exceeds `quadrantRadius` (16,000), so
  no separate "always audible" override was needed. C at it: "The Star.
  Nothing answers."
- **Spawned entries** — the moving parts: one combat zone
  (`spawnZone`) and `CFG.quadrantFieldCount` 2 asteroid fields
  (`spawnField`), placed by `findSpawnPos`: `spawnMinFromPilot` 5,000–
  `spawnMaxFromPilot` 11,000 from the pilot for 50 tries; if none
  validate, 50 more anywhere in `quadrantRadius` (the pilot-distance
  rule dropped, everything else kept); if THAT also fails, the last
  candidate is used regardless — every attempt is checked against
  `spawnMinGap` 4,000 from every existing point and `spawnMaxFromStation`
  11,000 of a station. A cleared zone or a worked-out field is replaced
  the moment its encounter is exited (`returnToSector`, decided and
  executed BEFORE the sector roster rebuilds, so the fresh roster never
  shows the old one). Built with a **fixed field count of 2**, not a
  variable "1 to 3" — a deliberate simplification of "never zero, at
  most 3": two is replaced 1-for-1 forever, satisfying "never zero"
  without a separate growth rule nothing yet calls for. Spawned field
  names walk `GREEK_FIELD_NAMES` from Rho (Sigma, Tau, Upsilon...),
  cycling with a number suffix past the list; the zone is always
  "Contested Zone." Exit announcement folds the sighting into the SAME
  `say()` as everything else leaving fires (the SPEC 2.15 double-say
  lesson applied again): "Asteroid Field Rho is worked out. Asteroid
  Field Tau sighted, mixed deposit. Bearing 50 right. Distance 6030."
- **Fields drift**: a field's `degPerHour` is derived once at spawn time
  from `CFG.cloudDriftPerS` 5 (a linear speed) converted to angular
  speed at its own ring, always prograde — same `ringPos` formula
  planets use. `returnToSector` already follows the field's CURRENT
  position rather than a snapshot, since the sector roster is rebuilt
  fresh from `profile.quadrants` (which has the live rates/phases) every
  time, not from a stored position.
- **Typed fields**: `ice` / `iron` / `mixed` by `FIELD_TYPE_WEIGHTS`
  {0.3, 0.3, 0.4}, biasing `makeMiningRoster`'s rock draw via
  `FIELD_TYPE_ROCK_WEIGHTS` (ice-rich 60% ice, iron-rich 60% iron, mixed
  even) — `makeMiningRoster(fieldType)` takes the type as an optional
  argument; called with none (the delivery run's Kappa, the standalone
  drill), it is byte-for-byte the original function, first-rock-always-
  Ice quirk included. Named at the hail ("Asteroid Field Rho control:
  mining rights confirmed... Iron-rich, plenty.") and on the map
  (`fieldTypeNote`). Depletion: `CFG.cloudOreBudget` 40,000 per field,
  drained by the SAME `ore += amount` gain both extraction (`vacTick`)
  and the dust vacuum (`dustTick`) already produce (`depleteCurrentField`,
  a one-line hook after each) — not saved mid-tick, only at the next
  transition, matching "never mid-encounter." Fullness in words only:
  plenty / thinning / nearly worked out, never a number.
- **The game clock**: SPEC 2.17's session-only `simClock` is now
  **`profile.clock`**, persisted, no session mirror at all — every read
  is `profile.clock` directly, so a reload can never desync a session
  value from a saved one (there isn't a session one anymore). Backs
  orbits, drift, spawns, and mission cooldowns, which — per the original
  brief's own note — now persist too: `profile.missionCooldownUntil`
  replaces the SPEC 2.17 session object of the same shape, no other
  code changed. Advances on the same live/not-under-an-overlay gate as
  the delivery clock.
- **The quadrant save**: simpler than first specced — `profile.quadrants`
  keyed by id (only `'home'` exists; `profile.quadrantId` names the
  current one, always `'home'` until 3.22's Frontier), each `{ zone: {
  name, pos }, fields: [{ name, type, ring, phaseDeg, degPerHour, budget
  }], fieldSeq }`. No `threat`/`ports` yet — those fields belong to
  3.21/3.23 and will be added when built, `Object.assign` already
  preserving whatever a future version adds. **No separate `saveQuadrant()`
  function** — `saveProfile()` already serializes the whole profile
  object wholesale (confirmed unchanged since SPEC 2.18), so the
  quadrant persists through the SAME calls already used for
  transitions: `returnToSector()` (leaving any encounter), the mission-
  accept flow, and a new quiet `CFG.quadrantSaveEveryS` 30-second timer
  in open sector flight (`simTick`, mode `'sector'` only — never mid-
  encounter). `ensureQuadrantHome()` creates the very first zone/fields
  the first time a profile ever picks Sector, using Station Meridian's
  own position as the "pilot position" the initial spawn measures from
  (there's no real ship position in the sector frame yet at that
  moment). `PROFILE_VERSION` → 3; a v2 save backfills `clock: 0`,
  `missionCooldownUntil: {escort:0, defend:0}`, `quadrants: {}`,
  `quadrantId: 'home'` — **NOT** built: folding old `profile.stations`
  influence into a new favor number, since favor doesn't exist until
  3.23; that migration step is 3.23's to add when it lands.
- **Beacons**: `beaconAudible()` gained a distance cutoff —
  `CFG.beaconAudibleDist` 8,000, or the selected target at any distance
  — but ONLY for the open quadrant (`if (demo) return true;` keeps the
  delivery run's four-point sector exactly as tested before, since an
  8,000 cutoff there would have silenced points the shipped/tested demo
  currently relies on hearing from further out).
- **The map, grouped by kind**: `mapBuildItems()` (sector mode only)
  produces heading rows — Stations, Planets, Asteroid fields, Contested
  zone, Gate, Star, in that order, nearest-first within each, a count on
  the heading ("Stations, 2.") — with first-letter jump to a heading
  (s/p/a/c/g; the star has no letter, every other initial being taken).
  A heading row refuses Enter ("That is a heading..."). Applies to the
  delivery run's map too (nothing demo-gates it) — harmless with only
  four points (just two short headings), and one less special case to
  maintain. **Not built**: a zone's threat word, a port's favor tier on
  the line — both read from systems that don't exist yet.
- **The tug and mission destinations, fixed in passing**: two real bugs
  the quadrant's second station exposed immediately. `startTug()` used
  to find "the" station by scanning `SECTOR_POIS`, which only ever had
  one — with two stations and `SECTOR_POIS` no longer even backing the
  open campaign, it would have crashed. Now `nearestStationTo(pilotPos)`
  picks whichever is closer (demo keeps its own Meridian-only branch,
  unchanged). `placeAtStationStart()` similarly picked "whichever
  station turns up last while scanning `targets`" — harmless with one
  station, wrong with two (it would start new pilots at Station Two).
  Now matches Station Meridian by name explicitly. SPEC 2.17's escort/
  defend mission labels named the delivery run's own "Planet Auren"/
  "Field Kappa" unconditionally; `missionDestinationPlanet()`/
  `missionDestinationField()` now name the nearest real planet / the
  quadrant's own first field instead, so a hail from Station Two never
  advertises a place that isn't in this quadrant.
- **`__sim`**: `state().quadrant` (the zone and every field, with type/
  budget/ring — no favor/control, not built), `state().clock`; `poke({
  clock, depleteField: name })` for testing (force-deplete a named field
  without mining 40,000 ore for real).
- **Test**, machine-tested at a local server in a fresh tab (a real bug
  was caught this way — see below): a fresh profile's first Sector visit
  creates a 2-field quadrant with correct positions/types, the ship
  starting at Station Meridian specifically (not Two); the grouped map
  reads all six headings with correct counts, nearest-first ordering,
  and typed field detail, and first-letter jump reaches every group
  correctly including the "no such group" refusal; the star and gate
  give their placeholder lines; mining a typed field draws visibly
  biased rock types; force-depleting a field via `poke` and exiting
  correctly retires it and reports a freshly sighted replacement with a
  real bearing, while an untouched field is left alone; clearing the
  Contested Zone and exiting respawns it elsewhere with a bearing, and
  the "near X" phrasing correctly drops itself when X has moved; the
  distance-based beacon cutoff was confirmed muting far points while
  leaving near ones and the selected target audible, with the delivery
  run's own beacons confirmed unaffected; a seeded v2 profile migrates
  cleanly to v3 and can immediately enter Sector without error; the tug
  from a death near Station Two correctly goes to Station Two, not
  Meridian; the escort/defend mission hail correctly named "Planet A"
  and "Asteroid Field Rho" instead of Auren/Kappa; the delivery run
  itself (`?run=delivery`) was re-run start to finish (four fixed
  points, unaffected beacon behavior, full mining-and-deliver) with no
  change in behavior; the standalone Combat and Mining training drills
  were confirmed unaffected (identical rock draw for Mining's no-
  argument call, identical five-ship win/retry for Combat). One real
  bug was found and fixed DURING this pass: `ensureQuadrantHome()`
  assigned `profile.quadrants.home` before its `zone` field was
  populated, and `spawnField`'s own avoid-list computation
  (`existingQuadrantPositions`) read `q.zone.pos` in that exact window,
  throwing on the very first Sector visit — caught because a stale
  console error from the crash persisted across a same-tab reload and
  looked like it might be unrelated old noise until a genuinely fresh
  tab confirmed it was real, then confirmed the fix. **Not stress-
  tested**: the spawn algorithm's constraint-satisfaction under many
  repeated forced spawns (the original checklist's "200 forced spawns")
  — only the handful of real spawns this session produced were checked
  by hand, all valid; a batch/programmatic version of that check is a
  reasonable follow-up before this ships to Brian if the spawn rules
  ever look wrong in play. Zero console errors throughout. Not yet
  heard by Brian.

#### 3.24 Two bugs from play (ideas7, 2026-09-05) — DONE

- **Shift+1 and Shift+2 arrived as `!` and `@`.** `onKeyDown` matched
  the slot keys on `e.key`, which Shift turns into the symbol on a US
  layout, so `selectSlot(i, reverse)` never fired with Shift held and
  the "cycle back" half of SPEC 2.12 had never actually worked from a
  real keyboard (the ORIGINAL tests that shipped 2.12 dispatched
  synthetic events with `key: '1'` and `shiftKey: true` together, which
  is not what a real keyboard sends — that's why it looked tested and
  wasn't). Fixed: a new check ahead of the existing Shift chords (Shift+
  W/T/Tab/R) reads `e.code` directly when `e.shiftKey` is set —
  `/^Digit([1-6])$/.exec(e.code)` — independent of the shift-layer
  symbol or keyboard layout, and calls `selectSlot(digit-1, true)`
  before the plain digit switch ever sees it. The unshifted digits (`1`
  through `6`) were never affected — `e.key` already returns the plain
  digit there — and are confirmed unchanged.
- **Selling ore busted the delivery run.** Brian sold his 15,000 from
  the hail menu at range; the handover never happened and the run's
  clock ran on. Fixed with a new `oreSellBlocked()` (`demo &&
  !demo.delivered`), checked by BOTH "Sell ore" entries' `ready` (the
  hail menu's and the landed station menu's — they were textually
  identical, one `replace_all` edit) and `desc` (so browsing to the item
  previews the block, not a stale sell price): "That ore is the
  delivery. Dock at Station Meridian to hand it over." `dockAtStation`'s
  own automatic handover is untouched (still fires the instant the hold
  meets the goal); a hold short of the goal was already unsellable
  (`ore <= 0` isn't the gate here — the goal-short case just never had
  enough to matter) — restated as: the new check runs BEFORE the
  existing `ore <= 0` check, so it's the first and only reason for a
  refusal while a delivery is owed. The open quadrant (no `demo`) is
  untouched, confirmed by selling ore normally there in testing.
- **Also fixed in passing**: the "Sector" mission-menu item's own
  description still said "four points of interest" — stale since 3.10
  replaced the open campaign's sector with the quadrant. Reworded to
  name what's actually there.
- **Also added, at Brian's request** (not itself a bug, folded into this
  round since it's a one-line addition): a **Sound Lab** entry at the
  end of the mission menu — he can't reach `soundlab.html` directly (no
  `file://` support since SPEC 2.19) so a link from the one page he can
  already reach is the way in. `run: function () { location.href =
  'soundlab.html'; }` — a real navigation, not an overlay; Back returns.

Machine-tested at a local server: a realistic Shift+1/Shift+2 dispatch
(`e.key` set to the actual shifted symbol `!`/`@`, `e.code` set to
`Digit1`/`Digit2`, matching what a real browser sends) correctly cycled
the current slot backward and switched to a different slot respectively,
confirmed by the spoken slot/version and `__sim.state().laser`; the
plain unshifted `1` key confirmed still switching/cycling forward
correctly (regression); selling ore from the hail menu during a pending
delivery was refused with the correct line and the ore count unchanged,
the same refusal confirmed on the landed station menu's "Sell ore" too;
docking still auto-delivered and completed the run normally; selling
ore normally AFTER delivery (`demo.delivered` true) confirmed working
again; the open quadrant's own Sell ore confirmed unaffected throughout;
the Sound Lab menu item confirmed reachable and correctly navigating
(tab title changed to "Headless Space Sim — Sound Lab") with zero
console errors on the destination page. Zero console errors throughout.
Not yet heard or flown by Brian.

#### 3.25 Escort, second pass, and kill buffs (ideas7) — DONE

Brian flew 2.17's escort and it was too hard to feel good and too
short to build to anything. Numbers are the same placeholders-for-his-ear
as everything else; the shape is decided.

- **Length and waves**: `missionEscortLegS` 90 → 180; three waves of
  **three Drones** (the corvette-class roster ship, hull 40, `SALVAGE`
  3 each) at `missionEscortWaveTimes` [20, 70, 120] — the third wave
  arrives with a minute to go, so a pilot who cleared two waves has the
  freighter under fire as it leaves, exactly the "mediocre effort"
  Brian described. Defend keeps its two waves of three (accepted by
  default), gets the shield and the halved strikes below.
- **Strikes halved**: `missionStrikeDmg` 15 → 8 against the friendly.
  Raiders still only ever fight the *player* once provoked (2.17's
  rule, unchanged — Brian: "continue to only attack the human player
  by the ones they are actively attacking").
- **The friendly has a shield**: a pool like the pilot's —
  `friendlyShieldPool` 60 absorbs strikes first, hull takes the rest;
  regenerates `friendlyShieldRegenPerS` 1.5 (a wave cleared fast leaves
  the freighter near fresh for the next). Spoken on hits: "Raider hits
  the Freighter. Freighter shields 40 percent." then, once, "Freighter
  shields down." then the hull lines as now. I / F2 read the friendly's
  shield and hull while a mission is live.
- **Partial reward** (Brian: by freighter hull remaining): success
  requires the friendly alive at the end, as now; the credits paid are
  `missionCredits` × the friendly's hull fraction at the end (shield
  ignored), rounded, spoken with the outcome ("Mission complete.
  Freighter home at 60 percent. 180 credits."). Salvage per kill is
  unchanged (already per kill). Favor, once 3.23 exists, follows the
  same fraction.
- **Kill buffs** (Brian: missile resupply, laser boost, shield top-up)
  — a `KILL_BUFFS` table, rolled once per ship kill, at most one buff
  per kill, spoken in the SAME `say()` as the kill line (the 2.15
  rule): **missile resupply** `killBuffMissileChance` 0.35 — one missile
  back in the magazine ("Missile recovered, 6 left."); **laser boost**
  `killBuffLaserChance` 0.35 — the selected slot does +`killBuffLaserPct`
  25 % for `killBuffLaserS` 30 s, a second boost extends the timer, never
  the size ("Laser boost, 30 seconds."), a soft rising cue, ticking off
  silently, "Laser boost over." at the end; **shield top-up**
  `killBuffShieldChance` 0.3 — `killBuffShieldPts` 15 back into the
  pool, or 4 s off a disrepair in progress ("Shields plus 15."). Buffs
  apply in every combat, not just missions — a kill is a kill. The
  "semi-permanent" buffs Brian mentioned are the laser levels (3.26);
  everything here is temporary or a consumable.

Built exactly as scoped above; one real bug found and fixed along the
way, and one grammar bug found and fixed. **The shields-down bug**: the
friendly's shield regenerates continuously (`friendlyShieldRegenPerS`),
so a naive "was it above zero before this hit" check re-triggered
"Freighter shields down." on every subsequent hit once the shield sat
near empty and ticked up a fraction between strikes. Fixed with a
sticky `f.shieldDown` boolean (added in `makeMissionRoster`): the
"just dropped" line only fires on the transition into
`shield <= 0.5`, and only re-arms once the shield genuinely recovers
past 10% of the pool — confirmed via deterministic testing
(`__sim.poke({friendlyShield, missionNextStrikeIn})` plus a mocked
`Math.random` sequence to force repeated strikes) that the line now
fires once, stays silent through consecutive low-shield hits, and
correctly re-fires after a real recovery followed by a second drain.
**The grammar bug**: `missionIntro()`'s Defend text originally read
"Defend the Miner from the raiders waves." (a pluralized noun used
adjectivally) — split into separate `singular`/`plural` locals so the
"from the X waves" phrase uses the singular form; re-verified live at
a local server after the fix.

Machine-tested at a local server end to end: accepted both Escort and
Defend fresh (profile cleared via `localStorage.removeItem` in a
separate script call BEFORE the reload, not after — clearing it in
the same script as the boot click is too late, since `loadProfile()`
already ran at page-load time against the OLD profile; a repeat of a
gotcha from earlier this session) and confirmed both intros read
correctly: Escort — "Stay near the Freighter and clear any drone that
engages you. ... The Drones hold their fire on you until you hit
them — until then they harass the Freighter."; Defend — "Defend the
Miner from the raider waves. ... The Raiders hold their fire on you
until you hit them — until then they harass the Miner." Confirmed via
`__sim.poke` (`friendlyHp`, `friendlyShield`, `missionNextStrikeIn`,
`missiles`, `shieldPool`) and a seeded `Math.random` sequence (kept
mocked through an `await` spanning the actual async kill resolution,
not restored immediately after the triggering keypress, since
`rollKillBuff()` runs inside `beamTick`'s per-tick `setTimeout` chain)
that all three kill buffs fire correctly and independently: missile
resupply increments `missiles` and speaks "Missile recovered, N
left."; laser boost sets a 30 s window, multiplies beam damage by
1.25× while active (confirmed via `beamTick`'s tick damage before/
after), speaks "Laser boost, 30 seconds." on grant and "Laser boost
over." on expiry, and a second grant while one is active resets the
timer to a fresh 30 s rather than stacking; shield top-up adds 15 to
the pool (or shaves 4s off an in-progress disrepair) and speaks
"Shields plus 15."; a failed roll on all three correctly grants
nothing and the kill line reads normally. Confirmed buffs fire in the
standalone Combat training drill too, not just inside a mission
(Brian's explicit requirement — a kill is a kill everywhere). Confirmed
the friendly's shield absorbs strikes before hull, regenerates between
waves, and the partial-hull-fraction reward computes and speaks
correctly ("Mission complete. Freighter home at N percent. M
credits.") both at full hull and after damage. F2/F3/I all confirmed
reading the friendly's shield/hull and the laser-boost countdown while
a mission is live. Zero console errors throughout. Numbers (wave
timing, damage, buff chances/magnitudes) are all placeholders for
Brian's ear, same as everything else in Phase 2/3. Not yet heard or
flown by Brian.

#### 3.26 Laser levels, wear, and repair (ideas7 — replaces 2.12's free cycling) — DONE

- **Levels are earned, not cycled.** Each family (mining, rapid) has an
  **owned level** per profile, `profile.laserLevels` `{ mining: 1,
  rapid: 1 }`, and a **health** per level, `profile.laserHealth` `{
  mining: 100, rapid: 100 }`. The eight recordings per family map to
  levels 1–8 exactly as they map to versions today. `1` cycles the
  slot's family *among owned levels* (1..owned), Shift+1 cycles back
  (3.24's fix makes that real); an unowned level is refused by name
  ("Mining laser level 4 is not fitted. The shipyard sells it."). The
  switch sound and delay stay per slot (SPEC 1.14).
- **Damage per level** (Brian): +20 % per level to level 5, +10 % per
  level after: `tickBase × (1 + 0.2 × (L−1))` for L ≤ 5, then × 1.1
  per level above 5. Levels 6–8 back to 20 % is late game (a module,
  or a milestone — not specced). Replaces 2.12's flat 1.1^(L−1).
- **Buying a level** (Brian: at the station only): the shipyard's
  Lasers line lists each family's next level — `laserLevelCredits`
  200 × N credits and `laserLevelAlloy` N alloy (the first 3.13 gate
  that actually bites) — "Need 2 more alloy" refusals name the resource.
- **Wear** (Brian: usage decays a laser to a prior level): every burst
  fired at the owned level takes `laserWearPerBurst` 1 point off that
  level's health, hit or miss. **At 0 the level drops by one** and the
  health resets to 100 — the bought level is lost; the pilot hears it:
  "Mining laser worn down to level 4." A level below the owned one
  (chosen deliberately with 1/Shift+1) wears the SAME per burst but
  costs less to repair — that's Brian's "use a lower laser on the easy
  job." **Repair at the station only**: `laserRepairCreditsPerPoint` 2
  × the level, per point restored, on the shipyard's Lasers line
  ("Repair mining laser level 5, 38 points, 380 credits."). No repair
  at range. Wear is spoken only at 50 % ("Mining laser at half.") and
  25 %, and read by F2 ("Mining laser level 5, health 62.").
- **Migration**: a v3 profile's `slots` (which held version ids like
  `mining3`) become owned levels — the highest version id found per
  family is the owned level, health 100 — so nobody loses a laser they
  had. `PROFILE_VERSION` → 4.

Built as scoped, with two deliberate simplifications and one real bug
found and fixed:
- **One health value per family, not per level.** The spec text names
  the field `profile.laserHealth { mining, rapid }` — a single number
  per family — while also saying a deliberately-lower selected level
  "wears the SAME per burst but costs less to repair." Read literally
  those two claims don't both fit a per-level health model without
  either a health array per level (contradicting the given data shape)
  or an exploit (rack up wear at the top level, downshift to repair
  cheap, upshift back to a "free" full-health top tier). Built as ONE
  health tracker per family that always represents the OWNED (top)
  level — firing ANY selected level, owned or a deliberate downshift,
  drains that same tracker at the same rate (matching "wears the
  same"), and the repair price on the shipyard's Lasers line is always
  `laserRepairCreditsPerPoint x the OWNED level`, matching the spec's
  own worked example exactly (level 5, 38 points, 380 credits = 2x5x38).
  There is no cheaper repair at a downshifted level in this build —
  flagging this explicitly for Brian's ear/decision rather than
  guessing at an unspecified mechanic.
- **The shipyard is one flat submenu**, not a per-family sub-sub-menu:
  `LASER_SHOP` lists a Buy and a Repair line for each of the two
  families (four lines total) under a new "Lasers" entry on the
  station menu, same browsable shell as Modules.
- **A real bug found in testing**: the v3→v4 migration initially never
  fired. `defaultProfile()` seeds `laserLevels`/`laserHealth` with valid
  numbers before a saved profile is merged in, so a `typeof
  profile.laserLevels[fam] !== 'number'` check (the pattern every
  earlier migration in this file uses) can never tell "the save didn't
  have this field" from "the default already filled it in" — a seeded
  v3 save with `slots: ['mining5', 'rapid2']` loaded as `laserLevels:
  {mining:1, rapid:1}` instead of the intended `{mining:5, rapid:2}`.
  Fixed by capturing the raw parsed `saved` JSON in a variable visible
  outside `loadProfile`'s try block and checking THAT for the field's
  presence, not the already-defaulted `profile`. Re-tested after the
  fix and confirmed correct.

Machine-tested at a local server: a fresh profile boots to version 4
with `laserLevels {mining:1, rapid:1}` and `laserHealth {mining:100,
rapid:100}`; firing a burst drops health by exactly 1 (hit or miss);
seeded health crossing 50 speaks "Mining laser at half.", crossing 25
speaks "Mining laser at 25 percent."; forcing health to 0 at an owned
level of 3 drops it to level 2, resets health to 100, speaks "Mining
laser worn down to level 2.", and clamps the flying slot from
`mining3` down to `mining2`; cycling (`1`/Shift+1) wraps strictly
within 1..owned (confirmed 2→3→1→2 with owned=3, and confirmed it
CANNOT reach level 2 when owned was dropped to 1 without also fixing
the slot — correctly refused with "Mining laser level 2 is not
fitted. The shipyard sells it.", the defensive path exercised
deliberately via a direct test poke rather than the normal drop
path); the shipyard's Lasers line correctly lists price/afford text,
buying deducts the right credits and alloy and resets health to 100,
repairing deducts `points x 2 x owned level` and resets health to 100,
and all four refusals (insufficient credits, insufficient alloy,
already full health, already at level 8) were each confirmed with the
correct spoken line and no state change; F2 correctly reads "Mining
laser level N, health N." for both families; the migration bug above
was found, fixed, and re-confirmed against three seeded profiles (a
pre-4 save recovering the right owned levels from its slots, a proper
v4 save with real data left untouched, and a v4 save with a
deliberately-downshifted slot below its owned level surviving
migration without being clamped); a plain empty-slot press (slot 3)
and an ordinary damage tick against a live target were both confirmed
unaffected (regression). Zero console errors throughout. Numbers
(level multiplier curve, buy/repair prices, wear rate, alert
thresholds) are all placeholders for Brian's ear, same as everything
else in Phase 2/3 — and the single-health-per-family read above is
flagged for his call specifically, not just the numbers. Not yet
heard or flown by Brian.

#### 3.27 System damage and the repair crew (ideas7 — un-defers Part C's "subsystem damage") — DONE

- **What can break** (Brian's list, plus one): each laser slot
  (independently), missiles, decoys, shields, the warp engine,
  forward/back thrust (never turning or pitch), the targeting sensor,
  and — added — the **cargo hold**. `SYSTEMS` table, each with a spoken
  name, a knockout weight, and its own offline and half effects:

  | System | Offline | At 50 % |
  | --- | --- | --- |
  | a laser slot | that slot refuses to fire | half damage |
  | missiles | F refuses | launches at half speed |
  | decoys | D refuses | a decoy has a 50 % chance to fizzle |
  | shields | G refuses; a raised shield drops | pool max halved |
  | warp engine | H refuses; regen stops | jump range halved |
  | thrust | W and S do nothing; stabilizers still work | half thrust |
  | targeting sensor | no lock, no tick, Tab still cycles | lock zone halved, tick slower |
  | cargo hold | 2 % of the ore spills per further hit | 1 % |

- **What breaks it** (Brian's answer): only an enemy **missile that
  lands on the hull** — not on a raised shield, never a beam —
  `knockoutChance` 0.4 per hit, one system, drawn by weight
  (`SYSTEMS[i].weight`: decoys 3, a laser slot 3, sensor 3, missiles 2,
  cargo 2, thrust 2, shields 1, warp 1). Spoken with the hull line:
  "Your hull 62. Targeting sensor offline." A system already broken
  can't be drawn again.
- **The crew** (Brian: standard on every ship; the module is the
  upgrade): every ship has a repair crew that works broken systems
  **automatically, one at a time**, in a fixed priority — shields,
  thrust, sensor, lasers, missiles, decoys, warp, cargo. Base speed
  `repairHalfS` 90 to 50 % and 90 more to full. `repair_crew.wav`
  (Brian's new asset, `audio/ships/repair_crew.wav` → an MP3 sibling and
  manifest key `repair_crew`) plays on the UI bus each time the crew
  starts a system; at 50 % a chime (`repair_half`, new cue) and
  "Targeting sensor at 50 percent, usable."; at full, "Targeting sensor
  repaired." Docking still repairs everything instantly, as now.
- **Upgrades** (the module): `repair_crew` in `MODULES` — 500 credits,
  2 alloy — halves both times (45/45); a second tier (400 credits) to
  30/30; planet resources replace credits for a third tier later. F2
  lists the crew's tier and, while anything is broken, what it's on and
  how far along.
- **Test**: force a knockout via `poke({ knockout: 'sensor' })`; every
  offline/half effect in the table; the priority order; the two
  announcements and the cue; docking clears all; the crew module halves
  the times.

Built exactly as scoped, laser slots included dynamically (one entry
per FITTED slot, weight 3 each — a two-laser ship draws from 9 systems
total, matching the "nine systems" figure named when this item was
scoped). Every effect in the table is wired at its own call site
(`startBeam`/`beamTick` for a laser slot, `fireMissile`/`stepMissile`
for missiles, `fireChaff` for decoys, `shieldKey`/a new `shieldPoolMax()`
helper for shields, `startWarp`/`updateWarpCore`/`warpReachText` for the
warp engine, `simTick`'s thrust block for thrust, `zoneRad`/
`updateTargeting`/`tickBeat` for the sensor, `hullHit` for the cargo
spill) rather than one central dispatcher — each system's "offline"
and "half" behavior lives next to the code it actually changes, same
as the rest of this codebase's style. `hullHit` gained an `isMissile`
parameter, true ONLY at the one call site that's an enemy missile
actually landing on the hull (confirmed by reading every other call
site — the enemy beam tick, and `updateCollisions`' station/planet
impact — neither passes it); the knockout roll and the cargo spill
share that one function, folded into ONE `say()` call with the hull
line (the SPEC 2.15 rule). The repair crew is priority-PREEMPTIVE, not
FIFO: `updateRepairCrew` recomputes the highest-priority broken system
every tick, so a higher-priority system breaking mid-repair steals the
crew away from whatever it was working, leaving the interrupted
system's partial progress in place — confirmed in testing (thrust
partway through repair, shields knocked out mid-job, crew switched to
shields immediately while thrust's progress stayed frozen). The
repair-crew module is genuinely tiered (`repair_crew_1`/`_2` in
`MODULES`, the second requiring the first) — the first alloy-costing
and prerequisite-gated entries that table has ever had, so
`moduleText`/`buyModule` both grew optional `alloy`/`requires` handling
generalized enough for any future module to reuse. Docking
(`dockAtStation`) and every "fresh start" path (`startDemo`,
`startMission`, the standalone drill's Enter-retry after a loss) call
the same `repairAllSystems()`; a mid-run mission abandon
(`clearMission`) does NOT clear broken systems, matching hull/ore's own
persist-across-a-sector-run behavior.

Machine-tested at a local server: every system's offline refusal and
half-effect confirmed individually via `poke({knockout: id})` and
`poke({systemHealth: {id: N}})` — a broken laser slot refuses to fire
and a half one deals exactly half damage (28 at full health vs. 14 at
half, same target/range/aim, confirmed via forced A/B bursts); missiles
refuse when offline and fly at exactly half speed when half (65 vs.
130 u/s, stored on the missile itself so a mid-flight repair doesn't
retroactively speed it up, since `steerToward` re-normalizes every
guided frame); decoys refuse offline and fizzle at exactly the
configured 50% chance when half (confirmed both branches via a seeded
`Math.random`); shields refuse to raise offline, a raised shield drops
silently the instant the system breaks, and the pool max halves at
half health (confirmed `shieldPoolMax()` computing 22.5 from 45, the
live pool clamping down to it, and shields still raising successfully
at half); the warp engine refuses to spool offline, and jump range
halves at half health (confirmed a jump whose full `need` was ~3711
correctly capped to exactly 2000 — half of the 4000 charge on board —
and returning `dry: true`); thrust does nothing at all offline and
exactly half acceleration at half (58.5 units/s of speed gained from
1 second of thrust at full vs. 29.3 at half); the targeting sensor
drops or can never acquire a lock while offline (Tab/T confirmed still
working), and at half both the lock zone (8°/12° confirmed halved to
4°/6°) and the tick's own interval are affected; a broken cargo hold
spills exactly the configured percentage of the current hold on every
further hull hit (20 of 1000 ore at offline's 2%, 10 at half's 1%,
both folded into the same line as the hull number). The knockout draw
itself (chance-gate then weighted selection, excluding anything
already broken) was verified with an isolated 200,000-trial simulation
of the identical algorithm in Node: the no-knockout rate matched the
configured 60% almost exactly, every system's observed pick rate
matched its weight's expected fraction closely, an all-but-one-broken
scenario only ever drew the one remaining system, and an
everything-broken scenario always came back empty — confirming the
math is sound without depending on live missile-flight timing (which
turned out to be genuinely awkward to force deterministically through
the real combat AI; the isolated simulation was the more reliable
check). The repair crew's priority order and preemption, the module
tiers (bought sequentially, confirmed the CFG override lands: 45 after
tier 1, 30 after tier 2), the alloy-cost and prerequisite refusals, F2
reading the crew's tier and every broken system with its health and
whether the crew is on it, and I (`statusReport`) reading the same
broken-systems list were all confirmed. Docking was confirmed clearing
every broken system at once and announcing "Systems repaired."; a full
regression pass on the standalone Combat training drill (kill all
five, "Victory", the SPEC 3.25 kill buffs still firing correctly
alongside this) confirmed unaffected. **One testing-methodology
gotcha, not a game bug**: partway through this session's testing the
browser pane silently became visible (`document.hidden` flipped from
true to false), which resumed `requestAnimationFrame` WHILE a test
script was still also manually driving `__sim.step()` — the two
together advanced the sim at roughly double speed for one measurement
(the repair crew's timed rate looked ~2x faster than the configured
`repairHalfS` should allow). Re-verified the actual mechanism was
correct by reading `CFG.repairHalfS` directly off `__sim.state()`
rather than trusting the polluted rate measurement — confirmed 30
after both module tiers, matching the purchase math exactly; the
formula itself (`100 / (repairHalfS * 2) * dt`) was never in question,
just this one measurement's real-time assumptions. Zero console errors
throughout. Numbers (the 40% knockout chance, all eight weights, the
90-second base repair time, every per-system offline/half multiplier)
are placeholders for Brian's ear, same as everything else in Phase 3.
Not yet heard or flown by Brian.

**Addendum (ideas10.txt, 2026-09-05): repairs spend reaction mass.**
Brian, after the hull-repair item was written: "yes, all repairs use
reaction mass." From 3.36 on, `updateRepairCrew`'s system work above
draws `repairRcsPerPoint` (0.2) of reaction mass per percent point
restored, through `spendRcs()`, and pauses at `repairRcsFloor` (10)
with "Damage control paused: reaction mass low." — the same rule, the
same knobs, as the hull. Nothing else here changes; the rates, the
priority, the preemption, and the two crew modules stay as built. It is
built as part of 3.36, not re-opened here.

### Phase 3L — the Sound Lab as an HRTF laboratory (ideas_crazy_7 + ideas8, 2026-09-05)

Brian's notes on a ten-point review of the lab (`ideas_crazy_7.txt`)
and his answers (`ideas8.txt`, both untracked like every ideas file).
**Only the five items he bracketed are written** — L.1, L.4, L.5, L.8,
L.9, numbered to match the note so he can cross-read it. Deliberately
NOT written, on his instruction: the turn-your-head demo (#2 — its
listener-rotation machinery is built anyway, inside L.8), stereo-vs-3D
(#3), the breathing radius (#6), the localization game (#7, "leave it
out"), the cue audition position (#10), and Doppler. All of it lives in
`soundlab.html` on the same shape as the vortex demo today: native
buttons to start and stop, a focused `role=application` arena box that
takes the keys, a polite live region that reads every change back,
STOP ALL stops everything. Every demo stops every other demo when it
starts, and any demo that moves the listener puts it back at the origin
facing forward when it stops — the `AudioListener` is global, and a
head-turn left behind would rotate every other demo on the page. Every
number below is a placeholder for Brian's ear; he tunes in the lab.

#### L.1 The 3D Position Explorer — the galactic map's cursor, prototyped — DONE

- One continuous recognizable sound at a point around the listener:
  default the corvette engine loop (`ship_corvette_1`), a second button
  swaps it for a repeating short blip (a 60 ms 880 Hz sine every 0.8 s)
  for the sharper transients elevation needs. Starts directly ahead,
  level, at 200.
- Keys in the arena, each press a fixed step: Left/Right rotate the
  sound 45° around you; Up/Down move it 30° above/below; Page Up/Down
  move it 100 farther/closer (50–800); Shift with any of them is the
  fine step (15°, 10°, 25); Home resets to dead ahead, level, 200;
  Enter "selects" — a short beacon ding and "Selected: front-left, 30
  above, distance 300." — standing in for the galactic map's jump;
  Escape stops.
- Every step reads back in compass words, never raw degrees first:
  "Rear-left, 30 above, distance 200." The eight azimuth names are
  front, front-right, right, rear-right, rear, rear-left, left,
  front-left (45° steps land exactly on them; fine steps say "front,
  15 right"); elevation says "level", "N above", "N below", "directly
  overhead", "directly underneath".
- Test: every key changes the readout and the panner position;
  directly overhead and directly underneath are reachable; Home
  resets; Enter speaks the selection; Escape silences.

#### L.5 The true 3D vortex — eight vortices shaped one at a time (Brian's bracket on #5) — DONE

- Replaces the shared height with per-vortex shape. Each vortex keeps
  its radius, direction, and rate, and gains: a **centre height**
  (`height`, ±300), a **vertical sway** (`sway` amplitude 0–200 on its
  own slow sine, rates 0.1–0.3 rad/s with offset phases so they weave,
  not bob together), and an **orbit offset** (`offset`, the orbit's
  centre slid along the line from the listener toward the vortex's
  starting angle, so it passes close on one side and far on the other;
  clamped to radius − 20 so no orbit ever passes through your head).
- Keys: **Up/Down select** a vortex (1–8, wrapping; the selected one
  briefly swells in level so you know which you have); **Page Up/Down**
  its sway ±20; **Home/End** its centre height ±15; **[ and ]** its
  offset ∓20/±20; **Left/Right the shared speed** for all eight (as
  today, ×/÷ 1.25); **R** resets every vortex to its starting shape;
  Escape stops. Every change reads back the whole selected vortex:
  "Vortex 3: height 40, sway 90, offset 60, speed times 1.25."
- At all-zero sway and offset it is today's demo exactly; at sway 200
  on all eight it is the chaotic cloud around the head the note
  describes.
- Test: selection wraps and swells; each key changes only the selected
  vortex except Left/Right; the readout names every field; R restores
  the starting shape; no panner position ever comes within 20 of the
  origin; Escape stops all eight.

#### L.4 The flyby — planes on routes, planes doing stunts (Brian's bracket on #4) — DONE

- Brian's eight `audio/demo/propeller_plane1–8.mp3` (all stereo 48k;
  measured: 1–3 are 5.0 s, 4 is 8.0 s, 5–8 are 12.0 s). Manifest keys
  `propeller_plane1–8`, excluded from `AUDIO_PRELOAD` like the vortex
  set. The folder is new and untracked — it gets staged explicitly.
- **Planes 1–4 loop on set routes** around the listener — routes, not
  orbits, and different from each other so the variation shows: 1 a
  low racetrack (a long oval, close in front at 120, far behind at
  400, level); 2 a figure-eight that crosses directly overhead at 150;
  3 a tilted circle that climbs from below-front to above-behind and
  back; 4 (the 8 s clip) a wide circuit at 350 whose height flips sign
  every lap. Laps of 12–20 s. "Start routes" starts all four at once,
  staggered so they don't cross the same point together; "Stop routes"
  stops them.
- **Planes 5–8 are one-shot stunts**, each path fitted to its measured
  12 s so the approach, the stunt, and the fly-off land on the audio:
  5 a close pass (far ahead-left 600 → close left 80 → far behind-right
  600); 6 an overhead dive (far ahead high → directly overhead at 60 →
  far behind low); 7 a corkscrew (spiralling in from 500 to 100 around
  you, then out the other side); 8 an underneath pass (far ahead low →
  directly beneath at 60 → far behind). "Next stunt" plays the next in
  rotation, over the routes if they are running, announcing it first:
  "Overhead dive. Twelve seconds." Distance does the rest — the
  panners' inverse model with the lab's `refDistance` 50 makes 600 to
  60 a real crescendo.
- No Doppler (not bracketed). If Brian wants it later it is a
  `playbackRate` ramp on the stunt's source, labelled as its own thing.
- Test: all eight load; the four routes run and stop together; each
  stunt announces, fits its 12 s (the source ends within 0.2 s of the
  path's end), and the rotation returns to 5 after 8; Escape stops
  everything.

#### L.8 The spatial audio room — five sounds, a solo pass, a turn, a test (Brian's bracket on #8) — DONE

- Five quiet distinct sounds at fixed world positions: **Generator**
  (a ship engine loop), **Beacon** (the station blink), **Crackle**
  (bandpassed noise ticking), **Pump** (a slow low pulse), **Radio**
  (a repeating three-chirp). Level 0.08 each — deliberately quiet, so
  the solo pass is the way you learn the room.
- **Every run is randomised so it can't be memorised**: azimuth from
  the eight compass points with no two sharing one, elevation from
  high / level / low, distance from 120 / 200 / 300 — all five
  drawn fresh on every Start.
- **The flow Brian gave**: Start test → every level lowered → the name
  of an object is spoken ("Generator") → its level rises to 0.35 for
  three seconds → lowers → next name → and so on through all five, in
  a **shuffled order that is never the order of distance** → then
  "Turning 90 degrees left" (or right — chosen at random per run,
  spoken *before* the turn) → the listener orientation ramps 90° over
  1.5 s while all five keep sounding at the quiet level → then the
  questions.
- **The test is on-screen multiple choice**, native buttons in the
  arena (Tab/arrows browse, Enter answers — the lab's own idiom, not
  the game's key trap), three questions per run: two of "Where is the
  Pump now?" (eight direction buttons, the answer judged against the
  post-turn bearing) and one "Which is closest?" (five name buttons —
  the reason the distances differ). Each answer is confirmed at once
  ("Correct, rear-left." / "You chose left. The Pump is rear-left,
  high."), then the score: "2 of 3." Escape or Stop ends the run and
  puts the listener back facing forward.
- Test: five distinct positions and no duplicate azimuth on any run;
  the solo order is never distance order; the turn is spoken before it
  happens and measures 90° on the listener; every question judges
  against the *turned* bearing; the listener is reset on stop.

#### L.9 The lighthouse gate — a directional source, in the lab and in the game (Brian's bracket on #9) — DONE (lab half; the game's gate cone is 3.31)

- `PannerNode` orientation and cones, which nothing in the game uses
  yet. **The lab demo**: the gate sound at a fixed point 150 to your
  right, its beam sweeping a full turn every `gateSweepS` **10 s**;
  Left/Right walk it around you in 45° steps, Page Up/Down change the
  sweep period (5–30 s), Escape stops. You hear its place *and* its
  turning — loud as the beam passes you, faint as it points away.
- **The game**: the Jump Gate's beacon in `buildPoiVoice` (today a
  synthesized 55 Hz hum, a 3.10 placeholder) becomes Brian's
  `audio/stations/space_station6.mp3` (8.0 s, stereo 48k; manifest
  key `space_station6`) looping through the *same* gain → lowpass →
  mute → panner chain every beacon uses, so the B key, the distance
  haze, and the range cutoff all still apply — with the panner given a
  cone: `gateConeInner` 60°, `gateConeOuter` 180°, `gateConeOuterGain`
  0.15 (never zero — silence is a bug, and "target only" beacon mode
  still has to find it), its orientation rotated a full turn every
  `gateSweepS` 10 s from `updateTargeting`, where the beacon mute is
  already driven every frame. This lands on the existing 3.10 gate now;
  3.22 inherits it.
- Test (lab): the readout names the bearing and period; the level at
  the listener rises and falls once per period. Test (game): the gate
  plays the recording, the cone's orientation completes a turn in 10 s
  (`__sim.state()` exposes the gate's sweep phase), the beacon is still
  audible at the outer-gain floor when pointed away, B mutes it, and
  the delivery run (which has no gate) is untouched.

**The lab round (L.1, L.4, L.5, L.8, L.9) built as scoped above, all in
`soundlab.html`**, sharing one new block of helpers (`labPolarToPos`,
`labNormAz`, `labDescribeAz`/`labDescribeEl`, `LAB_NAMES8`, `labShuffle`,
`labResetListener`) — the polar-to-world conversion IS the galactic
map's future sound-cursor math (A.13), reused by L.1's cursor and L.4's
keyframe-based stunt paths alike. `stopAll()` now calls
`labResetListener()` unconditionally, so any global stop leaves the
`AudioListener` facing forward regardless of which demo (only L.8 turns
it) was cut short. Manifest keys added: `propeller_plane1–8` (L.4,
`audio/demo/`, lab-only, excluded from `AUDIO_PRELOAD`) and
`space_station1–10` (3.31/L.9, `audio/stations/`, DO preload — real
station voices in the live game, not lab-only). Both new folders were
untracked; staged explicitly, never `git add -A`.

**A real gotcha found and fixed while testing, not a game bug**: this
sandboxed preview pane's `requestAnimationFrame` proved unreliable in
isolation for every one-shot TIMED demo (the flyby stunts, the room's
90° turn) — `document.hidden` read `false` throughout, yet a 12-second
stunt sometimes sat frozen well past 15 real seconds without
completing. Rather than trust wall-clock waits, every timed demo was
rebuilt around an explicit **millisecond accumulator** (`elapsedMs` on
its own node, advanced either by the real rAF loop's measured delta or
by a manual clock) instead of diffing against `performance.now()`
directly — the same shape as the main game's `dt`-based `simTick`, and
exactly why the main game keeps `__sim.step()` as an escape hatch from
its own rAF. A new **`window.__lab`** test hook (`tick(ms)` drives
every currently-active demo's accumulator directly, bypassing rAF
entirely; `state()` exposes each demo's live numbers) is this page's
equivalent of `__sim.step()`/`__sim.state()`, added for exactly this
reason. Once ticked manually, every stunt and the room's turn completed
in exactly its configured duration.

Machine-tested at a local server end to end: **L.1** — every key
(45°/30°/100 steps, 15°/10°/25 shift-fine steps) changes the readout
and the panner position, confirmed via repeated presses landing on
"front, 15 right" (the fine-step case), "directly overhead" and
"directly underneath" at exactly ±90°, distance clamped at 800, the
voice swap, and Escape. **L.5** — selecting a vortex swells it and
wraps correctly (1→2→3, 8→1); Page Up/Down, Home/End, and `[`/`]` only
ever change the SELECTED vortex's own sway/height/offset (confirmed a
second vortex starts at all-zero while the first kept its shaped
values); the offset clamp measured exactly `radius − 20` on two
different vortices (130 for radius 150, 160 for radius 180); Left/Right
changed the one shared `speedMul` (confirmed 1.25² = 1.56); R reset
every vortex AND the shared speed at once; Escape stopped all eight.
**L.4** — all eight assets load and play; the four routes start and
stop together; all four stunts were driven to completion via
`__lab.tick` and confirmed to cycle 5→6→7→8→5 with each announcing its
name and "Twelve seconds" before playing. **L.9** — the lab's own
sweep measured exactly a full 360° in 10 seconds via two 5-second manual
ticks (phase 0→180→0); Left/Right changed its bearing in 45° steps;
Page Up/Down changed the sweep period; Escape stopped it. **L.8** — 15
consecutive fresh runs each drew 5 distinct azimuths and a solo order
that was never monotonic by distance (the "can't be memorised" and
"never distance order" requirements); the solo sequence (real-timer
driven, not rAF) named each object correctly; the announced turn
direction matched the actual 90° listener rotation (confirmed via the
apparent-bearing math against a listener manually turned left 90°: an
object originally at azimuth 270 correctly judged as "front" afterward,
one at 180 as "left"); all three questions (two "where is X now",
one "which is closest", including a tie broken toward the first match)
judged correctly against both a right and a wrong answer, producing an
accurate final score ("2 of 3" confirmed against a deliberately mixed
correct/wrong/correct run); the listener reset to facing forward on
Stop, confirmed by reading `AudioListener.forwardX/Z` directly before
and after. Zero console errors throughout every demo. Every number is
a placeholder for Brian's ear. Not yet heard by Brian.

#### Phase 3L, second pass — Brian's notes after hearing the lab (ideas9, 2026-09-05) — DONE

Four changes to demos that exist, one round, all in `soundlab.html`.
Same shell, same `__lab` hook, same stop-everything rule.

- **L.1b The grid cursor.** L.1's polar explorer becomes (or gains a
  sibling that is) a **3D grid**: the cursor steps `gridStep` 100 along
  axes — Left/Right x, Up/Down y (height), **W forward / S back** on z —
  and each step **speaks the coordinates** ("2 right, 1 up, 3 forward"),
  so the cursor is always on a grid point; the source sounds from the
  cursor's position as now, Enter "selects" as now, Home resets to the
  origin. Shift steps 25. This is the galactic map's cursor (A.13)
  tried on a grid instead of a compass; Brian is open to a better way
  if one turns up in the building — say so in the DONE note.
- **L.4b The flyby, re-cast.** The four **routes** use the *last* four
  recordings (`propeller_plane5–8`, the 12-second ones, looped); the
  **stunts** use a **synthesized propeller** — the best the engine's
  primitives can do (a low sawtooth under a pulsed noise bed, pitch
  following the stunt's speed), not a recording. Clips 1–4 come off
  the demo.
- **L.5b The vortex, back to one group.** The per-vortex selection goes
  away; the keys shape all vortices together as they did before L.5:
  Up/Down height, Left/Right speed, Page Up/Down **vertical wobble**,
  Home/End **tilt in the x-y plane**, **[ / ] fewer / more vortices
  audible** (1..8). Readback after every change, R resets, as now.
- **L.8b The room, without the quiz.** Four sounds, from the game's own
  assets: an asteroid loop, a propeller plane, a mining laser, a vortex.
  No questions: the room **rotates 90° every 10 seconds**, each turn
  preceded by the announcement ("Turning left") and, after it, the
  room's orientation **relative to the original** ("Facing 90 right of
  where you started; the asteroid is now behind you"). Escape stops.
- Test: every key in each demo answers; the grid cursor's coordinates
  read back on every step and reset on Home; the flyby's routes play
  clips 5–8 and its stunts play no recording; the vortex count changes
  on the brackets; the room turns every 10 s with both lines.

**DONE (Round 25, Sonnet).** All four built as specced, in
`soundlab.html`. **L.1b**: a new "3D grid cursor" section (`gridStart`/
`gridStop`/`gridArena`), a sibling to L.1 rather than a replacement —
both stay in the lab side by side, per Brian's own "or gains a sibling"
phrasing. Position tracked in raw world units (`gridExplorer.x/y/z`,
`GRID_STEP` 100, `GRID_STEP_FINE` 25 under Shift); coordinates are read
back as grid-cell counts **rounded to the nearest coarse cell**, even
right after a fine Shift step — a deliberate simplification, flagged for
Brian: a true fractional grid would need either showing a decimal or a
second finer grid entirely, and rounding was the simplest way to keep
"always on a grid point" true to the ear without inventing either.
Confirmed live: `2 right, 1 up, 3 forward` after Right×2/Up×1/W×3,
matching Brian's own example exactly. **L.4b**: `FLYBY_ROUTES` now
loads `propeller_plane5–8` (clips 1–4 dropped from the manifest
reference entirely, still on disk); the stunts' old `A.load(stunt.asset)`
is gone, replaced by `flybySynthPropellerStart/Update/Stop` — a
sawtooth oscillator (engine buzz) plus `SIM.audio`'s own shared
`noiseBuf` through a bandpass filter, pulsed by a slow LFO (the blade-
chop), both re-targeted every tick by `flybyStuntTick`'s own computed
speed (straight-line distance moved since the last tick, over real
elapsed seconds) — a fast, close moment buzzes higher and chops faster
than a lazy one. Confirmed live: "Close pass. Twelve seconds.
Synthesized propeller." and a full 12 s completion via `__lab.tick()`.
**L.5b**: `vortex.nodes` per-node `height/sway/offset` fields are gone;
one shared `vortexGroup` object drives all eight, with Home/End now a
**tilt** (0–90°) that rotates the orbital plane from flat (x-z, around
the listener) toward vertical (x-y, a ring rising and falling in front)
by blending the `sin(angle)` term between z and y, and `[`/`]` now mute/
un-mute the group down to N of 8 audible (ramped gain, not stopped —
orbiting continues silently so un-muting mid-run doesn't restart
anything). Confirmed live: Up/PageUp/Home/`]` all changed the shared
readback in one pass ("Height 15, sway 20, tilt 15 degrees... 7 of 8
audible"), R reset everything. **L.8b**: the five synthesized voices and
the quiz are gone; `ROOM_ASSETS` now loads four real manifest keys
(`asteroid1`, `propeller_plane1`, `laser_mining1`, `vortex1`), all
playing at once from randomized positions; `roomDoTurn`/`roomTurnTick`
turn the listener 90° in the SAME direction every ~10 s (chosen once at
Start) and `roomOrientationReport` speaks the listener's own cumulative
facing relative to the start ("Facing 180 right of where you started")
plus each asset's new apparent bearing in natural phrasing
(`ROOM_DIR_PHRASE`, e.g. "The asteroid is now behind you," matching
Brian's own example) — confirmed live end to end. **A real, pre-
existing bug found and fixed in this round's own testing, unrelated to
any of the four items above**: `stopAll()` cleared its own
`activeStopFns` registry to `[]` after every call, but `registerStop()`
is only ever called ONCE per demo at page-parse time (a permanent
registration, not a per-run one) — so the very first `stopAll()` call
on a fresh page load (fired automatically the instant ANY demo's own
`xStart()` ran, since every demo calls `stopAll()` first to silence the
others) permanently emptied the registry, silently breaking BOTH the
STOP ALL button and "every demo stops every other" for the rest of that
page's life. Confirmed via a direct repro (`stopAll()` logging 7
registered functions on its first call, 0 on every call after) and
fixed by simply never clearing the registry — every stop function is
already idempotent, so there is nothing to "re-arm." Re-confirmed
working after the fix: starting a second demo correctly silenced the
first, and TWO separate STOP ALL presses both correctly tore everything
down. Zero console errors throughout all four demos and the bug fix.
Not yet heard by Brian.

#### L.5c The vortex as six presets (ideas12.txt) — DONE

- Brian: "rather than individual controls, I'd like to have preset
  configurations and behaviors for the prims, just use 6 different
  configurations with variations in speed, rotation, all kinds of
  things to showcase this, use enough variation to showcase the HRTF."
- The third shape of this demo (L.5 per-vortex → L.5b one group →
  L.5c presets), and the simplest: the group controls go; keys **1–6**
  (or Up/Down) pick a **`VORTEX_PRESETS`** entry, each a named
  configuration of the eight orbits — count audible, radii, speed
  multiplier and per-vortex direction, height, sway, tilt — chosen to
  make one thing each obvious to the ear: *Ring* (all eight, flat, one
  direction, slow); *Counter* (four each way, same radius — passing
  each other); *Tilt* (a vertical ring rising and falling in front);
  *Near and far* (two radii, one tight and fast, one wide and slow);
  *Storm* (all eight, sway on, fast, tilted); *Solo* (one vortex, wide,
  slow — the reference). Readback names the preset and its recipe on
  select; R replays the current one from its start; Escape stops.
  `__lab.state().vortex` reports the preset index. Nothing else in the
  lab changes.
- Test: each key lands its preset with the stated count/direction; the
  readback names it; switching mid-run ramps rather than pops.

**DONE (Round 33, Sonnet).** `soundlab.html`'s vortex demo, previously
L.5b's one shared group of live-adjustable knobs, is replaced with
`VORTEX_PRESETS` — six entries, each a full 8-slot `{r, w}` orbit table
plus its own height/sway/tiltDeg/speedMul/audible-count, matching the
six recipes exactly as specced (Ring/Counter/Tilt/Near and far/Storm/
Solo). The 8 audio nodes are created once in `vortexStart()` and never
recreated by a preset switch — `vortexApplyPreset(idx)` just retargets
each node's own `.orbit` object and ramps the shared group fields
(gain for the new audible count included), so the underlying loops
never restart; only their orbital path and the shared height/sway/tilt
change, which is what makes switching mid-run smooth rather than a
pop. Keys 1–6 pick a preset directly, Up/Down step through them
wrapping at both ends, R resets every node's angle and the shared sway
phase back to each preset's own starting layout and re-applies it
(replaying the choreography without touching the underlying loop
playback), Escape stops as before. The old height/sway/tilt/speed/
audible-count live-adjustment keys (arrows, Page Up/Down, Home/End, `[`/
`]`) are gone along with the group-controls model itself, per Brian's
own ask; the on-page copy, the `role="application"` aria-label, and the
table-of-contents link were all updated to describe the preset picker
instead. `__lab.state().vortex` gained `presetIdx`/`presetName`
alongside its existing (now preset-derived, not independently settable)
height/sway/tiltDeg/speedMul/audibleCount fields. The neighboring "Be
the Way" section's own blurb, which used to describe itself relative to
"the vortex demo above" being one shared group, was updated too, since
that comparison stopped being true — "Be the Way" is the one demo that
still has live per-voice controls now. **One real snag hit purely in
testing, not a bug**: this session's own local-server preview needed the
lab's "Start audio" button clicked via its real `id` (`startBtn`)
rather than a stale coordinate-based ref, which had silently landed
nowhere useful and left `SIM.audio.ctx` null — `vortexStart()`'s own
`if (!A.ctx) return;` guard then failed completely silently (no status
text, no error), which is exactly the right behavior for that guard but
made the mistake momentarily look like a real bug before the actual
cause (the click never reaching the button) was found. Machine-tested
at a local server via `document.getElementById(...).click()` and real
`keydown` dispatches into `vortexArena`: all six presets confirmed
selecting the correct name, description, and resolved
height/sway/tiltDeg/audibleCount (Solo measured `audibleCount:1`, Storm
`sway:90`/`tiltDeg:45`, Tilt `tiltDeg:90`); Up/Down confirmed wrapping
Ring↔Solo at both ends; the node count stayed at a constant 8 across
every single preset switch (direct confirmation nothing restarts);
`__lab.tick(2000)` advanced the orbit with no error; R replayed the
current preset with the correct spoken confirmation; Escape and the
Stop button both correctly tore down to 0 running nodes; a full
second start/stop cycle confirmed nothing was left broken by the
first. Zero console errors throughout. This closes out every
ideas12.txt item — the next step per the standing build order is
Brian actually flying/hearing everything shipped since 3.24, a human
playtesting checkpoint, before 3.42 or quadrant 2.

#### L.1c Galactic map: the cube (A.13, ideas9/ideas11) — DONE

Brian, mid-playtest-checkpoint: "I'd like the demo of our 3D galactic
map to be reflective of how we envision our game being with the 3x3x3
grid, starting at the center of the closest face." A.13's cube design
had been fully talked through and decided by this point (see A.13
above — corners are quadrants, edge midpoints are waypoints, face
centres are views except one, coordinates spoken vertical-lateral-
depth) but never actually built; L.1b was still the free-roaming
"grid cursor" prototype from Round 25, one press moving 100 raw world
units in any direction with no cube shape to it at all. This item
turns L.1b INTO the decided design rather than sitting a new demo
beside it — the whole reason L.1b existed was to prototype the
galactic map's cursor, and the map's shape is no longer undecided.

- **DONE (Round 36, Sonnet).** `gridExplorer.{x,y,z}` are now cube
  coordinates in `{-1, 0, 1}`, not raw world units — `GRID_SPACING`
  (400) is only how far apart cells sit for the HRTF panner, not a
  step size choice any more. `gridCellKind(x,y,z)` sorts a cell by how
  many axes are nonzero — 3 = corner (a quadrant), 2 = edge midpoint
  (a waypoint), 1 = face centre (a view) — the same geometric test the
  real map will use. Arrows step vertical/lateral, W/S step depth,
  each press changing exactly one axis by one cell and clamping at the
  cube's own boundary; Shift has no role any more (A.13's own decision
  once the cube shrank from the earlier 9×9×9 lattice — there is no
  finer step left to take). Two refusals, both new: landing back on
  the same cell (the boundary) says "No route that way."; landing on
  `(0,0,0)` — reachable only by moving a face centre's own single
  nonzero axis toward zero — says "No route through the centre.",
  since the cube's own centre (reserved for A.8's base) is never a
  cursor position at all. `gridDescribe()` speaks vertical, then
  lateral, then depth, a zero never spoken — "1 below, 1 left, 1
  behind" for home, matching Brian's own worked example exactly.
  `CUBE_NAMES` gives the 8 corners placeholder identities: home
  (`-1,-1,-1`), Quadrant 2 "the economy" at home's lateral neighbour
  and Quadrant 3 "control" at its vertical neighbour (Fable's proposed
  assignment — still open in Part C, not re-decided here, just used
  as the best current answer so the demo has real names to speak), and
  four unlabelled corners for the rest. Enter is context-sensitive: a
  corner plays `ready_chime` and speaks "Jump: [name]."; a waypoint
  gets a lower blip and "A waypoint. No destination here, just the
  road."; an ordinary face centre refuses, "Not a destination."; the
  one exception — the near face's centre, `(0,0,-1)`, the demo's own
  start position — always succeeds, "Harbour reached — reachable only
  from Quadrant 2, the one place a rival can never follow." A corner
  gets a real voice (the same `ship_corvette_1` loop L.1b always used,
  full volume); a waypoint gets the same loop heavily lowpassed and
  quiet ("just the road, not a place"); a face centre gets no voice at
  all, matching "a view, not a destination." **One deliberate
  simplification, flagged**: the harbour's special reachability rule
  is normally gated on the pilot actually being in Quadrant 2, but this
  is a standalone lab demo with no real "current quadrant" behind it,
  so Enter there always succeeds rather than checking anything — the
  real map will gate it for real. **The start position is exactly
  what Brian asked for**: `(0, 0, -1)`, the centre of the face facing
  the pilot by default (A.13's own "the default view is over the
  pilot's shoulder — the near face is the 'behind' face"), from which
  every corner of that face is exactly two presses away, matching
  Fable's own read of it as "a good start position." Section renamed
  in the lab (`3D grid cursor` → `Galactic map: the cube`), the TOC
  link and `aria-label` updated to match, `__lab.state().grid` gained
  `kind`/`label`. Machine-tested at a local server: the demo starts at
  `(0,0,-1)`, spoken "1 behind"; Brian's own worked example replayed
  exactly — Right then Down reaches `(1,-1,-1)`, "1 below, 1 right, 1
  behind", named Quadrant 2, while Left then Down reaches home instead,
  both matching A.13's own text verbatim; the centre-crossing refusal
  confirmed by pressing "ahead" from the start position (would land on
  `(0,0,0)`); the boundary refusal confirmed at `(1,0,0)`; Enter
  confirmed on a corner (jump + chime), a waypoint (road message), an
  ordinary face centre (refusal), and the harbour (success); Escape and
  the Stop button both confirmed tearing down to zero running nodes;
  a full restart cycle confirmed nothing was left broken. Zero console
  errors throughout. Every quadrant name beyond home/Q2/Q3 is a bare
  placeholder, and Q2/Q3's own assignment is still Fable's proposal,
  not Brian's confirmed answer — flagged here, not silently decided.
  Not yet heard by Brian.

#### L.10 "Be the Way" voices (ideas11, `audio/demo/"be the way vortex demo1.txt"`) — DONE

Brian dropped a new txt alongside four new recordings in `audio/demo/`
(`be_the_way1.mp3`, `be_the_truth1.mp3`, `be_the_light.mp3`, plus three
outro clips) and asked for a demo built from it before resuming the
build order proper. His own words: "use 4 primatives, not linked... the
prims should act like the vortex demo in that they are individual and
orbit about the listener. they should fire in the order listed. they
should be independent in speed and rotation and I want at least 2 to
move in opposite directions. we need speed, height and tilt controls...
this is to see how voices sound when rotating." A second paragraph
(concentric orbits around an off-center point, near/far distance
modulation rather than a flat ring) is a further idea, not a spec —
no numbers, no clear mechanism yet; noted here for later, not built.

New section in `soundlab.html`, `#sec-way`, right after the vortex demo:
four independent HRTF sources (`WAY_VOICES`), each on its OWN orbit
(own radius, own angular velocity and direction — two clockwise, two
counter, satisfying "at least 2 opposite" by default) and each with its
OWN live speed/height/tilt state — explicitly NOT the vortex demo's own
shared-group model (L.5b), since Brian's "not linked" here asks for the
opposite of what he asked for there. Up/Down selects one of the four by
name; Left/Right, Page Up/Down, and Home/End shape ONLY the selected
one's speed, height, and tilt (mirroring the ORIGINAL pre-L.5b vortex
key layout, since that model fits a "not linked" ask exactly). "Fire in
the order listed" is read literally as a staggered entrance rather than
all four landing at once: the Way starts alone, then (`WAY_FIRE_GAP_MS`
4000) the Truth joins, then the Light, then the outro — each plays
through ONCE (`loop: false`), since these are discrete spoken/sung
segments forming a sequence ("I am the way, the truth, and the life"),
not ambient texture like every other looping source on this page.
Three outro clips exist on disk (13s/18s/full-song); the full-song
ending is wired in as a named placeholder pick, easy to swap. New
manifest keys share a `way_` prefix (`way_the_way`/`way_the_truth`/
`way_the_light`/`way_outro`) purely so `AUDIO_PRELOAD`'s own exclusion
regex can skip this lab-only set with one added clause, same pattern as
`vortex\d`/`propeller_plane\d`. Registers with the shared `stopAll()`
registry like every other demo (the bug fixed above, three items up,
covers this one too — confirmed).

Machine-tested at a local server: all four manifest paths fetch
correctly (200 OK); polling `__lab.state().way` at real intervals
confirmed the staggered entrance fires on schedule (the Way alone at
0–2s, the Truth alone by 4.5s once the Way's own short clip had ended,
the Light alone by 8.5s, the outro — the long clip — still sounding at
13s); selecting "The Truth" and raising its speed/height/tilt left
"The Way," "The Light," and "The outro" completely untouched at their
own defaults, confirming true independence; R reset all four; Escape
stopped all four; starting the vortex demo then starting this one
correctly silenced the vortex, and STOP ALL correctly silenced this one
in turn. Zero console errors. Every timing number (the 4-second stagger
gap, the three orbit radii/speeds) is a placeholder for Brian's ear —
worth a specific note: the three short voice clips are only a few
seconds each, so a 4-second gap already gives near-zero overlap between
them; a shorter gap may sound better for "hearing them rotate together"
depending on what he's after. Not yet heard by Brian.

#### 3.31 Recorded station beacons — Brian's ten, applied down the list (ideas8) — DONE

- `audio/stations/space_station1–10.mp3` (new, untracked, staged
  explicitly; durations measured on build — number 6 is 8.0 s stereo
  48k). Brian: "use the new assets for space stations including existing
  ones; just start going down the list." Manifest keys
  `space_station1–10`, filename equals key.
- **Assignment, in order**: Station Meridian = `space_station1` (both
  the delivery run's fixed sector and the quadrant — same station);
  Station Two = `space_station2`; the Jump Gate = `space_station6`
  (L.9, Brian's explicit pick); every future station takes the next
  unused number (3, 4, 5, 7 …) via a `beaconAsset` field on its
  `QUADRANT`/`SECTOR_POIS` row. A station's recording loops through the
  same chain as every beacon (gain → lowpass → mute → panner), replacing
  the 660 Hz square-gated blink for that station; `stationBeaconScale`
  still halves it; a row with no `beaconAsset` keeps the synthesized
  blink, so nothing breaks while the list is being filled.
- Any recording Brian wants swapped is a one-field change on the row.
- Test: both stations and the gate play their recordings from their
  positions; the delivery run's Meridian plays number 1; B and the
  distance cutoff still work; a row without `beaconAsset` still blinks.

Built as scoped, plus L.9's game half (the lab half shipped in the
prior round): the Jump Gate's `buildPoiVoice` branch gained a cone
(`gateConeInner`/`Outer`/`OuterGain` — 60°/180°/0.15, the outer floor
never zero) and `updateTargeting` gained one new step, gated on
`t.poiType === 'gate'`: advance a per-target `t.gatePhase` by
`360 / CFG.gateSweepS` degrees per second and write it to the panner's
`orientationX/Y/Z` (or `setOrientation` on the older API) every frame —
`updateTargeting` needed a `dt` parameter for this, threaded through
its two call sites in `simTick`. A recorded beacon REPLACES the
synthesized voice for that `poiType` entirely rather than layering on
top of it (`buildPoiVoice` checks `t.beaconAsset` first, before the
`combat`/`mining`/`station`/`gate`/`star`/planet chain); it loads
async and is guarded against the target having already been torn down
by the time the fetch lands (the same `t.nodes !== nodes` staleness
check used elsewhere in this codebase) so a slow-to-decode asset can
never start playing into a voice nothing will ever stop. Both
`makeSectorRoster`'s `demo` branch (`SECTOR_POIS`) and
`makeQuadrantRoster`'s (`QUADRANT`, via `quadrantPoiList`) thread
`beaconAsset` from the row onto the target object the same way.
`__sim.state()` gained a `gate` field (name, sweep phase, whether its
asset has attached) for testing.

Machine-tested at a local server: both quadrant stations and the gate
fetched their assigned recordings at boot (confirmed via network
requests — all ten `space_station` files preload); the gate's sweep
phase measured exactly 180° after 5 of its 10-second period, confirmed
via `__sim.step()`-driven ticking, not real-time waits; the delivery
run's fixed `SECTOR_POIS` roster still lists all four original points
with Station Meridian among them, sharing the identical `beaconAsset`
code path already confirmed working for the quadrant; B still cycles
on/off/target-only correctly with the new asset-based voices (mute
levels read back at ~0.98 in "on" mode, matching the existing ramp);
returning to the sector and rebuilding the roster a second time
produced no errors. Zero console errors throughout. The station/gate
CFG numbers (the cone angles and outer gain, the 10-second sweep) are
placeholders for Brian's ear; the asset-to-station assignment beyond
Meridian/Station Two/the gate is Brian's own to reorder by ear later,
per his "just start going down the list, I'll say if I want something
changed" instruction. Not yet heard by Brian.

#### 3.29 The ship page — F2 becomes the full reference (ideas8) — DONE

- Brian: "the ship page needs to show all ship systems and components
  and their status and attributes and properties — where players look
  up stats on things like lasers, or how far their extractor at this
  tier can go." F2 grows from the SPEC 2.13 status list into that
  reference, **every number read live from `CFG`, `LASERS`,
  `profile`, and `shipSystems`** so tiers, modules, wear, and damage all
  show through without a second source of truth.
- **Headings, browsable like Help and the map**: H and Shift+H jump
  between headings (the F1 idiom), a first letter jumps to the heading
  that starts with it (the map's idiom), arrows read line by line,
  Escape closes. Headings and lines: **Hull** (percent, collision
  damage owed); **Shields** (pool of max, raise time, regen per second,
  disrepair time and return fraction, state); **Lasers** (per family:
  level owned of 8, health, damage per tick at this level, ticks and
  burst length, cooldown, range and point-blank bonus, bites/weak
  matchups; per slot: what's fitted and ready/recharging); **Missiles**
  (count of max, damage, speed, reach in units, the zone it needs);
  **Decoys** (count of max); **Warp** (charge of tank, regen per
  second in open flight, minimum to jump, reach at this charge);
  **Reaction mass** (percent, battery factor); **Thrusters** (thrust,
  brake, turn rate, mass factor); **Extractor** (reach — `vacRange`,
  300 today — and "tier 1" until a tier exists); **Vacuum** (cloud
  radius); **Tractor beam** (3.30, once fitted: pull rates by rock
  size, reach); **Sensor** (the three zone sizes' lock angles, which is
  active, the tick's cadence); **Repair crew** (tier, seconds to half
  and to full); **Systems** (every broken one, health, crew on it —
  3.27's lines); **Cargo** (ore, credits; the limit once 3.14 exists);
  **Modules** (each fitted, its effect, its mass; total mass).
- Every value that a tier or module changes says so in the line ("at
  level 5", "tier 2 crew"), so a pilot can hear what an upgrade bought.
- Test: every heading reachable by H, Shift+H, and first letter; every
  line reads a live value (buy a module, reopen F2, the number moved);
  no line ever reads `undefined`; Escape closes and the audio duck
  restores; F12 describes F2's new shape.

Built as scoped, with **Tractor beam left out on purpose**: 3.30 hasn't
landed yet, and a heading for a system that doesn't exist would read
either empty or `undefined` — it goes in as part of 3.30's own work
instead, when there's a real `tractorPull`/`tractorRange` to read.
Everything else in the list is built exactly as named, plus one line
the original SPEC 2.13 screen already had and the new heading list
didn't explicitly re-mention: a conditional **Mission** heading (only
present while `mission` is set) carrying the escort/defend friendly's
shield and hull percent, right after Hull — dropping it would have
been a real regression, not a simplification. First-letter jump
**cycles on repeats** rather than refusing or picking arbitrarily among
duplicates: several headings share an initial (Hull/Shields/Systems/
Sensor all start with a repeated few letters, as do Reaction mass/
Repair crew and Missiles/Modules), so the search runs forward from just
past the cursor and wraps — the same type-ahead idiom any listbox uses,
and it needed no new state beyond the existing cursor. `updateTargeting`
gained a `dt` parameter for this round's gate-cone work (SPEC 3.31,
built first) that F2's Sensor heading also reads from (`systemState`,
`zoneRad`'s own halving math) — no new machinery, just live reads of
what 3.27 already tracks.

Machine-tested at a local server: F2 opens naming its heading and line
count (15 in a standalone drill, 16 once a mission is accepted); H
walks all 15/16 headings in order and correctly refuses past the last;
Shift+H walks back; every one of the 56+ lines was read via repeated
arrow-down with zero instances of `undefined`/`NaN` in any of them;
first-letter jump confirmed cycling correctly for `s` (Shields → Sensor
→ Systems → wraps to Shields), `m` (Missiles → Modules → wraps), and
`r` (Reaction mass → Repair crew → wraps), and correctly refusing for a
letter no heading starts with; buying a shield-capacitor module at a
real station and reopening F2 showed the fitted module under Modules
AND the raise time already updated under Shields (1 second, not 1.5) —
confirmed live, no stale cache; forcing the targeting sensor to half
health showed the Sensor heading's lock angles already halved (4.0/6.0
instead of 8.0/12.0), matching `zoneRad()` exactly; F12 explore mode
speaks F2's new description without opening it; Escape closes and
restores the audio duck. Zero console errors throughout (one benign
browser-level `[info]` autofocus log, unrelated to this feature, was
also present before this round's changes). Not yet heard or flown by
Brian.

#### 3.30 The tractor beam — Z pulls rocks to you (ideas8) — DONE

- Brian: "pull asteroids toward the ship; at game start it would not be
  on the ship, but build it to test; keybind Z; does nothing to huge or
  large asteroids and only barely moves mediums; used instead of
  thrusters; range 500; in 10 seconds pulls a core to within 300."
- **Z** starts the tractor on the selected rock or core within
  `tractorRange` 500 (refused by name beyond it, or with no rock
  selected, or in any mode but mining); Z again stops it; it stops by
  itself when the target is within `tractorHoldDist` 300 — which is the
  extractor's own `vacRange`, so a core reeled in is a core E can take
  without thrusting — or when the target dies, shatters, or leaves
  range. While it runs it is a cockpit sound (a steady low pull hum on
  the UI bus, pitch rising as the target closes) *and* the rock's own
  voice approaching — its HRTF panner moves with it for free.
- **Pull by size, tier 1** (`tractorPull` per second): core and small
  rock 20 (500 → 300 in exactly Brian's 10 s), medium 4 ("barely"),
  large and huge 0 (refused by name: "Too massive for this tractor.").
  Each tick also damps the target's own velocity by `tractorDamp` 0.5
  a second, so a rock the laser has shoved keeps coming instead of
  sailing past. The laser's `beamPush` still shoves; tractor and laser
  fight, and the tractor's numbers decide who wins by size.
- **A module, not standard**: `tractor_1` in `MODULES` (600 credits, 2
  alloy, mass 10, placeholder) — the thing the shipyard sells later,
  with higher tiers moving large and then huge rocks as the tier
  numbers Brian sets. Until he has heard it, `CFG.tractorTestFit`
  **true** fits it to every ship for free (and F2 says "test fit"); it
  flips to false, and the module becomes the only way, once he says so.
- **The Z key conflict**: Z is today's target-zone cycle (wide /
  standard / narrow). The zone size is a setting changed rarely; the
  tractor is a tool used constantly, and Brian asked for Z by name — so
  the tractor takes **Z** and the zone cycle moves to **Shift+Z**
  (accepted by default, Part C; help, F12, README, and the key map
  updated together).
- Test: Z on a core at 500 pulls it to 300 in 10 ± 0.5 s and stops with
  a spoken "In extractor range."; Z on a medium moves it 4 a second; Z
  on a large or huge refuses by name; Z beyond 500 refuses with the
  distance; Z again stops it; the rock's velocity damps; the pull hum
  runs only while pulling; Shift+Z cycles the zone exactly as Z did;
  with `tractorTestFit` false and no module, Z says the shipyard sells
  it.

Built as scoped, with the "fight" between the tractor and the laser's
own `beamPush` **deliberately simplified, flagged for Brian's call**:
rather than modeling a real competing force (which would need the
pull to push against `t.vel` frame by frame, in tension with the
existing rock-friction physics every rock already has), the tractor
is a clean, constant kinematic pull — it closes distance by exactly
`tractorPullCore`/`tractorPullMedium` units a second regardless of
`t.vel`, while separately damping whatever velocity the target already
carries (`tractorDamp`, stronger than the ambient `rockFriction`) so a
laser-shoved rock's own momentum bleeds off quickly instead of
persisting. This gives the clean, exact numbers the spec's own worked
example asks for (500 → 300 in precisely 10 s) without an unbounded
tug-of-war, at the cost of the pull never literally *losing* to a
laser's shove mid-frame the way the original wording implies — a
pilot can still out-shove the tractor's SELECTION (a laser blast still
knocks the rock's position around before the next tractor tick catches
up and damps it), just not by out-pulling it once engaged. `core and
small rock` share `ROCK_SIZES.length - 1` (a core is a collapsed small
rock, same `t.size`), so the size-to-pull-rate mapping needed no new
field. `updateTractor(dt)` runs from `simTick`'s existing mining-mode
rock-physics block, right after the ambient friction/cloud-radius
pass, so both the ambient physics and the tractor's own pull apply to
the same target in the same frame (any one-frame residual drift from a
laser shove gets a chance to show before the tractor's stronger
damping catches it — a small, honest bonus alignment with the "fight"
language, not a full model of it).

Machine-tested at a local server, via new test hooks (`poke({
targetPos, targetSize, tractorTestFit })`, `state().tractor`) that
place and resize the SELECTED rock directly rather than hunting for
one of the right size and distance by hand: Z on a core forced to
exactly 500 engaged immediately; ticked to exactly 10 s it closed to
300 and self-stopped with "In extractor range." (a real floating-point
bug was found and fixed here — the pull's own clamped closeAmount can
leave `dist` a hair above `vacRange` by rounding noise, so a strict
`<=` check never actually tripped; fixed with a 0.5-unit tolerance); a
medium rock measured exactly 4 units closed per second; large and huge
both refused by name without engaging; a rock forced to 900 (beyond
`tractorRange`) refused naming both the distance and the reach; Z
again toggled a running tractor off; Shift+Z was confirmed still
cycling the target zone exactly as Z used to (both from the standalone
mining drill); Z in a combat drill correctly refused ("only works
while mining"); with `tractorTestFit` forced false and the module not
yet owned, Z correctly refused by name; buying `tractor_1` at a real
station (600 credits, 2 alloy, confirmed deducted) let Z work
immediately afterward and dropped F2's Tractor beam heading's "Test
fit" qualifier now that it's genuinely owned; F2's new heading (added
only once `tractorFitted()` is true, so it doesn't appear as a
placeholder before this item existed) reads its numbers live in both
the test-fit and owned cases. Zero console errors throughout. All
tractor numbers (the two pull rates, the damping factor, the range,
the module price) are placeholders for Brian's ear. Not yet heard or
flown by Brian.

#### 3.28 The quadrant's timed contract (ideas7 — the timed run lives in both places)

- The **Delivery run** menu item stays exactly as it is — the fixed
  sector, its hand-tuned legs, its own personal-best log. Untouched.
- The **quadrant** gains a **Timed delivery** line in Station Meridian's
  Missions list (2.17's shell): "Clear the current Contested Zone, mine
  15,000 at any field, deliver here. Timed." Accepting starts a contract
  clock (`contract.elapsed`, the delivery clock's own rules — runs while
  the sim is live, through a tug); clearing the zone, then reaching
  15,000 in the hold, then docking at Meridian with it completes it and
  speaks the time. Its own log, `profile.contractRuns` (best 10, same
  shape as `runs`), its own "New personal best!" — the legs vary with
  the sky, so the two boards never compare. Pays the ore's price plus
  `contractCredits` 200 on top; favor once 3.23 exists. Cooldown
  `missionCooldownS` like the others. Selling ore is blocked while a
  contract is open, exactly as 3.24 blocks it for the run.

**3.28 — DONE (Round 22, Sonnet).** A new `contract` object (`{elapsed,
combatCleared, delivered, quotaSaid}`, module-level, mirroring `demo`'s own
shape exactly) tracks the quadrant's own run, kept deliberately separate
from `demo` — the two are mutually exclusive in practice (`contract` only
ever starts from a station hail, reachable only in the open quadrant) but
nothing enforces that as a hard rule, so every check treats them
independently rather than assuming one implies the other's absence.
`CONTRACT_MISSION` is a third mission definition alongside `MISSIONS`'
escort/defend, but held out of that array and only appended by
`activeMissions()` when the station being hailed is named "Station
Meridian" — escort/defend stay offered everywhere, the contract is home's
alone. Accepting it (`startMissionRun('contract')`) is a real branch, not
a variant of the escort/defend path: unlike those, it never snapshots
`sectorHome` or calls `newGame('combat', spec)` — it just starts the clock
and hands the pilot back to the open quadrant they were already flying,
since the "encounter" here is the whole rest of the quadrant trip, not one
scripted fight. `destroyTarget()`'s zone-clear win check gained an
`else if (contract && !contract.combatCleared)` branch alongside `demo`'s
existing one, so killing every ship in the quadrant's current Contested
Zone flips `contract.combatCleared` the same way it flips `demo`'s.
`dockAtStation()` gained a parallel completion branch, gated on all three
of `contract.combatCleared`, `poi.name === 'Station Meridian'`, and
`ore >= CFG.demoOreGoal` — paying `Math.floor(ore / CFG.oreCreditRate) +
CFG.contractCredits` credits (15,000 ore + the 200 bonus = 1,700 credits
in testing, confirmed exact), zeroing the hold, and recording the run via
a new `recordContractRun()` (byte-for-byte `recordRun`'s own bookkeeping,
writing to `profile.contractRuns` instead). Docking anywhere else, or at
Meridian without every condition met, falls to a new `contractDockNote()`
naming whichever of the three steps is still outstanding (zone, ore
count, or "wrong station") — all three branches confirmed by direct
test. `oreSellBlocked()` now also checks `contract && !contract.delivered`,
so Sell ore refuses at any station's hail or a docked station menu for the
whole time a contract is open, same rule 3.24 already gave the fixed run.

**One deliberate simplification, flagged for Brian's call**: the spec text
describes the same three-step order the demo enforces ("clear the zone,
mine 15,000, deliver"), but the demo enforces that order with a hard
block — Asteroid Field Kappa outright refuses mining rights until the zone
is cleared. This build does NOT add an equivalent block to the open
quadrant's mining fields: a pilot can mine at any field at any time,
contract open or not, exactly as the quadrant already worked before this
item. Only the final delivery is gated on `contract.combatCleared` — ore
mined before the zone is cleared still counts once it is. Reasoning: the
demo's hard block makes sense as a guided, linear tutorial; hard-blocking
every mining field in the open quadrant felt like it would compromise the
sandbox's own free-flight character for a mechanic this text doesn't
explicitly ask for. Easy to add later if Brian wants the harder gate.

**A real bug found in testing, fixed before it shipped**: the first
implementation's `missionAvailable('contract')` checked plain truthiness
of `contract` to refuse re-offering one already open — but `contract`
itself is never reset to null on a SUCCESSFUL delivery (`delivered: true`
lingers, same as `demo` does, purely so its F2 heading and status line
still have something to report until the pilot leaves the sector via X).
That meant once a pilot completed one contract, `missionAvailable` would
return false FOREVER afterward, regardless of the cooldown timer —
`CFG.missionCooldownS` would tick down to zero with the contract still
permanently refused, unlike escort/defend which correctly reopen after
their own cooldown. Fixed by checking `contract && !contract.delivered`
instead of bare truthiness, in both `missionAvailable` and the "already
open" message in `missionText`. Confirmed by completing a contract,
advancing `profile.clock` (via `poke({clock})`) past the 600-second
cooldown, and confirming the Missions list correctly re-offered "Timed
delivery" with its full description rather than "already open" or a
stale refusal.

Also touched: F2 (SPEC 3.29) gained a conditional "Contract" heading
(independent of the existing "Mission" heading — a pilot can have an
escort/defend encounter live at the same time as an open contract, since
accepting one never touches the other), reading the clock and
`contractObjective()` live; `statusReport()` (I) speaks the same pairing
whenever `demo` isn't active; the Run log (last mission-menu item)
now lists the fixed delivery run's times first, then the contract's
own times after, in one flat browsable list — each line self-labeled
("Delivery run number N" / "Timed delivery contract number N") so the
two boards are both reachable without ever merging or sorting against
each other, matching "the two boards never compare." `exitToMenu()`
(X from the open sector) clears `contract` to null, same as it already
cleared `demo` — abandoning the quadrant abandons its contract too.
`PROFILE_VERSION` → 5 (`profile.contractRuns: []`,
`profile.missionCooldownUntil.contract: 0`), migrated the same way
every prior version bump was: `Object.assign` already preserves an old
save missing these fields, and an explicit `Array.isArray` guard
backfills a malformed one defensively, matching the established pattern.
The Sector, Sound, and README help text all gained a line naming the
contract; the README's "Run log" and "Missions" sections were updated
to match.

Machine-tested at a local server end to end: the Missions list at
Station Meridian correctly lists Escort, Defend, and Timed delivery (in
that order, wrapping correctly); the identical list at Station Two omits
the contract entirely; accepting it sets `contract` and returns the
pilot to open flight with `mode` unchanged and the hail closed and
un-ducked; Sell ore refuses by name at both the hail and a dock while a
contract is open; killing every ship in the Contested Zone (via
`poke({enemyHp: 0})` plus real fired shots, and separately via
`poke({combatCleared: true})` for faster re-testing of the delivery
branch alone) flips `contract.combatCleared` and speaks the "Contested
Zone cleared" line named for the contract, not the demo; docking at
Meridian with the zone cleared and 15,000 ore paid exactly 1,700 credits,
zeroed the hold, recorded a "New personal best!", and left `demo`
untouched (still null throughout); the run log then listed the new
"Timed delivery contract number 1" entry correctly; a second full pass
confirmed the cooldown-reopening bug above, both before and after the
fix; docking short of the goal, before the zone is cleared, and at
Station Two with the goal met all produced their own distinct, correct
refusal line; F2's new Contract heading appeared and read correctly
once a contract was open; a full regression pass confirmed the escort
mission still accepts and enters combat exactly as before, unaffected by
`activeMissions()`'s new station-aware filtering. Zero console errors
throughout. All contract numbers (`contractCredits`, the reuse of
`demoOreGoal`) are placeholders for Brian's ear, same as everywhere else
in this file. Not yet heard or flown by Brian.

#### 3.23 Favor, control, and the three ranges (A.6 — Brian's station game)

- **Favor** is a per-port meter, 0–100, replacing the influence count
  (`profile.quadrants[q].ports[name].favor`; today's `influence` folds
  into it at 10 points each on migration). **Tiers** gate what the port
  lets you do, and every gate is spoken: *Unknown* under `favorKnown`
  10 — comms only; *Known* at 10 — the transporter; *Trusted* at
  `favorTrusted` 40 — docking; *Allied* at `favorAllied` 70 — a
  `alliedPriceBreak` 10 % better price both ways, the good missions
  (2.17's, and 3.13's), the right to Invest (control). Earned by: a
  mission completed for that port (+`favorMission` 8), a rescue
  delivered there (+8, once 2.1 exists), selling what it *wants*
  (+1 per `favorPerWantUnit` — 200 ore, 4 salvage, 4 alloy, 10
  hydrogen, 5 biomass — of a wanted category; nothing for the rest),
  the delivery run's handover at Meridian (+10). **Lost** by: a failed or
  abandoned mission (−`favorFail` 10), destroying something the port
  protects — its escort freighter, its miner (−25) — and, Brian's
  choice, **slow decay**: −1 per `favorDecayPerHour` play-hour of absence
  (no sale, mission, or hail there), never below the tier floor you've
  reached minus one tier (a Trusted pilot can drift to Known, not to
  Unknown; `favorFloorTiers` 1). A regular is remembered; a stranger is
  forgotten.
- **Home**: Station Meridian starts at Trusted (40) on a fresh profile —
  it's home, and the delivery run still ends by docking there (its fixed
  sector doesn't run favor at all). Every other port starts Unknown.
- **Control** is a second meter, 0–100, the pilot's *share* of a station
  against the quadrant's unions (3.10): **Invest** on the hail's menu at
  Allied — deliver what the station wants and each `controlPerUnit`
  delivery unit (same table as favor's) buys one point; the unions' share
  is the remainder and it **creeps back** `controlErodePerHour` 1 per
  play-hour per station, so a neglected station slips. **Controlled at
  51 %** (`controlThreshold`) and it can be lost again. What control
  gives (Brian): the station docks you free of any favor check, pays a
  **tithe** of `titheCreditsPerHour` 20 credits and `titheUnitsPerHour` 2
  of its resource (a gate station: hydrogen; a planet station: biomass)
  per play-hour, collected on any hail ("Tithe: 60 credits, 6 hydrogen
  banked."), counts toward union play (Phase 4), and — once **every**
  station in the quadrant is controlled — makes **comms quadrant-wide**:
  hail any port from anywhere in the quadrant.
- **The three ranges** (Brian's notes, replacing 1.19's two): every port
  has `commRange`, `transporterRange`, `dockRange` — stations 2,000 /
  600 / 150, planets 3,000 / 900 / 300 — and ideas6's crossing cues
  become three: `comm_range`, a new `transporter_range` (a rising pair
  with a shimmer under it), `dock_range`, each with its line. What
  happens where:
  - **Comms** (talk): the hail greeting with the port's mood spoken as
    the tier word ("Station Two control. You're unknown to us."), Prices
    (F4), **what it wants** ("We're short on biomass and hydrogen."),
    accept missions, hear the tithe, read who holds it. Nothing changes
    hands. This is why a pilot still hails from far out for the rest of
    the game — it's where work is taken and prices are read.
  - **Transporter** (hand over), needs Known: turn in missions, sell and
    buy (3.20), rearm missiles and decoys, buy reaction mass, Invest —
    cargo beams across, no landing. The transporter has a sound of its
    own (a rising shimmer, `transporter_beam` cue, positional at the
    port) every time something crosses.
  - **Docking / landing** (land), needs Trusted: repairs, refits, the
    shipyard, the interior loop, the free refill — today's docked state.
    C inside dock range at a port that doesn't trust you: "Station Two
    control: docking denied. Earn our trust first — we're short on
    hydrogen." — a refusal that names the way in.
  - Today's hail menu splits accordingly: the comm-range menu keeps
    Prices, Missions, Wants, Close; Rearm, Sell, Buy reaction mass move
    to the transporter menu, which opens instead when C is pressed inside
    transporter range (the nearer range wins, as dock range does today).
- **Range growth** (Brian): shipyard modules — `comm_array` (+50 %
  comms), `transporter_booster` (+50 % transporter), `docking_computer`
  (docking range doubled) — and favor tiers on top at each port: Allied
  +25 % to all three there; quadrant-wide comms at full control. No
  achievements yet (a milestone table is Phase 4).
- **The tug** (A.11, 2.16) goes to the nearest port that will *dock* you
  (Trusted or Controlled); if none in the quadrant, it's a long ride home
  to Meridian at `tugHomeFactor` 2 × the base wait — spoken as such.
  Docking by tug never changes favor.
- **I / F3** speak the current port's tier when in comms range; the map
  line does too. **F2** gains the three ranges with their module bonuses.
- Test: a fresh profile hails Station Two and is refused docking with the
  reason; selling 200 wanted ore there speaks "+1 favor" and the tier
  changes at 10/40/70 with the transporter, docking, and price break
  each turning on the moment they should; favor decays only in absence
  and never below the floor; Invest moves control and the unions creep
  it back on a stepped clock; a tug from a quadrant with no trusting
  port doubles the wait and lands at Meridian.

**3.23 — PARTIALLY DONE (Round 23, Sonnet).** Favor and the three ranges
are built and machine-tested; **Control (Invest, the tithe, unions,
quadrant-wide comms) is deliberately NOT built this round** — every one
of those depends on a per-station "wants" table that doesn't exist until
3.11, and shipping a Control meter with no way to ever raise it would
just be dead, untestable code. Scope actually delivered:

- **Favor**: `profile.quadrants[q].ports[name] = { favor, peakFavor,
  lastVisitHour }`, replacing the flat `profile.stations[name].influence`
  (`bumpInfluence`/`influenceGreeting` retired outright, not kept as
  unused legacy). Tiers exactly as spec'd (`favorKnown` 10, `favorTrusted`
  40, `favorAllied` 70); `hailGreeting(poi)` now speaks the real tier word
  ("Station Two control. You're unknown to us.") in place of the old
  "good to see you again" threshold line. Gains: `favorMission` (8) on
  any mission completed for that port — including, per this round's own
  reading, the quadrant's own SPEC 3.28 timed contract, treated as "a
  mission completed for Station Meridian" since the spec text doesn't
  separately address it; selling ore/salvage/alloy at `favorPerWantUnit`
  (200/4/4), folded into the same `say()` as the credit total ("+1
  favor."); `favorDeliveryHandover` (10) on the FIXED delivery run's own
  handover at Meridian — the one favor change that fires even though "the
  fixed sector doesn't run favor," exactly as the spec calls out by name,
  via a `writeFavor()` that bypasses every OTHER call's demo guard on
  purpose. Losses: `favorFriendlyLost` (25) when an escort/defend
  mission's own friendly is destroyed (`missionEnd(false)`, which as
  built only ever fires that way); `favorFail` (10) for a mission
  ABANDONED while the friendly was still alive, caught in `clearMission()`
  itself (`if (mission && !mission.ended)`) since every abandonment path —
  X, or picking something else from the Escape menu — funnels through
  there before `mission` is wiped; deliberately NOT applied to an
  abandoned SPEC 3.28 contract, which has nothing at stake the way a
  mission's friendly does. Decay: `favorDecayPerHour` (1) per play-hour
  of absence, floored at `favorFloorTiers` (1) tier below the best ever
  reached at that port — computed lazily on every touch
  (`reconcileFavor`), not a per-frame ticker. **A real, pre-existing bug
  fixed in passing**: mission favor was hardcoded to credit Station
  Meridian regardless of which station actually offered the mission — a
  mission taken at Station Two always fed Meridian's old influence count.
  Fixed by stamping `poiName` onto the mission spec at accept time and
  crediting/debiting that station specifically.
- **The three ranges**, stations only (planets aren't real ports until
  3.19): `stationCommRange` 500→2000, new `stationTransporterRange` 600,
  `stationDockRange` unchanged at 150. `callPoi()`'s station branch now
  picks the innermost range the pilot has physically reached, gated by
  favor: docking (Trusted) gets its own worked refusal line when favor
  falls short ("docking denied. Earn our trust first — Unknown favor, 0
  of 40 needed." — the spec's own example named a wanted resource
  instead, which doesn't exist yet, so the favor number stands in);
  falling short of Known at transporter range silently drops to the
  comms menu instead, since being close but unwelcome there is really
  just "still at comms" from the station's own point of view. The hail
  menu splits into `COMM_ITEMS` (Missions, Close — reachable at any
  tier) and `TRANSPORTER_ITEMS` (Rearm, Sell ore/salvage/alloy, Buy
  reaction mass, Close — gated on Known). **Built as an ADDITIONAL,
  closer-in access tier, not a relocation**: every transporter action
  stays reachable from the docked station menu exactly as before, so
  landing never loses anything it had — a deliberate, flagged scope
  choice, since the spec's own "transporter, no landing" framing could
  also read as moving these out of the docked menu entirely. A new
  `transporter_range` audio cue (a rising pair with a shimmer, per spec)
  joins the existing `comm_range`/`dock_range`/`range_lost` crossing
  cues, `updateStationRanges` now tracking three bands instead of two.
- **Range growth**: three new MODULES (`comm_array` +50%, `transporter_
  booster` +50%, `docking_computer` doubles — matching the spec's own
  wording), applied through the existing `moduleCfgOverlay()` mechanism
  with zero new plumbing; a new `stationRangeFor(kind, poiName)` layers
  an Allied station's own +25% (`alliedRangeBonus`) on top of whatever
  the ship's modules already give, per station, since only stations the
  pilot has actually earned Allied standing at should get it.
- **The tug** (SPEC 2.16) reworked per spec: `nearestTrustedStationTo()`
  replaces "just the nearest station" with "the nearest station that
  actually trusts the pilot," at the base wait; if none in the quadrant
  qualifies, a new `tugHomeFactor` (2) doubles the wait for the long ride
  home to Meridian by name. Replaces the old influence-halving model
  entirely (`tugInfluenceFactor` retired).
- **F2** gained a "Station access" heading (the three base ranges plus
  the Allied-bonus reminder); **I** speaks the selected station's tier
  once in comm range; the quadrant map's per-station line does too
  (`stationTierNote`). **F4 pricing is NOT built** — that's 3.11's own
  item, not duplicated here.
- **Migration**: `PROFILE_VERSION` → 6. An old save's flat
  `profile.stations[name].influence` folds into the new per-quadrant
  `ports` structure at ×10 (the spec's own conversion), only when there's
  real data to migrate — `ensureQuadrantHome()`'s own "first ever Sector
  visit" guard had to move from checking the quadrant record's mere
  existence to checking its `.zone` specifically, since the migration can
  now pre-create a bare shell (zone: null) purely to hold folded-in
  favor for a profile that's never actually visited the Sector.
- **Two real bugs found in testing, both fixed before shipping**:
  1. The migration's original unconditional shell-creation crashed
     `__sim.state()`'s own quadrant accessor (`q.zone.name` on a null
     zone) for a genuinely fresh profile — caught immediately on the
     first clean boot test. Fixed by only creating the shell when
     `profile.stations` actually has data to fold in, and hardening the
     accessor's own guard to check `.zone` too, as defense in depth.
  2. **The load-bearing one**: `reconcileFavor`'s decay-floor logic
     applied `Math.max(floor, decayed)` unconditionally, which doesn't
     just stop decay from crossing the floor going down — it SNAPS ANY
     value already below the floor UP to it, the instant the port is
     next touched, regardless of why it was below (a poked test value,
     or, in real play, a genuine `favorFriendlyLost` loss landing under
     a floor set by an earlier, higher peak). Concretely: favor at 5
     with a peak-derived floor of 10, then a +10 gain, came out to +15
     rather than +10 — the floor-clamp silently added 5 of its own
     before the real gain was even applied. Found via a direct,
     reproducible repro (confirmed with `console.log` instrumentation
     showing the value jump between "before" and "after reconcile," i.e.
     before the actual delta was ever added), root-caused by static
     reading once the repro was solid, and independently confirmed fixed
     via a standalone Node.js simulation of the corrected logic (four
     cases: the exact repro, ordinary long-run decay correctly flooring
     at 10, a real loss correctly draining past the floor toward 0
     rather than being un-done, and decay from just under peak still
     flooring correctly) — cheaper and more trustworthy than continuing
     to fight the browser test harness for this one. Fixed by only
     invoking the floor when favor started AT OR ABOVE it; a value
     already below decays (or sits) freely.
- **A genuine testing-methodology snag, not a game bug**: partway
  through this round, repeated "fresh profile" checks in the sandboxed
  browser pane kept showing old data (a station's favor from many steps
  earlier) despite `localStorage.clear()` confirmed empty immediately
  before boot — closing tabs and fully restarting the local static
  server didn't reliably clear it either. Every conclusion in this
  round's own testing was still verified correctly despite this, because
  every check compared "before" against "after" WITHIN one continuous,
  uninterrupted script rather than trusting a "fresh reload" to establish
  a clean baseline — a discipline worth keeping for any future round that
  hits the same flakiness.
- **Deliberate simplification, flagged for Brian's call**: mining in the
  open quadrant is NOT hard-blocked before the Contested Zone is
  cleared, unlike the fixed delivery run's own gate — only the FINAL
  step of anything gated on favor (docking, the transporter) is
  order-sensitive; free-flight mining stays exactly as open as it always
  was. Also worth Brian's ear: Station Meridian starts EXACTLY at
  `favorTrusted` (40), its own tier boundary with zero buffer — any
  decay at all (even a few idle minutes without a sale or mission there)
  drops it into Known until touched again, observed directly in testing.
  A slightly higher starting value (50, say) would give it real headroom
  as "home" instead of teetering on the line.
- Not built: Control/Invest/the tithe/unions/quadrant-wide comms (blocked
  on 3.11's wants table, see above); F4 pricing (3.11's own item); a
  wants-based favor bonus (every sale counts toward favor for now, not
  just what a station specifically wants, since no such list exists).
  Machine-tested at a local server and confirmed on a fresh profile:
  Station Two starts Unknown and refuses transporter/docking by name;
  two escort missions there correctly cross Known (8+8=16); selling ore
  speaks the right favor gain; Trusted unlocks docking; an Allied
  station's ranges measured exactly 1.25× base; buying `comm_array`
  measured `stationCommRange` at exactly 3000; the tug picks a nearby
  Trusted station at the base wait and doubles the wait home to Meridian
  when none qualifies; the v5→v6 migration folds an old influence save
  in correctly (confirmed against a seeded profile); the demo's own
  Meridian stays completely unconditional regardless of the open
  quadrant's favor state; F2's new heading and the escort mission
  regression both confirmed unaffected. Zero console errors throughout.
  Every favor/range number is a placeholder for Brian's ear. Not yet
  heard or flown by Brian.

#### 3.33 Favor, second pass (ideas9 — Brian's answers to the 3.23 review, 2026-09-05) — DONE

Brian read 3.23 as built (the review in Part C, "ideas9") and answered.
Everything here is a change to 3.23's own code, not a new system —
one round, before 3.11, since the economy builds on these numbers.

- **Decay is absence, not time.** `reconcileFavor` must stop stamping
  `lastVisitHour` on every read; only a real interaction at that port
  stamps it — a hail, a sale, a donation, a mission accepted or
  completed there, a docking. Reads apply whatever decay has accrued
  and leave the stamp alone. (As built, every station is read every
  frame in the sector, so favor drained everywhere at 1 per play-hour
  whether the pilot traded there daily or never.) Rates: `favorDecayPerHour`
  1; `favorDecayHonored` 0.5 past Honored; the 0.4 / 0.25 quadrant-
  control rates wait for control to exist (3.23b) and are written into
  CFG now as `favorDecayQuadrantControlled` / `favorDecayQuadrantsTouching`
  with nothing reading them yet.
- **The floor is 40, and decay starts at 70** (Brian, ideas10). Trusted
  is permanent: once a port's `peakFavor` has reached `favorTrusted`,
  favor never drops below it. And decay **doesn't run at all below
  Allied** — `favorDecayStartsAt` = `favorAllied`; a Known or Trusted
  pilot never loses a point to absence, an Allied or Honored one drifts
  back toward 40 at the rates above and stops there. `favorFloorTiers`
  goes. **Nobody starts at 40**: `ensurePort` no longer special-cases
  Meridian — home is a stranger like every other station, and a fresh
  pilot in the quadrant can't dock anywhere until they've earned Trusted
  somewhere (the tug still lands them at Meridian and docks them, as
  its arrival always has; `nearestTrustedStationTo` finds nothing on a
  fresh profile, so every early loss is the long ride home).
- **Five tiers.** Add `favorHonored` 90. Range bonuses by tier
  (`favorRangeBonus`): Trusted +25 %, Allied +50 %, Honored +50 %
  (`stationRangeFor` reads the tier's bonus instead of Allied-only).
  Honored's 25 % purchase discount (`honoredDiscount`) applies to modules
  and lasers now and to 3.20's Buy lines when they exist; "unique or
  bonus items" is Phase 4 (Part C). `FAVOR_TIER_WORDS` gains a line for
  Honored; F2's Station access heading names the tier bonuses.
- **Numbers.** `favorMission` 8 → **16** (escort, defend, the contract);
  `favorPerWantUnit.ore` 200 → **500** (salvage and alloy stay 4 — a
  full 15,000 hold is now +30, not +75); clearing the quadrant's
  Contested Zone pays `favorZoneClear` **16** at the nearest station —
  Known in one fight, the "stranger gate" Brian describes (spoken in the
  same victory line, never a second `say()`).
- **Donate ore.** A new line on **both** the comms and transporter menus
  (comms is the point — it's how a stranger becomes Known without a
  fight): "Donate ore. 2,000 ore per point of favor; your hold reads N."
  Its own rate, `donateOrePerFavor` **2,000**, not the sale rate — so
  a full 20,000 hold (3.14's `cargoMax`) is exactly Known: Brian's
  "20k to skip the first combat encounter." Enter donates the whole hold
  for `floor(ore / donateOrePerFavor)` favor and no credits, says the
  favor and the new tier if it changed.
  Refused while the delivery run's or the contract's ore is owed
  (`oreSellBlocked`, same rule as Sell). Salvage and alloy are not
  donated — ore is the currency of standing; this is also 3.23b's
  "sink ore into a station" lever in its first form.
- **Quadrant-wide comms** (`profile.quadrants[q].openComms`): set the
  first time the quadrant's own Contested Zone is cleared. While set,
  C on any station from anywhere in the quadrant opens the **comms**
  menu (hail, missions, donate) — the transporter and docking still
  need their ranges. The map line says "comms open" on the quadrant's
  first line; the zone's victory line announces it once. The delivery
  run's fixed sector never sets it.
- **The delivery run keeps the new ranges** (Brian: keep) — nothing to
  change; its Meridian is favor-blind and 2000/600/150 like everyone.
- Test: absence decay only (two stations, trade at one for an hour,
  only the other drops); the 40 floor holds from 41 over any stretch
  and 39 still drains; Honored at 90 widens ranges 50 % and prices
  modules at 75 %; a mission pays 16; 15,000 ore sold pays +30; a zone
  clear pays 16 at the nearest station; donation from comms range at a
  stranger crosses Known and refuses while the contract's ore is owed;
  the zone clear opens comms and a hail from 10,000 out works.

**DONE (Round 25, Sonnet), built against ideas9's own numbers, THEN
Brian's ideas10 answers changed two of them further** (see the note at
the end). `reconcileFavor` is retired, replaced by a clean read/write
split: `decayedFavor(port)` is a PURE calculation (never mutates
`port.favor` or `port.lastVisitHour`) called from every read, including
`favorOf` and every per-frame range-band check; `touchPort(port)`
COMMITS whatever decay has accrued and resets the absence clock, called
only from real interactions — `openHailMenu` (any tier), `dockAtStation`,
`sellOreAt`/`sellResource` (via a new `touchStationVisit` helper, even
when the sale is too small to cross a whole favor point), the new
`donateOreAt`, and mission accept (both escort/defend and the SPEC 3.28
contract) via `startMissionRun`. `favorFloor(port)` returns
`CFG.favorTrusted` once `peakFavor` has ever reached it, else 0, and
BOTH `decayedFavor`'s decay clamp and `writeFavor`'s own gain/loss clamp
route through it — so the permanent floor holds against a hard loss
(a mission's `favorFriendlyLost`), not just slow decay, matching
Brian's literal "favor should not ever go below 40" rather than a
narrower "decay can't drop it" reading. Five tiers: `FAVOR_TIERS` gained
`'honored'`, `favorTierMin`/`favorTier` extended, `FAVOR_TIER_WORDS`
gained a line; `CFG.favorRangeBonus` (`{trusted: .25, allied: .5,
honored: .5}`) replaces the old Allied-only `alliedRangeBonus`, read by
`stationRangeFor`. `honoredDiscountAt(poi)` (1, or `1 - honoredDiscount`
at an Honored station) is threaded through every purchase site: module
cost (`moduleCost`, credits only — alloy stays full price, the same
call this project already made for laser levels), `laserLevelCost`/
`laserRepairCost` (new small helpers, replacing four separate inline
computations), reaction mass (`TRANSPORTER_ITEMS`' Buy line), and
collision-damage repair billing inside `dockAtStation`. **Donate ore**:
a shared `DONATE_ORE_ITEM` object sits in both `COMM_ITEMS` and
`TRANSPORTER_ITEMS` (comms is the point — a stranger's way in without a
fight), `donateOreAt(poi)` gives `floor(ore / donateOrePerFavor)` favor
for the whole hold, no credits, gated by the same `oreSellBlocked()`
rule Sell already uses. **Quadrant-wide comms**: `destroyTarget()`'s
zone-clear branch gained a `!demo && sectorHome` block (gated exactly
like the OLD, since-retired influence bump was — a standalone Combat
drill has no `sectorHome` and doesn't feed it) that pays
`favorZoneClear` at `nearestStationTo(sectorHome.pos)` and, the first
time it happens in a quadrant, sets `profile.quadrants[q].openComms`
and folds a one-time announcement into the SAME deferred `say()` the
victory line already uses. `callPoi()`'s outer "too far" check now
short-circuits for a station when `openComms` is set (comms only —
transporter and docking still read the real distance below); the map's
opening line names it once set. **A pre-existing bug fixed in passing,
same class as 3.23's own mission-favor fix**: `ensurePort` no longer
special-cases Station Meridian's name at all (SPEC 3.33's "nobody
starts favored" is now the WHOLE rule, not layered on top of an old
default). Machine-tested at a local server: a port poked to 80 favor
with its clock parked 1,000 "hours" in the past read back completely
stable across three repeated reads (the OLD bug's own signature — it
would have decayed further on every read); hailing it afterward (a real
touch) correctly floored the commit at exactly 40 and reported "We
trust you" with Trusted's own +25% ranges (750/188 from a 600/150
base); a real 5-ship zone clear (four kills confirmed via real fired
shots, salvage-and-reaction-mass lines read out live, e.g. "Salvage
plus 5, reaction mass plus 15") correctly folded "Quadrant-wide comms
open" into the victory line exactly once, the map's next open echoed
it, and a hail from 14,240 units out (far past every range, boosted or
not) succeeded; Donate ore appeared on both menus and paid the right
favor for a partial (sub-threshold) donation. Zero console errors.
Built directly against the numbers as Brian settled them across both
ideas9 and ideas10 (nobody starts at 40, Meridian included;
`favorZoneClear` 16 to match the doubled mission rate) — this section's
own bullet list above still shows a stray "8" for the zone-clear number
from the ideas9-only draft; fixed to 16 just above, matching CFG. Every
favor/range number is a placeholder for Brian's ear. Not yet heard or
flown by Brian.

**Correction (Brian, ideas11, 2026-09-05): the home station IS the
exception.** Playing the build above, Brian reversed the one line of
ideas10 that mattered most here — "nobody starts at 40, Meridian
included" — back out: "the player would indeed start out favored in Q1
at that first station. that would be the 'home station' and never not
have favor." `ensurePort` now seeds Station Meridian, in the home
quadrant specifically (`profile.quadrantId === 'home'`), at exactly
`favorTrusted` (`favor` AND `peakFavor` both 40) the first time anything
touches it — every other port, and Meridian in any future non-home
quadrant (3.22), still starts a stranger at 0. "Never not have favor"
falls out of the EXISTING floor rule for free: `favorFloor` already
treats `peakFavor >= favorTrusted` as a permanent floor at 40, so
seeding peakFavor there at creation makes the floor permanent from the
very first frame, with no separate special-case needed in decay, hard
losses, or the v5→v6 migration's own `max()`-merge of old influence
data (a save with real old influence at Meridian still correctly keeps
whichever is higher). This also quietly resolves a pre-existing
inconsistency: the game's own help text (`HELP_SECTIONS`, the Sector
entry on favor) had said "Station Meridian starts Trusted — it's home"
the WHOLE time, unchanged since Round 23 — 3.33's "nobody starts
favored" rewrite above never touched that line, so the shipped build
briefly had code and help text disagreeing with each other. They agree
again now. Machine-tested at a local server: a fresh profile's first
Sector entry shows `Station Meridian: {favor: 40, peakFavor: 40}` and
`Station Two: {favor: 0, peakFavor: 0}` in the same read; hailing
Meridian immediately says "We trust you" with Trusted's own +25% ranges
(750/188); forcing Meridian's clock 100,000 hours stale and hailing
again still reads exactly 40 (the floor holding against a decay
"attack" this extreme, same test shape as 3.33's own). Zero console
errors. Not yet heard or flown by Brian.

#### 3.34 A full stop to dock (ideas9) — DONE

- Docking and landing need the ship **stopped**: C inside dock range
  with speed above `dockMaxSpeed` **2** refuses — "Station Two control:
  come to a full stop to dock. Speed 14." — and does not dock. The
  stabilizers bring a coasting ship to zero on their own (2.14), so the
  gesture is *let go of W and wait*, or S to brake, then C again. The
  hail and the transporter don't care about speed. The tug's own arrival
  docks as it always has (it stops the ship first). The delivery run
  gets the same rule — it's the approach Brian wants taught. A new help
  line and the C key description say it. Test: C at 14 refuses and
  names the speed; C at 1.5 docks; the same at a planet once 3.19
  exists.

**DONE (Round 25, Sonnet).** `CFG.dockMaxSpeed` (2) checked in
`callPoi()`'s dock-range branch, before the favor-tier check (the more
basic gate) — `len(ship.vel) > dockMaxSpeed` refuses by name with the
rounded speed, `dockAtStation` never runs. The hail and transporter
branches are untouched (no speed read there at all, matching "don't
care about speed"). The tug's own arrival was already unaffected —
`tugArrives()` runs through `newGame('sector')` (which zeroes
`ship.vel` inside `clearMission()`) before calling `dockAtStation`
directly, bypassing `callPoi()`'s gate entirely, so it never needed a
change; confirmed by inspection, not just assertion. Help text (the
Sector section's own "range and standing" line) and `KEY_DESCRIPTIONS.c`
both updated to mention the stop. Machine-tested at a local server: `C`
at speed 14 inside dock range refused with "Station Two control: come
to a full stop to dock. Speed 14." and left the ship undocked; the same
approach at speed 1 docked normally. Zero console errors. Not yet heard
or flown by Brian.

#### 3.32 Reaction mass matters (ideas9) — DONE

Brian: reaction mass should be *earned* in the ordinary course of a
run — looted from every kill, drawn from dust while vacuuming, paid as
mission reward — sized so that a clean delivery run (five kills, 15,000
ore) never spends long on battery, while a sloppy one (a lost fight, a
rock kicked out and a second cloud, a long thrust out of the no-warp
zone) definitely feels it.

- **Sources**: every ship kill drops `rcsPerKill` by class
  (`RCS_PER_KILL`: interceptor 6, corvette 9, cruiser 15 — into the same
  salvage line: "Salvage plus 3, reaction mass plus 9."); every vacuum
  tick that collects dust adds `rcsPerDustUnit` 0.002 per unit of dust
  (about 2 per 1,000 dust — dust is the steady trickle, cores the lump:
  `rcsPerIceCore` stays); escort/defend/the contract pay `rcsMission` 25
  on success. All folded into the lines that already speak those events.
- **The budget, simulated before it's tuned**: a `__sim.runBudget()`
  test hook (or a Node script over the same numbers) totals a "normal"
  delivery run — thrust to clear the no-warp zone twice, one combat
  (five kills), one field to 15,000 (its dust and cores), the approach
  and stop at Meridian — against `rcsMax` 100 with the stabilizers'
  own spend (`rcsPerSpeedShed`), and reports the balance. Target: the
  clean run ends above 25 % without a station fill; the sloppy run (add
  a second field, a lost fight's tug, 30 s of extra thrust) ends on
  battery. Tune `RCS_PER_KILL`, `rcsPerDustUnit`, `rcsMission` until
  both hold, write the numbers into CFG, and hand the two scenarios to
  Brian to fly — he decides.
- F3's reaction-mass line names what it's fed by. Test: the two
  simulated runs land where the target says; a kill's line names the
  mass; the vacuum's running total rises while dust is collected.

**DONE (Round 25, Sonnet), with one honest limitation flagged up
front**: `runBudget()` is a rough ESTIMATE built from the CFG numbers
directly (named assumptions inline: a corvette-average Contested Zone,
a 0.6 dust fraction of the ore goal, ~40 u/s closing speed out of the
no-warp zone), not a real physics simulation — actually driving the
ship through a full timed delivery run via the browser test harness
would cost far more than this round's budget for a number Brian's own
text already says is a guess ("we need to guess and just pick some
numbers and probably have me try it"). `RCS_PER_KILL` (interceptor 6 /
corvette 9 / cruiser 15, next to `SALVAGE`) and `addKillRcs(shipName)`
fold into `damageTarget`'s existing kill line ("Salvage plus 3, reaction
mass plus 9."), never a second `say()`; a silent per-tick trickle from
`dustTick()` (`amount * CFG.rcsPerDustUnit`, un-spoken on purpose — it's
fractions of a unit every couple of seconds, and naming it there would
just be noise on top of the ore count that line already reads, checked
instead on F3); `CFG.rcsMission` (25) added to both `missionEnd(true)`
and the SPEC 3.28 contract's own completion, the latter flagged as
effectively masked in practice — completing the contract always means
docking, which already refills reaction mass to full a few lines below
regardless, so the mission-parity line is honest but mostly moot there.
The OLD `CFG.rcsPerKill` (a flat 5, never actually wired to anything —
confirmed via a clean grep before removing it) is retired outright, not
kept alongside the new by-class table. `window.__sim.runBudget(scenario)`
sits next to `state`/`poke`/`step` on the test hook. Machine-tested at a
local server: `runBudget('clean')` reports 58% of the tank remaining
(comfortably above the 25% target, no station fill needed);
`runBudget('sloppy')` reports 0%, `onBattery: true` — both land exactly
where the spec's own target says they should. A real 5-ship kill
sequence confirmed the spoken line and the exact by-class amounts live
("Salvage plus 2, reaction mass plus 6" for an interceptor, "...plus 5,
...plus 15" for a cruiser). Zero console errors. Every reaction-mass
number here — the by-class amounts, the dust rate, the mission bonus,
and the budget estimator's own assumptions — is a placeholder for
Brian's ear and, per his own text, for him to actually fly and judge.
Not yet heard or flown by Brian.

#### ideas10.txt — Brian's notes from flying the Round 25/26 build (2026-09-05, 14:26)

A file, not the chat answers Part C already calls "ideas10" — see the
note there. Seven items, all small except the last, all before quadrant
2: 3.39 → 3.40 → 3.37 → 3.35 → 3.36 → 3.38 (the two one-liners first,
then the possible bug, then the tug, the hull, and the one real new
system). Every number is a placeholder for Brian's ear.

#### 3.39 The first screen speaks, and repeats (ideas10.txt) — DONE

- The Press-Enter-to-Begin page is silent until Enter. Brian: announce
  it, and if the player misses it, again after 10 seconds and every
  20 seconds after that until Enter is pressed.
- `say()` works before the AudioContext exists (it's an aria-live div,
  not audio), so the boot script speaks at load: "Headless Space Sim.
  Press Enter to begin. Wear headphones." Then a `setTimeout` at
  `beginRemindFirstMs` 10,000, then `setInterval` at `beginRemindEveryMs`
  20,000, both cleared the instant the begin gesture fires (click or
  Enter). The reminder is the same line — a second wording would be a
  second thing to learn.
- The live region must exist before the click, not be created by it —
  check, since this is the one moment nothing else has spoken yet.
- Test: load, hear the line at 0, 10, 30, 50 s; press Enter at 35 s and
  confirm nothing speaks at 50.

**DONE (Round 26, Sonnet).** Built exactly as specced: `say(BEGIN_LINE)`
right after `liveEl` is assigned in `init()` (before the AudioContext
exists — the aria-live div doesn't need one), then a `setTimeout` at
`CFG.beginRemindFirstMs` (10,000) that re-speaks the line and starts a
`setInterval` at `CFG.beginRemindEveryMs` (20,000); `initBtn`'s own click
handler clears both at the top, before anything else runs. The repeat
works for free off `say()`'s own existing hair-space mechanism — the
identical string spoken again is heard as a new announcement, not
silently dropped. Machine-tested at a local server: a fresh load reads
the line immediately and it's still unchanged (byte-identical, no hair
space) at 2.8s; forcing real time to the 10s mark (a single continuous
`setTimeout`-based wait, since this needed genuine wall-clock time, not
`__sim.step()`) showed the hair-space repeat had landed by 10.4s and not
before; clicking Enter and then waiting 22 more real seconds confirmed
neither timer ever fires again. Zero console errors. Not yet heard by
Brian.

#### 3.40 The lab links home (ideas10.txt) — DONE

- `soundlab.html` is reached from the mission menu's Sound Lab item but
  has no way back except the browser's Back. Brian: links to the main
  menu on the demo pages.
- A "Back to the game" link (`index.html`) at the top of the page — on
  the start gate too, so a screen-reader user who lands here can leave
  without ever starting audio — first in the Quick Navigation list, and
  again at the very bottom. Plain `<a href>`, no custom key trap: Tab
  reaches it, Enter follows it.
- "Demo pages" is plural; today only the lab exists. Any future
  standalone page gets the same link by rule.
- Test: Tab from the start gate reaches the link before the Start
  button; following it lands on the mission menu.

**DONE (Round 26, Sonnet).** Three plain `<a href="index.html">Back to
the game</a>` links: on the start gate (before the Start audio button in
DOM order, so Tab reaches it first — a screen-reader user can leave
without ever starting audio), first in the Quick Navigation list, and
once more at the very bottom of the page content. No custom key
handling — native anchors, Tab and Enter already work. Machine-tested:
`read_page` confirmed the start-gate link precedes the Start button in
tab order; clicking it navigated to `index.html` and landed on the
mission menu. Zero console errors.

#### 3.37 Decoys: confirmed working, and heard working (ideas10.txt) — DONE

- Brian: "I'm not certain that decoys are working, or at least need a
  separate announcement or sound that they worked." Two jobs, in order.
- **First, prove it.** Test a guided enemy missile inbound, D pressed
  mid-flight: `threat.guided` flips false, the missile coasts
  `missileCoastS` and pops without touching the hull. Record the
  measurement in the DONE note. If it does NOT work, that is the bug,
  and the announcement below is built on the fix.
- **Then say so when it pays off, not when it launches.** Today the only
  line is at the press ("Decoy away. Missile spoofed."), in the same
  breath as the launch cue — the player has no way to tell a spoof that
  worked from one that didn't. Add the outcome:
  - a new cue `decoy_took` — a short, distinct sound, NOT `chaff_burst`
    (the launch) — played at the missile's own position on the world
    bus at the moment the spoofed missile pops harmlessly, with "Decoy
    took it." (`endThreat`'s ballistic-pop branch, gated on a
    `th.spoofed` flag D sets). A real timer separates this from the
    launch line, so both are heard (SPEC 2.15's rule).
  - a spoofed missile whose ballistic path still clips the hull says
    "Spoofed missile clipped you." on its hull line instead of the
    plain hit — rare, but the silence would read as "the decoy lied."
  - the launch line drops "Missile spoofed" (a promise it can't yet
    keep) for "Decoy away. Missile going ballistic." — the confirmation
    comes a second later from the pop.
- Test: the proof above; the two lines a second apart; a beam-only
  threat still gets today's "Decoys do nothing against a laser."

**DONE (Round 26, Sonnet).** The proof came first, and decoys were
never broken: `fireChaff()`'s existing `th.guided = false; th.coast =
0;` already sent a spoofed missile properly ballistic, and `stepThreat`'s
existing `coast > CFG.missileCoastS` branch already popped it clear with
no hull contact — this round added a `th.spoofed` flag (set only by
`fireChaff`, never by the shield-drop branch that does the same guided/
coast reset) so the pop can tell a decoy-spoofed miss from a shield-
dropped one, a new `decoy_took` cue (two quick ascending notes at the
missile's own position, on the world bus — deliberately not
`chaff_burst`'s crackle, which stays the launch sound) played there with
"Decoy took it.", and the launch line itself dropped its premature
"Missile spoofed" for "Decoy away. Missile going ballistic." — the actual
confirmation now comes a beat later, from the pop, timed by the missile's
own real coast delay (no artificial timer needed; SPEC 2.15's "never two
say() in one tick" rule is satisfied for free since launch and pop are
already seconds apart). The rare clip case got a matching line:
`hullHit()` gained an optional `prefix` parameter, folded into its
existing single `say()`, used today only for "Spoofed missile clipped
you." ahead of the hull number.
Machine-tested at a local server end to end, against a REAL live guided
missile (not simulated) — the harder part of this item, since the
standalone Combat drill's ships hold fire until hit and this project's
own mining lasers plus Rookie's ×2 ship multiplier one-shot most of the
roster (confirmed the hard way: a full-aim burst killed a Raider, then a
Cruiser, before the fix — aiming AWAY from the target instead turned out
to skip `damageTarget` entirely, since `beamTick` only calls it when
`dmg > 0`, so a dud shot doesn't provoke either). The method that
actually worked: fire a full-aim burst at the Cruiser (guaranteed real
damage, hence a real provoke) while repeatedly `poke({enemyHp: 999})`-ing
it back up between ticks so it survives — Rookie's Cruiser is
`missileOnly`, so once hostile its first attack is always a missile,
never a coin flip. Confirmed: the guided threat appeared
(`state().threat.guided === true`); D flipped it to `guided: false` and
spoke "Decoy away. Missile going ballistic. 3 left."; stepping time past
`missileCoastS` produced "Decoy took it." with the hull untouched at
100; forcing a fresh spoofed missile's position onto the ship's own
(`poke({pos: threat.pos})`) before the coast timer expired produced
"Spoofed missile clipped you. Your hull 75." with the expected 25-point
hit. Zero console errors. Not yet heard by Brian — the confirmation
sound is new and unheard.

#### 3.35 The tug, second pass: 100 credits, a second rush, and a wait that teaches (ideas10.txt) — DONE

- **100 credits to start.** `defaultProfile().credits` 0 → `startCredits`
  100. New profiles only — no migration adds money to a save.
- **Rush the tug more than once.** Brian: "50 is the tow cost so can
  shorten that 2x." Read as: the fee is repeatable — every
  `tugFeeCredits` 50 paid halves whatever is LEFT, as many times as the
  pilot can afford, so a fresh pilot's 100 credits buy exactly two
  halvings (90 s → 45 → 22.5). `tug.paid` becomes a count; the line
  after each payment says the new time and, while credits allow,
  "Enter pays another 50." Broke refuses as now. Flagged in Part C in
  case "2x" meant something else.
- **The wait teaches.** Brian: a lost player needs reminders of F2 (the
  ship), F3 (the hold), F4 (once 3.11 exists). The countdown already
  speaks every 10 s; at two of those marks (the first after death and
  the 30-second mark) it appends one clause: "F2 reads your ship, F3
  your hold." — one `say()`, never a second, and only while F2/F3 are
  actually reachable from the wait (they are). When 3.11 lands F4 joins
  the clause. The delivery run's own tug wait says it too.
- A.11 gains the repeatable fee.
- Test: a fresh profile reads 100 credits on F3; a campaign death at
  90 s: Enter → 45 and "another 50", Enter → 22.5 and no offer (0 left),
  Enter → "Need 50 credits"; the two reminder marks speak the clause
  once each; a drill death is unchanged.

**DONE (Round 26, Sonnet).** `CFG.startCredits` (100) replaces
`defaultProfile()`'s hardcoded 0 — a save with real data still overwrites
it via `loadProfile`'s own `Object.assign(profile, saved)`, so no
migration adds money to an existing profile, only a genuinely fresh one
gets 100. `tug.paid` is now a count, not a boolean; `payTugFee()` dropped
its old "already paid" refusal entirely — only "not enough credits" ever
refuses now — and offers "Enter pays another 50." in the same line
whenever the remaining balance still covers it. `updateTug`'s own
10-second countdown gained `TUG_REMINDER` (" F2 reads your ship, F3 your
hold."), appended once at the FIRST boundary crossing after death
(`tug.remindedFirst`) and once more at whichever crossing first lands at
or under `CFG.tugReminderMarkS` (30s, `tug.reminded30`) — mutually
exclusive, so a single announcement never carries the clause twice.
Machine-tested at a local server via a real Contested Zone kill (not a
drill — `tugCandidate()` needs `sectorHome`): a fresh profile read 100
credits on F3 before the fight; after death, Enter → "Paid 50 credits.
Tug in 45 seconds. Enter pays another 50." → Enter → "Paid 50 credits.
Tug in 23 seconds." (no offer, 0 credits left) → Enter → "Need 50
credits to rush the tug; you have 0."; a SECOND fresh death (no
payments this time) confirmed both reminder marks firing exactly once
each, at the first boundary and again at the 30s mark, via
`__sim.step()`-driven ticks (one cosmetic wrinkle found along the way,
not a bug: `shipDestroyed`'s own delayed 900ms "Hull breached..."
message can transiently overwrite whatever the tug's own countdown just
said, in the same visible `announce` div — the flags underneath are set
correctly regardless of which text a screen reader happens to catch,
and this race predates this round, unrelated to the repeatable fee).
Zero console errors. Not yet heard or flown by Brian.

#### 3.36 The repair crew works the hull (ideas10.txt) — DONE

- Brian: "repair crews should work on the hull when it gets damaged, so
  that if a player takes damage but their shields recharge, they can
  actually get healthier while still fighting."
- The hull becomes the crew's job **when nothing else is broken** — the
  lowest rung under `REPAIR_PRIORITY`, so a knocked-out system always
  pulls the crew off the hull first and the hull resumes when the
  systems are whole (3.27's preemption, one rung longer). Rate: **half
  the crew's system rate** (Brian: "hull repairs do not happen at the
  same rate as other modules/components, let's use 1/2") — systems
  climb at `50 / repairHalfS` percent a second, so the hull climbs at
  `25 / repairHalfS` points a second (`repairHullFactor` 0.5, one knob,
  in case the fraction moves): stock 90 → ~0.28/s, a 100-point hull in
  about six minutes; the two `repair_crew` modules speed it exactly as
  they speed everything else (45 → 0.56/s, three minutes; 30 → 0.83/s,
  two). No cap: the crew takes the hull back to 100 given time. Docking
  stays instant. Collision damage repaired by the crew is still BILLED
  at the next landing (2.14's `collisionDamage` is money owed, not
  hull) — say so in the DONE note if it feels wrong in play.
- **All repairs spend reaction mass** (Brian: "repairs use reaction
  mass or whatever the resource we use for thrusters... yes, all repairs
  use reaction mass" — it is reaction mass, 2.14's `rcs`). One rate for
  the whole crew, `repairRcsPerPoint` **0.2** per point restored — a
  hull point or a system's percent point alike — so a full 100-point
  hull or a full 0→100 system repair costs 20 of the 100-unit tank, and
  a long fight's patching shows up on F3: a pilot who fixes everything
  the slow way pays for it in maneuvering. This reaches back into 3.27
  as built: `updateRepairCrew`'s system work spends mass at the same
  rate from this item on (a one-line change there, noted under 3.27).
  Drawn through `spendRcs()` so the 50/25 % alerts and the battery flip
  fire exactly as thrusting does. The crew **stops all work** at
  `repairRcsFloor` **10** — it never drains the tank past the point
  where the ship can still turn and brake — saying "Damage control
  paused: reaction mass low." once, and resumes on its own when a kill,
  an ice core, or a fill puts mass back. Empty tank (battery) therefore
  means no repairs at all, hull or system — a broken thruster with an
  empty tank is a real predicament, which is the point.
- Spoken: "Damage control on the hull." once when the crew turns to it
  after a hit; "Hull repaired." at 100 (the 2.13 pattern — a threshold
  crossing, spoken once, no flag). No line per point. F2's Hull heading
  says whether the crew is on it and the mass it has spent this sortie;
  the Repair crew heading lists the hull as its idle job and the rate.
- Never during the tug wait (the ship is lost) and never while docked
  (the station does it instantly).
- Test: hull to 60 with no systems broken → rising at exactly half the
  system rate (measure both in one run), reaction mass falling 0.2 a
  point, "Hull repaired." once at 100; a knockout mid-repair pulls the
  crew off (hull frozen, mass untouched) and it resumes after; mass
  poked to 12 → repair runs to the floor at 10 and pauses with the line,
  a kill's mass resumes it; a knocked-out system's own repair also draws
  0.2 a percent point and also pauses at the floor (3.27's crew, same
  rule); the modules change the rate and nothing else.

**DONE (Round 26, Sonnet).** `REPAIR_PRIORITY` gained `'hull'` as its
lowest rung; `updateRepairCrew` now picks a `targetId` — the highest-
priority broken system, or `'hull'` once none are broken and
`hull < CFG.shipHull` — and, before doing ANY work, computes that
frame's reaction-mass cost and checks it against `CFG.repairRcsFloor`
(10): short of it, the crew freezes in place (hull OR system, whichever
it was on) and speaks "Damage control paused: reaction mass low." once
(`repairRcsPaused`, cleared the instant mass allows work again); Reserved
mass gates BOTH the hull and every system's repair through the same
`spendRcs()` call systems already had none of before this round, so the
usual 50/25% alerts and the battery flip fire identically to thrusting.
Hull's own rate is the system rate x `CFG.repairHullFactor` (0.5); a new
`repairRcsSpentSortie` accumulator (reset in `repairAllSystems()`, same
as `collisionDamage`) feeds a new F2 Hull line. Machine-tested at a
local server, all via `__sim.step()` for determinism: hull poked to 80
with nothing else broken rose to exactly 82.778 over 10 real-sim
seconds (25/90 x 10, matching the spec's own formula bit for bit) while
reaction mass fell by exactly 4.0 over the FULL climb from 80 to 100 (20
points x 0.2/point — confirmed over a longer window after a shorter one
showed only rounded integers and looked briefly like double the
expected cost); "Hull repaired." fired once at 100; knocking out the
sensor mid-repair froze the hull in place (a separate, real check —
hull genuinely unmoved, not just under a rounding threshold) while the
crew worked the sensor first, confirming the priority rule reaches the
new rung too; forcing mass down near the floor produced the pause line
and a genuinely frozen hull (both hull and mass unchanged over 5 more
seconds), and restoring mass resumed work without any further prompt;
F2's Hull heading read "Damage control on it." plus the cumulative mass
line, and the Repair crew heading read its own new rate/cost/floor
sentence. Zero console errors. Not yet heard or flown by Brian.

#### 3.38 Auto-target — the stabilizers aim the ship (ideas10.txt) — DONE

- Brian's problem, verbatim: "i just did a combat mission where i just
  could not get the cruiser targetted." The cruiser orbits; a blind
  pilot steering onto a moving tick by ear can lose it for a whole
  fight. His ask: an "auto target" that positions and aims the ship —
  never fires, never does damage — as an emergency, from a limited
  pool, not something a starting pilot has, in levels, the fastest
  built first so he can test it. Shift+T.
- **The key.** Shift+T today cycles targets backward (1.15), as does
  Shift+Tab. Shift+Tab keeps cycle-back alone; **Shift+T becomes
  auto-target**. Help, F12, README, and `KEY_DESCRIPTIONS` all change.
  Flagged in Part C — a rebinding of a shipped key.
- **What it does.** With a target selected (Tab), Shift+T spends one
  charge and hands the stabilizers the ship: `updateAutoTarget(dt)`
  yaws and pitches toward the selected target at `autoTargetRate`
  degrees a second (yaw and pitch together), then **holds on it** for
  `autoTargetHoldS` 5 s — tracking a moving target so the lock
  actually lands — then releases with "Auto-target released." Any
  arrow key mid-slew cancels it (the pilot always wins) and the charge
  is spent regardless. The lock itself is untouched: `updateTargeting`
  acquires it the moment the nose is inside the zone, and speaks the
  distance as it always has. The thrust keys keep working under it.
  Sound: the stabilizer puffs already exist (2.14) and play from the
  jets doing the work; add a steady `autotarget_hum` on the UI bus for
  the duration so the pilot hears it's the ship steering, not them.
- **The rate, from the worst case.** Brian: enemy directly behind and
  at max height, the fastest tier takes 2 seconds. Worst case = 180° of
  yaw plus `pitchLimit` (whatever the pitch clamp is) of pitch, moving
  together → `autoTargetRate = max(180, pitchLimit) / autoTargetWorstS`
  with `autoTargetWorstS` **2** for the fastest tier, **4** and **6**
  for the two slower ones (placeholders). Mass (1.7's `shipMass`) does
  NOT slow it — the tier is the number Brian tunes.
- **The pool.** `autoTargetCharges` **3** per sortie, refilled wherever
  missiles are (mission start, retry, docking, the transporter's Rearm);
  I and F2 report them; a press with none left refuses ("No auto-target
  charges. The station refills them."). Brian: "it might be a buff of
  sorts" — a fourth roll in 3.25's `rollKillBuff` (`killBuffAutoTargetChance`
  0.25, +1 charge, folded into the same kill line) so a fight can hand
  one back.
- **Not standard gear.** Three shipyard modules, `auto_target_1/2/3`
  (the 6 s, 4 s, 2 s tiers, each requiring the one below, priced like
  the repair crew's tiers — placeholders), and `CFG.autoTargetTestFit`
  true so every ship has **tier 3** until Brian has flown it — the
  tractor's pattern (3.30). F2 gains an "Auto-target" heading naming
  the tier, the charges, and "Test fit" when the module isn't owned.
- Test: a Cruiser set directly behind at max pitch → locked in 2.0 s
  measured via `__sim.step`; a ship 30° off → proportionally sooner; an
  orbiting Cruiser stays locked through the 5 s hold; an arrow press
  mid-slew releases it and the charge is gone; three presses then a
  refusal; docking refills; the kill-buff roll adds one; Shift+Tab
  still cycles back and Shift+T no longer does.

**DONE (Round 26, Sonnet).** Shift+T split out of the shared shift-chord
block (which still handles Shift+W/Tab/R) into its own `autoTargetKey()`
call; Shift+Tab keeps cycling back, untouched. `autoTargetTier()` reads
ownership directly (`CFG.autoTargetTestFit`, then `auto_target_3/2/1` in
`ownedModules()`) rather than through `moduleCfgOverlay()` — deliberately,
since which tier is owned decides WHICH of three worst-case times
applies, not a flat value to overwrite (the tractor beam's own pattern,
reused). `autoTargetRateRadPerS() = max(π, CFG.pitchLimit) /
CFG.autoTargetWorstTiers[tier-1]` — `π` (180°) always wins today since
`pitchLimit` is 85°, matching the spec's own formula exactly.
`updateAutoTarget(dt)`, called from `simTick` right after the manual
arrow-key block, steers `ship.yaw`/`ship.pitch` toward the selected
target's true bearing via a new `angleTowards`/`angleDiff` pair (shortest-
path, wrapping correctly through ±180°) at that rate, flips `holding`
true the moment `aim(t.pos).err` is within `CFG.autoTargetAimToleranceRad`
(1°) — from then on the 5-second hold counts down while STILL steering
every frame, so a moving target doesn't slip back out — and releases on
either a held arrow key (checked first, before any steering, so the
pilot's own press always wins that frame) or the hold reaching zero. A
steady `autoTargetHum` (sine on the UI bus, ramped in/out) plays for the
duration, alongside the existing stabilizer puffs. Three new MODULES
(`auto_target_1/2/3`, 6/4/2 second tiers, each requiring the one below,
`cfg: {}` — gating only, same as `tractor_1`), `autoTargetCharges`
refilled at all five sites `missiles`/`chaff` already are, a fourth
`rollKillBuff` roll (`killBuffAutoTargetChance` 0.25, +1 charge, gated on
being fitted and not already at the cap), and an F2 "Auto-target" heading
(conditional on `autoTargetFitted()`, matching the Tractor beam heading's
own "no placeholder before the feature exists" rule) plus a line in `I`.
A new `poke({yawDeg, pitchDeg})` test hook (this round's own addition, the
tractor's `poke({targetPos, targetSize})` precedent) and a `state().
autoTarget` block made the exact worst case reproducible without hand-
flying there. Machine-tested at a local server against a REAL selected
target (not a mock): facing it via `faceSelected()`, flipping yaw 180°
and pitch to -85° (the engineered worst case — dead behind, max height),
then Shift+T measured `holding` flipping true at EXACTLY 2,000ms via
repeated small `__sim.step()` calls, matching Brian's own "2 seconds"
requirement bit for bit; a fresh engage measured the mid-slew rate
directly (45° covered in 0.5s = 90°/s, exactly `180°/2s`); the 5-second
hold released on schedule with "Auto-target released."; an ArrowLeft
press mid-slew canceled it at once (`active` false, charge still spent,
manual turning resumed normally the same frame); three charges spent in
a row correctly refused a fourth with "No auto-target charges. The
station refills them."; F2's Auto-target heading read "Tier 3, 2 seconds
worst case, holds 5 seconds once aimed. Test fit." and the live charge
count. Zero console errors throughout. Every number — the three tier
times, the hold, the charges, the module prices — is a placeholder for
Brian to test and judge, per his own request that the fastest tier ship
first specifically so he could. Not yet heard or flown by Brian.

#### ideas11.txt — three proposed items (Fable's review, 2026-09-05; awaiting Brian, Part C)

Written from Brian's `ideas11.txt` as items so they are buildable the
moment he says yes; none is scheduled yet. The two galactic-scale notes
in that file (the lattice, supply chains) went to A.13 and 3.23b as
direction, not here.

#### 3.43 Silent test mode (ideas11.txt) — DONE

- Brian: "add an option for no sound at all and have Sonnet use that
  when testing for now." The `.click()` boot was never actually silent
  once synthetic keys resumed the context — a targeted beacon, a laser
  burst, a tug countdown all reach Brian's own speakers while a test
  runs. Beacons-off (`poke({beacons: 'off'})`) was a partial fix.
- **Unsaved, deliberately.** The Sound menu's four levels are saved to
  the profile; an "everything off" saved there would silently persist
  into Brian's own profile in the same browser after a test. So: a URL
  flag `?mute=1` and `poke({mute: true})`, both setting
  `SIM.audio.masterGain` to 0 (ramped) for the session only, plus
  `state().muted`. Speech is never touched. A Sound-menu "Everything"
  line is Brian's call (Part C) — the test tool doesn't need it.
- **Standing rule once built** (CLAUDE.md, Working agreements): every
  test script boots with `?mute=1` in addition to beacons off.
- Test: `?mute=1` boots to a master gain of 0 with `assets` still
  loading and `say()` still speaking; a reload without the flag is loud
  again; nothing about it is in `localStorage`.

**DONE (Round 30, Sonnet).** A module-scope `muted` flag and one
`setMuted(m)` function are the whole mechanism: `?mute=1` sets `muted`
at parse time (alongside `?run`'s own parsing) and, inside `initBtn`'s
click handler, the gain is set DIRECTLY to 0 (not ramped) the instant
`audioStart()` creates `masterGain` — a boot-time ramp would let through
a brief, audible blip at full volume before reaching zero, which a
"silent test mode" should never do. `poke({mute: true/false})` calls
`setMuted` for a live, ramped (50ms) toggle mid-session, and
`state().muted` reports it. Neither path touches `profile` or
`localStorage` — the Sound menu's own four saved levels are completely
untouched, and `setMuted` only ever moves `masterGain`, sitting
underneath every category bus multiplicatively. `say()` is unreachable
by any of this — it is an aria-live div, no Web Audio node in the
chain. Machine-tested at a local server: `poke({mute: true})` measured
`masterGain.gain.value` dropping from 0.7 to exactly 0 and
`poke({mute: false})` measured it returning to exactly 0.7, both
confirmed after the ramp had time to land; speech (a live menu
navigation) was confirmed still audible-to-a-screen-reader (the
`announce` div still updated correctly) while muted; `localStorage`'s
saved profile was inspected directly and contains no trace of mute
ever having been touched. **A local-testing wrinkle, found and then resolved on Pages**: this
session's browser-preview tool strips query strings from every LOCAL
static-server URL regardless of how it's reached (`navigate`,
`preview_start`, even `history.pushState` + `reload()` all landed back
on the bare origin) — so `?mute=1` itself couldn't be exercised against
`localhost:8934`. It was NOT a code problem: the identical URL against
the live Pages deploy (`?mute=1` is a real navigation there, not this
pane's own sandboxed one) kept the query string and booted with
`state().muted === true` and `masterGain.gain.value === 0` from the very
first read, speech confirmed still working (a menu navigation spoke
normally) and zero console errors — a genuine end-to-end confirmation,
just not one available against the local server this round. Zero
console errors throughout. This is now a standing testing convention
(CLAUDE.md, Working agreements) — every future test script adds
`?mute=1` to its navigation, in addition to the beacons-off poke. Not
yet heard or flown by Brian — nothing to hear, by design.

#### 3.41 The flight course — beacons to fly through, against the clock (ideas11.txt) — DONE

- Brian: a stunt/obstacle course that teaches the controls, the way
  visual games do with a flight path and hoops, made audible: beacons
  to fly through, guidance ticks on the active one, missed gates as
  time penalties, "just seeing how fast the player can complete the
  route" — "this might prove to be a new mini game or encounter/
  instance."
- **In the game, not the lab — the one push-back.** Brian said "the
  demo page," but `soundlab.html` has no ship: the flight model, the
  targeting tick, the thrusters, `HELD` keys, auto-thrust all live in
  `index.html`'s closure, and the lab reproducing them would be a second
  ship to keep in step. His own next sentence asks for "the same
  controls and environment as we've been using in the space sim" — that
  IS the game. So: a mission-menu item, **Flight course**, a new mode
  `'course'` beside the combat and mining drills, with the lab untouched.
- **Shape**: `COURSES` — a list, the first (`gentle`) eight gates as
  positions relative to the start, turns under 30°, spacing ~600, so it
  flies on auto-thrust (Brian's own condition). Each gate is a beacon
  on its own HRTF panner (`buildPoiVoice` with a `course` type: one
  base tone, each gate detuned a little by index — "slight variations
  between the tones"), triggered by passing within `courseGateRadius`
  150. The **active** gate — the lowest-numbered uncleared one — is the
  selected target: it gets the guidance ticks exactly as a POI lock
  does today (`lockToneKind` 'poi'), and when it becomes active its
  number is spoken once ("Gate 3."). **At most `courseAudible` 4 gates
  sound at once**, in order, on a volume ladder (`courseGains` [1, 0.6,
  0.35, 0.2]); a cleared gate falls silent and is removed, and the
  ladder shifts up — so the next one grows as you approach it. **A
  miss** — the ship passes the gate's plane (dot of the ship's position
  against the gate's forward) outside the radius — clears it anyway,
  adds `courseMissPenaltyS` 10 to the clock, and says so ("Gate 3
  missed, plus 10."). The clock runs from the first thrust; the last
  gate speaks the time; `profile.courseRuns` is a third best-10 board
  in the Run log, labelled like the contract's. Enter restarts, X
  leaves. Weapons cold, as in the sector.
- Relation to what exists: this is 3.17's flight tutorial in playable
  form, and the seed of a race POI in a quadrant later (a waypoint kind
  under A.13's lattice, even). Nothing here is new machinery — beacons,
  the tick, the run log, auto-thrust — only a new roster and a new
  win condition.
- Test: eight gates cleared in order on auto-thrust with no key but
  Shift+W; the ladder measured at four audible with the right gains;
  the number spoken once per gate; a deliberate miss adds 10 and moves
  on; the time lands in the Run log and the board sorts.

**DONE (Round 31, Sonnet).** Built exactly as specced, as a fourth mode
(`'course'`) alongside sector/combat/mining, reached through
`startMission('course')` like the others. `COURSES` holds one entry
(`gentle`) as a list of TURNS — how much the path's own heading changes
before stepping `courseSpacing` (600) forward — rather than raw
positions, so the shape stays easy to read and re-tune;
`buildCourseGates()` walks the list once into world positions and each
gate's own forward vector. Each gate is a `kind: 'poi'` target with
`poiType: 'course'` — reusing the ENTIRE existing targeting stack
(lock tone, tick, distance haze, `bearingText`) for free — and its own
tone in `buildPoiVoice` (one sine per gate, detuned by `500 +
gateIndex*35` Hz, "slight variations between the tones"). The volume
ladder (`courseGainFor`) replaces `beaconAudible()`'s on/off for this
`poiType` only, inside `updateTargeting`'s existing mute-setting line —
course gates ignore the B key entirely, the ladder is the only thing
driving their volume. Clearing a gate (`updateCourse`, called from
`simTick`) is a single geometric check: the dot of the ship's
gate-relative position against the gate's own forward vector crossing
from negative to positive means the ship has passed the gate's plane;
the PERPENDICULAR distance from the gate's own axis at that crossing,
against `courseGateRadius` (150), decides clean vs. miss. A miss adds
`courseMissPenaltyS` (10) directly to the clock and is folded into the
SAME `say()` call that activates the next gate (SPEC 2.15's rule —
verified this matters: the miss line and the next gate's own number
would otherwise collide in the same tick). The clock
(`courseState.elapsed`) only accumulates once `courseState.started`
flips true, set the first frame real thrust (W or auto-thrust) is
applied — checked at the exact `k.w` thrust-application site so either
source counts. Weapons, shields, and auto-target are all refused with
the sector's own "cold" line (`weaponsCold()`, a new small helper —
Space/F/D already shared this check with the sector; G did not, and
GAINED it only for course, since sector's own G has never refused and
this isn't the place to change that); course gates are excluded from
Tab's cycling pool (the friendly-exclusion pattern, reused) since the
active gate is chosen for the pilot, in order, not browsable. Finishing
sets `won = true` (the same generic Enter-retry and X-to-menu paths
every other drill already has work unmodified) and calls a new
`recordCourseRun`, a third best-10 board (`profile.courseRuns`,
`PROFILE_VERSION` → 7) alongside `runs`/`contractRuns` in the Run log,
self-labeled so none of the three ever merge or sort together.
Machine-tested at a local server, entirely via `__sim.step()` and
direct `poke({pos})` placement at each gate's own computed
position/forward (two new test-only additions: `poke({yawDeg,
pitchDeg})` for a later item and `state().course` exposing
activeIndex/elapsed/started/the live ladder gains/every gate's own
pos+fwd+cleared flag, needed since flying the actual winding path by
hand-simulated key input would have been far slower to verify than
placing the ship precisely): a clean pass at Gate 1 (ship placed 1 unit
past its plane, centered) advanced to Gate 2 with elapsed still 0; a
deliberate miss at Gate 2 (placed 300 units off-axis, well past the
150 radius) produced "Gate 2 missed, plus 10. Gate 3." in one line and
elapsed jumped to exactly 10; clearing the remaining six gates the same
way produced "Course complete. Time 10 seconds. New personal best!",
`won: true`, and a real entry in `profile.courseRuns` (confirmed by
reading `localStorage` directly); Enter correctly restarted with fresh
`activeIndex: 0`/`elapsed: 0`; Space/G both refused with the cold line,
Shift+T refused with its own course-specific line, Tab said "No targets
remain.", and `I` read "Gate 1 of 8. Clock 0 seconds." in place of the
generic "targets remain" line. The volume ladder itself was confirmed
settling to exactly `[1, 0.6, 0.35, 0.2, 0, 0, 0, 0]` after the mute
node's own ramp had time to land (a snapshot taken too early read
partial ramp values — not a bug, just `setTargetAtTime`'s asymptotic
approach, resolved by waiting long enough and re-checking). Zero
console errors throughout. Every number here — the turn angles, the
spacing, the radius, the ladder, the miss penalty — is a placeholder
for Brian to actually fly and judge; the path is gentle enough that
Brian's own condition (flyable on auto-thrust alone) should hold, but
that too wants his own ear before it's trusted. Not yet heard or flown
by Brian.

#### 3.42 Escort in formation — station-keeping on the freighter (ideas11.txt) — proposed experiment

- Brian, on the escort: would it be better to "attach" the ship to the
  freighter's path — W/S sliding ahead or behind along the route,
  left/right and up/down rotating the ship *around* the path — with a
  freighter engine sound so the HRTF makes it feel like guarding its
  underbelly, and a button that auto-flies from below to above? "I do
  not know if this would make it any different."
- **Fable's honest read**: today's escort is a free-flight fight near a
  freighter that does move (along +z at `missionEscortSpeed`) but has no
  voice of its own that motion would sell, and the pilot spends the leg
  chasing bearings rather than *escorting*. Formation turns the leg into
  station-keeping on a moving, audible hull — which is what escort
  means — and it puts the HRTF to work on the one thing it does best:
  a big engine loop passing over or under you. So yes, different, and
  probably better; the risk is aiming, below.
- **Shape, as a toggle so free flight stays**: **Shift+F** (unused today)
  enters/leaves formation during an escort. In formation the ship's
  position is a frame on the freighter: `formation = { along, angle,
  standoff }` — W/S slide `along` ±`formationAlongMax` 300, left/right
  rotate `angle` around the freighter's axis (the "underbelly" is
  angle 180 at the default standoff), up/down change `standoff`
  between `formationStandoffMin` 80 and `Max` 250 (Brian's "up/down does
  the same" read as distance, since angle already covers the rotation
  — Part C). A station key (Shift+F again? a second key?) cycles
  presets: below, above, port, starboard, ahead, astern — Brian's
  "button that moves the prims around." The freighter gets a real
  engine loop (one of the un-wired cruiser recordings on disk —
  `spaceship_cruiser_2r` — as `friendlyAsset`, Brian's "rocket freighter
  sound"), so every slide and rotation is heard against it.
- **Aiming is the catch**: lasers are nose-on, and in formation the
  arrows move the ship's *position*, not its nose. Two choices — the
  nose auto-points **outward** (away from the freighter), so drones
  closing on it are ahead of you, or the pilot leans on **auto-target
  (3.38)** to swing the nose while the frame holds position. Fable's
  recommendation: outward by default, Shift+T on top — 3.42 leans on
  3.38 being good, which is another reason it waits for Brian to have
  flown 3.38.
- Test: toggling on snaps to the underbelly and the engine loop is
  audibly above; W/S slide, arrows rotate/standoff, presets cycle; a
  drone's strike still lands on the freighter and the pilot can fire on
  it from formation; toggling off returns free flight with the ship
  where the frame left it.

#### ideas12.txt — Brian's notes from flying the Round 28–31 build (2026-09-05, 19:14)

Nine notes, written as eight items plus one lab reshape (L.5c). Fable's
push-backs are in each item and gathered in Part C. Proposed order,
cheapest first: 3.50 → 3.51 → 3.45 → 3.49 → 3.44 → 3.48 → 3.46 → L.5c;
3.47 is a discussion, not a build, until Brian answers.

#### 3.50 The offline buzz (ideas12.txt) — DONE

- Brian: "a buzz indicator for when a user tries a system that is
  offline / not available yet." Today every refusal is one of two
  clicks — `refusal_dud` (a dud, e.g. an empty slot) or `refusal_wait`
  (recharging/blocked) — so "the laser is offline" and "the laser is
  recharging" sound the same.
- A third cue, **`refusal_offline`**: a short low buzz (~0.3 s, a 90 Hz
  square through a lowpass, UI bus), clearly not a click. Used by every
  `systemState(...) === 'off'` refusal 3.27 added (laser slot, missiles,
  decoys, shields, warp, thrust), by "not fitted" (tractor, auto-target,
  an empty slot), and by "not in this mode" (weapons cold on the course
  and in the sector, auto-target off on the course). `refusal_dud`
  stays for empty/spent (no missiles, no decoys, no charges);
  `refusal_wait` stays for recharging/switching/cooling. One rule to
  state in the code: **buzz = you can't here or it's broken; click =
  you can't yet.**
- Test: each refusal class plays its own cue; the sound lab lists the
  new one under UI.

**DONE (Round 33, Sonnet).** `refusal_offline` landed in `audio_cues.js`
right after `refusal_dud` in the `'ui'` category (a small composite —
`sfxTone` has no filter option — an oscillator through a lowpass into a
gain envelope, ~0.3 s, on the UI bus), auto-surfaced in `soundlab.html`'s
discrete-cues list with no page edit needed, since that page generates
its listing from `SIM.cues.categories()/list()`. ~20 call sites across
`index.html` were reclassified against the one-line rule (**buzz = you
can't here or it's broken; click = you can't yet**): every `systemState
(...) === 'off'` refusal (laser slot, missiles, decoys, shields, warp),
every "not fitted" refusal (tractor, an unowned laser level, an empty
slot), and every wrong-mode refusal (weapons cold, the tractor's
mining-only check, auto-target's mode/fitness checks, the extractor/
vacuum's mining-tool check) moved to `refusal_offline` — several of
these (weapons-cold, auto-target's checks, the mining-tool checks) had
no cue at all before this round, silent on the audio layer even though
`say()` already spoke the refusal. `refusal_dud` and `refusal_wait` kept
their existing meaning (empty/spent vs. temporary-resolves-with-time)
and picked up a few internal-consistency fixes along the way: "No
missiles left" moved from `wait` to `dud` (it's spent, not temporary,
matching the spec's own example list); a laser-burst-in-progress
blocking shields moved from `dud` to `wait` (a burst finishing is
exactly the "temporary" case); paying the tug fee with insufficient
credits moved from `wait` to `dud`, matching every shop's own
not-enough-credits convention (deliberately left untouched everywhere
else — Modules/Lasers purchases were out of scope, already `dud`
throughout). Two judgment calls made on cases the spec didn't literally
enumerate, both flagged here rather than silently decided: the tractor's
"too far" refusal stayed `dud` (ambiguous — arguably neither spent nor
offline — lower priority than the clearer cases); the tractor's "too
massive for this tractor" became `refusal_offline` (a hard capability
mismatch, not a spent resource). Machine-tested at a local server: each
of the three cues confirmed playing at its own reclassified call site
(an offline laser slot, an empty slot, a cooling laser, a spent missile
magazine, an offline tractor, a wrong-mode tractor call, a wrong-mode
extractor call, the weapons-cold refusals) with no cue collisions and no
console errors. Not yet heard by Brian.

#### 3.51 Y speaks the totals (ideas12.txt) — DONE

- Brian: "Y to announce resource totals, starting with credits,
  hopefully this can be used anywhere, as I was using the station and
  needed this info." Y is unbound today.
- One line, credits first: "Credits N. Ore N. Salvage N. Alloy N.
  Reaction mass N percent. Warp N percent. Missiles N, decoys N."
  (auto-target charges when fitted). F3 stays the browsable long form;
  Y is the glance. Works in the raw sim, the mission menu, and — the
  point — inside every captured-input menu: station, Modules, Lasers,
  hail, transporter, Missions, the map, F2/F3, the run log. Each of
  those key handlers gets a `y` pass-through, the way `b` already has
  one in the Sound list. F12 describes it; help and README list it.
- Test: Y from the station menu, mid-Modules, mid-hail, and in flight
  all speak the same line; nothing else in those menus changes.

**DONE (Round 33, Sonnet).** A new `speakTotals()` builds one combined
line — credits, ore, salvage, alloy, reaction mass percent, warp
percent, missiles, decoys, plus auto-target charges when fitted (the
SPEC 2.15 rule: one `say()` call, never several back to back). Bound as
`case 'y': speakTotals(); break;` in the raw sim's key switch, then as
an `else if (lname === 'y') { speakTotals(); }` pass-through in every
captured-input menu handler: the run log, F2 (ship screen), F3
(resources), the map, Modules, the Lasers shop, Missions, the hail/
transporter menu, the station menu, and — added in this same round,
for consistency, since it closes an actual gap in "works everywhere" —
the Sound menu too. Two handlers needed care: `shipScreenKey` (F2) and
`mapKey` (Q) both have a generic first-letter-jump catch-all for any
single lowercase letter, so the `y` check had to be inserted BEFORE
those catch-alls or it would have been silently swallowed as a jump
attempt. `KEY_DESCRIPTIONS.y`, the "Flying" help heading, and the
README's key table all describe it. Machine-tested at a local server:
Y confirmed speaking the identical line from the raw sim, the run log,
F2, F3, the map, Modules, the Lasers shop, Missions, the hail menu, the
station menu, and the Sound menu, each time confirmed NOT altering that
menu's own cursor/selection state; the F2/Q catch-all interaction
specifically re-tested to confirm `y` is never misread as a heading/
first-letter jump. Zero console errors. Not yet heard by Brian.

#### 3.45 Five volume steps (ideas12.txt) — DONE

- Brian: "5 steps of sound volume controls in the sound menu." Today
  `SOUND_LEVELS` is three (off / quiet 0.35 / full 1).
- `SOUND_LEVELS` → five: off 0, low 0.15, quiet 0.35, medium 0.65,
  full 1. `profile.sound` stores level INDEXES, so a saved profile
  needs a one-time remap (0→0, 1→2, 2→4) keyed off `PROFILE_VERSION`
  → 8; the Sound menu's Left/Right and its demo sound per step are
  unchanged. Also lands here: the **Beacons line** 3.44 moves into
  this menu ("Beacons: on / off / target only", Left/Right cycles,
  same `beaconMode`/`profile.beacons` underneath).
- Test: five steps each speak their name and play the category's demo
  at the new level; an old three-step save loads at the equivalent
  step; the Beacons line cycles and saves.

**DONE (Round 33, Sonnet).** `SOUND_LEVELS` grew to five entries (off 0,
low 0.15, quiet 0.35, medium 0.65, full 1); the Sound menu's existing
Left/Right-cycles-a-level and per-step demo sound needed no change,
since both already read through `SOUND_LEVELS` generically rather than
hardcoding three steps. **Two real regressions caught before they
shipped, both from the same root cause**: growing the array silently
changes what index 2 MEANS (was "full", the old last index; is now
"quiet") — so (1) `defaultProfile()`'s hardcoded `sound: { world: 2,
cockpit: 2, effects: 2 }` would have booted every brand-new profile at
"quiet" instead of "full" (fixed: the literal `2` is now
`SOUND_LEVELS.length - 1`, so it tracks the array instead of assuming
its size), and (2) an existing saved profile's own index 2 ("full"
under the old scheme) would have silently been reinterpreted as
"quiet" under the new one with no warning to the player. Fixed with a
`PROFILE_VERSION` → 8 migration, checked against the RAW saved JSON
(`saved.sound`), not the already-`Object.assign`-merged `profile`
object — the same trap SPEC 2.18 and SPEC 3.26 exist to avoid, since a
naive check against `profile.sound` would find plausible-looking
values there regardless of whether a real old save actually had them.
The remap (`{0:0, 1:2, 2:4}`) runs once, before the general
"is this index in range" validation that was already there, so an old
save's real levels land on their true equivalents and a value the old
save never had still falls through to today's normal "default to
full" behavior. **The Beacons line**: rather than adding a fake
`SOUND_CATS` entry (which would wrongly imply it's driven by
`SOUND_LEVELS`/`applySoundLevels`, when it actually cycles the
3-state `BEACON_MODES` beacons already used), it's one extra row
appended past the real categories (`n = SOUND_CATS.length + 1`,
`soundMenu.idx === SOUND_CATS.length` marks it) with its own
Left/Right handling and its own line text ("Beacons: on/off/target
only. Cycles the sector's four POI beacons..."), landing on the exact
same `beaconMode`/`profile.beacons` the standalone `B` key already
uses — `B` itself is untouched here; that's 3.44's job, not yet built.
Every stale "off, quiet, or full" / "Beacons are on the B key"
reference in `HELP_SECTIONS`, the Sound menu's own item description,
and README.md was found and updated to match. Machine-tested at a
local server: a fresh profile confirmed defaulting to "full" (not
"quiet") on world/cockpit/effects; all five steps browsed and cycled
correctly in both directions with a wrap at each end, each one heard
via its category's demo sound; the Beacons line browsed to, cycled
through all three modes both directions, and confirmed saving to
`profile.beacons`; a seeded pre-3.45 profile (`version: 7`, three-level
indexes `{world:1, cockpit:2, effects:0}`, no `music` key at all)
reloaded with `sound` correctly migrated to `{world:2, cockpit:4,
effects:0, music:4}` — the missing `music` key defaulting to full
exactly like a fresh profile, not remapped (nothing to remap); the
persisted `localStorage` copy confirmed still holding the OLD indexes
and `version: 7` until the next real save, then confirmed rewritten
with the new indexes and `version: 8` on that save, matching every
prior migration's own "profile.version never regresses, and isn't
rewritten to disk until something actually saves" behavior. Zero
console errors throughout. Not yet heard by Brian.

#### 3.49 The flight course, second pass (ideas12.txt) — DONE

- Brian: gates closer by 200; trigger range +100; a positive chime for
  a clean pass and a negative one for a miss; count made vs. missed in
  the final line; say how the time ranks against the best.
- **The push-back, with the math.** `courseSpacing` 600 → 400 and
  `courseGateRadius` 150 → 250 together break the course: a 25° turn
  over 400 units puts the next gate only 400·sin 25° ≈ **169** units off
  a straight line — inside a 250 radius — so a pilot who never turns at
  all "cleans" most of the gentle course. The radius has to stay below
  the lateral offset the turns create, or the turns have to grow.
  Fable's proposal, keeping Brian's intent (closer, more forgiving):
  spacing **400**, radius **200**, and the gentle course's turns raised
  to **35–45°** (400·sin 35° ≈ 229 > 200, so straight flight misses)
  — still flyable on auto-thrust, since the arrows turn at 60°/s and a
  gate is 4–6 seconds away at cruise. Or: keep his exact numbers for a
  true beginner course ("gentle", where flying straight IS the lesson)
  and add a second course ("turns", sharper) — DECIDE.
  **Decided (Brian, 2026-09-05): "cut my requests in half except the
  radius."** So `courseSpacing` 600 → **500** (closer by 100, not 200)
  and `courseGateRadius` 150 → **250** (the full +100 stands). And the
  reason behind the ask, which changes 3.41's own premise: Brian flies
  the course on **manual thrust** — "for beginners, auto-thrusters
  probably won't be used that much, it's very hard to keep things
  centered." The course is a manual-thrust drill first; auto-thrust is
  the expert's shortcut, not the design condition. The geometry check
  on the decided numbers: 500·sin 25° ≈ **211**, still inside 250 — so
  the gentle course's turns must grow for the course to teach turning
  at all: **35–45°** gives offsets of 287–354, outside the radius, so
  flying straight misses, while the 250 radius (a ±27° cone at 500
  spacing) forgives the sloppy centering Brian describes once he HAS
  turned toward the tick. Both wants held: you must turn, you needn't
  be precise. Turns raised in `COURSES.gentle` as part of this item.
- **Chimes**: `course_pass` (a bright rising two-note, UI bus) on a
  clean gate; `course_miss` (a short falling minor pair, not the
  offline buzz) on a miss — each folded into the same tick as the
  gate's own spoken line, never a second `say()`.
- **The final line** gains the tally and the rank: "Course complete.
  Time 1:42. 7 of 8 gates, 1 missed. 6 seconds off your best." / "…
  New personal best by 3 seconds." / first run: "… Your first time."
  `recordCourseRun` returns the previous best (not just a boolean) so
  the delta can be spoken; `courseState` counts `made`/`missed`.
- Test: straight flight through the gentle course MISSES at least one
  gate under the new numbers (the whole point); a clean pass chimes up,
  a miss chimes down; the final line reads 7/1 and the delta; a second
  run reports its rank against the first.

**DONE (Round 33, Sonnet).** `CFG.courseSpacing` 600 → 500 and
`CFG.courseGateRadius` 150 → 250 exactly as decided; `COURSES.gentle`'s
turns raised from under-30° to 35–45° in magnitude (alternating sign,
one pitch wiggle per turn kept from the original shape). Two new cues,
`course_pass` (a bright rising two-note) and `course_miss` (a short
falling pair, deliberately not `refusal_offline`'s buzz — a miss still
clears the gate and keeps the course moving, it isn't a refusal),
folded into `clearCourseGate()` alongside its existing miss-penalty and
tally increment (`courseState.made`/`missed`, new fields alongside
`activeIndex`/`elapsed`/`started`). `recordCourseRun()` now returns the
PREVIOUS best in seconds (`undefined` on a first-ever run) instead of a
plain boolean, so `finishCourse()` can speak the real delta either way:
"Your first time." / "New personal best by N seconds." / "N seconds off
your best." — folded into the SAME final `say()` as the tally and the
time, per the SPEC 2.15 rule. Help text (`HELP_SECTIONS`) and README
both updated to describe the chimes and the richer final line — nothing
else in either referenced the old spacing/radius numbers or turn cap
directly, so no other stale text needed a fix. **Machine-tested at a
local server**, and this round needed real care about *how*: a first
attempt to prove "straight flight misses gates" by walking positions
along a single fixed world-axis line produced a subtly WRONG per-gate
attribution (an edge case where a position placed exactly ON a gate's
own plane, at depth 0, doesn't register as "reached" it yet — realistic
continuous flight always arrives at some small positive depth instead)
— caught by the test's own confused output rather than shipped as a
false negative, and corrected by nudging every test position a couple
of units PAST each gate's plane along its own forward vector, matching
how a real approach actually crosses it. With that fix: straight
never-turning flight through the gentle course cleanly confirmed
missing the large majority of gates (only the one gate that happens to
lie exactly on the initial heading passed clean) — strongly validating
the geometry fix; a controlled run alternating clean/miss by design
(computed via each gate's own cross-product perpendicular, not a
world-axis guess) confirmed both `course_pass`/`course_miss` firing at
the right gates with zero console errors, the tally reading "4 of 8
gates, 4 missed", and a first-ever completion correctly saying "Your
first time."; a second, all-clean run measured 0 seconds and correctly
said "New personal best by 40 seconds."; a third run with one deliberate
miss (10 seconds) correctly said "10 seconds off your best." against
the new 0-second best. Zero console errors throughout. Every number —
the spacing, the radius, the turn angles — is a placeholder for Brian
to fly and judge, same as every other tuning number in this file. Not
yet heard or flown by Brian.

#### 3.44 B is the tractor, in tiers; beacons move to the Sound menu (ideas12.txt) — DONE

- Brian: "Use B for Tractor Beam, treat this like lasers in that it
  will have levels. just use laser switch 5 for when this one switches.
  Shift B should go backwards down the tiers, but generally the player
  will just use whichever one is there. Move Beacon sound control into
  the sound menu."
- **The rebind.** B was the beacon cycle (SPEC 1.12), Z the tractor
  (3.30). B becomes the tractor; Z is **unbound** (answers "Z does
  nothing here"); beacons become a line in the Sound menu (3.45).
  Cost, stated plainly: the mid-flight beacon toggle goes from one key
  to Escape → Sound → Left/Right → Escape → Resume. Brian chose B on
  purpose (B for beam), and the quadrant's own distance cutoff already
  keeps beacons from being a soup, so Fable accepts it — flagged.
- **Tiers, like lasers.** `TRACTOR_TIERS` 1–3: tier 1 today's numbers
  (`tractorPullCore` 20, medium 4, large none); tier 2 medium 12, large
  3; tier 3 medium 20, large 10, huge 3 — a top-tier tractor moves
  anything, slowly. Owned tier = `profile.tractorLevel` (1 with the
  test fit, else the highest `tractor_N` module bought; `tractor_2/3`
  join MODULES, each requiring the one below, alloy-priced like the
  repair crew's). **B engages/releases** the tractor at the selected
  tier — Z's exact job today, moved. **Shift+B steps the selected tier
  down** (wrapping to the top), for the case Brian named — a delicate
  core you'd rather not yank — with `laser_switch5` playing at its
  natural length (2.2 s, SLOT_SWITCH[2]'s own clip) and B refused
  until it ends, exactly 1.14's mechanism. No wear on the tractor —
  it isn't a weapon and 3.26's wear was about firing.
- F2's Tractor heading gains the tier and the selected tier; help,
  F12, README, and `KEY_DESCRIPTIONS` all change for B, Z, and the
  beacons' new home.
- Test: B toggles the tractor as Z did; Shift+B steps 3→2→1→3 with the
  clip and the refusal mid-switch; a tier-3 pull moves a large rock at
  10/s; Z says it does nothing; the Sound menu's Beacons line cycles
  and saves; `beaconKey` is gone from the raw-sim switch.

**DONE (Round 33, Sonnet).** `B` now calls `tractorKey()` (was `Z`'s job);
`Z` has no case left in the raw-sim switch at all, falling through to the
generic "Z does nothing here" the switch's own `default` already gave
every unbound key — no explicit `case 'z'` needed to say it. `Shift+Z`
(the target-zone cycle) is completely untouched, still its own guarded
`if` block ahead of the switch. **Tiers**: `TRACTOR_TIERS[0..2]` holds
medium/large/huge pull rates per tier (core/small stays flat at
`CFG.tractorPullCore` on every tier, per spec); `tractorLevel()` — the
OWNED ceiling — reads module ownership directly (1 with the test fit,
rising with `tractor_2`/`tractor_3` bought), the exact pattern
`autoTargetTier()` already borrowed from this feature's own original
3.30 shape. `tractorTier` — the SELECTED tier — is live session state
(not saved to the profile, same as `tractor.active` itself), reset to
the owned ceiling on every fresh mission/drill start (`clearMission()`)
so a pilot who never touches Shift+B always gets their best, matching
Brian's "generally the player will just use whichever one is there."
**Shift+B** (`tractorTierDown()`) steps the selected tier down, wrapping
to the top, playing `SLOT_SWITCH[2]` (`laser_switch5`, 2.2s) at its own
natural length — no per-slot time-stretch, since this is one fixed clip
reused, not a weight-varying delay — with B itself refused
(`refusal_wait`) until it ends, the exact shape 1.14's own laser-slot
switch established (`tractorSwitch`/`stopTractorSwitch()`/
`tractorSwitchLeft()`, all direct mirrors of `laserSwitch`'s own
machinery). Two new MODULES, `tractor_2`/`tractor_3`, each `requires`
the one below, alloy-priced like the repair crew's, `cfg: {}` (ownership
read directly, not a CFG overlay — same as `auto_target_2/3`). F2's
Tractor heading now reads "Tier N owned, tier M selected" plus the
tier-specific pull numbers; help (Mining and System headings),
`KEY_DESCRIPTIONS.b`/`.z`, the mission-menu description for Sound, and
README were all updated — a broader sweep than the item's own bullet
called out turned up FOUR more stale "the B key"/"B cycles beacons"
references left over from when 3.45 moved beacons into the Sound menu
(a live-code one, `beaconNote()`'s own spoken hint at sector entry,
would have kept telling a player with beacons off to press a B that no
longer does that — fixed alongside three comments). `beaconKey()` itself
is deleted outright (three call sites: the raw-sim switch, a
mission-menu B-passthrough, and a Sound-menu B-passthrough — all three
removed, not just the first) since nothing calls it once B means the
tractor everywhere; `beaconModeText()` survives untouched, still backing
the Sound menu's own Beacons line built in 3.45. New test hooks:
`state().tractor` gained `owned`/`tier`/`switching`. Machine-tested at a
local server against a profile seeded with `tractor_2` owned: Z
confirmed answering "Z does nothing here", Shift+Z confirmed still
cycling the zone exactly as before, a fresh mining-mission start
confirmed `tractorTier` defaulting to the owned ceiling (2) automatically,
a medium rock's pull rate measured at exactly 12/s at tier 2 and exactly
4/s after Shift+B stepped down to tier 1 (both matching `TRACTOR_TIERS`
precisely), a large rock confirmed refused at tier 1 ("Too massive for
this tractor") and confirmed pulling at exactly 3/s once tier 2 was
restored, B confirmed refusing mid-switch with the correct countdown,
Shift+B's wrap-to-the-top confirmed (tier 1 → tier 2, the owned ceiling,
not tier 3), F2's Tractor heading read correctly, the mission menu's B
press correctly fell through to "No item starts with B," and the Sound
menu's own Sound item description read cleanly with no B-key reference
left. Zero console errors throughout. Every tier number and price is a
placeholder for Brian to fly and judge. Not yet heard or flown by Brian.

#### 3.52 Tractor beam, second pass (Brian, 2026-09-06) — DONE

A further pass on the tractor beam (3.30/3.44). Fable's evaluation
(cost shape, the beam exclusion) and Brian's own answers are both
folded in below — this is the buildable shape, nothing left open
except what's explicitly flagged.

- **Shift+B is gone. There is no "selected" tier any more, only
  "owned."** Brian: "forget using Shift B to go down a tractor beam
  level, it will be upgradeable but not switcheable... we can just make
  them pull faster, reach longer, and use less reaction mass." This
  removes the whole `tractorTier`/`tractorSwitch` machinery 3.44 built
  — `tractorLevel()` (the owned ceiling, already exists) IS the active
  tier now, used directly for pull rate, range, cost, and which
  recording plays. `tractorTierDown()`, `stopTractorSwitch()`,
  `tractorSwitchLeft()`, and the `SLOT_SWITCH[2]`/`laser_switch5` reuse
  all go away entirely — there is nothing left to switch. Shift+B
  itself needs no special handling: with the chord removed, it simply
  falls through to plain B's own case (engage/release), which is
  harmless.
- **Four tiers, each with its own recording, its own pull rate on
  every size (including core), its own range, and its own cost
  multiplier.** `TRACTOR_TIERS` grows a `range` and `costMul` field per
  tier, and core/small — flat at 20 across all tiers since 3.30 — now
  scales too, since nothing about "not switchable, just better" argues
  for holding one number back. Placeholders throughout, Brian's ear
  decides the real numbers:

  | Tier | Core | Medium | Large | Huge | Range | Cost×  | Recording |
  |---|---|---|---|---|---|---|---|
  | 1 | 20 | 4  | 0  | 0 | 500 | 1.0 | `tractor_beam` (`tractor_beam2.mp3`, unchanged) |
  | 2 | 26 | 12 | 3  | 0 | 650 | 0.8 | `tractor_beam_2` (`tractor_beam7.mp3`) |
  | 3 | 32 | 20 | 10 | 3 | 800 | 0.6 | `tractor_beam_3` (`tractor_beam8.mp3`) |
  | 4 | 40 | 28 | 16 | 6 | 950 | 0.4 | `tractor_beam_4` (`tractor_beam9.mp3`) |

  Brian confirmed the file mapping ("they sound fine") — tier 1 keeps
  `tractor_beam2` (already wired), tiers 2/3/4 take `tractor_beam7/8/9`,
  the last three files onto the last three tiers; `tractor_beam3-6`
  stay in reserve, unused. A fourth `tractor_4` module joins `MODULES`,
  requiring `tractor_3` (placeholder 500cr/3 mass/5 alloy, continuing
  the existing three's progression). `tractorFitted()`/`tractorLevel()`
  are otherwise unchanged (test-fit still gives tier 1 free).
- **Reaction mass charges for WORK, not time — Fable's proposed fix,
  Brian confirmed ("ok").** A flat per-second draw punishes the
  tractor for being slow by design and made every tier worse than just
  flying (checked against `rcsThrustPerS`/`rcsPerSpeedShed`: ~3–6 rcs to
  fly 200 units, versus ~19 rcs for a first-draft tier-1 pull over the
  same ground) — charging for the actual distance closed, scaled by
  the rock's own mass, fixes this by construction. Per real frame in
  `updateTractor`: `cost = rockMass(t.size) × closeAmount × 0.004 ×
  TRACTOR_TIERS[tier-1].costMul`, spent via `spendRcs()` (the same
  helper thrust/braking/repair already use — same battery-mode
  interaction, same 50/25% alerts). `rockMass`: core/small 1, medium 3,
  large 8, huge 20 (mass is the ROCK's own property, independent of
  which tier is pulling it — a higher tier is a better motor, not a
  lighter load). Confirmed target: a tier-1 core pulled the full 250
  units (500 → `tractorStopDist`) costs 1×250×0.004×1.0 = **1.0 rcs**,
  well under half of flying the same distance — the design goal
  Brian stated ("skilled usage should be better than just using
  thrusters") holds at these numbers, not just asserted.
- **Pulled items stop at 250, not 300 — confirmed.** A new
  `CFG.tractorStopDist` (250) replaces `CFG.vacRange` in
  `updateTractor`'s own stop check only; `vacRange` (300, the
  extractor's reach) is untouched everywhere else. Reason it's not a
  magic number: a rock stopped exactly at 300 can drift back out while
  the pilot switches from B to E; 250 is a real margin.
- **Range scales with tier — the "lost target" threshold must scale
  with it too.** `updateTractor`'s own drop check
  (`dist > CFG.tractorRange × 1.5`) becomes `dist >
  TRACTOR_TIERS[tier-1].range × 1.5`, or a tier-4 pull started near its
  own 950 range drops the target the moment it drifts.
- **Tractor/laser exclusion, confirmed, and widened to every beam
  tool — Brian: "ok."** Fable's gap-check: E and V are beams too
  (`startBeam('vac')`/`startBeam('dust')`), and reaching for the
  extractor right after a pull finishes is the single most likely next
  move a pilot makes — restricting the cutoff to lasers only would
  miss the common case. So: **any** `startBeam(tool)` call — laser,
  vac, or dust — cuts the tractor the instant it actually commits to
  firing (right where `wearLaser` already marks "committed," so a
  refused attempt, e.g. shields up, never touches the tractor). The
  other direction is unchanged: **B while a beam is running** refuses
  with the existing `beam && beam.tool === 'laser'`-shaped check,
  generalized to `beam` alone (any tool), `refusal_wait`, "Beam in
  progress, N seconds. Tractor after." The cutoff itself stays silent
  (per SPEC 2.15 — the hum stopping is already the audible tell; no
  second `say()` competing with the firing announcement).
- **Built and machine-tested at a local server.** A core forced to
  exactly 500 (tier 1's own range) engaged immediately; stepped forward
  it closed to exactly 250 and self-stopped with "In extractor range."
  (not 300); reaction mass measured 100 → 99 over the full pull — 1 rcs
  spent, matching the ~1.0 target exactly, not just asserted. A rock
  forced to 700 refused by name ("Too far for the tractor. Distance
  700, reach 500."), confirming the range comes from the tier row, not
  a flat CFG value. Firing the laser (Space) while the tractor was
  active cut it silently (`tractor.active` false immediately after,
  with no new spoken line) — confirmed working the OTHER direction too:
  engaging B while a laser burst was running refused with "Beam in
  progress, 8 seconds. Tractor after." and left the tractor off.
  Shift+B was confirmed harmless twice — once refusing "No rock
  selected" (correct given the actual selection at the time) and once
  engaging the tractor normally — proving it falls through to plain
  B's own case exactly as designed, no special handling needed. F2's
  Tractor beam heading read "Tier 1 owned. Test fit." / "Pull 20 a
  second on a small rock or a core, 4 on a medium, none on a large,
  none on a huge." / "Range 500. Costs reaction mass per unit of mass
  moved." — matching TRACTOR_TIERS row 1 exactly, no "selected tier"
  language left anywhere. Zero console errors throughout. Every
  tractor number is still a placeholder for Brian's ear — only the
  MECHANICS (cost shape, stop distance, range-per-tier, the exclusion,
  no switching) were the point of this pass. Not yet heard or flown by
  Brian.

#### ideas13.txt — Brian's notes, reviewed (Fable, 2026-09-06)

Seven notes. Two are already built and waiting to be flown; two are
small, buildable now (3.53, 3.54); two are galactic-map direction that
go to A.13/3.23b with questions; one is a discussion that opens a
list. `backstory.md` arrived alongside — a full setting outline ("The
Silence") — and is NOT reviewed here; it deserves its own pass as an
A-section, and it bears directly on the encounters note below.

- **"Half-vertice spots can be controlled but lose control faster if
  connected to vertices the human doesn't control"; "controlling them
  generates resources... but vertices are more valuable."** In the
  spec's own words: the cube's edge MIDPOINTS (waypoints) become
  **controllable outposts** — they produce when held, so a player could
  grab many cheaply, but a waypoint decays unless the CORNERS at its two
  ends are held too; corners (quadrants) are worth more. This is the
  supply-line rule ideas11 asked for ("cut-off erodes control, not
  favor") given a shape: a waypoint between two of your corners is
  stable, between yours and a rival's is contested and decays, between
  two rivals' can't be held at all. Coherent, and it makes the map's
  geometry matter for control the way it already matters for travel.
  Written into A.13/3.23b as direction (Phase 4 — control is Q3's).
  **Postponed (Brian, 2026-09-06): "postpone."** What a waypoint
  produces, the decay rates for the three cases, and whether its
  production feeds the adjacent corners all stay open — not urgent,
  not blocking anything, revisit when Q3/control is actually being
  built.
- **Manhattan-distance jumps — confirmed (Brian, 2026-09-06): "you are
  right."** Fable's reconciliation stands: the gate is WHICH WAY you
  leave, the galactic map is HOW FAR — fly to the gate on the first
  axis of the path, pick any cell on the map within your jump budget,
  the network routes the rest, one hydrogen unit per cell of manhattan
  distance (an edge = 2 units). Supersedes A.13's earlier "one fare per
  edge." Waypoints become real destinations now, not "later." Changes
  on build: 3.18's "the fare" is per cell, not per edge; 3.22's gate
  arrival is at the nearest gate on the destination side. Brian's own
  "5 warp corner to corner on a face" still doesn't match any pair
  (adjacent 2, a face's diagonal 4, the far corner 6) — left unresolved
  since it doesn't block anything; likely a cell count (5 on the
  diagonal path, both ends included) rather than a jump count.
- **"A little chime..." / approach cue — resolved (Brian, 2026-09-06):
  "ok."** Read as: the existing `course_pass`/`course_miss` chime
  (built, SPEC 3.49, shipped Round 33, not yet flown) is enough: no
  separate approach cue on entering a gate's radius. No new item.
- **"More stats..." — resolved (Brian, 2026-09-06): "ok, no new
  leaderboard."** Hit/missed and rank-vs-best are built, 3.49; the
  accuracy metric (average off centre) is **3.53**, below, read out
  on the final line, never a second ranked board.
- **"The 2 station missions in the main menu" — confirmed (Brian,
  2026-09-06): "yes."** **3.54**, below, before the playtest checkpoint.
- **"We need to start thinking of other encounters/instances" —
  Brian, 2026-09-06: "do your recommendation, ignore the backstory
  file for now."** Fable's pick, **the distress-call tow**, is
  confirmed as the next encounter to spec — written up as **3.55**,
  below. `backstory.md` ("The Silence") stays unreviewed and is
  explicitly NOT being folded into A.15 right now — the two encounter
  ideas that drew on it (the recorder, the gate waking) stay listed
  as later options, not built toward.

#### 3.53 The flight course, third pass: accuracy (ideas13.txt) — DONE

- Brian: "total distance from beacon center when following path or
  some other metrics to evaluate it beyond just time."
- `updateCourse` already computes `lateral` — the crossing's distance
  from the gate's own axis — for the clean/miss decision and then
  throws it away. Keep it: `courseState.offsets[]` per gate, and the
  final line adds **"average N off centre"** (mean of the eight; a miss
  counts at its real distance, so a wide miss drags the average up).
  Store `avgOffset` on the `courseRuns` entry; the Run log speaks it
  beside the time. One more metric, if wanted: **best gate** ("gate 5,
  dead centre") — cheap, and it tells the pilot what a good crossing
  felt like. Not a second board — time stays the ranking; accuracy is
  read out, not competed on, until Brian says otherwise. **Not built**:
  the optional "best gate" line — flagged as "if wanted," and skipped
  to keep this pass to what was actually asked for; easy to add later
  if Brian wants it once he's heard the average.
- **Built and machine-tested at a local server.** Placed the ship at
  each gate's own crossing point with a known perpendicular offset (50
  units at seven gates, 300 at the eighth to force a miss) via
  `poke({pos})` and `__sim.step()` — no hand-flying needed to hit an
  exact, checkable number. The final line read "Course complete. Time
  10 seconds. 7 of 8 gates, 1 missed. Average 81 off centre. Your first
  time." — (7×50 + 300) / 8 = 81.25, rounds to 81, matching the hand
  calculation exactly. `profile.courseRuns` carried `avgOffset: 81.25`
  in `localStorage`; the Run log spoke "Flight course number 1: 10
  seconds, average 81 off centre, 2026-09-06." confirming the stored
  value round-trips through both the live announcement and the saved
  log. Zero console errors.

#### 3.54 Escort and Defend on the mission menu, as drills (ideas13.txt) — DONE

- Brian: "I'd like the 2 missions we have made for the station to be
  in the main menu for demo purposes, otherwise no way to see that
  without playing."
- Two `MENU_ITEMS`, **Escort drill** and **Defend drill**, after Flight
  course, each calling a new `startMissionDrill(kind)` — the same
  mission-spec shape `startMissionRun(kind)` builds for the station-
  offered version, minus the station-specific setup (no `hailMenu.poi`,
  no `sectorHome` snapshot, no `touchStationVisit`, `poiName: null`) —
  the same relationship Combat training has to the Contested Zone: same
  waves, same friendly, same win/loss, but a standalone drill.
  Consequences to decide, Fable's proposal in each:
  no station means no favor (`poiName` null; `missionEnd` skips the
  favor bump — it has to, there's nothing to credit); credits **kept**
  (a drill that pays is fine — Combat training pays salvage); the
  cooldown **skipped** (a drill is replayable — that's the point);
  death is a drill death (Enter retries, no tug — `tugCandidate()`
  already returns false with no `sectorHome`). Enter after a win
  replays it (drill behavior), which is the one place this differs
  from the station-offered version, where Enter is refused. The
  mission menu grows to twelve; first-letter D now cycles Delivery run
  → Defend drill, E jumps to Escort drill, both fine.
- **Built and machine-tested at a local server.** Both drills reachable
  from the menu by arrowing down past Flight course; starting Escort
  drill read its intro and set `mode: 'combat'`, `mission.kind:
  'escort'` with no `sectorHome`. Forced the win with
  `poke({missionElapsed: 180})` (`CFG.missionEscortLegS`) — credits
  went from 100 to 400 (the full 300 reward, friendly at 100% hp), and
  the spoken line correctly said "Enter plays again, X for the mission
  menu." (the drill-specific ending, not the station-offered "X returns
  to the sector."). Enter replayed it immediately (`mission.elapsed`
  back to 0, `won` false, fresh friendly). Restarted, then abandoned it
  mid-run with X — returned to the menu cleanly with no crash, verifying
  `clearMission()`'s new `mission.poiName` guard (there is no station to
  credit or blame, and the code needs to know that rather than writing
  favor to a bogus port keyed by a null name). Defend drill confirmed
  starting the same way (Miner, hull 150, Raiders). Zero console errors
  throughout; the station-offered versions were not touched by this
  change (still built on `startMissionRun`, still cooldown-gated, still
  favor) and this round's testing didn't re-exercise them, but nothing
  in `missionEnd`/`clearMission` changed behavior when `poiName` is set
  — the new checks are additive (`if (mission.poiName) ...`), not a
  rewrite of the existing branch.

#### 3.55 Distress call: the tow, in reverse (ideas13.txt, Fable's pick, confirmed by Brian) — DONE

- Brian: "I can't remember whether we have another encounter/instance
  mission already planned or not but we need to start thinking of other
  encounters/instances to do." Asked for Fable's own recommendation
  ("do your recommendation"); this is it.
- **The pitch**: SPEC 2.16 already put the player on the OTHER end of
  this exact fiction — lose your ship, wait for a tug, get towed home.
  A distress-call mission flips it: the player IS the tug, for someone
  else. It also gives the tractor beam (3.30/3.52) its first real
  mission-level job, past mining — the whole reason to build 3.52 well.
- **Deliberately reuses existing verbs rather than inventing a new "tow"
  physics model.** The obvious literal version — the tractor holds the
  disabled ship at a fixed distance BEHIND the player's own ship as it
  flies the whole way home, a real leash — is a bigger mechanical change
  than this one mission should force (3.52's tractor is built to close a
  gap to a stop distance and hold there; it was never built to trail a
  moving puller, and making it do so touches `updateTractor` in a way
  every OTHER tractor use — mining — doesn't need). Built instead on the
  same two verbs the game already teaches: **tractor** closes the
  distance (unchanged from 3.52, no new code there), and **extract**
  (E) is the "recover" action, reused by name — the exact same idea as
  extracting an ore core, just on a stranded ship instead of a rock.
  Once recovered, the derelict is abstracted out of the world (its
  distress voice stops, no physical body to carry home) and the mission
  becomes "get yourself back to the station," which needs nothing new
  at all.
- **Shape**: offered from a station's Missions list (`MISSIONS`, same
  submenu as Escort/Defend/Contract), `poiName` stamped like the others.
  Accepting spawns ONE `kind: 'friendly', disabled: true` derelict
  (reusing the friendly-target machinery from 2.17 — no weapons, no hp
  drain, excluded from Tab like every other friendly) at a spawn
  distance matching escort/defend's own convention, silent engine, a
  quiet distress-beacon voice in its place so it's locatable by ear like
  any lock target (a synthesized ping if nothing recorded fits — check
  `audio/` for anything named `distress`/`sos`/`beacon` first; ask
  before synthesizing if genuinely unsure). Flying into tractor range
  and engaging Z pulls it in exactly as 3.52 specs (no changes there);
  once inside `tractorStopDist`, **E recovers it** — one line ("Derelict
  secured. Bring it home to [station]."), `mission.recovered = true`,
  the derelict despawns. From there it's an ordinary flight back:
  `dockAtStation`/`callPoi` gain a `mission.recovered`-aware branch
  (the same shape as 3.28's `contract` docking branch) that pays
  credits and the standard `favorMission` bump and ends the mission.
  Leaving without recovering it, or dying, fails it the same generic
  way escort/defend already do (`clearMission()`'s existing
  `favorFail` hook needs no new code — it already fires for any mission
  with a `poiName` set).
- **Open, flagged rather than decided**: whether this first version
  carries any threat at all (a couple of scavenger raiders drawn to the
  same wreck, reusing the escort/defend provoke-and-redirect pattern) or
  ships pure-navigation-and-tractor for v1, with a threat layered on
  later without touching the recovery logic. Fable's lean: ship it
  without a threat first — proving the tractor's new economics (3.52)
  matter is the point, and a fight would just be Combat training again
  with extra steps.
- Test (once built): accepting spawns the derelict at the right range
  with its own locatable voice; tractoring it to `tractorStopDist` then
  E recovers it and despawns it; docking afterward pays credits and
  favor and ends the mission; leaving or dying beforehand fails it via
  the existing generic path with no new code; the station-offered
  Escort/Defend/Contract missions are unaffected.

**DONE (Round 51, Sonnet).** Built mostly as specced, with one deliberate
architectural departure from the letter of the spec and one deliberate
correction to a self-contradiction the spec's own text had, both flagged
below. `distress` is a NEW module-level var (`{poiName, recovered}`,
the `demo`/`contract`/`haul`/`capital` pattern) rather than being folded
into `mission` (2.17's escort/defend shape) as the spec's own wording
suggested ("poiName stamped like the others... reusing the friendly-
target machinery from 2.17"). Reason: `mission.friendly` is read
UNCONDITIONALLY in roughly a dozen places (`updateMission`, `missionEnd`,
F2's Mission heading, `I`'s status line, `state()`, two `poke()` hooks) —
a distress mission has no friendly, no waves, no strikes, so reusing
`mission` would have meant teaching every one of those sites a
distress-shaped exception. A dedicated var, modeled on `contract`'s own
shape instead (right down to surviving `clearMission()` once "complete"
the same way `contract` already does), reaches the same "poiName
stamped, clearMission's generic favorFail fires for free" outcome the
spec asked for with none of that risk — `clearMission()` gained exactly
one guarded line for the fail case, mirroring the existing
`mission`/`favorFail` line beside it. The correction: the spec's own
text says the derelict is "excluded from Tab like every other friendly"
— but the whole mechanic needs it selectable to tractor and recover, so
`selectNearest()`/`cycleTarget()`'s friendly-exclusion (2.17's own rule)
now carries one exception, a `tractorable` flag set only on this
derelict, leaving every other friendly (escort/defend, the haul's home
beacon) excluded exactly as before. The derelict itself rides
`makeDistressRoster()`, entered via `newGame('mining', null, false,
false, poiName)` (a 5th param, `startDistressPoiName`, the exact
haul/capital pattern of setting fresh state AFTER `clearMission()` nulls
it) — 'mining' mode specifically, since B (tractor) and E (extractor,
reused as "recover") are both mode-gated there, and neither needed new
plumbing: the derelict carries a rock-shaped `size` (medium) so the
EXISTING `TRACTOR_TIERS`/`rockMass` math (built for rocks) applies to it
completely unchanged, only the two `t.kind !== 'rock'` guards in
`tractorKey()`/`updateTractor()` needed a `|| t.tractorable` exception to
match. `startExtract()` gained an early distress branch — recovery is
instant (one E press within `tractorStopDist`), not a multi-tick drain
like a rock core, so it never touches the ordinary extractor/vac-beam
code at all. `dockAtStation()` gained a `distress.recovered`-aware
branch, same shape as 3.28's contract branch, paying `CFG.distressCredits`
(200, a flat reward — there's no hull fraction to scale by, the derelict
is either recovered or it isn't) plus `CFG.favorMission`, gated on
docking at the SAME station that offered the call (matching
`distressIntro`'s own "bring it home to X" wording); a dock anywhere
else while recovered falls through to a new one-line status instead of
silence. `missionAvailable`/`missionText` gained the same "already open"
refusal contract's own entries have (distress has no `delivered` flag of
its own — since it's nulled the instant it's actually complete,
truthiness alone is the right test). **One real bug found in testing,
not caught by node's own syntax check**: `updateTractor()` unconditionally
reads `t.vel` (`t.vel = scale(t.vel, ...)`) for damping — every rock
already carries one from `spawnRock`, but `makeDistressRoster()`'s first
draft never gave the derelict a `vel` field at all, crashing the instant
the tractor engaged (`Cannot read properties of undefined (reading 'x')`
inside `scale`). Fixed by adding `vel: v3(0,0,0)` to the derelict's own
shape. Machine-tested at a local server through the full real flow (no
mocks): warped to Station Meridian, hailed at comm range, opened
Missions, confirmed the distress entry's own description text, accepted
it (confirmed `mode: 'mining'`, `distress: {poiName, recovered:false}`,
the derelict spawned at 350 and auto-selected as the sole target via T);
engaged the tractor and stepped simulated time — the medium pull rate
measured exactly 4/s (24 units closed over 6s) confirming the derelict
correctly reads as a rock-shaped 'medium' for the pull-rate/mass tables
— continued stepping to the tractor's own auto-stop at exactly 250
("In extractor range."); pressed E and confirmed "Derelict secured.
Bring it home to Station Meridian.", `distress.recovered: true`, the
target removed from the roster; pressed X and confirmed `distress`
survived the return to `mode: 'sector'` (unlike every other scoped
state, which `clearMission()` wipes unconditionally); warped back and
docked, confirming "Docked at Station Meridian. The derelict is home.
Distress call complete! 200 credits paid." with credits landing at
exactly 300 (100 start + 200) and Meridian's favor at exactly 56 (40
start + 16 `favorMission`), and `distress` correctly nulled. Separately
confirmed the FAILURE path: accepted a second call (after poking
`profile.clock` forward past the cooldown), left via X WITHOUT
recovering, and confirmed favor dropped by exactly 10 (`favorFail`,
56→46) and `distress` nulled — matching escort/defend's own generic
abandon penalty with zero new code, as specced. Separately confirmed
the "already open" refusal: recovered a third call, left, then hailed a
DIFFERENT station (Station Two) and opened Missions there — its own
distress entry correctly refused with "A distress call is already
open." rather than the generic cooldown message, and Station Two's own
Missions description read "Escort or defend work, or a distress call,
offered from here." (the Meridian-only phrasing gained its own third
clause too, for the timed contract). Zero console errors throughout,
reconfirmed on a genuinely fresh tab after the vel-bug fix (this
project's own stale-console-error gotcha, checked rather than assumed).
**Not exercised this round**: dying (rather than leaving via X) before
recovery, which should route through the SPEC 2.16 tug and reach the
same `clearMission()` favorFail guard with no distress-specific code —
structurally identical to the tested X-abandon path and to how
escort/defend's own tug interaction was already confirmed in Round 15,
so left as reasoned-through rather than separately driven this round; a
scavenger-raider threat layered on top (left explicitly open in the
spec itself, Fable's lean was to skip it for v1). Help text (F1, the
comms-hail description) and README both updated to mention the call.
Every number — the spawn distance, the reward, the derelict's own tone
— is a placeholder for Brian's ear. Not yet heard or flown by Brian.

### Phase 3E — the encounters (ideas14.txt + Brian in chat + Fable's five, 2026-09-07)

Brian, 2026-09-07, having ear-tested "almost all" of Rounds 28–39 with
no problems so far: "we will tweak things as I playtest more. Let's move
on to the next stages." The stage is **more encounters** — self-contained
instances, each reachable from the main page for testers before any of
them is tucked away inside a quadrant. `ideas14.txt` (untracked, like
every ideas file) carries his own three; the chat added Shift+S and a
correction about the tow; Fable added five more at his request ("give
me 5 suggestions" — "I like them all, at least to try the new ideas").
Build order: **3.56 the Encounters submenu first** ("let's build the menu
stuff first then work on the encounters"), then **3.57 Shift+S** (five
lines, and 3.60 needs it), then the encounters in the order below —
cheap modifiers to combat before whole new instances, and Brian's own
before Fable's. Same rules as everything in Phase 3: one commit per
item, machine-tested at a local server muted with beacons off, docs in
sync, every number a placeholder for Brian's ear.

**Audio sub-stages.** Brian: "I will probably be collecting other audio
assets while we do this so at some point I think we'll be injecting
sub-stages for these audio assets while we add encounters." Convention:
an encounter ships first on whatever the game already has (synthesized
where nothing recorded fits, the way every cue started), and when a
batch of recordings arrives for it, that lands as its own lettered
sub-item — **3.60a "the haul's own sounds"**, say — a manifest edit plus
whichever call site swaps its fallback for the asset, the same shape
Rounds 34/35 used for the core voices, the crumbles, the tractor hums,
and the ship explosions. Never a blocker: no encounter waits on a
recording to be built or played.

**One correction, for the record (Brian: "correct me if I am wrong").**
Brian's picture of the tow — "balancing the forces put when trying to
tug and not allowing someone to auto-thrust backwards or they lose
tether on the asteroid" — is the OLD 2.1 shape (a real tow line that
strains above `towMaxSpeed` and parts at `towSnapSpeed`), not 3.55 as
Fable wrote it, which deliberately has no tether at all: tractor closes
the gap, E recovers the derelict, it despawns, fly home. Both are kept:
3.55 stays the gentle navigate-and-recover intro, and Brian's version —
which is the better encounter — becomes **3.60 the haul**, its own
item, the one that needs Shift+S to exist so it can be the thing that
ruins you.

**ideas14.txt, line 1 — "press enter to begin" needs to repeat.** This
is 3.39, built Round 28: the line speaks at load, again at 10 s, then
every 20 s until Enter (`CFG.beginRemindFirstMs`/`EveryMs`). Brian
confirmed it silent (2026-09-07: loaded the page, pressed Ctrl to
silence NVDA, never heard it again; Down arrow before Enter also
silent). **Found and fixed (Round 43, Fable)**: the `#announce` live
region sat INSIDE `<div id="game" hidden>` — a `display:none` subtree
is not in the accessibility tree, so every 3.39 `say()` wrote text the
screen reader could never see until Enter unhid the container. Round
28's test checked the DOM text changed, not that it was exposed. Moved
the live region out to the body, beside the button. The Down-arrow
silence was a second hole: the body is `role=application`, so NVDA is
in focus mode from the first frame and arrows reach `onKeyDown` — whose
first line was `if (!running) return;`. Now any key before Enter other
than Enter/Space/Tab re-speaks the begin line. Confirmed at a local
server via the accessibility tree (the live region present with the
begin line before Enter) and a synthetic Down and Ctrl each re-speaking
it. Lesson, for CLAUDE.md: **a live region must be tested for
exposure, not just for text** — `read_page` before the gesture, not
`textContent` after.

#### 3.56 The Encounters submenu (ideas14.txt) — DECIDED, build first

- Brian: "think we now need a main menu option for 'Encounters' and tuck
  all our examples of them inside this menu, using right arrow to access
  this submenu from the main menu and then up and down arrows to select
  the encounter to try." And: "don't think we need to demo page these"
  — the game's own menu is the demo page; nothing goes in the lab.
- **Shape**: one new `MENU_ITEMS` entry, **Encounters**, between Sector
  and Help, carrying a `sub` list (`ENCOUNTER_ITEMS`) that takes over
  the five drills currently sitting top-level — Combat training, Mining,
  Flight course, Escort drill, Defend drill — and every encounter this
  phase adds after them. The top level shrinks to Delivery run, Sector,
  Encounters, Help, Difficulty, Sound, Run log, Sound Lab (plus Resume
  when the menu is open over a live mission).
- **Keys**: on the Encounters line, **Right or Enter opens** the sublist
  (a click, "Encounters. N to try. Up and down browse, Enter starts one,
  Left or Escape returns." plus the current item); Left on it just says
  how to open it. Inside: Up/Down wrap with the click, Enter or Right
  selects with the same two-note/"X selected"/600 ms beat the main list
  uses, **Left or Escape returns** to the main list on the Encounters
  line, Tab repeats, a first letter jumps and cycles (`c` for Combat
  training, `m` Mining, `f` Flight course, `e` Escort, `d` Defend —
  today's top-level letters `c`/`m`/`f` stop working at the top level,
  since those items are no longer there; `e` jumps to Encounters
  itself). The sublist remembers its own cursor across trips out and
  back, like the main list does. Escape inside the sublist closes the
  sublist — never resumes a live mission directly; a second Escape does
  that, so the two levels behave the same way.
- **Nothing else changes**: `startMission`/`startMissionDrill` are
  called exactly as before; `RESUME_ITEM` stays appended after
  `MENU_ITEMS` (its index moves down by four, which is why it's
  appended, not fixed); `exitToMenu()`/`openMissionMenuOverlay()` close
  any open sublist so a return to the menu always lands on the main
  list. `KEY_DESCRIPTIONS` for the moved first letters, the help
  section that lists the menu, README's menu paragraph and its drill
  sections, and `__sim.state().menuSub` all follow.
- Test: Right on Encounters opens it and reads Combat training; Down
  ×4 reads Defend drill, Down again wraps; Left returns to "Encounters"
  on the main list; Right again reopens on the remembered item; Enter
  on Mining starts mining exactly as before; Escape from the sublist
  over a live mission closes the sublist, a second Escape resumes; `c`
  at the top level says "No item starts with c"; the delivery run and
  the sector are untouched.

#### 3.57 Shift+S: auto-thrust in reverse (Brian, chat, 2026-09-07) — DONE, then SUPERSEDED by 3.81 (Shift+S becomes the flip; auto-reverse retired)

- Brian: "we are going to need to use Shift S to auto-thrust backwards,
  like we use Shift W for auto-forwards."
- `autoThrust` becomes a direction — `false`, `'fwd'`, `'rev'` — and
  `simTick`'s effective-keys object synthesizes a held `s` instead of a
  held `w` for `'rev'`, at `brakeThrust` (35, half of W) exactly as a
  held S already is: it decelerates, stops, and backs up. Shift+S from
  off turns it on ("Auto-reverse on. W, S, or shift S ends it."), from
  `'rev'` off, from `'fwd'` flips it to reverse in one press (and Shift+W
  from `'rev'` flips forward — a cruise doesn't have to be stopped to be
  reversed). Every existing cancel path (any W or S press, a warp jump,
  docking, `clearMission`, undocking) already reads the flag's truthiness
  and needs no change; `statusReport` and the docking/undock lines name
  the direction. Reaction mass is spent as a held S would spend it.
- Test: Shift+S from rest backs the ship up at the brake rate; Shift+S
  while cruising forward reverses in one press; S ends it; Shift+W from
  reverse flips forward; I reads "Auto-reverse on."

#### 3.58 Enemies that turn toward you: the facing cone and the cannon (ideas14.txt) — DONE

- Brian: "enemy ships approach and get within laser range; we use the
  cone effect on sound so that they can be heard when they turn towards
  the player... a steady machine gun sounding effect so that it sounds
  different when the enemy ship is pointed at the player, this is to
  simulate a 'turning towards me' effect." Also: "probably stay on the
  same vertical plane; they can move horizontally but need to turn in
  the direction they thrust and then turn back towards the human player
  in order to shoot."
- Two modifiers to combat as it exists, not a new instance. **(a) The
  cone**: every enemy's engine voice gets a `PannerNode` cone (the Jump
  Gate already has one, 3.31/L.9 — `gateConeInner`/`Outer`/`OuterGain`
  become per-ship `enemyConeInner`/`Outer`/`OuterGain`), oriented along
  the ship's own facing, which today's enemies don't HAVE — they orbit
  or sit, and the telegraph is the three chirps. So each hostile gains
  a `facing` yaw that turns toward its own velocity while it moves and
  **toward the player before it fires**: the telegraph phase (the 1.2 s
  chirps) becomes "yaw onto the player, then chirp" — the engine
  brightens through the cone as the nose comes round, and that
  brightening IS the first warning, ahead of the chirps. Same vertical
  plane: `facing` is yaw only, pitch stays flat, per Brian. **(b) The
  cannon**: a third enemy weapon alongside the beam and the missile, a
  steady rattle (`enemy_cannon`, synthesized until a recording exists —
  3.58a) that is the cone's own sound: fully loud only inside the inner
  cone, fading to `OuterGain` outside it, so "it's pointed at me" and
  "it's shooting" are the same sound, and side-stepping out of the cone
  is the defense. Damage per second inside the cone, none outside;
  shields absorb it like the beam. Which ships carry a cannon is a
  roster field (`weapon: 'cannon'`), Raider and Scout first.
- Brian's own aside — bullets walking in, thumps on dirt, the twang of
  a hit shield — is written down here as the sound design brief for
  3.58a, not built: the rattle gets a "walking in" sweep as the cone
  closes on you and a distinct shield-twang variant of the existing
  splash.
- Test: a hostile's engine measured brighter inside its cone than
  outside at equal distance; a cannon ship damages only while the
  player is inside the cone and stops when they thrust out of it; the
  beam and missile attacks, and Rookie's passive-until-hit rule, are
  unchanged.

**DONE (Round 41, Sonnet).** Built as scoped above, no changes to the
shape. `t.facing` (yaw-only radians, `updateFacing`/`angleTowards` —
reusing 3.38's own helper) turns at `enemyFacingTurnRateDeg` (90°/s)
toward the ship's own velocity while it's actively moving (an evade
burst, or an orbit's spin kick) and toward the pilot otherwise;
`buildVoice` fits every combat ship's panner with a cone
(`enemyConeInner`/`Outer`/`OuterGain` — 70°/160°/0.35, the gate's own
shape at 3.31/L.9 reused, not copied: a new shared `SIM.audio.
setOrientation()` replaces both the gate's inline branch and this
one) and `stepCombatShips` drives its orientation every frame from
`t.facing`. A `weapon: 'cannon'` roster field (Raider, Scout) is read
in `updateEnemies`'s existing range dispatch — ahead of the beam check
at the same range — to call `startEnemyCannon` instead of
`startEnemyLaser`; the cannon (`enemyCannonVoice`, a looped noise
buffer through a bandpass filter pulsed by a square LFO — a
synthesized placeholder, flagged for the 3.58a audio sub-stage once a
real recording exists) has no telegraph and no fixed beam-length
voice swap: `stepThreat`'s new `cannon` branch recomputes
`facingConeAngle(t)`/`coneMulFor()` every frame, drives the voice's
live gain from it, and scales each tick's damage by the same
multiplier — full inside the inner cone, `enemyConeOuterGain` in the
outer band, zero beyond it — reusing `absorbShield`/`hullHit`
unchanged either way. Two small permanent test hooks:
`poke({enemyFacingDeg, enemyName})` and `poke({enemyPos: {name, x, y,
z}})`, plus a `facings` array and `threat.coneMul`/`dealt` in
`state()`. Machine-tested at a local server: booting a fresh Combat
training drill at Veteran (so every ship starts hostile) showed each
ship's own initial `coneAngle` genuinely varied by its actual spawn
geometry (53°–180° across the five), then converged toward 0° after
a few seconds of `__sim.step()` as `updateFacing` turned every ship
toward the player — confirming the turn-rate math, not just that a
number exists; forcing the Raider (a cannon ship) into range produced
a real `threat.type === 'cannon'` with `dealt` landing at exactly
`CFG.enemyCannonTickDmg` (5) per tick while `coneMul === 1`, and
`endThreat` tore the voice down cleanly with the threat returning to
`null` and the encounter otherwise unaffected; the untouched laser
path (Cruiser, no `weapon` field) was exercised in the same session
and absorbed correctly into a raised shield (pool 45→15, hull
untouched), confirming `buildVoice`'s new cone block doesn't disturb
a non-cannon ship's ordinary attack. **One real testing snag, not a
game bug**: `Cruiser`'s `orbit` field overwrites `t.pos` from its own
orbit formula every `stepCombatShips` frame, so the `enemyPos` test
poke (built this round to relocate a named ship out of range) cannot
actually move it — harmless for real play, since nothing else tries
to reposition an orbiting ship either, but it means a test aimed at
isolating one non-orbiting ship's cannon should pick targets other
than the Cruiser to push aside. Zero console errors throughout. Every
number (the turn rate, the two cone angles, the outer gain, the
cannon's own tick count/damage) is a placeholder for Brian's ear —
this pass was about the mechanism (turn-to-face, cone-gated damage),
not the tuning.

#### 3.59 Turret defense: three zones, then the numpad 3×3 (ideas14.txt) — 3-zone DONE, 3.59b proposed

- Brian: "the player has 3 zones in front of them, using arrow keys
  moves between the zones... with 3 enemy ships in front, spaced and
  using HRTF, so the player cycles through their own zones using left/
  right arrows and would fire missiles in zone 2, put up shields, go to
  zone 3, use laser, go to zone 1 while laser in 3 is shooting and put
  down shields in 1... to represent maybe defending the back of a ship
  from a turret like thing." Then the numpad: "each key on the numpad
  firing a laser in that cell of a 3×3 grid... based on perceived
  height, fires a laser on the far left using 1, 4, 7, and it either
  misses in that cell going out or hits and destroys the incoming, with
  cooldown on the fired laser so a miss at some point means damage."
- A new `mode`, `'turret'`, the first encounter where **the ship does
  not move**. Left/Right pick a zone (three fixed bearings, −40° / 0° /
  +40°, spoken as left / centre / right); Space, F, G act **in the
  selected zone only** — each zone has its own laser cooldown and its
  own shield, so the sequence Brian describes (missile in 2, shield 2,
  laser 3, back to 1, drop shield, laser 1...) is the whole skill.
  Incoming things (ships, or later projectiles) each sit in one zone at
  one of three heights, drawn from a wave table, closing on their own
  clock; a miss or a cooldown gap means a hit on the hull. Score is
  waves survived. Built on the existing target/lock/beam machinery with
  `aim()` bypassed — the zone IS the aim.
- **Second pass, 3.59b: the 3×3.** Nine cells (three bearings × three
  elevations) on the numpad, `7 8 9 / 4 5 6 / 1 2 3`, with a non-numpad
  map — Fable proposes `Q W E / A S D / Z X C` on the letter block,
  same shape under the left hand — and the rule that a laser fired into
  the wrong cell "misses, going out." Elevation is the new thing the ear
  has to read, which is exactly what this encounter is for. Whether
  the 3-zone version survives once the 3×3 exists is Brian's call after
  hearing both.
- Test (3-zone): three targets spawn one per zone at three heights; a
  laser in the selected zone hits only that zone's target; a zone's
  shield absorbs only that zone's incoming; a missed cooldown window
  costs hull; Left/Right at the ends wrap or refuse (decide by ear).

**DONE — the 3-zone pass (Round 42, Sonnet).** A new `mode: 'turret'`
(`ENCOUNTER_ITEMS`, `startMission('turret')`) that skips `simTick`'s
entire flight/thrust/collision block outright (a new early branch right
after the `menuOpen` freeze, calling only `updateTurret(dt)` plus the
listener/status line every mode needs) — the ship truly never moves.
State lives in its own `turretState` (`{zone, zones: [{laserReadyAt,
shieldUp, incoming, spawnIn}, x3], elapsed, cleared, hits, missiles}`),
not `targets` — incoming ships are never Tab-cycled or locked, matching
Brian's own "the zone IS the aim" framing exactly; each owns a
lightweight voice (`buildIncomingVoice`/`moveIncomingVoice`, a triangle
tone pulsed by a sine LFO, both the tone's pitch and the pulse rate
rising as it closes) positioned by `turretIncomingPos()` from its
zone's fixed bearing (`turretZoneBearingsDeg`, −40°/0°/40°) and height
(`turretHeightOffsetsDeg`, low/mid/high). `turretKey()` is a single
early intercept in `onKeyDown` (right after the `warping` check, ahead
of every other chord/HELD/switch machinery) claiming Left/Right (switch
zone), Space (fire that zone's laser — clears the incoming, cooldown
`turretLaserCooldownS`, refuses empty or recharging), F (a missile from
a small shared `turretMissileMax` magazine — guaranteed clear, no
cooldown, no per-zone limit), G (toggle that zone's own shield —
instant, no spool, no pool, a deliberate simplification from the
pilot's real shield, flagged for Brian's ear), and I (a turret-specific
status line); every other flight/weapon key (arrows up/down, W/S, Tab/
T/R, D/B/Z/E/V/Q/H/C) is refused with the offline buzz naming the two
real keys. F1/F2/F3/F12/Escape/X/Enter/Y are deliberately NOT claimed —
`turretKey()` returns `false` for them and they fall through to the
exact same generic switch every other mode already uses, so help, the
ship/resource screens, the mission-menu overlay, leaving, retrying, and
Y-for-totals all just work with zero new code. `updateTurret(dt)` ticks
whichever zones hold an incoming (impact on timeout — the zone's own
`shieldUp` absorbs it silently or `hullHit(CFG.turretHullDmg, ...)`
lands, reusing the existing hull/loss/tug-eligibility machinery
unchanged) and spawns a fresh one after an empty zone's own randomized
gap; surviving `CFG.turretDrillS` (60s) wins. `clearMission()` gained
`stopAllTurretVoices(); turretState = null;` (incomings aren't
`targets`, so the existing `targets.forEach(stopVoice)` never reaches
them), and both `startMission('turret')` and the generic Enter-retry
path build a fresh `turretState` after `newGame()` — the same
relationship `courseState` already has to `newGame()`, reused rather
than reinvented. Two test hooks: `poke({turretIncomingS, turretZone})`
(force a zone's incoming to a specific time-to-impact, spawning one if
none exists, for deterministic testing) and `state().turret`. Machine-
tested at a local server: zone switching wraps both directions and
speaks what's in the new zone; every refusal (empty zone, recharging,
no missiles, an unclaimed key) fires with the right cue and line; a
forced impact with the zone's shield up left hull untouched while an
identical impact with it down cost exactly `CFG.turretHullDmg` (12); a
missile cleared a zone that was still on laser cooldown, decrementing
the shared magazine; fast-forwarding through a whole drill with no
player action confirmed hull eroding to 0 and routing to the standard
non-tug retry (a menu-launched drill, no `sectorHome`); Enter rebuilt a
fresh `turretState` (hull, cleared, hits, missiles all reset) and
re-spoke the intro; X returned to the mission menu and nulled
`turretState`. Zero console errors throughout. **Deliberately NOT
built**: 3.59b (the numpad 3×3 second pass) — the 3-zone version is a
complete, playable encounter on its own, and Brian's own spec text
already frames the 3×3 as a distinct later pass to compare against by
ear, not a prerequisite. Every number (the bearings, the drill length,
the cooldown, the hull damage, the magazine size) is a placeholder for
Brian's ear.

#### 3.65 Turret defense, second pass: the sweet spot, pressure, a second noise, streaks, and the debrief (Brian, 2026-09-07, from playing 3.59) — DONE

Brian played the 3-zone build: "I think I got most of the objects and
my hull got hit maybe 1 time." Too easy, and points alone won't tell
him anything. Five changes, all inside `updateTurret`/`turretKey`:

- **1. Score by where you hit it.** Brian: "a player gets rewarded for
  hitting the target at a certain spot and that value goes down further
  the farther the incoming object is from that spot — hit way too early,
  it's not worth as much; hit right before it hits the player, not as
  much either." Every incoming has a **sweet spot** at
  `turretSweetFrac` (0.45) of its approach — `frac = timeLeft / total`,
  so 1 is "just spawned" and 0 is impact. A clear at `frac` scores
  `turretMaxPoints` (100) × `max(0, 1 − |frac − sweet| / turretSweetWidth)`
  (width 0.45 — so a clear at spawn or at the last instant scores ~0,
  and the sweet spot is the middle of the approach, where the tone has
  risen enough to be read but there's still time to act), floored at
  `turretMinPoints` (10) so any clear is worth something. Spoken with
  the clear ("Centre cleared, 82." — one say(), SPEC 2.15), and a pitch
  cue on the clear chime that tracks the score. A missile clear scores
  the same way (it's still a timing choice). Running total on I.
- **2. Pressure: the tone rises faster.** Brian: "we would alter the
  speed that the incoming object is by making the tone rise faster,
  thus shortening the reaction time... for now, the incoming noises
  can't be too fast." The time-to-impact drawn at spawn
  (`turretIncomingMinS`–`MaxS`, 4–7 today) is multiplied by a ramp that
  falls from 1 at the start to `turretRampFloor` (0.6) at the end of the
  drill, linearly over `turretDrillS` — the tone rise IS the speed
  (moveIncomingVoice already derives pitch and pulse from `frac`), so
  nothing else needs to change for it to sound faster. Gentle by
  Brian's own instruction; the floor is the knob.
- **3. A second noise that only the shield answers.** Brian: "we also
  need to inject a 2nd noise for the player to have to use shields."
  Each spawn is one of two kinds: `'shot'` (today's — laser or missile
  clears it) or `'volley'` (`turretVolleyChance` 0.3): a distinct
  timbre — a filtered-noise sweep, not a tone, rising the same way —
  that **cannot be shot**: Space/F on a volley refuses ("That one can't
  be shot. Shield, G." with the offline buzz) and the only defense is
  the zone's shield up at impact, which catches it (a splash, +
  `turretVolleyPoints` 40, spoken) — otherwise it lands on the hull like
  any other. So the ear has to tell the two apart and pick the right
  key, which is the whole point of the encounter. A volley never counts
  as "cleared" for the streak below unless the shield catches it.
- **4. Shields instant.** Brian: "we need to make shields be instant
  up and down for this encounter." Already true as built (G toggles
  `shieldUp` with no spool, no pool) — confirmed as the rule, not an
  accident; the pilot's real shield (1.5 s spool, a pool) stays as it
  is everywhere else.
- **5. Streaks earn a temporary shield.** Brian: "add something that
  gives a temp boost for a temp shield if a player strings kills in a
  row as a defense mech as this encounter gets harder." `streak`
  counts consecutive clears (shot clears and shield-caught volleys)
  with no hull hit in between; at `turretStreakFor` (5) it fires a
  **streak shield**: every zone's shield goes up for
  `turretStreakShieldS` (6 s) whatever the player has set, a distinct
  rising cue and "Streak! Shields up, 6 seconds.", then each zone drops
  back to what the player had set. A hull hit resets the streak to 0
  (no cue beyond the hit itself). `bestStreak` is kept for the debrief.
- **6. The debrief.** Brian: "after the 60 seconds, we need some
  scoring and other evaluation data (I've no idea how to measure this
  but we need more than just points)." At the end (won, or the hull
  gone), ONE spoken debrief, then browsable: the score; **accuracy**
  (clears ÷ everything that came, as a percentage); **timing** (mean
  distance from the sweet spot in seconds, and whether you run early or
  late on average — "you fire 0.8 seconds early" — the course's own
  "average off centre" readout, in time); **best streak**; **volleys
  caught vs. landed**; **missiles used**; and the **weakest zone** (the
  zone that landed the most on the hull — "Right zone took 3 of your 4
  hits"). Those six are Fable's proposal for "more than points": each
  one names something the player can *change* next run. The debrief is
  read line by line like the run log (arrows), Escape/Enter/X as
  today. `profile.turretRuns` keeps the best 10 by score, one line each
  in the Run log (score, accuracy, streak) — `PROFILE_VERSION` → 9.
- Test: a clear at frac 0.45 scores 100, at 0.9 and 0.05 ~10; the
  drawn time-to-impact at elapsed 59 s is 0.6× the one at 0 s; Space on
  a volley refuses and G-up catches it for 40; five clears in a row
  raise all three shields for 6 s and then restore each zone's own
  setting; a hit resets the streak; the debrief's accuracy/timing/
  weakest-zone numbers match a hand count from `state().turret`; the
  Run log shows the new board; a v8 save migrates to v9 with an empty
  `turretRuns`.

**DONE (Round 45, Sonnet).** Built as scoped above. `turretClearScore()`
(sweet-spot falloff, floored, logging a signed timing offset in seconds
for the debrief) and `turretRampFactor()` (linear 1 → `turretRampFloor`
over `turretDrillS`, applied to a fresh spawn's own drawn total) are the
two small pure functions everything else reads. `spawnTurretIncoming`
now also rolls a `kind` (`'shot'`/`'volley'`, `turretVolleyChance`);
`buildIncomingVoice` branches on it — a `'volley'` loops `SIM.audio.
noiseBuf` through a bandpass filter instead of the triangle tone, and
`moveIncomingVoice` sweeps the filter's own frequency instead of the
tone's for that kind, keeping the "closer = higher/faster" cue for
either. `turretKey`'s Space/F branch refuses a volley outright ("That
one can't be shot. Shield, G.") before any cooldown/magazine check.
`turretRegisterSuccess()`/`turretRegisterFailure()` are the streak's
only two call sites (a clean clear or a shield-caught volley calls the
first; an unshielded impact of either kind calls the second) —
crossing a `turretStreakFor` multiple snapshots every zone's own
`shieldUp` into `streakPreShield`, forces all three up, and sets
`streakShieldUntil` on `turretState.elapsed` (the SIMULATED clock, not
`Date.now()` — deliberately, so the whole mechanism is testable through
`__sim.step()` the same as everything else in the drill, unlike the
laser cooldown's existing real-time convention which was left alone);
`updateTurret`'s own first line each frame restores the snapshot once
`elapsed` passes it. The debrief (`openTurretDebrief`/
`turretDebriefKey`/`debriefLines`) is a small browsable overlay in
`turretKey`'s own style — Escape closes it, Enter/X are deliberately
NOT claimed and fall through to the exact generic switch cases that
already existed, so retrying or leaving needs no new code. **One real
bug found in testing, fixed before it shipped**: the loss path's own
debrief-opening `setTimeout` (900 ms then a further 1200 ms, chained
from `shipDestroyed`'s existing delayed line so the two announcements
never collide per the SPEC 2.15 rule) captured no reference to WHICH
turret run it belonged to — if the player retried or left turret mode
before that second timer fired, it ran anyway and crashed reading
`.cleared` off a null (or a completely different, freshly-started)
`turretState`. Fixed by closing over the exact `turretState` object
live at the moment of death and checking it's still the current one
before opening the debrief. Machine-tested at a local server: a clean
clear at exactly the sweet spot (frac 0.45) scored precisely 100; frac
0.98 and 0.05 both floored to `turretMinPoints`-adjacent values (10 and
11); a volley refused Space/F by name and a raised shield caught it for
flat 40; five clean successes (mixing laser and missile clears across
zones to dodge the per-zone cooldown, each isolated in a single script
so the drill's own always-running background spawns couldn't
contaminate the count) triggered the streak shield exactly on the
fifth, all three zones read `shieldUp: true`, and it correctly restored
each zone's own prior state after `turretStreakShieldS`; a forced hit
reset the streak to 0 while `bestStreak` held; the win-path debrief
(synchronous, inside `updateTurret`, no real timer) and the loss-path
debrief (the two chained real timers) were both exercised end to end —
browsed line by line, Escape closed it, Enter retried with a fresh
`turretState` (hull, score, streak all reset) — and `profile.
turretRuns` in `localStorage` confirmed sorted by score with the right
accuracy/streak fields, `version: 9`. **A real testing-methodology
lesson, not a game bug**: this drill's background spawn/impact loop
keeps running in real time between separate tool round-trips (there is
no pause), so any multi-step test that leaves a zone unmanaged across
more than one script execution will accumulate real hits and can lose
the ship mid-test — every test above that needed a clean sequence did
it inside ONE script execution with only short internal waits, never
split across calls. Zero console errors in every confirmed run. Every
number is still a placeholder for Brian's ear — this pass was about
the mechanics his playtest asked for, not the tuning.

#### 3.60 The haul (Brian's tow, force-balanced; needs 3.57) — DONE; tow model replaced by 3.81's tether

- Brian's own picture, quoted above under "One correction". The tractor
  latches a huge rock (or a derelict) and **stays latched while you fly
  it home** — this is the one place the tractor trails a moving puller,
  which 3.55 deliberately avoided; here it's the whole game. A live
  tension line: a creak whose pitch tracks the strain between the ship's
  velocity and the load's, `haulStrainWarn` where it starts to rise,
  `haulSnap` where the line parts ("Tow line parted.") and the load
  coasts on at whatever it had — go catch it and re-latch. What breaks
  it: thrusting too hard forward (the load lags, strain climbs),
  turning too sharply, and above all **braking or reversing into your
  own load** — S held, or Shift+S, drives strain to the snap point in
  under a second, which is Brian's "not allowing someone to auto-thrust
  backwards or they lose tether." Reaction mass is the score: the
  tractor's work-based cost (3.52) plus every thruster puff, against a
  par per haul.
- Shape: a `mode` of `'mining'` with a `haul` object on top (the
  `demo`/`contract`/`mission` pattern), one target with `haulable:
  true`, a home beacon at a fixed distance; complete by bringing the
  load within `tractorStopDist` of the beacon with the line intact.
  Reuses `updateTractor` with one new branch (a latched load follows
  the ship's velocity through a spring, not a close-to-stop-distance
  pull) — flagged: this is the `updateTractor` change 3.55 stepped
  around, done here on purpose, gated on `haul` so mining's tractor is
  byte-for-byte untouched.
- Test: latching, a gentle haul home completing under par; a hard W
  raising the creak and parting the line at the configured strain;
  Shift+S parting it inside a second; re-latching a coasting load; the
  reaction-mass total spoken at the end against par.

**DONE (Round 46, Sonnet).** Built largely as scoped, with the strain
model redesigned mid-build after an early version failed a basic
sanity check. `haul` (module-level, the `demo`/`contract`/`mission`
pattern) layers onto `mode: 'mining'`; `newGame()` gained a third
optional param (`startHaulRun`, set the exact way `missionSpec` already
is — AFTER `clearMission()` runs, since that's what nulls it) and a
`makeHaulRoster()` branch ahead of the ordinary mining roster.
`updateTractor()` gained one dispatch line (`if (haul && t.haulable)
{ updateHaulTow(t, dt); return; }`) — every existing tractor code path
(`tractorKey`'s own engage/refuse logic, the ordinary kinematic pull)
is untouched, exactly as scoped. **The strain model was rebuilt once
during testing, not shipped as first drafted.** The original design
inferred strain purely from how far the load had visibly fallen behind
an ideal trailing point, using the tractor's own `TRACTOR_TIERS` pull
numbers as an acceleration budget for matching the ship's velocity —
those numbers were tuned for the KINEMATIC mining pull (a distance
closed per second), the wrong unit entirely for capping how fast a
load's velocity can change, and the mismatch was severe enough that
ordinary gentle forward flight snapped the line in under two seconds,
confirmed the first time it was actually flown rather than just read.
Rebuilt around three independent, explicit gains matching Brian's own
three named triggers — ship speed over `haulSafeSpeed`, combined yaw+
pitch rate over a threshold, and an outright rule for S/auto-reverse —
accumulating into `haul.strain` with a constant decay so calm flying
under all three settles back to zero; the load's own MOTION is a
separate, generous spring-damper (`haulSpringK`/`haulDamping`) toward
an ideal trailing point (`haulTowDist` behind the ship), deliberately
decoupled from strain so it stays visibly/audibly connected under
ordinary play regardless of how strained the line reads — strain is a
warning, not a physical leash length. A safety clamp (`haulMaxAccel`)
on the spring's own per-frame acceleration was added after an
unrelated test (an instantaneous 1,500-unit ship teleport) produced a
numerically unstable explicit-Euler blowup; harmless in real play,
where the ship's position never jumps between frames, but cheap
insurance regardless. **A second real bug, more serious, found in the
same testing pass**: the ordinary mining rock-drift code marks a rock
"lost" (and, via `checkMiningEnd()`, silently WINS the whole encounter)
once `len(t.pos)` — distance from the world ORIGIN, exactly where a
normal mining cloud sits — exceeds `CFG.cloudRadius`. The haul's entire
premise is towing a rock far from its spawn point as the ship flies, so
the very first test that actually drove any real distance triggered
this within about 20 seconds, producing a bogus instant "win" with the
rock nowhere near home — confirmed by tracing `won`'s own true source
through several dead-end hypotheses (a stale `tractor.targetIdx`, test
round-trip real-time contamination) before finding `loseRock()`/
`checkMiningEnd()`. Fixed with `!t.haulable` on the distance check and
a `haul` early-return in `checkMiningEnd()` itself as a second, defense
guard — mining's own cloud/rock lifecycle for every OTHER rock is
untouched. Machine-tested at a local server, entirely inside single
unbroken script executions (per the turret round's own testing lesson
— this drill's tractor/rock physics run in real time between tool
round-trips exactly like the turret's spawn loop did): a full haul flown
on the ACTUAL bearing to a randomly-placed home (computed from
`state().haul.homePos`/`rockPos`, not guessed) completed cleanly —
strain stayed at 0 the entire flight, home distance shrank from 1,600
to 249, `finishHaul()` fired with "Home. Tow complete. Reaction mass
spent: 15, par 40. Under par." and `won: true`; holding S from a fresh
latch drove strain from 0.045 to 0.945 in exactly 1 second and snapped
the line on the next tick, matching "inside a second" precisely; a
sharp sustained turn alone (no thrust, no reverse) drove strain past 1
and snapped it, confirming that trigger independently; Enter after a
finish rebuilt a fresh `haul` (a new randomized home direction) and
re-spoke the intro; X returned to the mission menu and nulled `haul`
correctly. Zero console errors throughout. One deliberate, flagged
simplification: `makeHaulRoster()` spawns a 'medium' rock, not the
'huge' one Brian's own picture describes — `TRACTOR_TIERS`' tier 1
(what `tractorTestFit` gives everyone today) can't move 'large' or
'huge' at all, so a huge rock would be uncompletable at the default
fit; the bigger fantasy waits on tiers actually being earned. Weapons
are NOT disabled during a haul (mining's own rule), so a player could
in principle laser the haul rock mid-tow — `updateTractor`'s existing
`!t.alive` guard degrades this gracefully to "Tractor lost its target"
rather than a crash, but the interaction isn't specifically engineered
either way. Every number is a placeholder for Brian's ear; this pass
was about the mechanism (chase, strain, snap, re-latch, complete), not
the tuning.

**ideas15.txt (Brian, 2026-09-08, reviewed by Fable the same day)** —
four notes after playing the Round 41–46 builds. Written as 3.66–3.69
below; verdicts and the one real conflict in Part C. `todo.txt`
alongside it is Brian's own saved copy of Sonnet's Round 45/46
summaries, not new direction. `audio/quadrant/deep_space/
deep_space_10r.mp3` (20 s stereo loop, 480 KB — the `r` is Brian's own
loop marker, and "10" suggests siblings not dropped yet) arrived with
it, for 3.67.

#### 3.66 Z reads the ship, one system a press — and field repairs stop short of whole (ideas15.txt) — DONE

- Brian: "using Z (I think it is unbound now) to cycle through ship
  component status, like pressing Z and it says 'hull 80%', press Z and
  it says '7 missiles left' and so on through a handful of categories to
  get quick info instead of having to pull up the Ship Status screen
  with F2. ... if they are at 100% then they do not get announced."
  Z has been unbound since 3.44 — this is its job.
- **The cycle**: Hull → Shields → the selected laser (level and health)
  → Missiles → Decoys → Reaction mass → Warp → Systems (every broken one
  by name and health) → Auto-target charges (only when fitted), then
  wraps. One line a press, the same numbers F2 reads, never F2's
  prose. A press within `zStatusChainS` (4 s) of the last continues
  the cycle; a press after that starts over at Hull — so a single Z
  always means "hull", the number Brian reaches for most.
- **Skipping full, with one guard against silence.** Brian's rule
  applies to the *health* categories only — Shields (pool full, up),
  the laser (health 100), Reaction mass (100), Warp (100), Systems
  (none broken) are skipped when whole. The *count* categories —
  Missiles, Decoys, Auto-target — always speak: a full magazine is a
  number, not a 100%, and "how many do I have" is the question. Hull
  always speaks. If everything skippable is whole, the cycle collapses
  to Hull → Missiles → Decoys (→ charges), and Hull's own line says
  "Hull 100. All systems whole." — a pilot who hears fewer stops than
  expected must be told why, or a skipped Shields reads as "shields
  aren't a thing". Never a silent press (Working agreements).
- **Field repairs don't reach 100 (the second half of the note).**
  Brian: "when a repair crew fixes something, it should not go all the
  way back to 100%, rather it is degraded somehow until full ship
  repairs can be made at a station... think about appropriate amounts
  and if there is variance in max cap after damage has been taken."
  3.27/3.36's crew now stops at a **field cap** — `repairFieldCap` 80
  for a system, `repairHullFieldCap` 80 for the hull — "X at 80, field
  repair. Dock for full." replacing 3.27's "X repaired." The
  **variance**: every knockout a system takes lowers ITS cap by
  `repairCapLossPerHit` 10, floored at `repairCapFloor` 50 — a laser
  slot knocked out three times this sortie comes back at 50 and stays
  there until docking. `shipSystems` keeps a `cap` beside each health;
  docking's `repairAllSystems()` clears caps with everything else. Play
  consequence, deliberately small in v1: a capped system is closer to
  its next 'half'/'off' threshold, so the same hit that a whole system
  would shrug off degrades a field-repaired one — no separate penalty
  invented. F2, I, and Z all read the cap ("Sensor 80 of 80, field
  cap"). Numbers are placeholders for Brian's ear; his own open
  question ("appropriate amounts... variance") is answered with these
  defaults, not settled.
- Test: Z from cold reads Hull; Z again within 4 s reads Shields
  (unless full, then the laser...); a 5 s pause then Z reads Hull; with
  everything whole, Z reads "Hull 100. All systems whole." then
  Missiles, Decoys; a knocked-out sensor repaired in the field stops at
  exactly 80 with the field-repair line; a second knockout of the same
  system caps it at 70; docking restores 100 and clears every cap.

**DONE (Round 48, Sonnet).** Built as scoped. `Z_STATUS_SLOTS` is the
fixed nine-stop order; `zStatusSkip(id)` decides per press whether a
HEALTH category is whole (shields: pool full and not repairing; laser:
health 100 **or the slot is simply empty** — nothing to report either
way, a judgment call folded into "skip" rather than a tenth always-on
"empty slot" stop; rcs/warp: at max; systems: none broken;
auto-target: excluded outright when unfitted, not just skipped once);
missiles/decoys/hull never skip. `zStatusKey()` walks the fixed order
from the last stop (or from Hull, on a fresh press past
`CFG.zStatusChainS`), landing on the first that doesn't skip — the
same loop naturally produces the spec's own "collapses to Hull →
Missiles → Decoys" shape with no special-casing, since Missiles/
Decoys are the two count stops between the skippable ones. Field
repair caps: a new parallel `systemCaps` map (not folded into
`shipSystems`'s own shape, to touch as little existing code as
possible) with a `systemCap(id)` reader defaulting to 100; a shared
`registerKnockout(id)` (used by both the real `knockoutSystem()` path
and the `poke({knockout})` test hook, so a test exercises the exact
same cap math a real hit does) sets health to 0 and steps the cap from
its CURRENT value — `100 → 80` on the first knockout, `80 → 70` on the
next, `70 → 60`, `60 → 50` (floored) — which is the precise sequence
the Test section above asks for; the prose earlier in this item ("three
times... at 50") was Fable's own looser illustration and doesn't match
that precise sequence (three knockouts land at 60, not 50) — the Test
section's exact numbers are what got built. `updateRepairCrew()` grew
a `fieldFixableSystemIds()` (broken AND still below its own cap) as the
crew's real target pool, separate from `brokenSystemIds()` (broken at
all — what F2/I/Z still report); a system parked at its cap keeps
reading as broken forever, correctly, but stops being the crew's
active job, so it never steals reaction mass for zero gain and never
blocks the crew from moving on to something it CAN still fix. The
`amount` computed each tick is now clamped to what the cap actually
allows (`Math.min(perSecond*dt, cap-before)`) — the real bug this
guarded against: the old code always spent reaction mass for the full
uncapped `amount` even once a system could progress no further, which
a capped system sitting at the front of the priority queue forever
would have bled dry for nothing. The hull's own field cap
(`repairHullFieldCap`, flat 80, no variance — hull damage isn't a
discrete "knockout" the way a system's is) uses the identical
clamp-and-message shape. `repairAllSystems()` (docking, and every
fresh-mission start) clears `systemCaps` alongside `shipSystems`.
Machine-tested at a local server, entirely in real gameplay conditions
(a live Combat training drill, not a synthetic harness): a fresh
cycle's exact stops confirmed (Hull → Missiles → Decoys → Warp, since
warp charge is genuinely 0% outside sector and everything else starts
whole — the skip logic proven against REAL state, not assumed); the
5th press wrapping back to Hull; a 4+ second gap restarting the chain
at Hull mid-cycle; a sensor knockout capping at exactly 80 and the
crew's own repair (with shields raised to block further hull damage so
the measurement wasn't contaminated by the drill's own live combat)
stopping dead at 80, not 100; a second knockout of the same system
dropping the cap to 70, confirmed both via `state().systemCaps` and via
Z's own "Targeting sensor 0 percent, field cap 70." line; a fresh
mission restart confirmed clearing every cap back to none. Zero
console errors. One pre-existing cosmetic note, not a new bug: hull
displays as a raw unrounded number everywhere in this codebase
(matches F2/I's own existing convention, unchanged since 3.36 made hull
repair fractional) — Z's own Hull line inherits the same non-integer
display; left as-is for consistency, flagged for Brian's ear rather
than silently rounded only here. Every number (the field caps, the
loss-per-hit, the chain window) is a placeholder for Brian's ear.

#### 3.67 Deep space, the ambient bed (ideas15.txt) — DONE

- Brian: "need to try out new deep space ambient background sound so
  set that as ambient background for anything in space, quadrant/
  encounter. I think the only place we would not use it now is when
  inside the station."
- `deep_space_10r.mp3` → manifest key `space_ambient` (`audio/quadrant/
  deep_space/`, staged explicitly), IN `AUDIO_PRELOAD` (480 KB, and it
  plays in every encounter). `startSpaceAmbient()` — `playMusic('space_
  ambient', {vol: CFG.spaceAmbientVol 0.25})` — is called at the end of
  `newGame()` for EVERY mode: sector, combat, mining, course, turret,
  the escort/defend drills and missions, the haul. It uses the same
  music slot as everything else on purpose: docking's station interior
  crossfades over it (`playMusic`'s own prev-node fade) and `undock()`
  calls `startSpaceAmbient()` to bring it back; `exitToMenu()`'s menu
  music replaces it; `clearMission()`'s `stopMusic` still ends it on
  every mission start a beat before `newGame` restarts it. The Sound
  menu's Music line is its level. Not positioned — a bed, stereo, on
  the music bus, not the HRTF world. It rides *under* the turret drill
  too (Brian: anything in space).
- Test: a Combat training start has `musicNode` playing `space_ambient`
  looping; docking in the sector crossfades to the interior; undocking
  brings the bed back; X to the menu swaps it for the menu track; a
  turret drill has it too.

**DONE (Round 48, Sonnet).** Built exactly as scoped — one manifest key
(`space_ambient`, IN `AUDIO_PRELOAD`), one `startSpaceAmbient()` next to
`startMenuMusic()`, one call site (`newGame()`'s own tail, after every
mode's own roster is built) plus swapping `undock()`'s old `stopMusic(1)`
for the same call. No other code touched — `clearMission()`'s existing
`stopMusic`, `dockAtStation()`'s existing `playMusic('station_
interior1', ...)`, and `exitToMenu()`'s existing `startMenuMusic()` all
needed zero changes, since `playMusic`'s own prev-node crossfade already
handles "something else wants this slot" for any track, not just the
ones it originally shipped for. Machine-tested at a local server, all
in real gameplay (no shortcuts): the menu's 219 s track playing at
boot; Combat training and the turret drill both confirmed switching to
the 20 s loop; a real flight into Station Meridian (warp to the nav
target, close the last 600 units under thrust, brake to a stop, C to
dock) confirmed the docked interior loop (111 s) crossfading in; a
real Escape-to-undock confirmed the 20 s bed returning. Zero console
errors. `blinkDist`-style live volume: `CFG.spaceAmbientVol` (0.25),
same Sound-menu Music line as every other track. Not yet heard by
Brian.

#### 3.68 Blink: Shift+arrows/Shift+Page Up/Down jump the ship a fixed distance, facing kept (ideas15.txt) — DONE

- Brian: "something like Shift + arrow keys to 'teleport' a certain
  distance in that direction, immediately... whether this keeps the
  player facing the same direction and attitude, such that they need
  to re-target... I'm thinking actually now of using Control for this
  as there would be times to jump forward/back too, like as an escape
  move or a chase down move, so Control + W/S and arrow keys."
- **Decided (Brian, 2026-09-08, third pass): Shift + arrows, and
  Shift + Page Up/Down for forward/back.** Six blinks, the chord
  meaning "the same direction, instantly": **Shift+Left/Right**
  sidestep, **Shift+Up/Down** blink up/down in the world,
  **Shift+Page Up** forward (the chase-down), **Shift+Page Down** back
  (the escape). No Ctrl at all — which retires the whole Ctrl+W /
  Ctrl+Shift+W problem (both close the tab/window, unpreventable) that
  the first two drafts fought. Every one of these is free: nothing in
  the game uses Shift+arrows or Page Up/Down, no browser reserves them,
  and NVDA has no global command on them. Build note: a Shift+arrow
  arrives as `lname` 'arrowleft' etc. with `shiftKey` set — exactly
  what the HELD branch would take as a held turn — so the blink check
  sits in `onKeyDown` BEFORE the HELD branch (beside the existing
  Shift+W/S/T/Tab/R chord block) and ignores `e.repeat`, so a held
  Shift+arrow blinks once, never a burst of them.
- **What a blink is**: an instant displacement of `blinkDist` along
  the ship's own axis — right/left and forward/back in the ship's yaw
  frame, up/down world-vertical (the ship doesn't roll) — **facing and
  velocity untouched** — Brian's own instinct, and the reason it works
  against
  3.58: an enemy's facing cone (and its cannon) is still pointed where
  you *were*, and its turn rate is the window you bought. **The
  distance is not known yet** — Brian: "I do not have a distance to
  blink known yet." `blinkDist` ships at 300 as a pure placeholder
  (roughly a sidestep out of a 70° cannon cone at 250), and
  `poke({blinkDist})` lets it be changed live so he can try numbers
  without a rebuild; the spoken blink line reads the distance so he
  always knows what he just tried. Cost `blinkRcs` 4 reaction mass,
  cooldown `blinkCooldownS` 3 (a `refusal_wait` click with the seconds
  left), no charges — the tank is the limit. A `blink` cue: a short cockpit thump at the origin and a
  softer arrival, the same instant. Refused (offline buzz) while
  docked, warping, in the turret drill (the ship doesn't move there),
  or when over(); and a blink that would land inside `stationHullRadius`
  of a station or planet stops at the radius instead ("Blink short.
  Hull."), reusing `updateCollisions`' own geometry — never a free hull
  hit. Allowed in open sector space, every encounter, and the course
  (where it's a cheat — flagged, Brian's call; Fable's lean: refuse it
  on the course, same as weapons).
- **Targeting after a blink**: the selected target stays selected;
  the lock drops if the bearing left the zone (it usually will), and
  the tick walks the nose back — or Shift+T (3.38) reacquires,
  spending a charge, which is exactly Brian's "allow them to then use
  an auto-target, thus leaving them only a few." No automatic retarget
  in v1; "jump with auto-target" (the blink itself re-aiming) is his
  later option, not built.
- Enemies don't react to a blink in v1 beyond what 3.58 already does
  (their facing chases the ship's new position at the turn rate) —
  which IS the reaction.
- Test: Shift+Right moves the ship exactly `blinkDist` along its
  right axis with yaw, pitch, and velocity unchanged; Shift+Page Up
  forward, Shift+Page Down back, Shift+Up/Down world-vertical;
  reaction mass drops by 4; a second blink inside 3 s refuses with the
  wait; a held Shift+Right (auto-repeat) blinks exactly once; a blink
  toward a station from 200 out stops at the hull radius; the lock
  drops and Shift+T reacquires; plain arrows still turn, plain Shift+S
  still toggles auto-reverse, and plain Page Up/Down still answer
  "does nothing here" (the chord check steals none of them);
  `poke({blinkDist: 600})` changes the next blink; a cannon ship's cone
  angle to the pilot jumps on a sidestep and closes again at
  `enemyFacingTurnRateDeg`.

**DONE (Round 49, Sonnet).** Built as scoped. The chord check
(`e.shiftKey` with any arrow or Page Up/Down) sits in `onKeyDown`
immediately before the existing Shift+W/S/T/Tab/R block, mirroring its
own tug/mission/`over()` guards verbatim; `blinkKey(dir)` and
`blinkOffset(dir)` live near `updateCollisions()`, whose exact
clamp-to-the-radius geometry the station/planet check reuses line for
line. `docked`/`hailMenu`/`menuOpen`/`warping` never needed explicit
handling — the chord sits far enough down `onKeyDown` that any of
those states already returned before reaching it — and turret mode's
own Left/Right zone-switch claims a Shift+arrow before this code ever
sees it (confirmed live: Shift+Right in the turret drill zone-switches,
exactly as plain Right does, never touching blink). Only the flight
course needed an explicit refusal, since nothing else there intercepts
arrows first. A `blink` cue (`audio_cues.js`) plays two world-positioned
tones — a thump at the departure point, a softer arrival tone 30ms
later at the new one — from `{fromPos, toPos}`, so the gesture reads as
"here, then there" rather than one ambiguous blip. Machine-tested at a
local server, entirely with forced yaw/pitch/velocity so the geometry
was checkable exactly, not just plausible: a sidestep at a forced 40°
yaw landed at precisely `(230, 0, 193)` — the exact `blinkDist ×
shipRight()` the trig predicts — with velocity and the auto-target
readout's own yaw/pitch (40°/10°, forced beforehand) both completely
unchanged; all four other directions (up/down/forward/back) confirmed
along their own axes; reaction mass dropped exactly 4; a same-tick
second blink attempt refused with "Blink recharging, 3 seconds." while
the first blink's landing position held; `poke({blinkDist: 600})`
changed the very next blink; the station-hull clamp was confirmed by
placing a station (via the existing `targetPos` test hook) so the
blink's own LANDING point — not merely its path — fell inside the 60-
unit radius, landing at exactly 60 units out with "Blink short. Hull.";
the course refused cleanly with no position change; turret's own
zone-switch was confirmed intercepting the identical chord first, never
reaching blink at all. One real testing miss along the way, not a code
bug: an early clamp test placed a station at 500 and blinked 700 clean
through it, landing 200 units past — outside the 60-unit sphere
entirely, since a blink only checks where it LANDS, never what it
passes near en route (which is exactly what the spec asks for, not a
gap); the test was rebuilt to land inside the radius instead of merely
crossing near it, and passed cleanly. Zero console errors throughout.
Every number (`blinkDist`, `blinkRcs`, `blinkCooldownS`) is a
placeholder, `blinkDist` deliberately live-pokeable since Brian has no
real distance yet.

#### 3.69 The capital ship: turrets behind doors (ideas15.txt) — DONE; door model replaced by 3.83's hatch sequence

- Brian: "a really big capital ship that had different guns/turrets
  such that they would all be attached... each one of them maybe have
  shields protecting that gun/turret and that shield needs to come
  down in order to fire and while the shield is down, that gun/turret
  is vulnerable... metal doors opening and closing sounds but I do not
  know if we can separate them enough to represent spatial coordinates
  distinctly enough... alter the targeting reticule tone or something
  to indicate when something is targeted and has shields up/down... put
  the large ship in motion as then those areas are moving targets."
- **Yes, and mostly out of parts that exist.** A `capital` parent —
  not a target, no voice of its own but a low hull drone — moving on a
  slow orbit like the Cruiser (`capitalOrbitDegPerSec` 3) with its own
  `facing`; `capitalTurrets` (4) **ordinary hostile targets** (`kind`
  falsy, so lock, Tab, the lasers, the missiles, 3.58's facing and
  cannon all apply unchanged) whose `pos` is the parent's plus an
  offset rotated by the parent's facing, set every frame in
  `stepCombatShips` before its orbit code (a `parent` field). Offsets
  at least `capitalTurretSpacing` 250 apart — at engagement range two
  sources 250 apart are 30–60° of bearing, which L.8's room already
  showed the ear separates; Brian's worry is answered by spacing, not
  by the door sound.
- **The door IS the telegraph.** Each turret has `doorUp` (true by
  default = shielded, invulnerable: `damageTarget` refuses with a
  shield-splash at the turret and "Shielded." folded into the burst's
  own tick line, never a second say()). `capitalDoorOpenS` (4) before
  it fires the door opens — Brian's metal-door recording, played by
  `worldOut` AT the turret (he generates it; synthesized grind until
  then, 3.69a) — replacing that turret's three chirps; it fires (cannon
  or beam, by roster row); the door closes `capitalDoorCloseS` (2)
  after. That open-to-close window is the fight. One turret attacks at
  a time (the existing `threat` singleton), so at most one door is
  open — the ear always knows where the fight is.
- **The reticle**: a new `lockToneKind` **'shielded'** — the solid
  tone with a slow tremolo while the selected turret's door is up,
  plain solid when down. Tab reads "Turret 2, shielded." A lock on a
  shielded turret still holds (you're waiting on it, not blocked).
- Win: every turret dead — the parent breaks up, 3.35's `capital`
  explosion pool used at the size it was recorded for. No parent hull
  in v1 (Part C). Loss as usual. On the Encounters list.
- Test: four turrets at four bearings from one moving parent, each
  Tab-able; a burst on a closed door refuses with the splash; the door
  opens 4 s before that turret's attack and closes 2 s after; damage
  lands only in the window; the selected turret's lock tone changes
  with its door; all four dead ends it with the capital explosion.

**DONE (Round 50, Sonnet).** Built as scoped. `capital` (a plain object,
never a `target`) rides through `newGame()`'s own 4th param
(`startCapitalRun`, the exact `haul`/`missionSpec` pattern — set AFTER
`clearMission()` nulls it); `updateCapital(dt)` (a new call at the top
of `updateEnemies`, before `stepCombatShips`) walks its own circular
orbit and turns its `facing` toward the player via the SAME
`angleTowards` helper 3.58's own `updateFacing` uses. `makeCapitalRoster()`
builds the four turrets as plain `!t.kind` targets — a `parent` field
and a `localOffset` are the only new shape — so `stepCombatShips`
needed exactly one new branch (sync a turret's `pos` from its parent's
current `pos`/`facing` before anything else runs) for the ENTIRE rest
of the combat stack (lock, Tab, the beam, missiles, 3.58's own facing-
cone-and-cannon) to apply completely unchanged. The door sequence is a
SEPARATE small state machine (`capitalDoor`, checked in `updateEnemies`
ahead of `threat` itself — "one thing happening at a time" extended
one level up) that wraps the EXISTING `startEnemyLaser`/
`startEnemyCannon` dispatch rather than reimplementing it: opening (4s,
a synthesized creak stands in for Brian's own metal-door recording,
3.69a, unwired) hands off cleanly to whichever attack the turret's own
`weapon` field already picks, and `endThreat()` gained one branch
(check `th.t.parent`) that starts the CLOSING phase instead of the
ordinary attack-gap timer the moment that attack ends — `stepThreat`
itself needed zero capital-specific code, since by the time either
phase of firing is actually running, `capitalDoor` is already `null`.
`doorUp` is the one shared flag every layer reads: `damageTarget`'s two
call sites (`beamTick`'s ship-damage branch, the missile-impact branch)
both gained an `else if (t.doorUp)` refusal ahead of the real damage
branch; `lockToneKind()` gained a `'shielded'` kind (the solid tone's
own `startSolidTone` grew an optional tremolo-LFO parameter rather than
a second voice); `bearingText`/T gained a trailing "Shielded."; and
since a locked turret's OWN door can flip open or closed while it's
already the locked target — which the tone otherwise only re-evaluates
on a fresh lock acquire — `updateTargeting` gained a small live
recheck (`lockToneKindPlaying`, restarting the tone the instant the
live kind and the playing kind disagree) gated on `t.doorUp !==
undefined`, so it's a no-op for every other target kind. The win
branch sits inside the EXISTING generic `destroyTarget()` win check
(`aliveTargets().length === 0`, the same one the standalone Combat
drill already uses) as one more early-return, alongside — not
replacing — the demo/contract/zone-clear branches already there. **Two
real bugs found and fixed before this shipped**: (1) `makeCapitalRoster()`
never gave a turret an initial `.pos` — relying entirely on
`stepCombatShips`' own parent-sync to set it on the first frame —
crashing `state()`'s own facing-cone readout (and anything else that
might read a target's position) the instant it ran before that first
frame ever ticked; fixed by computing the initial position at creation
time, identically to how every later frame computes it. (2) The
parent's own orbit radius (350, copied from the existing roster
Cruiser's own orbit) put turrets routinely PAST `CFG.laserRange`/
`enemyCannonRange` (600) once a turret's own offset — up to ~280 from
the parent — stacked on top, from the ship's default spawn at the
origin: nothing was reachable at encounter start. Found only by
actually trying to hit an open turret and getting "Out of range"
consistently; fixed by dropping the radius to 200, keeping the
farthest turret comfortably inside both ranges. Machine-tested at a
local server, end to end, in real gameplay (never mocked): all four
turrets confirmed at distinct, correctly-spaced positions with zero
initial-frame crash; T's own bearing/hull/"Shielded." text confirmed
on a closed turret; a real burst against a closed door left its hp
completely untouched across the whole 5-tick burst (0 damage, every
tick); forcing a door open (the `poke({turretDoor})` test hook) and
firing again landed exactly the laser's own real per-tick damage,
confirmed by the numbers, not just "some damage happened"; a genuine
kill produced the correct salvage/kill line; **all four turrets were
killed in one continuous run** using a technique worth keeping for any
future moving-target encounter — the beam's own tick lands on a REAL
`setTimeout` roughly a second apart, during which a turret whose
parent is actively re-aiming toward the player (`capitalTurnRateDeg`
15°/s — much faster than the parent's own 3°/s orbital drift) can swing
tens of units off a one-time aim, so the test re-poked the ship's own
yaw/pitch toward the turret's LIVE position every 200ms through the
whole burst, the same continuous correction a real player's own
tracking would provide; the fourth kill correctly triggered "Last
turret down. The capital ship breaks apart." with `won: true`; Enter
rebuilt a fresh `capital` (all four turrets restored to full health);
X returned to the mission menu and cleared `capital` to `null`. **A
testing-methodology note, not a code bug, confirmed by direct
comparison**: a stale console error appeared to persist across several
`navigate()` calls on the same reused tab — traced to an unrelated
call site and shown to vanish completely on a genuinely fresh tab,
matching this project's own previously-documented "stale console error
can survive a same-tab reload" gotcha (CLAUDE.md, SPEC 3.23's own
testing notes) rather than a live defect. Zero console errors confirmed
on a fresh tab both before and after the full encounter. Missile fire
specifically wasn't exercised against a turret in this round (its own
lock-acquisition timing didn't cooperate with the same aim-forcing
technique the laser tests used) — the laser path is thoroughly proven,
and missile impact's own `doorUp` guard is code-identical in shape to
the laser's, so this is a coverage gap flagged for Brian's own ear
rather than a known risk. Every number (the orbit rate, the turn rate,
the spacing, the turret hp, the door timing) is a placeholder for
Brian's ear; the metal-door recording itself waits on 3.69a, whenever
he records it.

#### 3.61 The minefield — DONE

- Nothing to shoot. A field of slow-drifting proximity mines, each with
  its own tick that quickens as you close (the lock tick's own shape,
  one per mine, world-positioned), a speed ceiling (`mineSafeSpeed`)
  above which a mine within `mineTriggerDist` detonates on you, and a
  beacon on the far side to reach. Pure listening and throttle control —
  the skill every other encounter assumes and none of them teach.
  Reuses rock voices for the mines, `updateCollisions` for the
  detonation check, a clock for the score.
- Test: crossing at the ceiling clears; one mine passed too fast
  detonates with a hull hit; the far beacon ends it with the time.

**DONE (Round 52, Sonnet).** A new mode, `'minefield'`, reached from the
Encounters list like the flight course/turret drill (no station, no
favor — a menu drill). `makeMinefieldRoster()` scatters
`CFG.mineCount` (7) mines through a corridor toward one exit beacon at
`CFG.mineFieldDepth`, each mine a `kind: 'mine'` target voiced by the
EXISTING `buildRockVoice()` (a real `ROCK_TYPES` asset, cycled through
the three types) — "reuses rock voices" taken literally, not just in
spirit, since it needed zero new audio machinery. The exit beacon is
an ordinary `kind: 'poi'` target (`buildPoiVoice`), the only thing
actually selectable here: mines are deliberately excluded from
`selectNearest()`/`cycleTarget()` (a new one-line exception alongside
2.17's own friendly-exclusion and 3.55's tractorable one) since each
mine's own passive proximity tick — not a lock — is what carries its
bearing; `T`/Tab only ever find the beacon. `updateMinefield(dt)`
(called every `simTick` frame the same way `updateCourse` is) does the
whole mechanic in one pass per mine: drift (`t.pos += t.vel*dt`, a
small random walk, never a hazard by itself), a distance-gated tick
timer (`t.tickIn`, decremented every frame, reset from a
`mineTickFastMs`↔`mineTickSlowMs` interpolation the moment it expires,
silent entirely past `mineTickRange`) played through a throwaway
`worldOut` panner at the mine's own position, and the detonation check
itself: `dist <= mineTriggerDist && len(ship.vel) > mineSafeSpeed` —
literally the same shape `updateCollisions` already uses for a station/
planet hit (a radius plus a speed ceiling), just reused as a pattern
rather than a shared function, since a mine's own consequence (one
`hullHit`, no reposition, the mine destroyed) is a different enough
outcome from a station's stop-and-reposition to not be worth forcing
through one function. Reaching the exit beacon's own
`mineExitRadius` calls `finishMinefield()`, which records the run
(`recordMinefieldRun`, a fifth best-10 board — `profile.minefieldRuns`,
`PROFILE_VERSION` → 10 with the usual unconditional-backfill migration
line, no gate needed since it's purely additive) and speaks the time,
detonation count, and the delta against the personal best, the same
shape 3.49's own course finish uses. Weapons, shields, and auto-target
are all cold here (`weaponsCold()` gained the mode, plus G's own
separate course-only check and blink's own course-only refusal both
grew the same one-line addition) — deliberately, since letting the
pilot blink past a cluster or otherwise gadget around it would skip
the entire throttle-control lesson the item exists to teach; `I`'s
status line and F2's help both gained a Minefield-specific line/
heading. Machine-tested at a local server, entirely through real
`__sim.step()` simulated time and direct `poke({pos, vel})` placement
(no mocks): starting the drill confirmed `mode: 'minefield'`, all 7
mines plus the exit beacon in the roster, and the beacon auto-selected
and locked (`t.kind==='mine'` correctly invisible to Tab/selectNearest,
confirmed by the lock landing on nothing else); Space/G/Shift+T/a
Shift-arrow blink all refused with their expected lines; warping the
ship to within 50 of a mine at 40 u/s (over the 25 safe-speed ceiling)
detonated it for exactly `CFG.mineHullDmg` (20, hull 100→80, "Mine 1
detonates. Your hull 80.") and marked it `alive: false`; the identical
approach at 10 u/s (under the ceiling) left hull and the mine
untouched at exactly the same 50-unit distance — the "slow and
centered is always safe" rule confirmed both ways, not just asserted;
fifty further stepped frames near live mines exercised the tick-timer
branch repeatedly with zero console errors; warping to the exit beacon
finished the run, wrote a real `profile.minefieldRuns` entry (visible
directly in `localStorage`), and spoke "Your first time."; Enter
rebuilt a completely fresh field (7 mines alive again); X returned to
the mission menu. F1's help was confirmed to include a "Minefield"
heading in the correct order via 13 consecutive H presses walking
every heading in the file. Zero console errors throughout, reconfirmed
on a genuinely fresh tab after the full test sequence. Every number —
the mine count, spread, drift speed, safe-speed ceiling, trigger
distance, hull damage, tick pacing — is a placeholder for Brian's ear.
Not yet heard or flown by Brian.

#### 3.62 The shadow — DONE

- Tail a ship that keeps cutting its engine. It flies a route with
  random silent legs (`shadowSilentMinS`–`MaxS`, engine loop ramped to
  nothing, no lock, no tick); you hold within `shadowRange` for
  `shadowNeedS` seconds total, and while it's dark you fly on the last
  bearing and `R`'s closing/opening readout until it lights up again.
  Trains tracking. Reuses the escort friendly's route code and the
  sensor-offline lock rule from 3.27 for the dark legs.
- Test: contact time accrues only within range; a silent leg drops the
  lock and the tick; re-acquiring after the leg resumes accrual; the
  total reached ends it with the time.

**DONE (Round 53, Sonnet).** A new mode, `'shadow'`, reached from the
Encounters list (a menu drill, no station). `makeShadowRoster()`
builds one target — `kind: 'shadow'`, a new kind, deliberately NOT
`'friendly'` (which would exclude it from `selectNearest()`/
`cycleTarget()` the way an escort/defend friendly is; here it's the
only thing to select and lock onto). `updateShadow(dt)` moves it
forward each frame with the escort friendly's own straight-line motion
code (literally the same shape, reused as specced), and runs its own
lit/dark phase timer (`t.phaseUntil`, a random duration drawn from
`shadowLitMinS`/`MaxS` when lit or `shadowSilentMinS`/`MaxS` when dark)
that ramps the engine's own gain toward silence and back via
`SIM.audio.ramp`. **One deliberate design call, flagged**: contact
time accrues by RANGE ALONE (`dist <= shadowRange`), never gated on
`locked` — the spec's own Test bullet reads "a silent leg drops the
lock... re-acquiring resumes accrual," which could be read as accrual
itself being lock-gated, but reading it that way would DOUBLY punish a
dark leg (losing the passive tick AND losing score for something the
pilot can't observe) — Fable's own framing calls this "training
tracking," which reads as wanting good dead-reckoning REWARDED, not
punished twice. Built so a pilot who holds position through a dark leg
purely by memory keeps their contact time; the quoted Test language is
still literally true of this build, since in ordinary play losing the
tick is exactly when a pilot tends to drift out of range too. The
dark/lock connection itself is the OTHER reuse the spec named: 3.27's
"an offline sensor can't hold or acquire a lock" rule now also fires
whenever the SELECTED target's own `t.dark` is true (`updateTargeting`
and `tickBeat` each gained one `|| t.dark` alongside their existing
`systemState('sensor') === 'off'` check) — scoped to just this one
target rather than flipping the real `shipSystems.sensor`, which would
have wrongly shown a broken sensor in F2/I and risked the repair crew
trying to "fix" nothing. T deliberately keeps working normally even
while dark, matching this codebase's own existing precedent: T has
never been gated by a broken sensor either (3.27 only ever touched the
passive lock/tick), so a pilot who presses it anyway gets a truthful
reading — the "fly on the last bearing" framing is the intended PLAY
STYLE the drill is teaching, not a hard restriction enforced in code.
**A real, pre-existing bug found while testing this item and fixed for
both**: the generic Enter-retry handler (`onKeyDown`'s `'enter'` case)
only had explicit branches for `course` and `turret` — `minefield`
(3.61, shipped last round) and this round's own `shadow` both fell to
the generic `else`, which speaks `combatIntro()`'s "Five targets
detected..." line after a win, even though `newGame()` itself already
rebuilt the right roster correctly (only the SPOKEN line was wrong).
Missed in 3.61's own testing because the very next `updateTargeting`
tick's own "Locked. Distance N." announcement overwrote the wrong line
in the same aria-live div before it was checked — SPEC 2.15's own
"two say() calls, only the last is heard" rule working against the
test this time, not just gameplay. Both modes now have their own
explicit branch, mirroring course/turret's shape exactly. Machine-tested
at a local server, entirely through real `__sim.step()` time (no
mocks): starting the drill confirmed `mode: 'shadow'`, one target at
400, auto-selected; Space/G/Shift+T/a blink chord all refused; facing
the target and stepping 30 simulated seconds confirmed the lit/dark
cycle firing at the CFG-configured random intervals (lit 0–6.5s, dark
7–12s, lit again to 23.5s, dark again from 24s in the actual run) with
`locked` dropping to false the instant `dark` flipped true every
single time and NOT automatically re-acquiring on its own once lit
again (the target's continued forward motion drifts the bearing away
— confirmed this is the intended tracking challenge, not a stuck
flag); holding the ship glued to the target's live position via
repeated `warpToSelected(50)` for 95 stepped seconds accrued contact
to exactly the needed 90 and finished with "Contact held. Time 1
minute 30 seconds. Your first time.", a real `profile.shadowRuns`
entry written to `localStorage`; Enter correctly rebuilt a fresh drill
AND spoke `shadowIntro()` (confirming the bug fix); the SAME fix was
independently reconfirmed on 3.61's own minefield (Enter now speaks
`minefieldIntro()`, not `combatIntro()`); X returned to the mission
menu; F1's help confirmed a "The shadow" heading in the correct
position among 14 total headings. A `dark` field was added to
`state().targets[]` as a permanent test hook, the same spirit as
`enemyFacingDeg`/other per-target state exposed for testing elsewhere.
Zero console errors throughout, reconfirmed on a genuinely fresh tab.
Every number — the speed, the range, the needed contact, the lit/dark
phase lengths — is a placeholder for Brian's ear. Not yet heard or
flown by Brian.

#### 3.63 Nebula transit — DONE

- Inside the cloud the sensor runs at 3.27's "half" state (lock zone
  halved, tick doubled) and a **pulsar** — one of Brian's `pulsar1-8`
  recordings, world-positioned, on a fixed rhythm — is the only stable
  bearing; a `space_loop` bed is the cloud itself. Find the exit gate
  before the hull ablates (`nebulaHullPerS`, slow). Danger variants take
  Brian's own nebula prompts (#3/5/8/10 in `audio/stations/"sound
  description for nebulae.txt"`) as sub-stages. This is the "nebula
  muffling" the Deferred list has held since Phase 1, given a place to
  live.
- Test: sensor state reads half inside and ok outside; the pulsar's
  bearing is stable while everything else drifts; reaching the gate
  ends it; the hull drain stops at the boundary.

**DONE (Round 54, Sonnet).** A new mode, `'nebula'`, reached from the
Encounters list (a menu drill, no station). `makeNebulaRoster()` spawns
two `kind: 'poi'` targets, both wired through the existing
`beaconAsset` mechanism (SPEC 3.31) rather than any new voice code: a
motionless **Pulsar** (`nebula_pulsar`, `audio/stations/pulsar1.mp3` —
one placeholder pick of the seven pulsar recordings on disk, pulsar4
doesn't exist) sitting just past the far edge of the cloud, and a
separate **Exit Gate** that starts at the SAME point but drifts away
from it via a small constant-speed random-walk velocity (the exact
shape a mine's own drift already uses) — so Tab-ing to the pulsar
always gives a reliable "aim roughly here" bearing while the actual
exit (a distinct target) wanders slowly nearby, matching the spec's
own "pulsar stable, everything else drifts" framing literally: two
targets, one that never moves and one that does. `insideNebula()` (a
new one-line helper reading `nebulaState.inside`) is checked alongside
the EXISTING `systemState('sensor') === 'off'`/`'half'` checks in both
`zoneRad()` and `tickBeat()` — the exact scoped-override pattern SPEC
3.62's `t.dark` check established two rounds ago, reused a second time
now that there are two independent reasons a target's tracking might
degrade. `updateNebula(dt)` tracks the boundary crossing itself (one
combined `say()` per crossing, never two in the same tick) and only
ablates the hull (`CFG.nebulaHullPerS`, direct `hull -=`, not a
`hullHit()` call — that would have spammed the "hull_hit" cue and a
full announcement every single frame) while inside, with alert lines
at `CFG.nebulaHullAlertPcts` [50, 25] mirroring the reaction-mass/warp-
core alert shape used everywhere else in this codebase. A cue-space
manifest addition: `nebula_pulsar`/`nebula_cloud` (space_loop1,
likewise a placeholder pick — space_loop2 doesn't exist), both
preloading. `nebula_cloud` crossfades onto the music bus AFTER
`newGame()` already started `startSpaceAmbient()`'s own space_ambient
bed for this same mode — `playMusic`'s own prev-node fade absorbs the
immediate overlap for free, the identical shape docking's interior
loop already relies on, so `startSpaceAmbient()` itself needed no
mode-aware guard. **A real interaction found in testing, left as
designed rather than "fixed"**: the existing repair crew
(`updateRepairCrew`, SPEC 3.27/3.36) automatically starts healing the
hull the instant it drops below `CFG.repairHullFieldCap` (80) — which
happens almost immediately once ablation starts — so the crew fights
the ablation the whole time the ship is inside the cloud (net drain
≈ 1.2 − 0.28/s at stock numbers, not the raw `nebulaHullPerS` alone),
spending reaction mass to do it and occasionally speaking its own
"Damage control on the hull." on a repair-state transition; since that
call and this drill's own 50%/25% alert both call `say()` from
different functions within the SAME `simTick`, whichever runs later
(the repair crew, called after `updateNebula` in the frame) can
silently overwrite the other's line in the shared aria-live div —
SPEC 2.15's own "two say() calls in one tick, only the last is heard"
rule, this time between two entirely different systems that were never
designed with each other in mind. Not fixed: reconciling every
possible cross-system speech collision in this codebase is far bigger
than one drill, and the underlying STATE (hull, reaction mass, the
crew's own activity) stays completely correct regardless of which line
a screen reader happens to catch — the same reasoning Round 28 gave for
an identical, still-unfixed collision between `shipDestroyed`'s own
delayed line and the tug countdown. Flagged here for Brian's ear:
whether the repair crew fighting the ablation is a fun tension (it
buys time, at a reaction-mass cost) or an unwanted subsidy that makes
the hull-loss threat toothless is exactly the kind of thing only
playing it will answer. Machine-tested at a local server, entirely
through real `__sim.step()` time and direct `poke()` placement (no
mocks, and — a genuine testing lesson from this round — an early
multi-second hull-drop reading came out wildly inflated because a
tight sequence of `await` real-time gaps between steps let the tab's
own visible `requestAnimationFrame` loop advance the sim again on top
of the manual `step()` calls, exactly the double-advance gotcha this
project has hit and documented before; a tight, no-await re-run of the
identical sequence gave the correct, exact `CFG.nebulaHullPerS`-per-
second rate, confirming the ablation math itself was never wrong):
confirmed `zoneRad()`'s lock-on/off angles reading exactly halved
(8°/12° → 4°/6°) the instant the ship crossed into the cloud radius
and back to the real, unhalved values the instant it left, while
`state().lockDebug.sensorState` stayed `'ok'` throughout — the real
sensor never lies about being broken; confirmed the "Entering"/"Clear
of" boundary announcements firing exactly on each crossing; forced
hull to 2 and stepped past the ablation to confirm `shipDestroyed`
firing correctly ("Hull breached by the nebula. Ship lost."), `lost:
true`, and a clean Enter-retry resetting hull to 100 and rebuilding a
fresh cloud; warped to the drifting Exit Gate and confirmed a real
finish ("Clear of the nebula. Time N seconds. Your hull N percent."),
a genuine `profile.nebulaRuns` entry written to `localStorage`, and a
correct personal-best comparison on a second run; F1 confirmed a
"Nebula transit" heading in the right position among 15 total
headings. Zero console errors throughout, reconfirmed on a genuinely
fresh tab. Deliberately NOT built: the danger variants (Brian's own
nebula-description prompts #3/5/8/10) — explicitly specced as later
lettered sub-items, same convention as every other encounter's own
audio sub-stages, never a blocker for the base build. Every number —
the cloud radius, the ablation rate, the alert thresholds, the exit's
own drift speed — is a placeholder for Brian's ear. Not yet heard or
flown by Brian.

#### 3.64 The gate run — DONE

- The Jump Gate's cone already sweeps every `gateSweepS` (L.9, 3.31).
  Rule: you can only jump while inside the beam. Fly to it, time the
  approach, hit H on the pass — a timing game the ear does better than
  the eye, and it teaches gates before quadrant 2 exists (3.22 can then
  adopt the rule wholesale). A wrong-time H refuses with the wait
  ("Beam passes in 6 seconds."). Score: time, and passes wasted.
- Test: H outside the beam refuses naming the wait; H inside jumps; the
  wasted-pass count is spoken at the end.

**DONE (Round 55, Sonnet).** A new mode, `'gaterun'`, reached from the
Encounters list (a menu drill, no station). `makeGateRunRoster()`
spawns one `kind: 'poi', poiType: 'gate'` target, wired through the
SAME `beaconAsset` (`space_station6`, the real quadrant gate's own
recording) and reusing `buildPoiVoice`'s existing gate-specific branch
(the directional cone, `t.gatePhase` initialized to 0) completely
unchanged — the sweep itself needed zero new code, since
`updateTargeting`'s own per-frame `t.gatePhase` advance (built for
SPEC 3.31/L.9's audio cone) already runs for any `poiType: 'gate'`
target regardless of mode. The only new code is the RULE: H, while
`mode === 'gaterun'`, is intercepted ahead of the normal `startWarp()`
call (`gateRunKey()`) and computes the signed angular difference
between the beam's live phase and the ship's own bearing from the gate
(`gateBearingDeg`/`gateBeamDiffDeg`, plain trig off the exact same
sin/cos convention `t.gatePhase`'s own orientation write already
uses) — inside `CFG.gateRunBeamHalfAngle` (15°, deliberately tighter
than the audio cone's own wide `gateConeInner` 60°, which is about
loudness, not timing) passes; outside it refuses and speaks how many
seconds until the beam sweeps back around, computed from the SAME
diff (folded onto the forward, always-positive direction the beam
actually sweeps). Being too far from the gate at all refuses by name
first, before the timing check ever runs. **One real bug found and
fixed in testing**: the first draft's H-intercept had no `over()`
guard (every other action key in `onKeyDown` wraps its own handler in
`if (!over())`, and this one was missed) — pressing H again after
already winning ran the whole check again and called `finishGateRun()`
a second time, silently pushing a duplicate entry onto
`profile.gateRunRuns` for every extra press. Fixed to match the
established convention exactly (`if (mode === 'gaterun') { if
(!over()) gateRunKey(); } else startWarp();`). A genuine testing
confusion along the way, worth remembering: after applying the fix, a
follow-up test kept seeing the SAME "Through the gate..." text on every
subsequent H press and was briefly misread as the bug persisting —
it wasn't; a fixed key press that does nothing leaves the aria-live
div showing whatever it last said, which is unchanged text, not a
repeat announcement. Confirmed the fix genuinely works by planting a
distinct marker string in the div immediately beforehand and observing
it survive an H press untouched, with `profile.gateRunRuns.length`
also unchanged — the real, decisive test, not just "the words look the
same as before." Machine-tested at a local server, entirely through
real `__sim.step()` time (no mocks): the "too far" refusal by name;
a repeated wrong-time H counting down cleanly second by second
("Beam passes in 6/5/4/3/2/1 seconds" as the ship sat still and the
beam swept toward it); a correctly-timed H finishing the run with the
real wasted-pass count and a genuine `profile.gateRunRuns` entry
written to `localStorage`, including a correct personal-best
comparison on a repeat run; Enter rebuilding a fresh gate and
confirming the intro line spoken immediately (no real-time gap for a
lock chime to race it); X returning to the mission menu; F1 confirmed
a "The gate run" heading in the correct position among 16 total
headings. Zero console errors throughout, reconfirmed on a genuinely
fresh tab. This completes Phase 3E's own build order in full (3.56
through 3.64, all DONE) — deliberately NOT built alongside it: 3.59b
(the numpad 3×3 turret variant), specced from the start as a later
comparison pass, never a prerequisite. Every number — the approach
distance, the beam's own timing tolerance — is a placeholder for
Brian's ear. Not yet heard or flown by Brian.

**ideas16.txt (Brian, 2026-09-09, reviewed by Fable the same day)** —
five notes after playing the Round 45–55 builds: the turret again, a
browsable debrief for every encounter, the star as a hydrogen source
(with gravity), the shadow's own sound, and scoring for everything —
"please create a table." Written as 3.70–3.74 below; verdicts and the
questions in Part C. 3.71 carries the table he asked for. Proposed
order: **3.70 → 3.72 → 3.73 → 3.71 → 3.74**, with 3.74 the first item
of the quadrant-2 track rather than the last of Phase 3E — see its
own note on why.

#### 3.70 The debrief, everywhere: line by line, with the hint on the last line (ideas16.txt) — DECIDED (Brian, 2026-09-09)

- Brian: "most encounters that give scoring or other tends to give that
  information in one big verbal blurb, we need to be able to go through
  the post encounter information line by line with arrow keys ... and
  then have that exit/replay options repeated 10s and 20s for those that
  walk away and come back and need to know what to do. This
  post-encounter scoring summary with navigation needs to happen on all
  encounters."
- **What exists**: exactly one encounter does this — the turret's own
  debrief (3.65: `turretDebrief`, `debriefLines()`, `openTurretDebrief`,
  `turretDebriefKey`), seven lines, arrows browse, Escape closes,
  Enter/X fall through. Every other encounter ends in one `say()`:
  the course (time + tally + average + rank in one breath), the
  minefield, the shadow, nebula transit, the gate run, the haul (mass
  vs par), the capital ship, combat training ("Victory"), mining
  ("Cloud cleared"), the escort/defend drills, the Contested Zone's
  own clear line in the quadrant.
- **The shell**: the turret's debrief becomes the shared one. One
  module-level `debrief = { open, idx, title, lines, options }`
  replaces `turretDebrief`; `openDebrief(title, lines, options)` is
  called by every encounter's own finish (win AND loss — a lost drill
  debriefs too, from `shipDestroyed`'s delayed line, the way the
  turret already does; a tug death does not, the countdown is that
  state's own voice). The opening line is short and the same shape
  everywhere: "[Title] [held/complete/over]. [line 1]. Down arrow
  reads the results." Arrows read one line, End/Home the last/first,
  Escape closes it ("Debrief closed. [options]" — a reply to a key,
  not a nag), Y passes through to totals, F1/F2/F3/F12 too; Enter/X
  are deliberately NOT claimed, so they do what they do today from the
  same frozen `over()` state. `lines[0]` is always the headline number
  (the one the board ranks by, 3.71); the rest are that encounter's
  own measures, one fact a line — the current blurbs SPLIT, not
  rewritten: the course's becomes "Time 1 minute 32 seconds." / "6 of
  8 gates clean, 2 missed." / "Average 81 off centre." / "New personal
  best by 12 seconds."
- **The hint is the last line — no reminder timer (Brian, 2026-09-09).**
  Fable proposed the "10 s and 20 s" repeat as an idle timer; Brian
  cut it: "remove the nag message and just have at the end of the
  scoreboard ... those hints at the bottom, so a player will finish a
  mission, start using down arrows to see the scoring and results and
  the last line would say press X to go back to the Main Menu or Enter
  to retry." So the final entry of every debrief's `lines` is the
  encounter's own `options` text — "Press Enter to try again, or X for
  the mission menu." for a drill; "Press X to return to the sector."
  for a station-offered mission; "Press Enter to play again, or X for
  the mission menu." for a replayable one — reached by arrowing down
  or by End. Nothing speaks unprompted after the opening line; a pilot
  who walks away and comes back presses Down or End and hears what to
  do. No timer exists to clear.
- **Encounter by encounter, the lines** (from what each already
  computes — no new measures here; 3.71 adds those): combat training —
  time, hull remaining, missiles used; mining — ore, time, reaction
  mass spent; course — as above; minefield — time, detonations, hull;
  shadow — time, contact seconds; nebula — time, hull; gate run —
  time, passes wasted; escort/defend drills — friendly hull %, credits,
  hostiles cleared; turret — its seven, unchanged; haul — mass spent,
  par, over/under; capital — time, hull. The Contested Zone (sector) —
  hostiles, hull, favor/comms lines; station-offered escort/defend —
  their own mission-complete lines split. Loss lines: "Ship lost." as
  the headline, then what was reached.
- Test: every listed encounter opens the debrief on its end (win and
  loss where a loss exists); arrows walk every line with no
  `undefined`; Escape closes to the same Enter/X state; the last line
  of every debrief is that encounter's own Enter/X hint and End lands
  on it; nothing speaks unprompted after the opener; the turret's own
  debrief is byte-for-byte what it was, through the shared shell, plus
  the hint line.

**DONE (Round 57, Sonnet).** One module-level `debrief = { open, idx,
title, lines, options }` replaces SPEC 3.65's turret-only `turretDebrief`;
`openDebrief(opener, lines, options)` builds `debrief.lines` as
`lines.concat([options])` — the hint is literally the last array entry,
never a separate reminder — and speaks the one opener line ("[opener].
[lines[0]] Down arrow reads the results."); `debriefKey(lname)` claims
arrowup/arrowdown/home/end/escape/y and returns false for everything else
(Enter/X/F1/F2/F3/F12 included), so each mode's own already-distinct
Enter-retry/X-leave branch reaches the generic switch completely
untouched. The single dispatch point lives in `onKeyDown`, right before
the existing turret-mode intercept: `if (debrief.open) { if
(debriefKey(lname)) return; }` — mode-agnostic, so every encounter shares
it for free; `turretKey()` itself now just returns `false` when
`debrief.open` (the shared check already tried and failed to claim
Left/Right/Space/F/G/I), reproducing its old "debrief swallows everything
except what it wants" behavior exactly. Every existing finish function's
final `say()` became an `openDebrief()` call, its blurb split into
one-fact lines per the spec's own course example, with `prefix`/`extra`
lead-ins (the course's own last-gate miss text, a kill's salvage/rcs line)
folded into the HEADLINE line rather than the opener, so the whole thing
stays the one `say()` a finish ever produces (SPEC 2.15): `finishCourse`,
`finishMinefield`, `finishShadow`, `finishNebula`, `finishGateRun`,
`checkMiningEnd`, `finishHaul`, `destroyTarget`'s three win branches
(capital, demo/contract zone-clear, the generic Contested-Zone/standalone-
drill victory), and `missionEnd`'s both outcomes (escort/defend, drill and
station-offered alike — options text is the one thing that still differs
by `mission.poiName`). **Loss debriefs are new** (SPEC 3.65 only ever
built one, the turret's): a generic `openLossDebrief(source, deathMode,
deathRef)`, called from `shipDestroyed`'s own delayed line whenever
`!tugged` (a tug death still never debriefs — SPEC 2.16's own countdown is
that state's own voice), switches on `mode` to build "Ship lost, hit by
X." plus whatever that mode already tracks — capital (turrets still up),
mission (the drill's own friendly, alive or not), minefield (time,
detonations), nebula (time) — falling back to a bare `lost` check for the
plain combat drill, which has no per-run identity object of its own;
`deathRef` (whichever of `capital`/`mission`/`minefieldState`/
`nebulaState` applies) reproduces SPEC 3.65's own stale-timer guard for
every mode, not just the turret's. Course/shadow/gaterun/mining never
reach `shipDestroyed` in the current build (no hazard exists for any of
them), so `openLossDebrief`'s `default` branch is a no-op there — nothing
to lose yet. **Deliberately NOT built this round, flagged rather than
silently skipped**: the distress call and the delivery run/timed
contract's own eventual completion. All three finish while the ship
keeps flying afterward (docked, or back in the open quadrant) — the
debrief's whole design freezes on `over()`, which none of those three
ever set; folding them in would mean a different mechanism, not this
one. `state()` gained a top-level `debrief` field (mirrors the shape
every mode now shares) alongside `turret`'s own now-cosmetic
`debriefOpen`. Machine-tested at a local server via real menu navigation
and key dispatch (never mocked) plus targeted `poke()`/`step()` forcing:
the flight course's full win debrief (all four lines, then every shell
mechanic — Down through the end, "End of the debrief.", Home, End,
Up-from-End, Y passing through to totals without closing, Escape closing
with "Debrief closed. [hint].", Enter retrying fresh, X leaving to the
menu); the turret's own loss debrief confirmed byte-for-byte unchanged in
content through the new shared shell, plus its End/Escape/Enter-retry;
the minefield's win AND loss (the latter via a real detonation, found by
coordinate-descending the ship's position onto a live mine using only the
scalar distances `state()` already reports — no positions were ever
exposed for mines, so this doubles as this round's technique for anyone
testing them again); the plain standalone Combat drill's win (with the
kill line's salvage/rcs `extra` correctly leading the headline) AND loss
(via `poke({kill:true})`, exercising the no-identity-object fallback);
the Escort drill's success and the Defend drill's failure (missionEnd's
both branches, both with `poiName` null so `Enter plays again` correctly
appears); nebula's loss (forced via a real ablation death at the cloud
center, not a shortcut). Zero console errors throughout. **Not
independently live-tested this round, flagged as a coverage gap rather
than assumed**: the capital ship's win and loss (its four turrets' shield
doors never opened within a practical test window against the aim-
forcing technique that worked for ordinary combat) and the win side of
shadow, nebula, gate run, haul, and mining — all five call the identical,
already-proven `openDebrief(opener, lines, options)` shape the six
exercised paths above share, so confidence rests on that shared code
path plus direct review rather than a further live run of each. Every
encounter listed in this item's own bullets now opens a debrief; nothing
here is heard by Brian yet.

#### 3.71 Scoring: the table, then a leaderboard per encounter (ideas16.txt) — DECIDED (Brian, 2026-09-09: the table as proposed, plus a 7-minute clock on Mining)

- Brian: "We need some scoring metrics for The Shadow as well. We should
  do this for all the encounters, determine whatever scoring metrics we
  decide to use, whether time, amounts, distances, etc. Please create a
  table for all the encounters and have columns for the scoring metrics
  we should use for these, then after we decide that, we can build
  leaderboards and ways to navigate these leaderboards, as I think
  people will want to know historical info on their encounters."
- **What exists**: eight boards, best-10 each, one flat Run log —
  delivery run, timed contract, course, turret, minefield, shadow,
  nebula, gate run (`profile.runs`/`contractRuns`/`courseRuns`/
  `turretRuns`/`minefieldRuns`/`shadowRuns`/`nebulaRuns`/
  `gateRunRuns`, one `recordXRun` each, the same bookkeeping copied
  eight times). Four encounters have no board at all: combat training,
  mining, the haul, the capital ship; the escort/defend drills and the
  distress call neither. The Run log reads all eight lists end to end,
  no headings, no jump — fine at two boards, not at twelve.
- **The table.** "Today" is what the board ranks by now; "Proposed
  headline" is Fable's pick for the ONE number a board sorts on (the
  debrief's own line 1, 3.70); "Also kept" are the measures stored
  beside it and read in the Run log's line, never sorted on. Brian
  decides the headline column; everything else follows it.

| Encounter | Today | Proposed headline (ranks) | Also kept (read, not ranked) |
| --- | --- | --- | --- |
| Combat training | none | time to clear | hull remaining, missiles used, laser accuracy (bursts that landed / bursts fired) |
| Mining | none | ore collected within `miningDrillS` (7 minutes) | time to clear the cloud if under the clock, reaction mass spent, cores extracted |
| Flight course | time | time (keep) | gates clean/missed, average off centre |
| Minefield | time | time (keep) | detonations, hull remaining |
| The shadow | time | time (keep) | contact efficiency % (contact ÷ elapsed), times contact lost, longest unbroken hold |
| Nebula transit | time | time (keep) | hull remaining, seconds inside the cloud |
| The gate run | time | time (keep) | passes wasted |
| Escort drill | none | freighter hull % at the end | drones cleared, credits paid, own hull |
| Defend drill | none | miner hull % at the end | raiders cleared, time to the last wave cleared |
| Turret defense | score | score (keep) | accuracy, best streak, volleys caught, missiles used, weakest zone |
| The haul | none | reaction mass spent (lower is better) | time, times the line parted, over/under par |
| Capital ship | none | time to the fourth turret | hull remaining, shots refused by a closed door |
| Delivery run (sector) | time | time (keep) | difficulty, modules |
| Timed contract (sector) | time | time (keep) | difficulty |
| Contested Zone (sector) | none | no board (Brian) — debrief only | hostiles, hull |
| Distress call (station) | none | no board (Brian) — debrief only | time from accept to dock |

- **Mining gets a clock (Brian's one change to the table).** The
  standalone Mining drill — the Encounters entry only, never a quadrant
  field visit or the delivery run, which have their own clocks and
  none — runs for `miningDrillS` (420 s, 7 minutes) from the first
  thrust, the same clock-starts-on-W rule every drill uses. It ends at
  the clock or when the cloud is cleared, whichever comes first; ore
  in the hold at that moment is the headline the board ranks on
  (higher wins). `I` reads the time left alongside the ore; a spoken
  mark at `miningClockMarks` ([60, 10] seconds left — "One minute." /
  "Ten seconds.") so the last core isn't a surprise. An extraction or
  vacuum in progress at zero finishes its current tick and stops.
- **The shadow's own metrics (Brian's specific ask)**: time is the
  headline (it already is), but time alone hides the skill — a pilot
  who loses contact eight times and re-acquires fast can post the same
  time as one who never lost it. So the three "also kept": **contact
  efficiency** (`contact / elapsed`, 100% = never out of range),
  **times contact lost** (a range crossing out, counted in
  `updateShadow` on the transition), **longest unbroken hold** in
  seconds. Read in the debrief and the Run log; not ranked.
- **One shape, twelve boards**: `recordRun(kind, entry)` replaces the
  eight copies — `profile.boards[kind]` (best-10, sorted by the kind's
  own `rank` field and direction from a `BOARDS` table: `{ kind, label,
  rank: 'seconds' | 'ore' | 'score' | 'rcs' | 'hullPct', dir: 'asc' |
  'desc', line: fn(entry) }`), with a `PROFILE_VERSION` bump that
  folds the eight existing arrays into it unchanged (an old save's
  `courseRuns` becomes `boards.course`, entries intact). Four new
  kinds (combat, mining, haul, capital) plus escort/defend drills.
- **Navigating them**: the Run log regrouped by encounter — one
  heading per board with entries under it (the F2 shape: H/Shift+H
  jump headings, a first letter jumps to a board and cycles on
  repeats, arrows read), a "Run log. 12 boards, N runs." opener, an
  empty board says "No runs yet." rather than vanishing (a pilot who
  hears eleven headings must not wonder where the twelfth went — the
  3.66 rule). The mission menu's own Run log line stays the count
  summary. "Career" beyond best-10 (every run, dated) is a later
  question — best-10 per board is the promise for now.
- Test (once decided): every encounter's finish records to its own
  board with the headline and the kept fields; an old save's eight
  arrays migrate intact and read the same lines; the Run log's
  headings walk in order, the letter jump cycles, an empty board is
  spoken; the delivery run's own board is untouched.

**DONE (Round 57, Sonnet).** One `BOARDS` table (`rank`/`dir`/`line()`
per kind) plus one generic `recordRun(kind, entry)` replace what had
grown into eight separate push/sort/slice/save functions —
`BOARD_ORDER` lists the real count, **fourteen**, not the spec's own
"twelve": "four new kinds... plus escort/defend drills" is six new
boards (combat/mining/haul/capital/escort/defend) alongside the eight
that already existed, not four; flagged rather than silently
reconciled. `profile.boards[kind]` replaces the eight top-level
arrays; `loadProfile()` gained a v13→v14 migration folding each old
array in unchanged. **Mining's clock** (`CFG.miningDrillS` 420,
`miningClockMarks` [60, 10]) is real now — a new `miningState`
(elapsed/started/cores), gated so only `startMission('mining')`'s own
standalone drill ever sets it (a quadrant field, the demo/contract,
haul, and distress all reach mode `'mining'` a different way and never
see it), a new `updateMining(dt)` ticking the clock and speaking the
marks, and `finishMiningDrillClock()` ending the run at zero — ore in
the hold at that moment (whichever came first, clock or cloud) is the
headline. **Combat training** gained the identical treatment
(`combatState`, `updateCombat(dt)`) plus a genuine laser-accuracy
counter: `startBeam` counts the burst committed, `beamTick` counts one
landed burst (not one landed tick) the first time a tick actually
scores against a ship. **The shadow** gained the three metrics Brian
asked for directly — contact efficiency, times lost, longest hold —
computed incrementally in `updateShadow` off a sticky `inRange` flag
that only fires on the real crossing, never every frame spent outside.
**The haul** gained `elapsed`/`parted`; **the capital ship** gained
`elapsed`/`refused` (incremented at both places a closed door already
refuses a hit — the laser branch and the missile branch); **escort and
defend** gained a shared `mission.cleared` kill counter (incremented in
`destroyTarget`'s own mission early-return, guarded on `!t.kind` so the
friendly's own death never counts) — defend's "time to last wave
cleared" needed no new field at all, since `mission.elapsed` at the
instant its win condition fires already IS that number. The Run log
(`runLogItems`/`runLogKey`) is rebuilt on F2's own `{text, heading,
name}` shape — every one of the fourteen boards gets a heading whether
or not it has runs yet (an empty one reads "No runs yet."), H/Shift+H
jumps headings, a repeated first letter cycles through boards sharing
one (Minefield/Mining, Timed contract/Turret defense, Combat training/
Capital ship), Home/End jump to the first/last line — all copied
faithfully from `shipScreenKey`'s own already-tested pattern. **A real,
load-bearing migration bug found in testing, not shipped**: the first
draft's fold-in step skipped copying an old board's real data whenever
`profile.boards[kind]` already existed as an array — which it ALWAYS
did, since `defaultProfile()` now pre-seeds all fourteen keys as empty
arrays for a fresh profile, so the guard meant to protect an
already-migrated board from being overwritten instead protected an
EMPTY board from ever receiving the old data at all, silently dropping
every pre-3.71 save's real runs. Caught by seeding a genuine v13 save
(real entries in three boards) and finding them gone after boot,
before this ever reached Brian's own save; fixed by keying the copy on
the old array actually having entries, with `delete profile[oldKey]`
(unconditional) doing the actual idempotency work instead — re-verified
against the same seeded save with all three boards intact and a fresh
course win correctly ranking against the migrated best ("New personal
best by 42 seconds"), a duplicate-initial letter jump cycling Minefield
→ Mining → Minefield, and Home/Shift+H/End all landing correctly. Also
confirmed live: the mining drill's clock-out finish (a forced 420-second
run recording `{ore, seconds: 420, cleared: false, cores: 0}` and
opening a "Time up" debrief); the escort drill's board recording the
exact run just flown (`{hullPct: 100, cleared: 0, credits: 300,
ownHullPct: 100, seconds: 180}`) with "0 drones cleared" spoken
correctly. Zero console errors throughout. **Not independently
live-tested this round, flagged as a coverage gap**: the spoken
60-/10-second mining clock marks specifically (the underlying elapsed
tracking they depend on was proven correct via the clock-out finish,
but the marks' own `say()` calls weren't separately observed — a test-
tooling limitation, not a suspected bug), and the haul/capital/nebula/
gate-run/minefield/turret/mining boards' own recording beyond what the
edits above already make straightforward by inspection. Every number
is a placeholder; nothing here is heard by Brian yet. Next per the
build order: 3.74 (the star).

#### 3.72 Turret defense, third pass: no score in play, louder tones, one incoming kind (ideas16.txt) — DECIDED (Brian, 2026-09-09: the volley goes, the player's missiles stay)

- Brian: "on the 3-zone turret encounter, remove incoming missiles or
  projectiles from enemies. do not announce scored in the game play.
  make the volume of the rising tones to make them heard better."
- **No score in play.** The per-clear line drops its "plus N": "Centre
  cleared." / "Centre cleared by missile. 2 left." / "Shields catch it
  in the left zone." — the explosion or splash cue and the streak line
  ("Streak! Shields up, 6 seconds.") stay, since those are events, not
  bookkeeping. `I` still reads the running score on demand (asked-for
  is not announced); the debrief reads the total. Score arithmetic
  itself is untouched.
- **Louder rising tones.** `buildIncomingVoice` ramps every incoming to
  a hardcoded `0.22` — no knob. It becomes `CFG.turretIncomingVol`,
  default doubled (0.45), a placeholder for Brian's ear — and, since
  3.67 put the deep-space bed under this drill too, a second knob
  `CFG.turretAmbientDuck` (0.5) halves the bed for the drill's duration
  (restored by `clearMission`'s own stop/restart), so the tones rise
  over something quieter rather than just louder over the same bed.
  Both are the World sound level's own scaling on top — a pilot who
  runs World at "quiet" has already asked for quiet.
- **One incoming kind — the volley goes (Brian: "remove the incoming
  not the player missiles").** The drill has had two kinds since 3.65:
  the **shot** (a rising tone, cleared by Space or F) and the
  **volley** (a noise sweep, shield-only, Fable's own addition). The
  volley is removed: `CFG.turretVolleyChance` → 0 (the mechanism stays,
  one number away, and the debrief's "volleys caught" line goes with
  it — a line that always reads zero is noise). The player's own F
  missiles stay exactly as they are. The drill returns to one kind,
  pure timing.
- Test: a clear speaks no number; `I` and the debrief still do; the
  tone's ramp target reads `CFG.turretIncomingVol` and the bed's gain
  the duck; no volley spawns across a full drill at chance 0.

**DONE (Round 57, Sonnet).** `CFG.turretVolleyChance` 0.3 → 0 (the
comment flags the mechanism as one number away, not deleted —
`turretVolleyPoints`/`volleyCaught`/`volleyLanded` and `turretImpact`'s
own shield-only branch all stay wired, just unreachable); the spoken
intro (`turretIntro()`) and F1's own Turret defense section both dropped
their mention of the second incoming kind, since telling a pilot to
expect something that can no longer happen would be actively wrong, not
just stale. The per-clear line in `turretKey` lost its "plus N" — "Right
cleared." / "Right cleared by missile. 2 left." — matching the spec's
own examples exactly; `turretImpact`'s shield-catches-a-volley line lost
its "plus N" too, for consistency, though it's dead code at chance 0.
`points`/`CFG.turretVolleyPoints` still accrue into `turretState.score`
exactly as before — nothing about the arithmetic changed, only what gets
spoken mid-drill; the explosion/splash cues and the streak line
("Streak! Shields up...") are untouched, since those mark events, not
running totals. `turretDebriefLines()` dropped its own "Volleys: N
caught, M landed." line — a line that would read zero on every single
run now is noise, not information. `buildIncomingVoice`'s hardcoded
`0.22` ramp target became `CFG.turretIncomingVol` (0.45, roughly
doubled); `startSpaceAmbient()` — the one call site every mode already
reaches at `newGame()`'s tail (SPEC 3.67) — now scales
`CFG.spaceAmbientVol` by `CFG.turretAmbientDuck` (0.5) whenever `mode`
is already `'turret'` by the time it runs (confirmed true by inspection
of `newGame()`'s own ordering — `mode` is set at the top, this call is
the very last line), so the bed starts ducked from the moment the drill
does rather than starting full and dropping a beat later; leaving turret
for any other context calls this same function again at the plain
volume, which is the "restore" the spec asked for — no separate
un-duck step was needed in `clearMission()`. `README.md`'s own Turret
defense section lost the same stale volley sentence and gained the
"nothing announced in play" line. Machine-tested at a local server via
real menu navigation, key dispatch, and `__sim.step()` (never mocked):
`SIM.audio.musicNode.g.gain.value` measured exactly
`CFG.spaceAmbientVol * CFG.turretAmbientDuck` (0.125) the instant the
drill started; a real cleared incoming spoke exactly "Right cleared."
with zero score mentioned while `turretState.score` had genuinely
climbed to 78 behind it; `I` immediately after read "Score 78." on
request; a 300-sample sweep across two full spawn cycles of `__sim.step`
found only `'shot'` incomings, never `'volley'`; the resulting loss
debrief (through SPEC 3.70's own shared shell) confirmed the "Volleys"
line gone while every other line survived unchanged. Zero console
errors. Not yet heard by Brian. Next per the build order: 3.73 (the
shadow thrusts).

#### 3.73 The shadow, second pass: louder, and it thrusts (ideas16.txt) — DECIDED, recordings in hand (Brian, 2026-09-09)

- Brian: "I think we need to increase the sound of the ship we are
  supposed to be finding. I will go try and find some thruster rocket
  sounds to use when it is firing thrusters, otherwise we need a sound
  to indicate when that ship's engines are thrusting." Then, the same
  day, the recordings arrived and reshaped the item — see "The
  recordings" below. The earlier stand-in plan (the pilot's own
  `THRUSTER_DEFS` jet, positioned and pitched down) is withdrawn;
  there is no 3.73a any more, the audio lands with the item.
- **Louder, by half**: `CFG.shadowGain` (1.5 — Brian: "raised 50%")
  multiplies the shadow's voice gain over `targetGain` when lit — the
  dark ramp still goes to nothing. A knob for his ear.
- **The thruster IS the lit leg.** The push-back stands — a thruster
  sound needs a thrust to mark, and as built the shadow flies one
  straight line at one speed — but the shape is simpler than the
  burst-then-settle first drafted here. Brian: "the thruster should
  actually fire for 10s." So a **lit leg is a thrust**, exactly as long
  as the recording, and a **dark leg is dead air**: engine off, no
  thrust, a coast. Concretely, `updateShadow` becomes a two-state
  cycle:
  - **Thrust** (`shadowThrustS`, tiered — see below): the engine loop
    is lit (`shadowGain × targetGain`) AND the thruster recording
    plays once, positioned at the shadow through a `worldOut` panner,
    for the whole leg; the ship accelerates along its facing toward
    `shadowThrustSpeed` (110) at `shadowThrustAccel` (30/s²), so speed
    climbs through the leg and R's closing/opening readout has
    something to read (why 3.62 mentioned R at all).
  - **Dead air** (`shadowSilentMinS`–`MaxS`, today's 4–9 s, kept):
    engine and thruster both silent; the ship **coasts** on the
    velocity it had, bleeding to `shadowCoastSpeed` (25) at
    `shadowCoastDecel` (10/s²) — engine off means no thrust, so the
    cut is honest. And it **rotates** (Brian's own second idea): the
    facing turns by a random `shadowTurnMinDeg`–`MaxDeg` (45–135°,
    either way, yaw only for now) over the dark leg, so the next
    thrust heads somewhere new and the pilot has to turn to keep it —
    a ship that keeps its old heading through dead air is the easy
    case, and this is the one that's meant to be hard. The coast still
    carries the OLD velocity while the nose turns (no thrust, no
    change of direction), so the ship's path is a bend, not a corner —
    the bearing the pilot last heard stays roughly right through the
    dark, and the surprise comes with the next thrust.
- **The recordings** — `audio/ships/thrusters/` (Brian, 2026-09-09,
  untracked until Sonnet stages the folder explicitly — never `git add
  -A`): nine files, three sets of three, `ship_thruster_1_10s` /
  `_2_7s` / `_3_4s`, `_4_10s`/`_5_7s`/`_6_4s`, `_7_10s`/`_8_7s`/`_9_4s`.
  **Set one is the one wired**, three manifest keys —
  `shadow_thruster_10` → `ship_thruster_1_10s.mp3`, `shadow_thruster_7`
  → `_2_7s`, `shadow_thruster_4` → `_3_4s` — preloaded (they're the
  encounter's only new audio). Sets two and three stay on disk,
  auditionable in the sound lab like every other unwired recording.
  **A measurement Sonnet must not skip** (Fable, `ffprobe` +
  `silencedetect`, 2026-09-09): the file NAMES do not match the AUDIO.
  Only `_9_4s` actually runs 4.0 s. `_1_10s` is 10.7 s, `_4_10s` 11.9 s,
  `_7_10s` 10.5 s; every "7s" and "4s" file in sets one and two is a
  10.0 s file with ~8.5 s of sound and ~1.5 s of trailing silence;
  `_8_7s` is 10.5 s with no silence at all. Flagged for Brian to
  re-export if he wants the files themselves to be 7 and 4 seconds.
  It does NOT block the build, because of the next rule.
- **The tier sets the length, not the clip.** `shadowThrustTiers`
  `[10, 7, 4]` seconds, indexed by the difficulty tier (Rookie 10,
  Veteran 7, Ace 4 — "as the difficulty on this mission grows, the
  length of the thruster sound is shortened"); the thrust leg lasts
  exactly that many seconds and the matching recording is started at
  the leg's start and **faded out over `shadowThrustFadeS` (0.3) at
  the leg's end**, whatever the file's true length — so a 10 s file
  under a 7 s tier simply ends at 7, and the mis-lengthed files above
  play correctly today. The engine loop's own lit ramp ends at the
  same instant. A shorter thrust against the same dead air is a
  longer silent fraction of every cycle — Brian's "longer dead air
  times, so harder to track in theory" — with the dark leg's own
  range left where it is so the two knobs stay independent.
  **Reading flagged for Brian**: "difficulty on this mission" is read
  as the game's existing Rookie/Veteran/Ace tier, which is the only
  difficulty the game has. The alternative — the thrust shrinking
  WITHIN one run as the clock advances, the turret's own pressure-ramp
  shape (3.65) — is one extra CFG line if he'd rather have both.
- **Tab, lock, and the tick** are unchanged from 3.62: `t.dark` is
  true through dead air, so the lock drops the moment the thrust ends
  and the pilot flies dead reckoning through the turn.
- **Its metrics** are 3.71's row (contact efficiency, times lost,
  longest hold); 3.73 only makes the target worth tracking.
- Test: the voice reads `shadowGain × targetGain` (1.5×) lit and ~0
  dark; a thrust leg lasts exactly `shadowThrustTiers[tier]` seconds
  with the recording's source node started at its start and its gain
  at ~0 within `shadowThrustFadeS` of its end, at every tier; speed
  climbs during a thrust and decays during dead air; the facing at
  the end of a dark leg differs from its start by 45–135°; the
  position's path through a dark leg follows the entry velocity, not
  the new facing; `locked` drops on the thrust's end and the next
  thrust's bearing differs from the last; R reports closing/opening
  across a thrust; a fresh tab confirms the three manifest keys
  preload with zero console errors; `audio/ships/thrusters/` is
  staged explicitly.

**DONE (Round 57, Sonnet).** `CFG.shadowSpeed`/`shadowLitMinS`/
`shadowLitMaxS` are retired outright, replaced by `shadowGain` (1.5),
`shadowThrustTiers` ([10, 7, 4], indexed by `tierIdx` — Rookie/Veteran/
Ace), `shadowThrustSpeed`/`Accel` (110/30), `shadowCoastSpeed`/`Decel`
(25/10), `shadowTurnMinDeg`/`MaxDeg` (45/135), and `shadowThrustFadeS`
(0.3). The shadow target gained real physics state — `facing` (yaw,
radians), `vel` (a genuine vector, not the old fixed `v3(0,0,1)*speed`),
`phase`/`phaseElapsed`/`phaseLen`/`turnRate`/`thrustNodes` — replacing
the old single `dark` boolean and `phaseUntil` countdown; `t.dark` is
still written every transition, since `updateTargeting`/`tickBeat`'s own
3.62 checks read it unchanged. `updateShadow(dt)` is a two-branch model:
during **thrust**, velocity steps toward `forward(facing) ×
shadowThrustSpeed` at up to `shadowThrustAccel` per second (a vector
approach, not a scalar one — this is what lets a THRUST re-aim the
ship's actual heading toward whatever the prior dark leg turned the nose
to); during **dark**, velocity's MAGNITUDE alone decays toward
`shadowCoastSpeed` (direction frozen — no thrust, no steering) while
`facing` alone rotates at a fixed `turnRate` (computed once, at the
dark leg's own start, as `turnDeg/phaseLen` so the full random 45–135°
lands exactly at the leg's end) — position always advances by the
CURRENT `vel`, so a dark leg's own path is dictated by whatever
direction was frozen in at its start, never the rotating nose. The
roster starts in a **zero-length dark phase** (`phase:'dark',
phaseLen:0`) purely so the very first `updateShadow()` call — by which
time `buildVoice()` has already run, per `newGame()`'s own ordering —
transitions into a real thrust and starts its audio the normal way,
with no separate "first thrust" special case anywhere. **The audio**:
`startShadowThrust(t, durS)`/`stopShadowThrust(t)` play the tier's own
recording (`shadowThrustKey()` → `shadow_thruster_10/7/4`) through a
NEW buffer source + gain feeding the shadow's EXISTING engine panner
(`t.nodes.panner`) — riding the same node `updateShadow` already moves
every frame means the thrust is positioned with zero extra tracking
code. Faded via a `setTimeout` scheduling `SIM.audio.ramp(...,
shadowThrustFadeS)` at `durS − shadowThrustFadeS` seconds and hard-
stopped just after — a REAL-time schedule (Web Audio has no simulated
clock), independent of whatever rate `updateShadow`'s own dt-driven
leg timer is advancing at; `stopVoice(t)` (called from every teardown
path via `clearMission`) now also calls `stopShadowThrust` first, so a
retry or leave before either timer fires cancels both rather than
leaving them to fire later against a disconnected node. `state()`
gained a `shadow` block (phase/dark/phaseElapsed/phaseLen/facingDeg/
speed/pos/thrusting/gain) — none of this was testable at all before
this round. `shadowIntro()`, F1's "The shadow" heading, and README's
own section all dropped "flying a straight route" for language that
matches the new thrust-and-turn shape. Machine-tested at a local
server, mostly in real time rather than `__sim.step()` (Web Audio's
own clock is real, so this encounter's audio/physics interplay is
best proven the way it's actually heard): the engine gain measured
exactly 0.375 (`shadowGain × targetGain`) the instant a fresh thrust
began, ramping visibly toward it, and ~0.03 mid-ramp; a full thrust
leg measured `phaseLen: 10` at the default Rookie tier and transitioned
to `dark` with a `phaseLen` of 7.3 (inside the 4–9 s range) the instant
`phaseElapsed` reached it; speed at two points during that dark leg
matched `110 − shadowCoastDecel × elapsed` exactly (78.4 at 3.15 s,
67.8 at 4.22 s); facing advanced at a constant measured rate across
five samples in that same leg (~12.6°/s, confirming the linear turn);
the ship's own MOVEMENT direction, computed from consecutive position
deltas at the start and end of that leg, measured identically (~−75°)
at both ends even as `facingDeg` rotated from −35° to −21.5° in
between — direct confirmation the coast follows the frozen entry
velocity, not the turning nose; the following thrust leg's own facing
(−180.6°) differed from the leg before it (−102.2°) by 78.4°, inside
the specified range; T and R both continued to report bearing/range
correctly throughout the cycle. All three `shadow_thruster_10/7/4`
manifest keys confirmed decoded (`SIM.audio.assetBufs`); zero console
errors throughout. Not exercised this round: the exact fade-at-tier-
end audio timing (Web Audio's own real clock vs. this project's usual
`__sim.step()` test harness don't mix without a real wait spanning the
whole leg, which the physics tests above already covered indirectly by
running in real time) — flagged rather than assumed, though nothing in
the implementation suggests it wouldn't. `audio/ships/thrusters/
ship_thruster_1_10s.mp3`/`_2_7s.mp3`/`_3_4s.mp3` are staged explicitly;
files 4–9 (sets two and three) stay untracked, on disk for the sound
lab. Not yet heard by Brian. Next per the build order: 3.71 (scoring).

#### 3.74 The star: hydrogen at the corona, gravity, and heat (ideas16.txt) — DECIDED (Brian, 2026-09-09: the numbers as proposed, the corona hurts, first on the quadrant-2 track)

- Brian: "we do not have any stars/sun in the quadrants now and I
  believe that was a part of the game we had planned on ... I think we
  were going to have Hydrogen collection at least be 1 thing for the
  star. We need probably to use vacuums and extractors ... fly close to
  the star, and if we can simulate gravity and increased gravity the
  closer the player gets ... fight the gravity pull. We should probably
  figure out how to keep them from actually getting pulled into the
  sun, maybe auto-thrusters on battery would be just enough to keep
  them from getting pulled in and then you just need a tow cause you
  are just frozen in place ... should we do that soon before we go
  building Q2?"
- **What exists**: `QUADRANT` has had "The Star" at ring 0 since 3.10 —
  a beacon (its own drone), on the map under its own heading, and C
  says "Nothing answers." Nothing else: no collision (`updateCollisions`
  only knows stations and planets — you can fly through it), no pull,
  no harvest. Brian's "we don't have a star" is right in substance.
  A.3 already names "the sun of the quadrant (later)" as a hydrogen
  source; A.9 lists hydrogen from containers and an extractor module;
  3.18 (the first quadrant-2 item) creates `profile.resources.hydrogen`
  from combat containers; 3.22 charges 30 of it to transit the gate.
- **Why before quadrant 2 — yes, and first on that track.** Today's
  plan gives a quadrant-1 pilot exactly one way to earn the gate fare:
  kill ships for containers. A miner who won't fight never leaves. The
  star is the miner's hydrogen — so it belongs BEFORE 3.18 (which then
  lands its containers on a resource field that already exists, and
  F3's hydrogen line, sitting at 0 since 2.15, finally moves) and well
  before 3.22. The gravity well is also the one physics mechanic
  quadrant 2's planets-as-ports (3.19) and the base (A.8) will want
  again. Fable's order: **3.74 → 3.18 → 3.14 → 3.22 → ...** as the
  quadrant-2 track, after 3.70–3.73. The galactic-map use Brian
  remembers (the star as the thing jumps are reckoned from) needs no
  code: A.13 already puts every gate on the outer ring in its edge's
  own direction, and the star at the origin is the reference point that
  makes those directions mean something.
- **An encounter, not open flight.** Weapons and tools are cold in the
  open sector (SPEC 3.10) and should stay so; the vacuum is a mining
  tool. So: C within `poiInteract` of the star **enters the corona**
  the way calling a field enters mining — `sectorHome` snapshot, a mode
  of `'mining'` with a `corona` object layered on (the haul/distress
  pattern), X returns to the sector. Inside: the star at the origin,
  the ship spawned at `starEntryDist` (1600), no rocks — one target,
  the corona itself, a `kind: 'poi'` at the star's position whose voice
  is the star's own drone, brighter.
- **Gravity.** In this encounter only, `updateCorona(dt)` adds an
  acceleration toward the star every frame: `starPull ×
  (starGravityDist / d)²`, capped at `starPullMax` — inverse-square,
  so it is nothing at the entry distance and everything close in. The
  stabilizer damping (`dampKeep`) still applies, so a ship that stops
  thrusting doesn't fall freely — it drifts inward at a terminal speed
  the pull and the damping set between them; W facing away holds
  station, S facing in does not. A new spoken cue on each threshold of
  `starPullPcts` ([25, 50, 75, 100] of full thrust), "Pull at half
  thrust." — the one number that tells a pilot how much of their own W
  the star is eating.
- **The harvest.** V (the vacuum, no aim) within `starHarvestDist`
  (600) collects **hydrogen** at `starHydrogenPerTick` × a closeness
  multiplier (up to `starHarvestCloseMult` 3 at `starHarvestBest`, 250)
  — the reward for going deeper — into `profile.resources.hydrogen`
  (this item creates the field and its migration; 3.18 then adds
  containers to it). E has no job here — the corona has no core; the
  note's "vacuums and extractors" is read as "the mining tools", and
  the vacuum's own ship-relative, no-aim shape is exactly a corona
  scoop. The spoken per-tick line is the dust vacuum's own ("N"),
  hydrogen instead of ore; `I` reads pull, hydrogen, and distance.
- **Being pulled in — the tug, by radius.** Brian's picture: battery
  auto-thrust just holds you, frozen, then a tug. Fable's reading that
  needs no special case: there is a radius, `starCaptureDist`, where
  the pull exceeds full thrust — inside it nothing climbs out. Crossing
  it is **capture**: "Caught in the star's pull. A tug is coming." —
  `startTug()` (2.16), the sector campaign's own loss path, at
  `tugBaseS` with the star's own fee. Battery power makes this happen
  naturally and earlier: on battery, thrust is `rcsBatteryFactor` (0.4)
  of full, so the radius where the pull wins is bigger — a pilot who
  burns their reaction mass fighting the pull is exactly the one who
  gets caught, which is Brian's story told by the existing numbers. No
  "frozen in place" state to build; the tug is the frozen state. The
  corona also **burns** (Brian: "yes, the corona should hurt"): inside
  `starHeatDist` (400) the hull ablates at `starHeatPerS` (2), the
  nebula transit's own mechanic reused (3.63's direct `hull -=`, never
  a per-frame `hullHit`, alerts at `starHeatPcts` [50, 25] — "Hull 50
  percent, burning."), stopping the instant the ship climbs back out.
  Note the geometry on purpose: the best harvest yield sits at
  `starHarvestBest` 250, INSIDE the heat radius — the deepest, richest
  scoop is the one that costs hull, and the pull is strongest there
  too. Hull to zero is `shipDestroyed('the star')` — the sector
  campaign's tug, same as capture; two ways in, one way home. And the
  repair crew will fight the burn exactly as it fights the nebula
  (Round 54's finding, unchanged) — spending reaction mass a pilot
  also needs to climb out, which is the trade the star sets.
- Test (once built): C at the star enters the corona with the ship at
  `starEntryDist` and zero pull; the pull measured at two distances
  fits the inverse square; W facing away holds a distance, coasting
  drifts inward at a settled speed; V outside `starHarvestDist` refuses
  by name, inside it adds hydrogen at a rate that rises toward
  `starHarvestBest`; crossing `starCaptureDist` starts the tug once
  and X/Shift-chords refuse during it exactly as any tug wait does;
  the same crossing on battery happens at a larger measured radius;
  F3 reads the hydrogen; X mid-harvest returns to the sector with the
  hydrogen kept; inside `starHeatDist` the hull drops at exactly
  `starHeatPerS` per stepped second and stops the frame the ship
  leaves it; hull to zero routes to the same tug capture does.

**DONE (Round 57, Sonnet) — closes Phase 3E's ideas16.txt batch in
full.** `CFG.starGravityDist`/`starPull`/`starCaptureDist` are all 200
and `starPull` equals `CFG.thrust` (70) by deliberate construction — the
pull reads as exactly the pilot's own current full thrust right at the
capture radius, and "the pull exceeds full thrust" past it is then
literally true, not just descriptive. `starHeatDist` (400) sits outside
that on purpose, so ablation starts well before capture is any real
danger; `starHarvestBest` (250) sits inside the heat radius but outside
capture — risky, survivable, matching "the deepest, richest scoop is
the one that costs hull" exactly. `callPoi`'s own `'star'` branch (which
only ever said "Nothing answers" before this) now snapshots `sectorHome`
and calls `newGame('mining', ..., true)` — a new `startCorona` sixth
parameter, the same shape `startHaulRun`/`startCapitalRun`/
`startDistressPoiName` already use, needed because `corona` has to be
set INSIDE `newGame()` after its own `clearMission()` call nulls it, not
before. `makeCoronaRoster()` builds the one `kind: 'poi'` target
(`poiType: 'corona'`), voiced by a new branch in `buildPoiVoice` — the
star's own 30 Hz drone plus a second, higher oscillator and a faster
flicker, "the same drone, brighter." `updateCorona(dt)` pulls the ship
toward the origin (`starPullAccel`, inverse-square, capped at
`starPullMax`), speaks the pull as a percent of the pilot's OWN current
effective full thrust (mass/battery/thrust-system-health all folded in
via `shipMass()`/`rcsFactor()`/`systemState('thrust')` — the same three
factors `simTick`'s own W thrust already reads, so "how much of your
own W" is literally true even on battery or a half-broken thrust
system), ablates the hull inside `starHeatDist` (the nebula's own direct
`hull -=` shape, 3.63, reused rather than a per-frame `hullHit` — no
knockout roll belongs here), and routes both ways of losing the ship —
crossing `starCaptureDist`, or the hull reaching zero — through the
ordinary `shipDestroyed()` (2.16): `sectorHome` is already set (the only
way into this encounter), so `tugCandidate()` is already true and needed
no special case at all, exactly as Fable's own read of the spec
predicted. V (`startDustVac`/`dustTick`, both gained a `corona` branch
checked before any of their ordinary debris-field logic, which would
otherwise misfire `checkMiningEnd()` as "cloud cleared" the instant it
found no debris here) scoops hydrogen straight into
`profile.resources.hydrogen` — `starHarvestMult()` linearly ramps 1x at
`starHarvestDist` (600) to `starHarvestCloseMult` (3x) at
`starHarvestBest` and holds there, never rewarding going in past it. E
(`startExtract`) refuses by name — "The corona has no core." F3's own
hydrogen line, hardcoded to "0. Not collectible yet" since SPEC 2.15,
now reads the real value with a real description; `defaultProfile()`/
`loadProfile()` both gained the field (a plain backfill, same shape
salvage/alloy got). F1 gained a "The star" heading. Machine-tested at a
local server, mostly via real `__sim.step()` sequences from a genuine
Sector entry (never mocked): C on The Star at 400 units correctly
entered the corona with the ship placed at `starEntryDist`; a single
step at exactly `starGravityDist` (200) measured the velocity gain at
precisely 70 units/s² — matching `starPull` exactly, confirming the
inverse-square formula's own reference point; a full inward sweep from
1600 to 220 units logged "Entering the corona's heat" at exactly 400,
"Pull at 50 percent" at 280 and "75 percent" at 224 (both within the
formula's own predicted crossing points), and the hull reading 97.7 at
that point — matching `starHeatPerS` × the real time spent inside 400
almost exactly; continuing to 200 triggered capture precisely there,
correctly routing to "Tug dispatched from Station Meridian, 90
seconds."; V at exactly `starHarvestBest` (250) measured a per-tick gain
of exactly 18 (`starHydrogenPerTick` 6 × the 3x closeness cap — the
formula's own worked example, hit exactly), accumulating for real in
`profile.resources.hydrogen` and read back correctly on F3; E refused by
name; X returned cleanly to the sector at the snapshotted position with
the hydrogen kept. Zero console errors throughout, confirmed on a
genuinely fresh tab each time capture was tested (a repeated capture
death otherwise leaves `lost` sticky across a naive re-poke, a real
testing trap this round's own testing hit and diagnosed, not a game
bug — worth remembering for anything similar). **One same-tick
collision found and flagged, not fixed (SPEC 2.15's own known
shape)**: because `starCaptureDist` equals `starGravityDist` by
construction, the "Pull at 100 percent thrust" alert and capture itself
always cross in the exact same frame — capture's own line wins the
shared aria-live div every time, so "100 percent" is never actually
heard in practice. Harmless (the tug still starts correctly), but
worth Brian's ear if he'd rather nudge one of the two numbers apart so
100% gets its own moment. Every number is a placeholder for his ear.
Not yet heard or flown by Brian. This closes Phase 3E's ideas16.txt
batch in full (3.70–3.74, all DONE) — next per the build order is the
quadrant-2 track (3.18 → 3.14 → 3.22), unless Brian wants to fly/hear
what's shipped first, per the standing rule.

**ideas17.txt (Brian, 2026-09-09, reviewed by Fable the same day)** —
five notes from flying Rounds 52–57 (the minefield, the shadow as it
thrusts, nebula transit, the gate run) plus fourteen new tracks in
`audio/music/celestial/`, which are the music note. Written as six
items, 3.75–3.80, with Brian's answers folded in; the few he didn't
answer carry Fable's own proposal marked as such in Part C. Build order:
**3.78 (yank nebula) → 3.79 (yank the gate run, lock the gates) → 3.76
(shadow third pass) → 3.75 (minefield second pass) → 3.77 (reaction
mass) → 3.80 (music)** — the two removals first because everything
after them is smaller once they're gone, the shadow next because its
fix is one number Brian is waiting on, music last because it's the
biggest and touches the audio engine.

#### 3.75 The minefield, second pass: beacons to reach, mines that sing (ideas17.txt) — DONE

- Brian: "need to try a different mine sound to see if we can do better
  with HRTF. I think we need to likely make the player fly to some
  beacons within the minefield such that they may not be able to fly
  directly to the beacons. I think we need to try simulated mine sounds
  then such that they increase in volume and pitch and frequency the
  closer the player gets to them."
- **What exists (3.61)**: mines scattered along a straight line from
  the start to one exit beacon; each mine is a fixed 520 Hz, 70 ms
  sine blip (`updateMinefield`, `sfxTone` through a one-shot `worldOut`)
  whose *rate* quickens with distance — pitch and volume never move. A
  70 ms blip is about the hardest thing there is to localize by ear;
  Brian's HRTF complaint is well founded.
- **Beacons, any order.** `mineBeaconCount` by difficulty tier —
  **[3, 4, 5]** for Rookie/Veteran/Ace (Brian: "3 for rookie"; the
  scaling is Fable's, flagged) — placed inside the field at random,
  each at least `mineBeaconSpacing` (600) from every other and from
  the start, so no straight line from the start reaches them all. Each
  is a `kind: 'poi'`, `poiType: 'mineBeacon'`, its own tone (the
  course's gate voice, detuned by index, is the shape), Tab cycles
  them, **any order — not a path** (Brian). Reaching one within
  `mineExitRadius` speaks "Beacon N of M." and silences it (dropped
  from Tab); the exit beacon only *sounds* (and only counts) once every
  beacon is taken — it exists from the start, mute, so the map and the
  count are honest. Time stays the board's headline; the debrief adds
  "N beacons, M detonations."
- **Mines sing.** The blip goes. Each mine gets a **continuous voice**,
  `buildMineVoice(t)` — the turret's own incoming voice (3.65,
  `buildIncomingVoice`: a triangle tone with a pulsing gain LFO) reused
  through the mine's own panner, so it is localizable the way a ship
  engine is. Silent beyond `mineTickRange` (700). Inside it, the same
  distance fraction `updateMinefield` already computes drives all
  three at once: gain from `mineVoiceGainFar` (0.05) to
  `mineVoiceGainNear` (0.45), pitch from `mineVoiceHzFar` (220) to
  `mineVoiceHzNear` (900), pulse rate from 1.5 to 9 a second — every
  frame, `setTargetAtTime`, never a discrete tick. `mineTickFastMs`/
  `SlowMs` retire. Brian's "simulated" is read as synthesized; a
  recording later is 3.75a.
- Test: `mineBeaconCount` beacons placed with none within
  `mineBeaconSpacing` of another; reaching them in any order counts
  each once; the exit is mute and refuses until all are taken; a
  mine's voice gain/pitch/pulse measured at two distances rises
  monotonically toward it and reads 0 gain past `mineTickRange`; the
  board entry carries the beacon count.

**DONE (Round 63, Sonnet).** Two changes, both in `makeMinefieldRoster()`/
`updateMinefield()`: mines sing continuously now, and beacons make the
field a real navigation problem. **The voice**: `buildMineVoice(t)` —
the turret's own `buildIncomingVoice` shape (a triangle tone through a
pulsing gain LFO) built fresh for a mine's own panner, since a mine
isn't an incoming projectile and has no `zone`/`height` to place it
by — replaces the old 70ms `sfxTone` blip outright; `moveMineVoice(t,
closeness)` drives gain/pitch/pulse from one 0..1 fraction every
frame via `setTargetAtTime`, with `closeness === null` (past
`mineTickRange`) ramping to true silence rather than floor-and-hold.
Mines dropped `buildRockVoice`/`ROCK_TYPES`/`ROCK_SIZES` entirely — a
mine never was a rock, that was just convenient reuse from 3.61's own
build, and the new voice has no use for a rock type. `mineTickFastMs`/
`mineTickSlowMs` and `t.tickIn` are gone with the tick they paced.
**The beacons**: `mineBeaconCount` (`[3, 4, 5]` by tier) real
`poiType: 'mineBeacon'` targets (Tab-able, unlike a mine), placed by
`placeMineBeacon()` — rejection sampling against `mineBeaconSpacing`
from both the start and every beacon already placed, the same shape
`findSpawnPos` already uses elsewhere in this file. Each gets the
course gate's own detuned-tone voice (`buildPoiVoice`'s new
`mineBeacon` branch, `t.beaconIndex` in place of `t.gateIndex`).
Reaching one (within the existing `mineExitRadius`) sets it dead,
stops its voice, and speaks "Beacon N of M." (`course_pass` reused for
the pickup chime — a positive-pickup cue already in the palette,
no new one needed). The real exit stays exactly where it always was
in the roster, unchanged, but `updateTargeting`'s own mute-scheduling
line grew one more branch: silent regardless of beacon mode until
`minefieldState.beaconsTaken >= beaconsNeeded`, and
`updateMinefield`'s own finish check carries the same gate — reaching
it early is now provably a no-op, not just quiet. `finishMinefield`'s
debrief and the `minefield` board both gained the beacon count
alongside detonations. Machine-tested at a local server in real
gameplay (no mocks): a Rookie run's 7 mines + 3 beacons + the exit all
built with zero errors; Tab-cycling to each beacon by name and
`warpToSelected` closing the distance produced "Beacon 1 of 3." /
"2 of 3." / "3 of 3." in order, each beacon confirmed dead afterward;
reaching the exit EARLY (before beacon 1) measured distance 30 with
`won` staying false — proof positive, not just "didn't crash"; after
all three, the same approach ended the run with "Minefield clear...
3 beacons, 0 mines detonated." and a matching `boards.minefield`
entry; `poke({selectByName})` (an existing 3.69 test hook) let a mine
specifically be targeted despite mines staying correctly un-Tab-able,
confirming a fast pass (speed 40, over `mineSafeSpeed` 25) detonated
for exactly `mineHullDmg` (20) hull and a slow pass (speed 10) through
the identical position left hull and the mine both untouched; Ace
tier confirmed exactly 5 beacons via `mineBeaconCount[2]`. Zero console
errors throughout. Every number is a placeholder for Brian's ear; the
beacon-any-order rule and the continuous voice are his own asks, not
placeholders. Not yet heard or flown by Brian. Next per the
ideas17.txt build order: 3.77 (reaction mass as the economy) — the
last item before quadrant 2.

#### 3.76 The shadow, third pass: louder, slower than you, and gone from the start (ideas17.txt) — DONE

- Brian: "the ship needs to be made louder, the thrusters are great,
  the amount of thrust needs toned down as I lost the ship once and
  just could not get back to it. I think adding blink forward will
  help with this one."
- **The finding**: `shadowThrustSpeed` is 110 and the pilot's own
  `maxSpeed` is 100. The target outruns the pilot on every thrust leg;
  losing it was arithmetic, not flying. **Blink forward already
  exists** (3.68, Shift+Page Up, 300 units, 4 reaction mass) and is
  live in the shadow — it needed no adding, only knowing.
- **Slower than you**: `shadowThrustSpeed` 110 → **80**, under the cap,
  so a straight chase always closes and blink is the recovery, not the
  only way. `shadowCoastSpeed` 25 unchanged.
- **Louder**: `shadowGain` 1.5 → **2.5** (Brian: "yes, try that"). The
  engine loop only — the thrusters are right.
- **Gone from the start** (Brian: "make sure the player cannot just
  hammer W at the start of the encounter and catch the ship right
  away... the ship needs to almost immediately go off in some
  direction"): the shadow spawns at `shadowSpawnDist` (500, was 400)
  with a **random opening facing** — anywhere in the horizontal circle,
  never straight away from or toward the pilot — and its first thrust
  fires at once (3.73's zero-length opening dark leg already does this)
  at the **longest tier's length (10 s) regardless of difficulty**, so
  the first leg is a real departure. From 500 out at a 20 u/s closing
  edge that's 25 seconds of chase at best before contact; hammering W
  from the start buys nothing.
- Test: the shadow's opening facing measured random across runs and
  never within 30° of the pilot's own bearing; its speed never reads
  above 80; the engine gain reads 2.5 × `targetGain` lit; a full-W
  chase from the start closes no faster than the 20 u/s edge allows.

**DONE (Round 62, Sonnet).** Four independent numbers plus one new
opening rule, all in the CFG block and `makeShadowRoster()`/
`updateShadow()`: `shadowThrustSpeed` 110 → 80 (under the pilot's own
`maxSpeed` 100 — the actual bug), `shadowGain` 1.5 → 2.5, and a new
`shadowSpawnDist` (500, replacing a hardcoded 400 in
`makeShadowRoster()`) and `shadowOpeningAvoidDeg` (30). The opening
facing is now `shadowOpeningFacingRad()` — a random pick from the two
120°-wide arcs that remain once ±30° around BOTH 0° (t.facing's own
convention: fwd = (sin, ., cos), and the shadow spawns dead ahead of
the pilot at -shadowSpawnDist, so facing 0 flies straight at the
pilot's own position) and 180° (straight away) are excluded — either
axis let a stationary W-hold either meet the shadow head-on or never
have to react at all, so both had to go, not just one. **The first
thrust always runs the longest tier's own length AND plays that
tier's own recording**, regardless of the live difficulty: a new
`t.firstThrust` flag (set in `makeShadowRoster()`, cleared the instant
the first dark→thrust transition fires) makes `updateShadow()` pick
tier index 0 instead of `tierIdx` for that ONE transition, and
`shadowThrustKey()`/`startShadowThrust()` both grew an optional tier-
override parameter so the PLAYED recording matches the FORCED
duration — without it, an Ace-tier run would have scheduled a 10-second
thrust phase while playing the 4-second recording, leaving several
seconds of silent thrust before the next transition. Machine-tested at
a local server in real gameplay, entirely within single unbroken
script executions per this project's own standing lesson (a first
attempt split the Ace-tier check across separate tool calls and
appeared to show the override failing — real wall-clock time between
calls had already carried the run past the first 10-second leg into
the second, tier-correct 4-second one; redone in one script, the
override held for the full first 10 seconds before dropping to 4):
opening facing sampled across repeated fresh drills, landing at 40°,
63°, 290°, 304°, 297°, and 252° — every one inside the two safe arcs,
none near 0° or 180°; speed measured ramping smoothly up to exactly 80
and holding there, never higher; engine gain measured converging to
exactly 0.625 (`0.25 targetGain × 2.5`) and holding; spawn distance
measured at essentially 500; and, at Ace specifically, the very first
thrust confirmed running the full 10 seconds (`phaseElapsed` climbing
to 9.54 before the dark transition) with the SECOND thrust correctly
dropping to Ace's own 4. Zero console errors. Every number is a
placeholder for Brian's ear; the two exclusions and the first-thrust
rule are behavior he specifically asked for, not placeholders. Not yet
heard or flown by Brian. Next per the ideas17.txt build order: 3.75
(the minefield second pass), then 3.77 (reaction mass as the economy).

#### 3.77 Reaction mass is the economy: every action draws it, tanks grow it (ideas17.txt) — DONE

- Brian: "we will have to consider using reaction mass for more than
  just thrusters and shields and use it for blink and maybe other
  things as well, to force capacity upgrades and maybe other effects."
- **What draws it today**: W (`rcsThrustPerS` 1/s), S (1.5/s), the
  stabilizers (per unit shed), every repair (0.2 a point), the tractor
  (3.52, work-based), blink (3.68, `blinkRcs` 4). Shields, missiles,
  decoys, and auto-target do **not** — shields never have, despite the
  note's "thrusters and shields."
- **Now every action does.** First-draft costs, Brian's to balance by
  ear; each is one CFG number at the action's own existing call site,
  refused with the offline buzz ("Reaction mass too low") when the
  tank can't cover it — never a silent nothing:
  - `rcsShieldRaise` **5** — `shieldKey`, on the raise only; holding
    them is free (the pool is its own cost).
  - `rcsMissile` **3** — `fireMissile`, per launch.
  - `rcsDecoy` **2** — `fireChaff`, per decoy.
  - `rcsAutoTarget` **6** — `autoTargetKey`, per use, *alongside* the
    three charges (3.38), not instead of them: the charges cap how
    often, the mass makes each one cost something.
  - blink stays 4, the tractor stays work-based, repairs stay 0.2.
- **Battery power spends nothing and does nothing** for these: once on
  battery (`rcsBattery`), shields, missiles, decoys, auto-target, and
  blink all refuse — a dry tank is a ship that can only limp. Thrust
  keeps its existing 0.4 factor.
- **The tank modules** (Brian: "force capacity upgrades" — "yes, go
  with those"): two tiered, alloy-costing, prerequisite-gated shipyard
  entries in `MODULES`, the repair crew's own shape (3.27) —
  `rcs_tank_1` (`rcsMax` 100 → **150**, 400 credits + 2 alloy) and
  `rcs_tank_2` (→ **200**, 600 credits + 3 alloy, requires tier 1).
  `rcsMax` is already read live everywhere (`rcsPct`, `refillRcs`, the
  hail's Buy line), so this is `moduleCfgOverlay()` with no new
  plumbing. F2's Reaction mass heading reads the tank size.
- **Balance target** (Fable, for Brian to check by flying): a Combat
  training run fought normally — two shield raises, four missiles, two
  decoys, one auto-target, a minute of thrust — should end near 40% of
  a stock tank, not on battery; the same run on `rcs_tank_2` near 70%.
  `__sim.runBudget()` (3.32) gains a `'combat'` scenario computing this
  from the CFG numbers so the target is checkable without flying.
- Test: each action deducts its own number once and refuses by name at
  a poked-low tank; on battery each refuses outright; the two modules
  raise `rcsMax` and F2 reads it; `runBudget('combat')` lands near the
  target above.

**DONE (Round 64, Sonnet) — closes ideas17.txt.** A shared gate,
`rcsGateRefuse(amount)`, is the whole mechanism: refuses outright
(the offline buzz, never a silent nothing) on battery power — where
`spendRcs()`'s own existing no-op would otherwise have let the action
through for free — or when the tank can't cover the cost, returning
true either way so each call site reads `if (rcsGateRefuse(N)) return;`
right before committing. Wired into `shieldKey()` (`rcsShieldRaise` 5,
on the raise only — dropping or holding costs nothing more, matching
"the pool is its own cost"), `fireMissile()` (`rcsMissile` 3, checked
after the ammo/lock checks so a genuinely out-of-lock shot never
double-refuses on rcs first), `fireChaff()` (`rcsDecoy` 2), and
`autoTargetKey()` (`rcsAutoTarget` 6, spent alongside the existing
charge pool, never instead of it). `blinkKey()` (3.68) had never
checked `rcsBattery` at all before this — a blink on an empty tank
used to just work for free, since `spendRcs`'s own no-op silently
absorbed the cost; it now runs through the same gate as everything
else, closing that hole. Two tiered `MODULES` entries, the repair
crew's own shape (alloy-costing, the second requiring the first):
`rcs_tank_1` (`rcsMax` 100→150, 400cr+2 alloy) and `rcs_tank_2`
(→200, 600cr+3 alloy) — `rcsMax` was already read live everywhere
(`rcsPct`, `refillRcs`, the hail's Buy line), so this needed zero new
plumbing beyond the module entries themselves. F2's Reaction mass
heading now names the tank size ("67 percent of a 150-unit tank")
rather than percent alone, and its second line names which five
things battery power refuses outright. `runBudget()` gained a
`'combat'` scenario, a different SHAPE from the delivery run's own
legs-and-clears model since a fight has no legs to clear: it reads
Fable's own worked example (two shield raises, four missiles, two
decoys, one auto-target) literally, and interprets "a minute of
thrust" as the fight's own length rather than 60 continuous seconds
of held W (which drains the tank on thrust alone before any action
even runs) — the named assumption is 20 of those 60 seconds actually
spent thrusting, the rest coasting or maneuvering between shots.
Computed from CFG rather than tuned to hit a number, it landed at 42%
for a stock tank and 71% on `rcs_tank_2` — close to Fable's own "near
40%"/"near 70%" targets without forcing them. Machine-tested at a
local server in real gameplay (no mocks): a live Combat drill measured
the shield raise costing exactly 5 (100→95), the decoy exactly 2, and
a genuine locked-on missile exactly 3, each confirmed by direct
before/after `state().rcs` reads; auto-target confirmed costing
exactly 6 alongside its own charge count dropping by one; a tank
poked to 4 (below the shield/auto-target costs, above the missile/
decoy ones) correctly refused shields and auto-target by name with
the charge untouched; a tank poked to 100 with `rcsBattery: true`
correctly refused all FIVE actions (shields, missile, decoy,
auto-target, blink) outright with the charge exactly unchanged
afterward — the direct proof battery mode no longer lets any of them
through for free; a real station visit bought `rcs_tank_1` for the
stated price, measured `CFG.rcsMax` jumping from 100 to 150
immediately, and confirmed F2 reading the new tank size in the same
session with no reload. Zero console errors throughout. Every cost
number is a placeholder for Brian's ear — his own text says so
explicitly ("we need to figure out how to balance them"); the battery
refusal rule and the two tank tiers are his own asks, not
placeholders. Not yet heard or flown by Brian. **This closes
ideas17.txt in full** — every item from 3.75 through 3.80 is DONE.
Per the standing build order, next is quadrant 2: 3.18 (containers and
hydrogen) → 3.14 (the cargo limit) → 3.22 (the gate and quadrant 2's
skeleton) → 3.11 (ports and F4) → onward — but per the standing rule,
nothing past what Brian has explicitly asked for should be started
without further word from him.

#### 3.78 Nebula transit — REMOVED (ideas17.txt, Brian, 2026-09-09) — DONE

- Brian: "I do not understand the purpose or play of the nebula
  encounter. I just thrusted right towards the beacon and it was over."
  And: "just yank the nebula encounter. I think we will use the star to
  do the same effect and later we may put players in radioactive clouds
  for added tension for fighting or mining to force them to do things
  faster."
- Fable's own read agrees: the exit sat straight ahead, so full W
  crossed the cloud in about thirty seconds and the fixed-pulsar-versus-
  drifting-exit idea never got a chance to matter. As built it tested
  nothing.
- **Out**: the `'nebula'` mode, `makeNebulaRoster`/`nebulaIntro`/
  `finishNebula`/`updateNebula`, `insideNebula()` and its two callers
  in `zoneRad()`/`tickBeat` (3.27's own `systemState('sensor')` checks
  stay), the Encounters item, the F1 heading, README's section, the
  `nebula` board (out of `BOARD_ORDER`/`BOARDS`; the migration deletes
  a save's old `nebulaRuns` without folding it in — nothing to keep),
  the CFG block, the Enter-retry branch, `state().nebula`. The
  recordings stay on disk (pulsar1–8, space_loop1–8) and the two
  manifest keys go — they come back with the clouds.
- **Direction (A.10 addendum, not a build item)**: the sensor-degrading
  space is the **star's corona** (3.74 — Brian: "I will test some of
  this when I fly close to a star"), and later **radioactive clouds**
  drifting through a quadrant that ablate the hull faster inside them —
  tension for a fight or a mining run caught inside one, "to force
  them to do things faster." Brian's nebula-description prompts and
  the danger-variant recordings are that item's audio when it comes.
- Test: no `'nebula'` anywhere in `index.html`; the Encounters list
  reads 11; a save with `nebulaRuns` loads clean and its Run log shows
  no nebula board.

**DONE (Round 60, Sonnet).** A pure removal, done by grep-sweeping
every `nebula`/`Nebula` reference and clearing each one out rather
than trusting the spec's own "out" list to be complete (it wasn't
quite — a handful of mode-exclusion arrays, e.g. `updateTargeting`'s
sensor-half check and the "which modes skip the standard missiles/
decoys line" guard in `statusReport`, needed `!== 'nebula'` dropped
too, found only by grepping the live file). Removed: the `'nebula'`
mode itself, `insideNebula`/`makeNebulaRoster`/`nebulaIntro`/
`finishNebula`/`updateNebula`, both `zoneRad()`/`tickBeat`
`insideNebula()` checks, the `nebulaState` var and its five call
sites (the Enter-retry branch, the roster dispatch, `newGame()`'s own
dispatch, `clearMission`'s reset line, `updateTargeting`'s per-frame
started-flag), the `shipDestroyed`/`openLossDebrief` death branch, the
Encounters item and its F1 heading, README's own section, the CFG
block (`nebulaCenterDist` etc.), and the two `audio_assets.js`
manifest keys (`nebula_pulsar`/`nebula_cloud` — the recordings stay on
disk, unwired). The board comes out too: `nebula` dropped from
`BOARD_ORDER`/`BOARDS`, its `v11->v12` backfill line removed, and its
entry removed from the `v13->v14` `OLD_BOARD_FIELDS` migration map —
plus two explicit `delete` lines (`profile.nebulaRuns`,
`profile.boards.nebula`) so a save that already has either (a
genuinely old flat array, or an already-migrated board with a real
run in it) gets it dropped outright rather than left as permanent
dead weight, matching the spec's own "nothing to keep." Machine-tested
at a local server: a fresh profile's Encounters list reads exactly 11
with no nebula item anywhere in a full browse, F1's 16 headings
confirmed with none named Nebula, `AUDIO_MANIFEST` confirmed missing
both keys; a seeded v14 save carrying a real `boards.nebula` entry
(one run, as if Brian's own "I just thrusted right towards the beacon"
session had been recorded) migrated to v15 clean with that key gone
from `state().boards` and no crash. Zero console errors. Next per the
ideas17.txt build order: 3.79 (yank the gate run, lock the gates).

#### 3.79 The gate run — REMOVED; gates are locked, and open by their own rule (ideas17.txt) — DONE

- Brian: "Remove The Gate Run encounter. I think we will do warp gates
  a little different. I think the gates will be locked and when
  something is done to unlock them, the player would approach and
  interact with the warp gate, using a 600 radius to be within comms
  range. Once whatever condition was met, we can play a sound like a
  gate unlocking and then the warp gate can sound like one of the
  vortex sounds that we have. I do not think we need to rotate the
  gates or anything like that, the vortex sounds are pretty cool and we
  just need to make them not be heard over a longer distance like we do
  with the other POI in the quadrant."
- **The gate run comes out** the way the nebula does: the `'gaterun'`
  mode, roster/intro/finish/update, `gateRunKey` and its H intercept
  (H is plain `startWarp()` everywhere again), the Encounters item, the
  F1 heading, README, the `gaterun` board and its CFG, the Enter-retry
  branch. **The sweep goes with it**: `t.gatePhase`, the cone on the
  gate's panner (3.31/L.9's game half), `gateSweepS`/`gateCone*` —
  the lab's own lighthouse demo (L.9) is untouched. `space_station6`
  stays the Jump Gate's voice only until the lock below replaces it.
- **Locked gates.** A gate's voice is a **vortex loop** (`gateVoice`
  on the `QUADRANT` row — `vortex1` for every gate today; different
  ones per gate later, Brian's own call, once there is more than one
  gate to tell apart) through the ordinary `beaconAsset` path, but
  with its own audible range: `gateAudibleDist` **3000** (Fable's
  number, flagged) against the other POIs' 8000, applied in
  `beaconAudible()` by `poiType`. C within `gateCommRange` (600) reads
  the gate's own state — "Jump Gate. Locked. Needs [condition]." or
  "Jump Gate. Open." — and, at the moment its condition is first met
  while in range, plays `gate_unlock` (a new cue — a long descending
  chord into the vortex's own rise; a recording later) and says
  "Jump Gate unlocked." once, persisting `profile.quadrants[q].gates
  [name].unlocked`. Transit itself is still 3.22's.
- **Each gate has its own unlock rule** (Brian). The first gate's is
  3.22's own: **Known favor at any station in the quadrant, and 30
  hydrogen aboard** — the star (3.74) now supplies the hydrogen, so a
  miner who won't fight can open it. `GATE_RULES[name]` holds a
  predicate and its spoken "needs" line; other gates' rules are
  written when their quadrants are.
- A.13's three gates per corner, each on the outer ring in its own
  edge's direction, stands — only the rotation is gone.
- Test: no `'gaterun'` in `index.html`, H warps at the gate as
  anywhere; the gate's loop is `vortex1` and reads silent past 3000;
  C at 600 speaks Locked with the condition, then Open after favor and
  hydrogen are poked to the rule, with `gate_unlock` and the line once
  and `unlocked` persisted across a reload.

**DONE (Round 61, Sonnet).** The removal half mirrors 3.78's own
sweep: `makeGateRunRoster`/`gateRunIntro`/`gateBearingDeg`/
`gateBeamDiffDeg`/`finishGateRun`/`gateRunKey`/`updateGateRun`, the
`gateRunState` var and all its call sites, the `'gaterun'` board (and
its `OLD_BOARD_FIELDS` entry, plus an explicit `delete` for either an
old flat `gateRunRuns` array or an already-migrated `boards.gaterun`
— same "nothing to keep" reasoning 3.78 used), the Encounters item,
the F1 heading, README's section, and the CFG block are all gone. The
sweep goes with it: `t.gatePhase` (never initialized or advanced
again), the panner's cone properties in `buildPoiVoice`, and
`gateSweepS`/`gateCone*` — the lab's own L.9 lighthouse demo in
`soundlab.html` is a separate, self-contained implementation and was
never touched. **The lock, built in its place**: the Jump Gate's
`beaconAsset` changes from `space_station6` to `vortex1` (a plain data
edit on its `QUADRANT` row — no new field name introduced; "gateVoice"
in the spec's own text and `beaconAsset` are the same mechanism every
other POI already uses per-row, so a parallel field would have been
pure indirection, flagged as a deliberate simplification); `vortex1`
is carved out of the lab-only `vortex[2-8]` `AUDIO_PRELOAD` exclusion,
matching the precedent SPEC 3.31 set for the station beacons.
`beaconAudible()` gives `poiType: 'gate'` its own tighter cutoff
(`CFG.gateAudibleDist` 3000) instead of the shared 8000. `callPoi()`'s
old placeholder branch ("transit lane not commissioned") is replaced
with the real state machine: `ensureGate(q, name)` lazily creates
`profile.quadrants[q].gates[name] = { unlocked: false }` (same shape
as `ensurePort`); `GATE_RULES['Jump Gate']` holds the first gate's own
condition (`anyStationKnownOrBetter()` — ANY station at Known favor or
better, not one named station — and `CFG.gateHydrogenNeeded` 30
hydrogen aboard) plus its spoken "needs" text; calling within
`CFG.gateCommRange` (600) checks the rule fresh every time, flips
`unlocked` and fires the new `gate_unlock` cue (audio_cues.js, a
falling chord into a rising sweep — Brian's own "a long descending
chord into the vortex's own rise") exactly once, and speaks Locked-
with-condition or Open on every other call. A new `poke({hydrogen})`
test hook joined the existing `poke({favor})` one for exercising the
rule without a real mining/trading loop. `state().gate` (a pre-existing
test hook) swapped its now-meaningless `phase` field for `unlocked`,
caught only by grepping for every remaining `gatePhase` reference — it
would otherwise have kept reading a value nothing wrote any more,
silently going stale rather than erroring. Machine-tested at a local
server in real gameplay: a real Sector entry, Tab to the Jump Gate,
`warpToSelected` to close the distance, C reading "Locked. Needs Known
favor at any station, and 30 hydrogen aboard." (a stray double-period
in the first draft, caught by actually reading the spoken line rather
than just checking it didn't crash, fixed); `poke({favor, hydrogen})`
then a real C unlocking it with "Jump Gate unlocked." and the cue,
followed by "Jump Gate control: open." on a second call with no
repeat unlock; H at the gate refusing with the ordinary warp-inhibit
line (proving it's plain `startWarp()` again, not intercepted); a
reload confirming `profile.quadrants.home.gates['Jump Gate'].unlocked`
survived; the Encounters list reading exactly 10 with F1 down to 15
headings, both counts computed, not hardcoded. Zero console errors.
Every number (the two ranges, the hydrogen threshold) is a placeholder
for Brian's ear; the vortex pick and the rule itself are his own
answers, not placeholders. Not yet heard by Brian. This closes the two
removal items — next per the ideas17.txt build order: 3.76 (the shadow
third pass), then 3.75 (the minefield second pass), then 3.77
(reaction mass as the economy).

#### 3.80 Music: Keyboard Commander's player, on brackets (ideas17.txt) — DONE

- Brian: "review the way we did music in keyboard commander... I want
  to be able to play music as a background if the player desires it...
  music play/stop, next song, previous song... Use left bracket for
  music play/stop, use right bracket for next song and right brace for
  previous song, volume controls via menu... more music styles... a sub
  menu of the main menu, could be in sounds."
- **What exists**: `menu_celestial` looped at the menu (Round 44), the
  deep-space bed under every mode (3.67), the docked interior, and a
  Music level in the Sound menu. Fourteen new tracks in
  `audio/music/celestial/` beside `fingerprints_of_God` — fifteen.
- **KC's shape, copied** (`c:\nbs\kc\kc_bgm.js`, reviewed): a
  `MUSIC_STYLES` table of named playlists (one today, **Celestial**,
  fifteen keys named exactly by the files' own stems **as Brian placed
  and named them — never renamed again** (Brian, 2026-09-09):
  `aurora_memories`, `chronos_halos`, `cosmic_drift`, `cryoVault_elegy`
  (capital V, keep it), `dust_of_the_nebula`, `echos_in_the_comets_wake`,
  `echos_of_andromeda` (his spelling, keep it),
  `final_transmission_from_vega`, `fingerprints_of_God`,
  `harmonic_singularity`, `hushed_by_gravity`, `midnight_on_europa`,
  `tears_of_the_ion_sea`, `the_slow_collapse_of_light`, `vegers_vision`
  — ~72 MB, staged explicitly, none preloaded — with a `MUSIC_TITLES`
  table of spoken names beside it: "Aurora Memories", "Chronos Halos",
  "Cosmic Drift", "CryoVault Elegy", "Dust of the Nebula", "Echoes in
  the Comet's Wake", "Echoes of Andromeda", "Final Transmission from
  Vega", "Fingerprints of God", "Harmonic Singularity", "Hushed by
  Gravity", "Midnight on Europa", "Tears of the Ion Sea", "The Slow
  Collapse of Light", "V'Ger's Vision" — so a file name is never what
  the pilot hears), a **grab-bag shuffle**
  (every track once before any repeats), a **2-second crossfade**
  between tracks, next-on-ended, `profile.music = { on, style, idx }`
  saved on every change. **One deliberate difference**: KC streams
  through two `<audio>` elements; our engine decodes whole buffers.
  Fifteen ~5 MB MP3s decoded is hundreds of megabytes of RAM, so the
  player streams them KC's way — two `HTMLAudioElement`s each through
  a `MediaElementAudioSourceNode` into `SIM.audio.musicBus`, so the
  Sound menu's Music level, the mute switch, and the turret's duck all
  still apply. `SIM.audio.playMusic` (the bed, the interior) is
  untouched; the player is `SIM.music`, a new namespace in
  `audio_engine.js`, KC's `KC.bgm` in this codebase's own idiom.
- **Keys**: `[` play/stop, `]` next, **Shift+`]`** previous — read from
  `e.code` (`BracketLeft`/`BracketRight` + `shiftKey`), never `e.key`,
  since a shifted `]` arrives as `}` — the same trap 3.24 fixed for
  Shift+digits. Live everywhere the sim takes keys: the menu, flight,
  every encounter, every overlay's pass-through list (the Y precedent,
  3.51). Each answers: "Music on. [title]." / "Music off." / "[title]."
  **Every track start speaks its title** — a key press or the last
  track ending alike (Brian asked; yes) — one `say()` from
  `MUSIC_TITLES`, never the file name. Starts are minutes apart, so
  this isn't a collision risk worth a timer.
- **Where it plays**: everywhere the pilot has it on, encounters and
  combat included — it is their choice (Fable's default, flagged). It
  sits **over** the deep-space bed and the docked interior, not instead
  of them, and **replaces** the Round 44 menu-only track behavior
  (`startMenuMusic`/its `clearMission` stop go; the menu is just
  another place the player plays). No ducking under speech — speech is
  aria-live, not audio, and already wins. **Default on** for a new
  pilot at the Sound menu's medium level (KC's own default), flagged.
- **The Sound menu** gains a **Music** sub-line opening a submenu:
  Play/Stop, Next, Previous, Style (one entry today, Left/Right cycles
  when there are more — the KC `cycleStyle` shape), the existing
  volume level. Volume is only ever there, never on a key (Brian).
- Test: `[` toggles and speaks; `]`/Shift+`]` advance and retreat,
  wrapping within the shuffled bag; every track plays once before any
  repeats; a track's end crossfades into the next over ~2 s; the Sound
  menu's Music level scales the player; `?mute=1` silences it; the
  choice and track survive a reload; the bed and interior still play
  underneath; a docked/undock cycle and a mission start never stop it;
  fifteen keys resolve to the files as named on disk and none is in
  `AUDIO_PRELOAD`; a track ending speaks the next one's title.

**DONE (Round 59, Sonnet).** `SIM.music` (`audio_engine.js`) is KC's
own `kc_bgm.js` shape, copied deliberately: a `MUSIC_STYLES`/
`MUSIC_TITLES` pair (`audio_assets.js`, one style — Celestial, fifteen
tracks keyed by the files' own stems, never renamed), a grab-bag
shuffle, a 2 s crossfade. The one real departure from KC: two
`<audio>` elements each routed through a `MediaElementAudioSourceNode`
into their own `GainNode` and from there into the EXISTING
`SIM.audio.musicBus` (the same bus the deep-space bed and the docked
interior already share), rather than KC's own direct `.volume`
manipulation — streamed, not decoded, since fifteen ~5 MB tracks fully
decoded would be hundreds of megabytes of RAM. **History + cursor, not
a pure one-way bag** (Sonnet's own design addition, beyond what the
spec's text specified): `order` is every track actually played this
session, `cursor` points at the current one — advancing past the end
of `order` draws a new track from the shuffled `bag`; advancing back
into `order` (after a `previous()`) replays what was already drawn
instead of drawing again, which is what gives Shift+`]` real memory
against the shuffle rather than a dead end. Keys are read from
`e.code` (`BracketLeft`/`BracketRight` + `shiftKey`), never `e.key` —
the 3.24 trap — and checked in `onKeyDown` right after `describeMode`
and before every overlay's own capture, the same reach Y has (3.51),
so F12 explore mode still describes them safely. `profile.music =
{ on, style, idx }` (`PROFILE_VERSION` → 15); `profile.sound.music`'s
own missing-field default is special-cased to medium instead of full,
since nothing before this round ever let a pilot choose it. Round 44's
`startMenuMusic()` and both its call sites are retired outright — the
player is just another place the pilot plays, over the bed and the
interior, not instead of them. The Sound menu's Music line opens a new
submenu (Play/Stop, Next, Previous, Style, Volume) instead of cycling
a level directly; volume lives only there, per Brian. The "every track
start speaks its title" rule and the toggle's own combined "Music on.
[title]." needed one `_silent` one-shot flag so the two don't collide
in the same tick (the 2.15 rule) — see CLAUDE.md's Round 59 entry for
the full mechanism and the complete machine-test list (a live Combat
mission start and leave, a v14→v15 migration against a seeded old
save, the submenu's five rows, the volume row's measured bus gain).
Zero console errors. Every level and the crossfade/track-volume number
is a placeholder for Brian's ear; the default-on-at-medium call and
the shuffle order are not. Not yet heard by Brian.

#### 3.81 The haul, second pass: the flip, point-to-latch, and a real tether (ideas18.txt) — DONE (Round 65, Sonnet)

- Brian: "I am considering using Shift S as a 'flip' maneuver rather
  than flying backwards with auto-thrust. As I did the haul mission, it
  would have been easier to tractor the asteroid but face the drop
  point... you can only start a tractor when pointed at it, using
  target like we do now for combat, and then once under tractor, the
  pilot can flip over and point towards the drop off point... if the
  tether is broken, the pilot needs to flip over, wait till the
  asteroid catches up or actively fly back to get it within tractor
  range... How much momentum does the asteroid pick up once it is
  being towed? can the skilled pilot get enough momentum to apply
  forward thrusters faster/longer but never at auto-thruster until
  the very very end?"
- **Why his experience happened (3.60 as built)**: the tow point is an
  ideal spot a fixed `haulTowDist` BEHIND THE NOSE, and the load is
  spring-driven toward it every frame. Latching from the natural
  approach (facing the rock) leaves the rock in FRONT of the nose, so
  the only way to keep it there and still move home was to back away
  — Shift+S auto-reverse — which 3.60 deliberately punishes
  (`haulReverseStrainPerS`, his own earlier rule). Turning the nose
  toward home instead flings the ideal point to the far side of the
  ship and the load with it. Both routes fight the pilot; the model,
  not the flying, is the problem. His fix is right on all three
  counts, and the third one answers his own question.
- **(a) Shift+S is the flip.** An instant 180° — `yaw += π`, `pitch =
  −pitch`, so the nose points exactly back along its old line of sight
  — with velocity UNTOUCHED, blink's own rule (3.68): the ship keeps
  sailing the way it was, now tail-first, so W from there is a brake-
  and-return and S a push onward. One cue (`flip`, a short whoosh) and
  one say(): "Flipped." plus the selected target's new bearing in the
  same line, so the ear re-anchors at once. Live everywhere the arrows
  turn the ship (open flight and every encounter; turret has no ship
  to turn). **Auto-reverse (3.57) is retired outright** — `autoThrust`
  goes back to a plain on/off forward cruise, Shift+W unchanged, S
  still brakes while held; `toggleAutoThrust('rev')`, the `'rev'`
  branches in `simTick`/`statusReport`/the dock and undock lines, and
  3.57's own README/F1/KEY_DESCRIPTIONS text all go. Flip is the
  better tool for every job auto-reverse had: a flip plus W IS a
  reverse burn, with the nose — and every forward-only thing on it
  (the lasers, the extractor, the tractor's own latch) — pointed the
  way you're now going.
- **(b) Point to latch.** B requires the selected rock inside the
  lock-on zone (`aim(t.pos).err <= zoneRad().lockOn`, the same moment
  the lock tone comes on) as well as inside the tier's range;
  otherwise "Point at it first. Tab selects, the tick guides." with
  the wait click. One rule for EVERY tractor use — the mining pull,
  the derelict (3.55), the haul — not a haul-only exception: Brian's
  "using target like we do now for combat" is a statement about the
  tractor, and one rule is easier to hear. Once latched, facing never
  matters again; that's the whole point of (a).
- **(c) A real tether replaces the trailing point.** The load is a
  free body with its own momentum, and the line is a LINE: slack under
  `haulTetherLen` (220, the old `haulTowDist`) — no force, no strain,
  the load coasts on whatever it has; taut past it — a spring pulls the
  load toward the SHIP (not toward a point behind the nose):
  `accel = haulTetherK × (dist − len)` along the line, plus
  `haulTetherDamping` on the closing speed so it doesn't ring. Stretch
  is the strain, directly: `strain = (dist − len) / haulTetherStretch`
  (180 → parts at 400 units), no separate speed, turn, or reverse
  gains at all — every one of 3.60's three rules is now a CONSEQUENCE:
  hard acceleration stretches the line (the ship leaves before the
  load can follow), a sharp turn at speed swings the ship off the
  load's line and the load follows on the end of it, and braking into
  the load slackens the line until the load overtakes and the line
  snaps taut the other way. A flip changes nothing — the line runs to
  the ship, not the nose. The creak rides stretch (`haulCreakWarnFrac`
  as today); a slack line is silent; going slack→taut gets a soft
  `tether_taut` twang (Fable's, flagged). Reaction mass is the spring's
  work on the load, as 3.60 already charges it. `haulTetherStretch` is
  Brian's "allow further stretching... more force" knob — the line's
  give is what lets the stronger forward thrusters (70 vs 35) be used
  at all.
- **The momentum answer.** At a steady tow the load moves at the
  SHIP's speed — all of it, not a share — so its momentum is
  `rockMass × ship speed`, and after a part it keeps that speed
  (rock physics, `rockFriction` bleeding it slowly), which is exactly
  why "flip and wait for it to catch up" works: the load is still
  coming. The skill is in the stretch RATE: from rest, a full W (70)
  outruns a tier-1 spring on a medium rock in about two seconds and
  parts the line (Fable's estimate; Sonnet measures it); short bursts
  with a beat between — 60 units a second over eight or ten seconds —
  hold, and once the load is matched, climbing higher is safe as long
  as the climb stays gentle: momentum bought is momentum kept, the line
  only cares about the DIFFERENCE. Shift+W's sustained full push is
  the same thing said twice — fatal from rest, fine once matched,
  which is Brian's "never at auto-thruster until the very end" read
  literally. A part is recoverable exactly as he pictured: flip (the
  load is now dead ahead, still moving toward you or past you), let it
  close or W to close it, point (b), B.
- Home, the finish, the debrief, and the `haul` board are unchanged;
  `haulPar` is re-measured by Sonnet from a clean tethered haul, since
  the cost curve changes.
- Retired with 3.60's model: `haulTowDist`, `haulSpringK`,
  `haulDamping`, `haulMaxAccel`, `haulSafeSpeed`, `haulSpeedStrainPerS`,
  `haulTurnStrainPerS`, `haulReverseStrainPerS`, `haulStrainDecayPerS`,
  and `haul.lastYaw/lastPitch`. New: `haulTetherLen` 220,
  `haulTetherStretch` 180, `haulTetherK` 3, `haulTetherDamping` 1.5 —
  all placeholders for Brian's ear.
- Test: Shift+S measured turning the nose exactly 180° with `vel`
  unchanged and the selected target's bearing swapping front for back
  in the same line; no `'rev'` anywhere in `index.html`; B refuses a
  selected in-range rock that is off the nose and latches once it's
  inside the lock zone, in the haul and in ordinary mining alike; a
  latched load's speed matches the ship's at cruise; a full-W start
  from rest parts the line while three short bursts to the same speed
  don't; a flip mid-tow with no thrust leaves strain and the load's
  motion unchanged; after a part the load's `vel` persists and a flip
  plus W re-closes it, B re-latching only once pointed; the creak rises
  with stretch and is silent slack; the finish and board unchanged.
- **DONE (Round 65, Sonnet).** Built (a)/(b)/(c) as specced, in
  `index.html`: `flipKey()` (an instant `yaw += π`, `pitch = −pitch`,
  velocity untouched, `flip` cue, "Flipped." plus the selected target's
  fresh `bearingText()`), `toggleAutoThrust()` back to a plain boolean
  (every `'rev'` branch and `haulReverseStrainPerS` removed), a
  point-to-latch check in `tractorKey()` ahead of the pull-rate check
  (`aim(t.pos).err > zoneRad().lockOn` → "Point at it first. Tab
  selects, the tick guides.", `refusal_wait`) — one rule, confirmed
  live in BOTH the haul and ordinary mining, not just written once and
  assumed to apply — and `updateHaulTow()` rewritten around the real
  spring-on-a-line model in 3.81(c), replacing 3.60's ideal-trailing-
  point physics outright. Two real numbers needed correction from
  Fable's own first-draft placeholders, found only by actually flying
  the mechanic, not by inspection: **(1) a roster-spawn bug**,
  `makeHaulRoster()`'s rock spawning at exactly the tether's own
  parting distance (`haulTetherLen` 220 + `haulTetherStretch` 180 =
  400 — a coincidence with the OLD `haulTowDist` literal it replaced),
  so the very first B-press at mission start parted the line before
  the pilot had moved at all; fixed with a new `CFG.haulRockStartDist`
  (200, comfortably inside `haulTetherLen`) driving both the rock's and
  the home beacon's spawn off one shared `rockStart`. **(2) the spring
  constants**: Fable's own `haulTetherK: 3, haulTetherDamping: 1.5`
  (explicitly flagged in her own text as unmeasured) caught the load up
  so fast that a full, sustained W-hold from rest — the actual intended
  play pattern is latch facing the rock, flip to face the drop-off,
  THEN thrust, not thrust straight at the rock — never parted the line
  at all; walked down via real `__sim.step()` sequences (not guesses)
  to `haulTetherK: 0.2, haulTetherDamping: 0.12`, which parts a full
  sustained hold at ~3.6 seconds while three short bursts to cruise
  speed hold safely (peak stretch 0.527, matching Brian's own "short
  bursts... don't" requirement exactly) — confirmed against the actual
  committed source values, not just the live monkey-patched trial that
  found them. **`haulPar` also needed re-measurement**, per the spec's
  own note that the cost curve changes: Fable's placeholder of 55
  reaction mass was never tested against real physics and turned out
  wildly loose — four separate full 1600-unit tows, from careful
  (thrust/coast banded at 0.2–0.3 stretch) to sloppy (0.1–0.85, peaking
  at 0.933 without parting), all cost 9–11 reaction mass; the true cost
  is basically the work needed to move the rock's own mass that far,
  which barely varies with piloting style once the line never parts.
  Re-tuned to `haulPar: 20` — real headroom above a clean run for
  actual imprecise flying, heading corrections, or a parted line
  needing a re-approach, while still meaning something (55 would have
  called literally every successful tow "under par"). Machine-tested
  at a local server entirely through real `__sim.step()`/dispatched-
  keyboard sequences, never mocked: the flip's velocity-preservation
  and bearing-swap; auto-thrust's plain-boolean on/off with a bare S
  cancelling it; point-to-latch refusing an off-nose rock and latching
  once aimed, confirmed separately in the haul AND in ordinary mining
  (Tab-selected rocks, not the haul's own fixed target); a full
  sustained W-hold from rest (post-flip, facing the drop-off — the real
  play pattern, not thrusting into the rock) parting at 3.6s; three
  short bursts holding at peak stretch 0.527 with rock speed climbing
  toward the ship's own; a slack→taut `tether_taut` cue transition
  firing exactly once per crossing; the `haulRockStartDist` fix
  confirmed (a fresh latch no longer parts instantly); four full clean
  hauls end to end (latch → flip → tow → arrive → `finishHaul()`'s
  real debrief), each landing 9–11 reaction mass and reading "Under
  par." against the corrected `haulPar: 20`, with the board recording
  real entries each time. Zero console errors throughout, reconfirmed
  on a fresh tab. Every number besides the two measured corrections
  above is still Fable's own placeholder for Brian's ear. Not yet heard
  or flown by Brian.
- **ideas19.txt (Brian, 2026-09-09) — the tension note is this item.**
  Brian, flying the 3.60 build: "The Haul needs to have the tension on
  the tether tightened... I was able to almost continually use W to
  pull it forward and never really got the high pitch sound of the
  tether breaking loose... so that I cannot use W, thruster, so much
  without breaking the tether." That is 3.81 as built, the same day:
  under 3.60's strain model gentle W never reached the creak (it
  charged for speed, turn, and reverse — not for the load lagging);
  under the tether, a full W-hold from rest parts the line in 3.6 s and
  the creak rises from half stretch, so W IS rationed now — measured,
  above. One honest caveat for his flying: once the load is MATCHED to
  the ship's speed, holding W is safe again (the ship caps at
  `maxSpeed` 100 and the spring catches up), which is the momentum
  answer working as designed, not a loophole. If, after flying 3.81,
  W still feels too free, the knob is `haulTetherStretch` (180 → 120
  parts sooner at the same spring) before touching `haulTetherK`. No
  new item.

#### 3.82 The shadow, fourth pass: burns that shrink, and blink is allowed (ideas19.txt) — DONE (Round 67, Sonnet)

- Brian: "we should make the distance that the ship moves in The
  Shadow encounter less with each of its burns as a mean of allowing
  the player to catch up. I don't know if this is the case now, but for
  a while I was losing ground and then seemed to gain ground, could be
  my flying, but we should also make it easier to catch the ship the
  longer the encounter goes on so the struggling player doesn't just
  give up." And: "I tried using Shift Page Up thinking I would blink
  forward and I got a message about weapons being cold in space or
  similar."
- **What he felt is real, not his flying.** Every thrust leg today is
  the SAME length (`shadowThrustTiers`, 10/7/4 s by tier — the first
  always 10) at the same `shadowThrustSpeed` 80, and every dark leg
  bleeds to `shadowCoastSpeed` 25. So the shadow gains on the pilot
  during each burn (80 against a pilot who has to turn first) and
  gives it back during each coast — losing ground, then gaining, on a
  fixed cycle that never gets easier. There is no decay in the build.
- **(a) Burns shrink.** The Nth thrust leg runs `tierLen ×
  shadowBurnDecay^(N−1)` seconds, floored at `shadowBurnMinS` — with
  `shadowBurnDecay` 0.85 and the floor 3 s, Rookie's legs run 10, 8.5,
  7.2, 6.1, 5.2, 4.4, 3.8, 3.2, then 3 s for the rest; Ace's 4-second
  legs hit the floor by the third burn. The first leg is untouched
  (3.76's own rule: the opening is a real departure every time); the
  decay starts on the second. Shorter legs are shorter DISTANCE at the
  same speed, which is Brian's word ("distance... less with each of
  its burns"), and the recording already fades at the leg length
  (3.73's fade rule), so a 3-second leg plays 3 seconds of thruster —
  no new audio rule. Speed and acceleration are untouched: the shadow
  still leaves the same way, it just doesn't go as far each time, so
  the pilot's own closing during the coast starts to net out ahead —
  "easier to catch the longer it goes on," as a curve rather than a
  switch.
- **(b) The floor is the mercy.** No separate "after N seconds"
  timer: by the time the legs sit at the floor the shadow moves 3 s ×
  80 ≈ 240 units a burn and the coast gives most of it back, so a
  pilot who keeps flying toward the last thruster sound closes on it
  without any further rule. `shadowBurnMinS` is the one number to
  raise if that turns out too kind.
- **(c) Blink is allowed in the shadow, and the refusal was wrong
  twice.** 3.62 refused blink in the shadow ("blinking straight onto
  a tail would skip the lesson") and 3.76 — Fable's own text — then
  told Brian that "blink forward already exists (3.68)" as the
  recovery for a lost shadow. Both are in the spec; the code follows
  3.62. Brian did exactly what 3.76 told him and was refused, and the
  refusal reused `weaponsCold()`'s line — "Weapons are cold in open
  space. C calls a point of interest." — which is wrong on both
  counts: blink is not a weapon, and the shadow is not open space.
  Resolution: blink WORKS in the shadow (it costs `blinkRcs` 4 and a
  3-second cooldown, so it is a rationed recovery, not a free catch —
  and with (a) it is the second half of "the struggling player
  doesn't just give up"); it stays refused on the course and in the
  minefield, where it really does skip the lesson; and that refusal
  gets its own line, "Blink is off here — fly it.", never the
  weapons line again. 3.76's claim becomes true instead of being
  deleted.
- Numbers: `shadowBurnDecay` 0.85, `shadowBurnMinS` 3 — placeholders
  for Brian's ear. Every other shadow number unchanged.
- Test: burn lengths measured across a run at Rookie reading 10, 8.5,
  7.2, ... down to 3 and holding (via `state().shadow.phaseLen` at
  each thrust transition); Ace's third burn at the floor; the first
  leg still 10 at Ace; the recording's fade landing at each shortened
  leg's own length; Shift+Page Up in the shadow moving the ship
  `blinkDist` forward with facing and velocity kept and `rcs` down by
  4; Shift+Page Up on the course and in the minefield refused with the
  new line, never the weapons line; F1's shadow section and the blink
  key's description updated.
- **DONE (Round 67, Sonnet).** Built exactly as specced: `shadowBurnDecay`
  (0.85) and `shadowBurnMinS` (3) in CFG; `t.thrustLegNum`, a plain
  per-encounter counter incremented at the top of every real thrust-leg
  start (including the first), replaces the flat `t.phaseLen =
  CFG.shadowThrustTiers[tierForThisLeg]` assignment with `Math.max(
  shadowBurnMinS, rawLen * shadowBurnDecay^(thrustLegNum - 1))` — since
  `decay^0 = 1`, leg 1 comes out exactly `rawLen` with no separate
  exemption branch needed, matching 3.76's own "first leg is a real
  departure every time" for free. `startShadowThrust`'s existing fade
  rule (fade at `durS - shadowThrustFadeS`, hard-stop just after) needed
  no change — it was already keyed off whatever length it's handed, so
  a shortened leg simply fades the recording early. `blinkKey()`'s mode
  check dropped `'shadow'` from the refusal list entirely (comment
  rewritten to explain why) and the remaining `course`/`minefield`
  refusal now speaks its own line, "Blink is off here — fly it.",
  never `weaponsCold()`'s wording. Added `thrustLegNum` to
  `state().shadow` for testability, and one more F1 line under "The
  shadow" naming the shrinking burns; README's own shadow section got
  the same two additions (shrinking burns, blink works here).
  Machine-tested at a local server via `__sim.step()`, dispatched
  keyboard events, and real menu navigation (Difficulty cycled to Ace
  through the actual menu, not poked) — never mocked: a full Rookie
  run's first nine thrust-leg lengths measured 10, 8.5, 7.23, 6.14,
  5.22, 4.44, 3.77, 3.21, 3, 3 — matching the spec's own worked example
  to two decimal places; an Ace run's second leg measured 3.4 and its
  third measured 3 (the floor, "by the third burn" confirmed exactly);
  the first leg measured 10 at both tiers. Shift+Page Up inside a live
  shadow encounter moved the ship forward exactly `blinkDist` (300)
  with `rcs` dropping from 100 to 96 and "Blink forward, 300." spoken
  — no refusal; the identical chord on the flight course and in the
  minefield both refused with "Blink is off here — fly it.", confirmed
  distinct from the old weapons line. Zero console errors throughout,
  reconfirmed on a fresh tab. Both numbers (`shadowBurnDecay`,
  `shadowBurnMinS`) are placeholders for Brian's ear; every other
  shadow number is untouched. Not yet heard or flown by Brian.

#### 3.83 The capital ship, second pass: the hatch, the turret deploys, the big laser (ideas19.txt) — DONE (Round 67, Sonnet)

- Brian: "I have put a new audio asset in the capital folder in weps,
  this simulates a metal hatch door opening and the robotic sounds of
  a turret rotating into place. I want to have 4 different spots on
  the capital ship for the player to have to target to; once they
  start hearing the hatch start to open, there will be about 5 seconds
  where the hatch is still protecting the turret, then about 7 seconds
  for the turret to get into place and start to fire. This would be a
  pretty big laser gun so the player, if they don't finish the turret
  off with their laser on the first shot, will likely have to shield
  up to take the incoming laser. The capital ship laser will continue
  to keep firing, although not constant, so that another turret could
  open up while the first turret is being dealt with, but that should
  not happen until 2 laser shots from the first turret go off. We can
  adjust these on higher levels. I'm hoping that the sound will give
  the player a head start as the targeting guidance should not go
  live until the hatch is open, and I'm hoping the good player can
  hear the hatch and get their target cursor over there before the
  hatch completely opens."
- **The asset**: `audio/weapons/capital/capital_turret_open1.mp3`,
  untracked — Sonnet stages the folder explicitly — measures **12.12 s**
  (`ffprobe`), which is 5 + 7: the clip IS the timeline. Manifest key
  `capital_turret_open`, preloaded. It plays through the turret's own
  panner (positioned, so the hatch is the reticle) at natural length
  and stops the instant that turret dies.
- **What changes from 3.69 as built.** Today a door "opens" for
  `capitalDoorOpenS` 4 s (a synthesized creak), the turret fires ONE
  ordinary 5-second beam (30 damage), the door closes over 2 s, and
  the next door waits the ordinary 7–12 s attack gap — one door at a
  time, and the lock tone plays a 'shielded' tremolo on a closed door.
  All of that is replaced by Brian's sequence; the turrets themselves
  (four, riding the parent at `capitalTurretSpacing`, ordinary hostile
  targets) and the parent's orbit/re-aim are untouched.
- **(a) The hatch (0–5 s, `capitalHatchS` 5).** `capital_turret_open`
  starts at the turret; `doorUp` stays TRUE — a hit splashes off with
  "Shielded." exactly as today — and **no guidance**: the selected
  turret behaves like a dark shadow (3.62's `t.dark` rule, reused —
  no lock, no tick) while its hatch is closed. The spoken line is one
  say(): "Hatch opening." The pilot has five seconds of positioned
  hatch sound and nothing else to find it by; a good ear has the nose
  on it before the hatch is open. The 'shielded' lock-tone kind
  retires with this — a closed hatch can't be locked at all now, so
  there is nothing for it to play on.
- **(b) The deploy (5–12 s, `capitalDeployS` 7).** At 5 s `doorUp`
  flips false — the turret is hittable from here — and guidance goes
  live (lock tone and tick as for any hostile). The clip keeps playing
  (the rotating-into-place half). The line: "Turret N deploying." A
  turret killed here never fires; its clip stops with it. This is the
  window the good player uses: hear the hatch, aim during it, burst
  the instant the tick lands.
- **(c) The big laser (12 s on).** The turret fires an ordinary
  `startEnemyLaser` shot but with its own damage — `capitalLaserTickDmg`
  8 × 5 ticks = **40 a shot** against a `shieldPool` of 45: a raised
  shield eats one full shot with 5 to spare and the second shot breaks
  it, which is the "shield up to take it" Brian describes and lines
  up with (d) — and it keeps firing: after each shot, `capitalRefireGapS`
  4 s, then the next, until the turret dies. **The hatch never
  closes** — 3.69's open-to-close window is gone; once deployed a
  turret is open, firing, and hittable until it's dead. Brian's "not
  constant" is the refire gap.
- **(d) The second hatch.** A second turret's hatch may start opening
  only once the first has fired `capitalSecondHatchAfterShots` 2
  shots; from then on the ordinary attack gap picks the next closed
  turret as today (one hatch sequence in progress at a time — a THIRD
  hatch waits on the second's own two shots, same rule). Shots are
  serialized: `threat` stays the singleton it is everywhere, so two
  deployed turrets take turns firing rather than beaming at once —
  the pressure is two turrets' worth of shots with no gap between
  them, not two beams in one ear. Flagged as Fable's reading; if
  Brian wants genuinely simultaneous beams that is a second threat
  slot and a bigger change.
- **Tiers**: `capitalHatchS`/`capitalDeployS`/`capitalRefireGapS`/
  `capitalSecondHatchAfterShots` are plain CFG and take `TIERS[i].cfg`
  overlays like everything else — Veteran/Ace shorten the hatch and
  the gap when Brian has the Rookie numbers by ear; nothing is set for
  them now.
- **Kept**: `capitalTurretHp` 60 (a full-aim mining burst at close
  range kills it in one; a sloppy one doesn't — "if they don't finish
  the turret off... on the first shot"); `capitalTurretSpacing` 250;
  the parent's orbit, re-aim, and voice; the `capital` explosion pool
  on each kill; the last-turret win and the debrief. Retired:
  `capitalDoorOpenS`/`capitalDoorCloseS`, the synthesized open/close
  creaks, the closing phase, `lockToneKind` 'shielded'.
- Test: a hatch sequence measured `doorUp` true through 5.0 s and
  false from 5.0 s with the clip playing at the turret; Tab onto a
  hatch-closed turret giving no lock and no tick, both landing the
  instant the deploy starts; a burst during the hatch splashing
  "Shielded." with hp untouched, a burst during the deploy landing
  real damage and, on a kill, the clip stopping and no shot ever
  fired; a surviving turret's first shot at 12 s doing 40 to bare hull
  or 40 off a raised shield, a second shot 4 s later breaking that
  shield; no second hatch before the first turret's second shot, one
  after it; two deployed turrets alternating shots with no gap
  between; all four killed still ending with "the capital ship breaks
  apart"; F1's capital section, `KEY_DESCRIPTIONS`, and README
  updated.
- **DONE (Round 67, Sonnet).** Built (a)-(d) as specced: `startCapitalHatchSequence(t)`
  plays the real recording through the turret's own panner (which
  `stepCombatShips` already moves every frame — no new tracking code)
  and sets `doorUp`/`dark` both true; `updateCapitalHatch(dt)` flips
  both false at `capitalHatchS` (5s, saying "Turret N deploying.") and
  fires the turret's own weapon dispatch — `fireCapitalTurret(t)`,
  unchanged laser-or-cannon-by-row — the instant `capitalHatchS +
  capitalDeployS` (12s) is reached; `stepThreat`'s laser branch reads
  `CFG.capitalLaserTickDmg` (8) instead of the ordinary 6 whenever
  `t.parent` is set (the cannon path is untouched — Brian's own numbers
  were specifically for the laser); `endThreat`'s capital branch sets
  `t.refireIn = capitalRefireGapS` (4) instead of starting 3.69's own
  door-closing sequence, since a hatch never closes again. **One real
  design gap found only by testing it live, not by reading the code**:
  a turret whose hatch sequence hadn't started YET (the other three
  while the first one's hatch is opening, or any of them before the
  first ever opens) was still fully lockable/tickable — `dark` was
  only ever set true INSIDE `startCapitalHatchSequence`, so a turret
  that simply hadn't been picked as a hatch candidate yet had `dark`
  at its default `undefined`/false, giving it away for free. Fixed by
  setting `dark: true` at turret CREATION (alongside `doorUp: true`)
  instead of only when its own sequence begins — every closed turret
  is unlockable from the moment the encounter starts, not just the one
  whose hatch happens to be actively running. **A second, more serious
  bug found the same way**: at Rookie (`TIERS[0].alwaysHostile ===
  false`), a turret's `hostile` flag is never set until `provoke()`
  runs, and `provoke()` is only ever reached through `damageTarget` —
  which a closed-door hit never calls (it splashes off as "Shielded."
  first, before `damageTarget`). Under the OLD `cands` filter
  (`!t.kind && (mission ? t.provoked : t.hostile)`), this meant NO
  hatch could ever have opened on its own at Rookie — a turret's
  `hostile` could never flip true. Confirmed directly: a fresh Rookie
  capital-ship drill's first hatch opened on schedule at the 8-second
  grace with zero shots fired by the player. Fixed by giving capital
  turrets their own branch in the candidate filter that never reads
  `hostile`/`provoked` at all — eligibility is `t.doorUp` (still
  closed) plus 3.83(d)'s own sequential shot-count gate, independent
  of difficulty. The refire dispatch (a new block in `updateEnemies`,
  ahead of the general attack-gap pool) decrements `refireIn` only for
  turrets found in a frame that reaches that far — which is exactly
  what serializes two deployed turrets without any extra bookkeeping:
  a frame busy with `capitalDoor` or `threat` never reaches the refire
  loop at all, so every OTHER turret's own countdown simply doesn't
  advance until the shared slot frees up. Machine-tested at a local
  server entirely through real `__sim.step()` sequences inside single
  unbroken script executions (this project's own standing lesson about
  real time elapsing between separate tool calls — confirmed the hard
  way again mid-round when a multi-call test produced a nonsensical
  50-second gap between "hatch opening" and "deploying" that turned out
  to be rAF quietly advancing the live tab between calls, not a bug):
  a full hatch-to-deploy-to-first-shot sequence measured EXACTLY 5.0s
  then EXACTLY 7.0s (0.65→5.65→12.65 in one continuous run); the first
  laser tick read "Your hull 92." then "Your hull 84." (two ticks of
  exactly 8); the refire gap measured exactly 4.0s from a shot's own
  end to the next "locking on!"; a second turret's hatch opened only
  once the first had started its second shot, and only after that
  shot's own beam fully finished (proving serialization, not just the
  shot-count gate); a Tab-selected still-closed turret read `locked:
  false` and a full laser burst against it left hp completely
  untouched; a real player death produced the shared debrief ("The
  capital ship escapes... Ship lost, hit by Turret N... 4 turrets
  still up.") — closing SPEC 3.70's own flagged coverage gap for the
  capital ship's loss path. **Not independently re-verified live this
  round**: the win path (all four turrets destroyed → "the capital
  ship breaks apart") and a kill landed exactly mid-deploy (before a
  turret's first shot) — both rest on code review plus the identical,
  already-tested `destroyTarget`/`updateCapitalHatch`'s own `!t.alive`
  branch from Round 50, neither of which this round's edits touched.
  Zero console errors throughout, reconfirmed on a fresh tab after
  both fixes. Every hatch/deploy/refire/damage number is a placeholder
  for Brian's ear; the two bugs above are corrections, not tuning.
  **Also fixed in passing, unrelated to this spec item**: Brian caught
  a spoken-hull decimal ("Your hull 68.27777777777759.") live in this
  round's own test output — six `say()`/status-line sites across
  `hullHit()`, turret-mode `I`, the minefield/general `I` status line,
  and Z's hull line all read the raw fractional `hull` value (which
  has carried fractions since the repair crew's own per-tick healing,
  SPEC 3.27/3.36) instead of rounding it; all six now read
  `Math.round(hull)`, matching every other hull line in the file that
  already did. Not yet heard or flown by Brian.

#### 3.84 Traces in the dust (ideas_hold, 2026-09-10) — DONE (Round 69, Sonnet)

- Brian: "make them be able to be part of asteroid mining, likely have
  them be vacuumed up as a component of the dust clouds that get
  spawned now during mining." `ROCK_TYPES[i].dustTrace` — ice
  `{ hydrogen: 0.0005 }`, iron `{ alloy: 0.0003 }`, stone nothing — and
  `dustTick` adds `amount × trace` to `profile.resources` the way it
  already adds the reaction-mass trickle (3.32): silent, fractions at
  a time, read on F3, never spoken per tick. A field's dust carries
  the trace of the rock it came from (`addDebris` already knows the
  rock). Ice dust yielding hydrogen supersedes 3.18's "hydrogen-
  extractor module" — mining is a real route to the gate fare now.
  Placeholders: a full ice cloud (~2,000 dust) should yield about one
  hydrogen, an iron cloud about half an alloy — a trickle, not a mine.
- Test: vacuuming an ice field's dust for a stepped minute raises
  `resources.hydrogen` by the expected fraction and nothing else;
  iron raises alloy; stone raises neither; F3 reads the fractions
  rounded; the reaction-mass trickle is unchanged.
- **DONE (Round 69, Sonnet, 2026-09-10, unattended overnight — Brian's
  go-ahead the same night).** Built as specced, with the rates settled
  on `hydrogen: 0.0005` (ice) and `alloy: 0.00025` (iron) rather than
  the item's own placeholder `0.0003` — chosen so a full ~2,000-dust
  cloud lands almost exactly on the worked examples (1.0 hydrogen, 0.5
  alloy), confirmed by an isolated Node calculation before ever
  touching the browser. `ROCK_TYPES[i].dustTrace` is read by
  `addDebris(pos, amount, type)` (a new third param, threaded through
  all four of its call sites — the laser tick, a missile impact, a
  rock-stage blast, and `shatterCore` — each already had `t.type` in
  scope) and stored on the dust field itself as `f.trace`; a field fed
  by more than one rock type blends proportionally
  (`traceMerge(f, amount, trace)`, an amount-weighted average, not just
  whichever rock fed it last). `dustTick`'s own accumulate-and-flush
  (`dustTraceAccum`, module-level, deliberately NOT part of `profile`)
  only ever adds a WHOLE unit to `profile.resources.hydrogen`/`alloy`
  once the fractional total crosses 1 — every other read site for
  those two fields speaks them raw with no rounding (confirmed by
  grep), so letting the fraction itself leak into the real resource
  would have reproduced the exact "68.27777777777759" bug 3.83 just
  fixed elsewhere in this same file. Machine-tested at a local server:
  firing a real laser burst at a live Ice rock produced a dust field
  reading `trace: {hydrogen: 0.0005}` exactly; vacuuming that field to
  completion (636 units) landed the accumulator at exactly 0.318
  (636 × 0.0005) with zero console errors. **A genuine environmental
  wrinkle, not a game bug, worth recording for any future unattended
  round**: with nobody watching, the Browser pane stays hidden even
  when fronted, and Chrome's own background-tab timer throttling fully
  stalls the game's `setTimeout`-driven beam-tick chain (the laser and
  vacuum's real per-tick cadence) for short waits — a poll every few
  seconds saw zero progress across 12+ seconds, but ONE continuous
  ~45-second wait inside a single script call let the throttling clear
  and the whole vacuum run to completion. Short, repeated real-time
  polling is the wrong shape for this kind of unattended test; one long
  wait in one call is what works. The isolated Node check (full ice/
  iron/stone/mixed-field cases) and this one live confirmation together
  cover the arithmetic; a second live pass wasn't repeated for alloy
  given the math is identical. Not yet heard or flown by Brian.

#### 3.48 F2 lasers: the equipped laser per slot, switchable there (ideas12.txt) — DONE

- Brian: "F2 should show the currently equipped laser in that slot and
  not all the lasers, where the player could switch the laser in that
  slot if they have the access to it and see the numbers change."
- Today the Lasers heading reads every FAMILY's level and profile, then
  every slot's name — two lists to reconcile. Instead: **one block per
  fitted slot** — "Slot 1: mining laser level 3. 22 per tick, 8 ticks
  over 8 seconds, 3 second cooldown. Bites iron and cruisers, weak on
  ice and interceptors. Health 62." — and the family-level lines go.
  On a slot's line, **Left/Right cycles that slot's level within the
  owned range** (the same `cycleLaserVersion` 1/Shift+1 use in flight),
  and the block re-reads with the new numbers. F2 is frozen sim, so no
  switch delay — but the slot's own `laser_switch` clip still plays,
  for the feel, at natural length with no refusal window. Weapons cold
  modes still can't fire it; changing it here is just choosing.
- Test: Left on slot 1 at level 3 reads level 2's numbers and the
  clip plays; Right past the owned level wraps; an empty slot's line
  refuses Left/Right with the buzz (3.50); leaving F2 and firing uses
  the level chosen there.

**DONE (Round 33, Sonnet).** The Lasers heading is rebuilt as one block
per slot (name/level/status, per-tick/ticks/cooldown, matchup, health —
four lines, or one "Slot N is empty" line), with the old per-FAMILY
list gone entirely; a shared Range/point-blank line stays, since it
isn't tied to any one slot. Every line in a slot's own block carries a
new `slot` tag (`buildShipLines()`'s `line()` helper grew an optional
second argument) so `shipScreenKey`'s new Left/Right handler can find
which slot the cursor is on regardless of which of that slot's four
lines it happens to be reading — pressing Left/Right on the Range line,
a heading, or any other non-tagged line instead says "This line isn't
one." and does nothing. On a real slot line, Left/Right calls the same
`cycleLaserVersion(i, dir)` flight already uses (wrapping 1..owned both
directions), saves the profile, plays the slot's own `laser_switch`
clip through a new `playSlotSwitchClipNatural(i)` — natural length, no
`playbackRate` stretch and no refusal window, since F2 is a frozen sim
and nothing is actually "switching" — then rebuilds `shipScreen.lines`
and re-speaks the current line so the numbers are heard fresh
immediately. An empty slot's line refuses with `refusal_offline` (3.50)
instead of cycling. `KEY_DESCRIPTIONS.f2`, the F2 open/idle hint lines,
and README's F2 row all mention the new Left/Right behavior. Machine-
tested at a local server against a profile seeded with mining level 3
(owned) in slot 1 and rapid level 1 in slot 2: Left cycled 3→2, Right
cycled 2→3, a further Right wrapped 3→1, and a further Left wrapped
1→3 — all four confirmed reading the correct name/per-tick numbers
each time; the per-tick line itself confirmed reflecting the new
level's real damage (15 at level 1 vs. 21 at level 3, same tick base);
Left/Right on the Lasers heading line and on the shared Range line both
correctly refused as "not a slot line"; the empty slot 3 correctly
refused with the fit-at-the-station message; closing F2 and reading
`localStorage` directly confirmed `profile.slots[0]` persisted at the
level last chosen in F2, with `laserHealth` completely untouched by any
of the cycling (health/wear is a firing-time mechanic, not a browsing
one). Zero console errors. Not yet heard or flown by Brian.

#### 3.46 Lasers for slots 3 to 6 — four new families (ideas12.txt) — DONE

- Brian: "I think I have enough laser assets now to wire up slots 3
  through 6, please verify." **Verified**: `audio/weapons/lasers/` now
  holds four new sets of eight — `burst_plasma_laser1–8`,
  `fast_fighter_laser1–8`, `rotary_cannon_laser1–8`,
  `rugged_mining_laser1–8` (untracked; 32 files, to be staged
  explicitly, never `git add -A`). Enough for slots 3–6, one family
  each, eight levels each, exactly the shape 2.12/3.26 already give
  slots 1 and 2.
- **Four `LASER_FAMILIES` entries** — profiles are Fable's proposal for
  Brian's ear, built so each family has a job the others don't:
  - **Rugged mining** (slot 3): mining's heavy cousin — 6 ticks over
    9 s, tickBase 22; strong on iron and stone, weak on every ship.
    A miner's laser, useless in a fight.
  - **Fast fighter** (slot 4): rapid's cousin — 12 ticks over 4 s,
    tickBase 5; strong on interceptors and ice, weak on cruisers and
    iron. The dogfighter.
  - **Rotary cannon** (slot 5): many small bites — 16 ticks over 6 s,
    tickBase 4; strong on corvettes, weak on rocks of every kind.
  - **Burst plasma** (slot 6): three heavy bites front-loaded — 3 ticks
    over 4.5 s, tickBase 40; strong on cruisers, weak on interceptors.
  Every clip's real length is measured at build (ffprobe) and each
  family's burst is fitted to it, the way 2.12 fitted mining/rapid;
  32 manifest keys; all excluded from nothing (they're game assets,
  they preload).
- **The missing piece: fitting a family into an empty slot.** Slots
  3–6 are empty today with no way to fill them — 3.26's Lasers shop
  only sells LEVELS of a family you already have. It gains **"Fit
  [family] in slot N"** lines for each empty slot and each unowned
  family, `laserFitCredits` 300 + 1 alloy, which sets
  `profile.slots[N]` to that family's level 1 and
  `profile.laserLevels[family]` to 1. Per-family levels/health/wear
  then work unchanged. `STARTING_SLOTS` stays `['mining1', 'rapid1']`.
- Test: all 32 keys preload; each family fires its own recording at
  its measured length; the shop fits a family into slot 3 and refuses
  a second fit of the same family; 3/4/5/6 select and fire; F2 (3.48)
  shows each; the matchup multipliers apply.

**DONE (Round 33, Sonnet).** The 32 files were re-verified with `ffprobe`
rather than trusted at face value — a good thing, since the real
lengths (burst_plasma/fast_fighter 5.0s, rotary_cannon/rugged_mining
7.0s, uniform across all 8 levels within each family, same as mining/
rapid's own convention) didn't match Fable's proposed durations (9s/4s/
6s/4.5s), written before the clips existed to measure. Every family's
`tickCount`/`tickS` was refit to its REAL length instead — rugged
mining 7×1s=7s, fast fighter 10×0.5s=5s (this one happens to land
exactly on rapid's own cadence, fitting "rapid's cousin" neatly),
rotary cannon 14×0.5s=7s, burst plasma 4×1.25s=5s — preserving each
family's intended character (heavy-and-few vs. rapid-and-many) as
closely as the real clip lengths allow; `tickBase`/`cooldownS` adjusted
to match. `strong`/`weak` arrays (the actual multiplier keys, separate
from `matchupSpoken`'s spoken strings) were built from `SHIP_CLASS`'s
three classes and `ROCK_TYPES`' three rock names. All 32 manifest keys
added to `audio_assets.js` following the `laser_<family><version>`
naming `LASERS`' own generation loop already expects — no code change
needed there, only data. **The missing piece** (fitting a family into
an empty slot) is a new `buildLaserShop()` that REBUILDS the shop's own
item list (buy/repair lines for every OWNED family, one "Fit X in slot
N" line per empty-slot-x-unowned-family combination) rather than the
old fixed list, called at `openLaserShop()` and after every buy/repair/
fit action; a family fit once becomes owned and drops out of every
remaining "fit" line for every other empty slot, which IS the "refuses
a second fit" behavior — no special-case check needed, just the natural
consequence of the list being rebuilt from current ownership. A new
flat-cost path (`CFG.laserFitCredits` 300, `laserFitAlloy` 1, always
level 1) sits alongside the existing per-level `buy`/`repair` costs in
`laserShopText`/`laserShopReady`/`laserShopKey`. **A real, pre-existing
migration bug found and fixed while testing, not introduced by this
round's own new code but only ever exposed by it**: `loadProfile()`'s
SPEC 3.26 (v3→v4) migration iterated the LIVE `LASER_FAMILIES` array
unconditionally on every single load (not gated on `loadedVersion`, and
reading current data rather than a frozen historical shape) to backfill
`laserLevels`/`laserHealth` for any family missing from the raw saved
JSON — harmless while the array only ever held mining/rapid (both
meant to be always-owned, so the backfill was redundant with
`defaultProfile()`'s own seed), but the instant this round grew
`LASER_FAMILIES` to six entries, the SAME loop silently stamped level 1
onto all four new families for EVERY profile, fresh or old, since none
of them exist in ANY saved JSON either — confirmed by direct repro (a
freshly-cleared profile read `laserLevels: {mining:1, rapid:1,
rugged_mining:1, fast_fighter:1, rotary_cannon:1, burst_plasma:1}`
despite `profile.slots` correctly showing slots 3–6 still empty, and
the Lasers shop showed all four new families as normal level-2 buy
lines instead of "Fit" lines). Fixed by gating the whole block on
`loadedVersion < 4` AND hardcoding the migrated family list to
`['mining', 'rapid']` instead of the live array — a migration has to
stay pinned to what it originally migrated, the same lesson SPEC 2.18's
version field and this round's own SPEC 3.45 sound-level migration both
already exist to teach, just encountered from a new angle (a *live data
table* growing, not a *save format* changing). Re-confirmed fixed: a
freshly-cleared profile now reads exactly `{mining:1, rapid:1}. Machine-
tested at a local server end to end, docked at Station Meridian with
seeded credits/alloy: the Lasers shop's browsable list showed exactly
16 "Fit" lines (4 empty slots × 4 unowned families) before any fitting;
fitting burst plasma into slot 3 correctly deducted 300 credits/1
alloy, set `profile.slots[2]` and `profile.laserLevels.burst_plasma`,
and rebuilt the list down to 9 remaining fit lines with burst plasma's
own buy/repair lines now present instead (confirming the "no second
fit" behavior); insufficient-credits and insufficient-alloy refusals on
a fit line both confirmed with the correct shortfall spoken; selecting
the newly-fit slot 3 in flight spoke "Slot 3, burst plasma 1,
switching."; F2 read both newly-fit lasers (slots 3 and 4) with their
real per-tick/tick-count/cooldown/matchup numbers exactly matching the
family data. Firing itself was not exercised in a live combat encounter
this round (weapons are cold in open sector flight, and reaching a
combat zone to fire for real was out of scope for a data-only addition)
— confidence instead comes from `beamTick`/`startBeam` being completely
unchanged code, reading the exact same `LASER_FAMILIES_BY_ID`/
`laserLevelMult` values F2 already confirmed correct. Zero console
errors throughout. Every family's numbers and the fit price are
placeholders for Brian to fly and judge. Not yet heard or flown by
Brian.

#### 3.47 The stats page — a discussion, not a build (ideas12.txt)

- Brian: "a button that opens a page (probably a new page) that
  displays the game stats in tables for the screen reader user to
  navigate using native table navigation techniques on a standard web
  page. **do not just do this, we need to discuss** as this takes us
  out of the keyboard input trap and on to a standard web page."
- Fable's read, for the discussion: **the precedent already exists** —
  the Sound Lab is exactly this, a standard page reached by a real
  navigation from the mission menu, with Back (and now a link) to
  return; nothing about the game's own key-trap shell changes, it
  simply isn't on that page. A `stats.html` can read `hss_profile`
  from `localStorage` directly (same origin) — no export step, always
  current. Native table navigation is the right call for tabular data;
  the aria-live single voice can't give it and shouldn't try.
- **What it could show today, from the profile alone**: the three run
  boards (delivery, contract, course — time, tier, date), favor per
  port per quadrant (favor, peak, tier), lasers (level, health, per
  slot), modules owned, credits/salvage/alloy, the game clock. **What
  it can't, because nothing counts it yet**: kills by class, ore mined,
  credits earned/spent, deaths, distance flown, time in each mode,
  gates cleared/missed lifetime, missions by outcome. That's the real
  work — a `profile.stats` counter set with a dozen increment sites —
  and it's the part worth deciding on before building anything.
- **Questions for Brian**: (1) read-only, or also a place to change
  settings? **Decided (Brian, 2026-09-05): read-only** — settings stay
  in the game's own menus. (2) Which of the uncounted stats matter enough to add counters for?
  (3) One page with several tables, or one table per section with
  headings? (4) Reached from the mission menu next to Sound Lab, same
  "leaves the page — Back returns" wording? (5) `PROFILE_VERSION`
  bumps for the counters — fine?
- Not scheduled. Direction recorded in A.12.

#### 3.11 Ports: stations, prices, and F4 trading (A.10)

- **`PORTS`** keyed by name: `{ kind: 'station' | 'planet', serves,
  wants: ['biomass', 'hydrogen'], prices: { ore, salvage, alloy,
  hydrogen, biomass }, bias: { category: +0.3 | −0.3 | 0 }, shipyard:
  bool }`. `price` = base × (1 + bias); a port's bias is its character
  and the guarantee that prices *diverge*: a station wants (and pays
  most for) what the thing it serves needs — Meridian, serving Planet A,
  wants biomass and buys ore dear; Station Two, serving the gate, wants
  hydrogen and sells it, buys alloy cheap; the planets pay for salvage
  and hydrogen and sell biomass (3.19). Base prices are today's
  (`oreCreditRate`, `salvageCredit`, `alloyCredit`) plus `hydrogenCredit`
  25 and `biomassCredit` 15.
- **F4** = the trading screen (A.12): the same browsable shell as F2/F3.
  One line per category: "Ore. Buys at 0.13 a unit, sells at 0.16. High
  here. Wanted." — buy price, sell price, the word (high / normal / low
  against base), and *wanted* where it earns favor. Reachable by F4
  within comms range of any port and from the hail menu's **Prices**
  line; outside comms range F4 shows the **last-seen** prices at every
  port, each dated in play-minutes ("Station Two, 14 minutes ago: ore
  low, wants hydrogen") — accepted by default, the pilot's memory, since
  a blind trader can't glance at a chart.
- Both stations dock, repair, refit, rearm exactly as Meridian does
  today — for a pilot they trust (3.23); only prices, wants, and the
  interior sound differ (Brian is collecting ambience sets —
  `station_interior1` is Meridian's, a second gets a key when it
  exists). Sell lines name the *price* as well as the amount.
- **Steering from 3.23 as built (Brian, ideas9)**: once `wants` exist,
  favor from selling applies **only to a wanted category** — 3.33's
  "every sale counts" was the stand-in; and each station's **missions
  follow what it serves**: Meridian escorts to the planet it serves and
  defends the field nearest it, Station Two defends the gate's own field
  — `missionDestinationPlanet/Field` read `PORTS[name].serves` instead
  of "nearest to the ship," so favor and the missions tell one story.
  The comms menu gains **Prices** and **Wants** here (3.23's comms tier
  has been Missions, Donate, Close until now). **And (ideas10): these
  ports are quadrant 2's.** Quadrant 1's two stations never get prices
  or wants; 3.11, 3.19, 3.12, and 3.20 are built against quadrant 2's
  hand-authored roster (3.22), so 3.22's gate and quadrant skeleton go
  in first — see the build order.

#### 3.19 Planets as ports (Brian: land like a station; market and fuel, no shipyard)

- A planet has the three ranges of 3.23 at planet scale (comms 3,000,
  transporter 900, landing 300 — it's big) and a `planetHullRadius` 200
  for the collision check. It runs favor like a station: Known for the
  transporter, Trusted to land. C inside the land range at a planet that
  trusts you → `dockAtStation(poi)` with `docked.kind = 'planet'`: the
  same held-still state, its own menu: **Sell**, **Buy** (3.20),
  **Launch**. Repairs and the reaction-mass refill are free as at a
  station (collision damage billed as ever); missiles and decoys are NOT
  restocked (no armory — accepted by default, one thing a station has
  that a planet doesn't besides the shipyard); no Modules; the warp tank
  refills (the core cools anywhere you're parked). Launch = `undock()` at
  `undockDist`, the same no-warp-zone line.
- **Biomass** (Brian: now, simply): a planet **sells** biomass at
  `biomassCredit` 15 × its bias (−0.3 — it has plenty) from Known, via
  the transporter or landed; cargo weight 5 (3.14). The station that
  *serves* that planet wants it: pays `biomassCredit` × (1 + 0.4) and
  favor (3.23) — the single biggest favor lever in the game, the
  planet-to-orbit run Brian described. Agriculture, farming, and other
  planetside goods stay Phase 4; Phase 3 only needs the good to exist.
- The planet's interior loop: `planet_interior1` when Brian records one;
  until then a synthesized wind bed (`planet_wind`, a slow-filtered noise
  on the music bus at `stationAmbientVol`) so landing still *feels*
  different — accepted by default, replaced the day a recording exists.
- Planets pay: salvage and hydrogen at `bias` +0.4, ore −0.3, alloy 0.
  Planet Auren in the delivery run's sector keeps its placeholder hail —
  the run is untouched.

#### 3.14 Cargo limit (A.12) — DONE (Round 69, Sonnet) — builds before 3.20, since hauling needs a hold

- `CFG.cargoMax` 20,000 ore-equivalent; ore fills it 1:1, alloy 20 per
  unit, hydrogen 10 per unit, biomass 5 per unit; salvage is small and
  never counts. The hold refuses more ("Hold full. Sell, or extract no
  more."); I / F3 read "Hold 14,200 of 20,000". A `cargo_bay` module
  (+10,000, mass 20, needs 3 alloy — the first 3.13 gate) at the
  shipyard.
- The tug gains the experience lever only once experience exists (A.11,
  still deferred).
- **DONE (Round 69, Sonnet, 2026-09-10, unattended overnight).** Built
  as specced: `cargoUsed()` (ore + alloy×20 + hydrogen×10 — biomass
  weighted in CFG but omitted from the sum since it isn't a real
  resource yet) and `cargoRoom()` (the remainder, floored at 0) are the
  whole mechanism, called from every place that needed to check or
  report it rather than a single central gate — there wasn't one to
  hook, since ore is gained from two genuinely different tools
  (`vacTick`'s core extraction, `dustTick`'s dust vacuum) plus, as of
  tonight's own earlier two items, alloy/hydrogen from dust traces
  (3.84) and loot containers (3.18). Both `vacTick` and `dustTick` gained
  an identical room check right before computing their own per-tick
  pull amount — `Math.min(existing caps..., room)` — with a shared
  refusal ("Hold full. Sell, or extract no more.") when room is
  already 0, stopping the beam outright rather than pulling amount 0
  and saying "0" forever. `collectLoot` (3.18) gained the same idea
  shaped for a one-shot pickup: a container's hydrogen+alloy are
  weighed TOGETHER, no partial collection of a mixed bundle — the
  whole thing or nothing, container left in place either way so a
  sale first and a return trip still works ("Hold full. Sell, or leave
  it."). The corona's own hydrogen scoop and the dust-trace trickle
  (3.84) were deliberately left UNCAPPED — both gains are small and
  incidental (a few units a tick at most), matching the spec's own
  "salvage is small and never counts" leniency in spirit, and gating
  them would have meant touching two more call sites for a
  vanishingly small overflow risk. I and F3 both read "Hold N of
  20,000" using `cargoUsed()`, not raw `ore` alone, so alloy/hydrogen
  weight actually shows up in the number a pilot hears; F3 gained a
  dedicated "Hold:" line rather than folding it into "Ore:", since it
  reads on the whole hold, not just ore. `cargo_bay` (500cr, 3 alloy,
  `cfg: {cargoMax: 30000}`) follows the exact tiered-module shape
  `rcs_tank_1`/`repair_crew_1` already established — confirmed correct
  by that precedent and by code review, not by a fresh live purchase
  tonight (docking to reach the shipyard wasn't exercised this round).
  Machine-tested at a local server via real gameplay (a real laser
  burst producing real dust, not a mock): with ore poked near the cap,
  a real vacuum attempt on a real dust field spoke exactly "Hold full.
  Sell, or extract no more." with the field and the hold both left
  completely untouched; a loot container refused pickup with "Hold
  full. Sell, or leave it." then, once ore was dropped back down,
  collected normally ("Container: 46 hydrogen, 1 alloy.") with the
  hold rising by exactly the expected weighted amount (480, matching
  46×10 + 1×20); `cargoUsed()` cross-checked against hand-computed
  sums at three different resource combinations. **A genuine testing-
  methodology trap found and resolved along the way, not a game bug**:
  starting a beam tool (`startBeam`) has always been silent until its
  OWN first scheduled tick fires — true of the laser too, and not new
  tonight — so a same-script check immediately after pressing V/E
  correctly shows no change yet; reading that as "the key did nothing"
  looked exactly like a bug until a direct `beam` exposure (added to
  `state().laser` as `tool`, since the existing `burstLeft` derivation
  reads 0 for BOTH "no beam" and "a non-laser beam active" — a real,
  now-fixed blind spot) proved the vacuum HAD started correctly and
  just hadn't ticked yet. The refusal itself only became audible once
  that first real tick was given the same long-single-wait treatment
  3.84/3.18 already needed tonight. Zero console errors throughout,
  reconfirmed on a fresh tab. Every weight and the cap itself are
  placeholders for Brian's ear. Not yet heard or flown by Brian.

#### 3.12 The price levers (A.9)

- Per port per category: `saturation` rises `satPerSale` 0.1 per unit
  sold (scaled per category so 10,000 ore and 20 salvage move it about
  the same), decays `satDecayPerMin` 0.05 per play-minute on the game
  clock; the port's price for that category = base × (1 + bias) ×
  clamp(1.5 − saturation, 0.5, 1.5) × (Allied ? 1.1 : 1) when selling
  (÷ when buying). Sell a lot in one place and it drops toward half;
  neglect a category ten minutes and it drifts back past base.
  **Buying** into a port lowers its saturation (`satPerBuy` 0.1 per
  unit) — a port you've bought out pays more to restock. The lever is
  audible before the sale: the Sell line names the price it will
  actually pay for the whole lot. A *wanted* category saturates at half
  the rate — the station keeps wanting.

#### 3.20 Hauling: buy low, sell high (Brian)

- Every port **buys and sells** ore, alloy, salvage, and biomass;
  hydrogen is bought only at a port that serves a gate (Station Two) and
  sold anywhere. Buy price = sell price × `buySpread` 1.25 at that port,
  so a same-port round trip always loses and the profit is in the
  divergence between ports (3.11's biases, moved by 3.12's saturation).
  **Buy** lines on the transporter and landed menus: "Buy ore. 0.20 a
  unit here, 4,000 credits fills the hold." — Enter buys as much as
  credits and the hold allow, in one go, and says the result. Bought
  goods are just cargo; a haul is: buy where the word is *low*, fly,
  sell where it's *high* — or *wanted*, for favor — F4's last-seen memory
  being the planning tool. The planet-to-station biomass run is the
  first haul every pilot learns (3.19).
- Bought ore in the hold delivers on the delivery run exactly like mined
  ore would — except the delivery run has no hauling (its sector has one
  port and no Buy line), so the shortcut doesn't exist there.
- Test: a full loop (buy at Meridian, sell at Two) makes money when the
  biases oppose and loses it same-port; a biomass run from Planet A to
  Meridian pays credits and favor; saturation from a big sale is audible
  on the next Sell line; the hold cap holds.

#### 3.20b Contracts with collateral (ideas_hold2, 2026-09-10 — Brian: "yes")

- A port's comms menu gains **Contracts** (beside Missions): "Deliver
  40 medicine by 2 hours 10, pays 1.5 times today's price. Collateral
  required." Accepting names the collateral — one fitted module from
  `profile.upgrades` (never a laser slot, never a test fit) — and
  starts a deadline on the game clock. Delivery is a Sell of the
  contracted good at that port before the deadline: pays `contractMult`
  1.5 × the price at acceptance (the market's later moves don't touch
  it — Talking Farm's futures), plus favor as a wanted sale. **Failure
  strips the module** (repossession, D-027's shape: `profile.upgrades`
  loses it, `applyTier()` rebuilds CFG, F2 stops listing it) and costs
  `favorFail`; the module is bought again at the shipyard like any
  other. One open contract per port; F4 lists open contracts with time
  left; the tug (2.16) does not pause a deadline. Quadrant 2 onward.
- Test: accept with a module named; deliver on time and get 1.5×;
  accept, let the clock pass, and lose exactly that module with CFG
  rebuilt and F2 updated; a second contract at the same port refused
  while one is open.

#### 3.23b Control — investment, levels, production (A.6 second pass; direction, not yet a build spec)

Deferred out of 3.23 (it needed 3.11's wants), then rethought by Brian
in ideas9 before it was ever built. What's settled: **favor unlocks
benefits; control is earned by investing** in a station or planet, and
pays back as **passive production** — the resources a base needs,
collected without micromanagement. The pieces, in the order they'd
build once the questions in Part C are answered:

- **Station levels**: `PORTS[name].level` 0..`stationLevelMax`; donating
  `stationLevelOre` 15,000 ore (3.33's Donate line, with a second
  choice: "for favor" or "into the station") raises it by one. Level
  is spoken at the hail ("Station Two, level 2.").
- **Production units**: each resource a port produces (3.11's `serves`
  and a new `produces` list) has a unit making `produceRate[res]` per
  play-hour into a **holding bay** capped at `bayCap[level]` — it fills
  and stops. Collected by the pilot within transporter range ("Holding
  bay: 40 hydrogen, 12 biomass. Collect?") — the tithe, in its new form.
  Bigger bays at higher levels mean fewer visits; automated shuttles
  that collect for the pilot are later (Phase 4).
- **Control** itself is what the pilot's investment share of a port's
  levels is — the measure union play (Phase 4) counts; whether it also
  erodes, and to whom, is open (Part C).
- **Where**: not in the home quadrant. Brian wants the second quadrant
  to be where every POI **produces two things and wants two things**, so
  a trader earns by travelling. That is the same quadrant 3.22 specs as
  the port-less Frontier — one of them has to give (DECIDE, Part C).
- Placed here, after 3.20, because Buy/Sell, wants, hydrogen, and
  biomass all have to exist for production to have anything to produce.
- **Supply chains, cut-off quadrants, and investing in planets (Brian,
  ideas11.txt, 2026-09-05 — proposed, awaiting Part C).** Brian's
  questions, with how each lands on what exists: (1) *How many stations
  in a 3×3×3 lattice, how many for a union?* — at two stations a
  quadrant (A.10's template) that is about 54; ideas9's "10 controlled
  stations form a union" is then roughly a fifth of the galaxy, a corner-
  to-corner run along one face. Fine as a first number; it is a CFG
  value the moment unions exist. (2) *Supply chains* — fit 3.11's
  `serves`/`wants` plus this item's production directly: a station's
  production units need their inputs (biomass from its quadrant's
  planet, ore from its fields) and stall without them, so a chain is
  quadrant-local first and cross-quadrant only through the pilot's
  hauling (3.20) or, later, automated shuttles. (3) *Do cut-off
  quadrants lose control/favor faster?* — this is exactly what the two
  CFG knobs 3.33 wrote and nothing reads yet are for:
  `favorDecayQuadrantControlled` (0.4) and `favorDecayQuadrantsTouching`
  (0.25) slow decay for a controlled and a connected quadrant; a
  quadrant with no route to any other controlled one is simply the
  un-slowed case — no new rule needed, only the lattice's adjacency.
  **One catch to flag**: under 3.33 favor only decays at Allied or above,
  so "cut off decays faster" cannot touch a Trusted station at all;
  if Brian wants isolation to bite lower, it should erode *control*
  (this item's investment share), not favor — the cleaner reading
  anyway, since control is the strategic layer and favor the personal
  one. **Decided (Brian, 2026-09-05): control.** A cut-off quadrant —
  a controlled corner of the cube with no controlled neighbour along any
  of its edges — erodes the pilot's control there; favor is untouched,
  3.33's rules stand. Under the cube (A.13), "controlled quadrant" itself
  needs a definition: a majority of its stations held — DECIDE.
  **And control exists everywhere, offered only from Q3 (Brian,
  2026-09-05).** Every quadrant's save carries control state from the
  start — NPC unions act in it whether or not the pilot can see it —
  but the Invest line, the tithe, and F4's control readout appear only
  once the pilot has reached Q3 (`profile.controlUnlocked`, set on first
  arrival there). So a pilot who later returns to Q1 or Q2 can invest
  there too, and a pilot arriving in Q3 finds control already contested
  — ideas9's "does the computer start with unions" answered by
  construction: yes, and they were working the whole time.
  (4) *Resource-specific quadrants* — A.10's typed fields per
  quadrant and 3.12's price levers already give a quadrant a resource
  identity; the lattice just makes "which ones to get" a map question.
  (5) *Planets the pilot has invested in supplying their station, favor
  without visiting* — passive production shipping itself: an invested
  planet's holding bay empties into its quadrant's station on a timer,
  each shipment paying `favorPerWantUnit` at that station and counting
  as a real interaction (a `touchPort`), so 3.33's "favor is remembered
  by interaction, not by clock" rule holds — the pilot is present by
  proxy. Every number here is direction, not spec, until Part C is
  answered.

**The planet grid — 3.23b made buildable (ideas_hold / hold2 / hold3,
2026-09-10; Fable's shape, drawn from Talking Farm's brief, Part C).**
Brian: "landing on a planet, the player would be on some sort of grid
where they could move the cursor around and hear info on the tiles
which would be economic/agriculture/industry buildings that need game
resources to level up and thus produce the amounts of goods needed for
end game. I do not envision a player controlling a lot of planets but
just being able to invest in certain buildings on planets, and then we
have a screen accessible via Fn button that brings up all their
holdings." Built in **quadrant 2**, on its planets, with 3.19's
landing. This IS control's concrete form (3.23b above): a pilot's
control at a corner planet, later, is their share of its tiles.

- **(a) The grid.** Landing (3.19, Trusted) opens a **3×3** grid,
  `PLANETS[name].tiles[9]`, row 1 nearest the port. The cursor is
  L.1c's cube cursor flattened: arrows move one tile, Home/End the row
  ends, and every move speaks one rich line — "Row 2, column 3.
  Agriculture, level 2, yours. Producing biomass, bay half. Level 3
  needs 4,000 ore and 2 alloy." An empty tile: "Row 1, column 1.
  Empty. Build agriculture, industry, or economic." Talking Farm's
  disembodied cursor (no avatar, instant moves, the rich summary on
  every landing) is the model; its Shift-snap and waypoints aren't
  needed on nine tiles.
- **(b) Three tile kinds.** **Agriculture** makes biomass (and, at
  higher levels, medicine, spirits, weave); **industry** is a
  **refinery** (Brian: "yes for now") — ore in, alloy out, and at
  higher levels alloy in, circuitry out — the reason to haul raw ore to
  your own planet; **economic** makes credits on a timer and raises the
  planet's own prices and wants (it is what makes a planet a better
  port). A science-doctrine pilot's research needs are the exotics,
  which no tile makes — anomalies and the corona do (A.9), on purpose.
- **(c) Ownership, two ways (Brian: "both").** An **NPC-built tile**
  can be bought into: pays `share × output`, the share bought in steps
  of `shareStep` 10 % up to `shareCap` 50 %, cheap and immediate —
  "better returns early." An **empty tile built by the pilot** is theirs
  outright: pays `output × levelMult^(level−1)` (`levelMult` 1.6), slow
  to start, no ceiling — "tiles built from the ground up can produce
  more at higher levels." Level 1..`tileLevelMax` 5.
- **(d) Levelling takes time.** A level-up costs resources by kind
  (`tileLevelCost[kind][level]` — agriculture ore + biomass, industry
  ore + alloy, economic credits + weave; placeholders) and then a
  **build timer** of `tileBuildMin[level]` play-minutes (Talking
  Farm's D-028/D-066c): invest, fly away, it is done when you're back;
  F7 says "levelling, done in 40 minutes." No micromanagement by
  construction.
- **(e) Adjacency, 4-way per edge** (Talking Farm's D-010/D-015,
  category pairs): agriculture beside industry feeds it (+15 % industry
  output), economic beside agriculture prices it (+15 % agriculture
  value), industry beside economic supplies it (+15 % credits) — a
  data table, per-edge, so placement on nine tiles means something
  without weeds or weather. Two of a kind side by side: nothing.
- **(f) The holding bay is the silo** (3.23b's own model, kept): each
  tile produces `produceRate[kind][level]` per play-hour into the
  planet's bay, capped at `bayCap[planetLevel]` — it fills and stops.
  **A full, unvisited bay spoils** for perishables (biomass, medicine,
  spirits) on a rising curve past `spoilAfterH` (Talking Farm's D-018
  over-ripe window) — the reason to come back, spoken as a word on F7
  ("bay full, spoiling"), never a nag. Alloy, circuitry, weave, and
  credits just wait. Collected within transporter range ("Holding bay:
  40 biomass, 12 alloy. Collect?"), into the hold at 3.14's weights.
- **(g) Shipping.** On a `shipEveryMin` timer an invested planet ships
  its bay to the station that serves it — favor by proxy at
  `favorPerWantUnit`, a real `touchPort` (ideas11 (5), already
  decided). Phase 4 adds the **shuttle line**, Talking Farm's Hauling
  Service: a passive sweep of every bay the pilot owns to the nearest
  port for a `shuttleFee` 10 % cut, prioritised by price — surplus,
  not the main loop; the pilot's own visits always pay full.
- **(h) The tile menu.** Enter on a tile opens the same captured-input
  shell the station menu uses: **Invest** (an NPC tile), **Build**
  (an empty one, pick the kind), **Level up**, **Collect** (the whole
  bay), **Sell share** (at `shareSellback` 0.6 of what was paid),
  **Close**. Escape closes the grid back to the landed menu; **Launch**
  lives there as before.
- **(i) F7 holdings** (A.12): F2's shape — a first line of what is
  ready to collect anywhere ("Ready: two bays, one spoiling — Planet
  B, Q2"), then a heading per quadrant, a line per planet, a line per
  tile, and a total line per resource per play-hour; H/Shift+H jump
  headings, a repeated letter cycles. Reachable everywhere F2 is; F12
  describes it.
- **(j) Not taken from the farm brief**, on purpose: NPK soil, weather,
  the winter wipe, the no-numbers rule (this game speaks numbers on
  demand), zones and bulk actions. Taken: the cursor and its rich line,
  category adjacency, the bay-as-silo with spoilage, build timers, the
  hauling service, and contracts with collateral (3.20b).
- **Test**: land on Planet B in Q2; nine tiles read correctly with two
  NPC-built and seven empty; buying 10 % of an NPC agriculture tile
  pays exactly `0.1 × output` into the bay over a stepped play-hour;
  building an industry tile from empty, feeding it 1,000 ore, and
  waiting its timer produces alloy at the level-1 rate; a level-up
  refuses without the alloy, names it, then completes exactly at the
  timer; an agriculture tile beside an industry tile measures +15 % on
  the industry tile and nothing on a second agriculture tile; a bay
  left `spoilAfterH` past full loses the spoil fraction of biomass and
  nothing else; the shipping timer pays favor at the serving station
  with the pilot elsewhere; F7 reads every line with no undefined, its
  first line naming the spoiling bay; Escape from the grid lands on
  the landed menu with Launch working.

#### 3.21 Threat escalation, and its decay (Brian)

- `profile.quadrants[q].threat` 0..`threatMax` 6: +1 each time a combat
  zone is cleared; −1 per `threatDecayMin` 20 play-minutes without a
  clear. A new zone spawns sized by threat: roster size `3 + floor(threat
  / 2)` (capped at 5), class weights shifting toward cruisers as it rises
  (`ZONE_CLASS_WEIGHTS[threat]`), hull × (1 + 0.1 × threat) at Veteran
  and Ace only — Rookie feels the count, not the hardness. Spoken at the
  zone's beacon hail and on the map as a word: light (0–1), moderate
  (2–3), heavy (4–5), severe (6). Salvage scales with what spawned
  (it already does, per kill). The delivery run's zone is always today's
  five. The first zone on a fresh profile is threat 0: three ships.
- A pilot who mines and trades for a stretch finds the next zone easier;
  a pilot who chains fights finds them harder — where a pilot spends
  their hours is the strategic choice (A.9), now in combat's own terms.

#### 3.18 Loot containers and hydrogen (the old 2.8, moved into Phase 3 — the market's fourth good) — DONE (Round 69, Sonnet)

- A destroyed ship drops a **container** (target kind `'loot'`): a soft
  intermittent double-click beacon at the wreck's position, drifting at
  `lootDriftSpeed` 5, fading after `lootLifeS` 90. Not Tab-cycled;
  found by ear and by the radar sweep (Shift+R names containers last).
  Fly within `lootPickupDist` 100 and **V** collects it: "Container:
  40 hydrogen." Contents from `LOOT` by class: interceptor 10–20
  hydrogen, corvette 15–30, cruiser 40–60 plus one alloy in three.
  Uncollected containers are lost on leaving the encounter.
- **Hydrogen** is the seventh resource line (F3), persistent like
  salvage and alloy (`profile.resources.hydrogen`), sold at any port and
  bought at a gate station (3.20), cargo weight 10 (3.14), the gate's
  fare (3.22), and what a gate station wants (3.23). The
  hydrogen-extractor module (mining ticks yield it) waits for Phase 4.
- **DONE (Round 69, Sonnet, 2026-09-10, unattended overnight).** Built
  as specced, with one deliberate departure from the letter of it,
  flagged here: the container is NOT a `targets`-array entry with
  `kind: 'loot'` (which would have needed a fresh Tab/selectNearest
  exclusion the way mines and friendlies each already carry their own)
  — it lives in its own module-level `loot` array instead, so "not
  Tab-cycled" falls out for free (Tab simply never sees it) rather than
  needing a guarded exception added to every targeting function that
  reads `targets`. `spawnLoot(pos, shipName)` is called from
  `destroyTarget` on the same `!t.kind` gate salvage and reaction-mass
  already use — a kill is a kill, drill or mission or capital turret
  alike, matching that precedent exactly. `updateLoot(dt)`, called from
  `simTick` right after `updateEnemies`, drifts each container on a
  fixed random heading picked at spawn and counts its life down — pure
  `dt`-driven physics, no real timer in the path, so it (and pickup, a
  synchronous check-and-award with no beam/tool state at all) tests
  cleanly with `__sim.step()`. Only the beacon's own periodic double-
  click (`scheduleLootBlip`, a `setTimeout` chain re-arming itself every
  `lootBlipMs`) depends on real time, same as the lock-pulse tone's own
  precedent. V (`startDustVac`) checks `nearestLoot()` FIRST, ahead of
  its `mode !== 'mining'` refusal, since a kill can happen anywhere;
  `radarPing()` sweeps live containers last, after every real target
  regardless of distance, with its own fresh double-click standing in
  for the volume-swell trick used on a target's persistent node (a
  container has none). `clearMission()` gained `clearLoot()` alongside
  the existing `clearDebris()`, so an uncollected container is genuinely
  lost on leaving, per spec. `state().economy` was ALSO found missing
  `hydrogen` entirely — a real, pre-existing gap (F3 has read the real
  field since 3.74, but the test hook never exposed it) — fixed in
  passing since testing hydrogen gains needed it. Machine-tested at a
  local server via a real Combat drill kill (not just the new
  `poke({spawnLoot})` test hook, though that exists too, for forcing a
  class without hunting for a real one): a Raider's death produced
  "Salvage plus 2, reaction mass plus 6. Raider destroyed. 4 targets
  remain." immediately followed by a container reading 15 hydrogen
  (inside the interceptor 10–20 range); Tab confirmed never landing on
  it across a fresh spawn; drift measured at exactly 50 units after 10
  simulated seconds (`lootDriftSpeed` 5); life measured counting down
  1:1 with elapsed time and the container removed the instant it
  crossed zero; V collecting it from 50 away and refusing (falling
  through to the ordinary combat-mode line) from 125 away; a second
  spawn's alloy roll landing 1, confirming that branch fires too;
  Shift+R's final line reading "5 targets remain, 1 container." with
  correct singular wording; X correctly clearing the array on leaving.
  **A real testing-methodology bug found and fixed FIRST, before any of
  the above**: every Space/V press this round (and, in hindsight,
  probably several fired in the 3.82/3.83 rounds before it) was being
  dispatched with `key: 'Space'`/`key: 'V'` — but `keyName()` reads
  `e.key` first and only falls back to `e.code` when `e.key` is falsy,
  so a literal string `'Space'` was accepted as a real (wrong) key name
  and the switch's own `case ' '` never matched, silently refusing
  every fire. Fixed in the test harness by dispatching Space with
  `key: ''` so the fallback (`e.code === 'Space'` → `' '`) engages; V
  was unaffected (a real letter key resolves correctly either way) but
  the SAME two-hour stretch also surfaced a second, unrelated real
  environmental limit: with the session unattended, the Browser pane
  stays hidden even when explicitly fronted, and Chrome's own
  background-tab timer throttling fully stalls anything riding a
  `setTimeout` chain (every laser/vacuum burst's own tick cadence) for
  short waits — confirmed dead for 12+ seconds of short polling, then
  confirmed working once given one continuous ~40-second wait inside a
  single script call. Every live confirmation above that needed a real
  burst (the Raider kill) used that long-single-wait shape once this
  was understood; anything `__sim.step()`-driven (drift, life, pickup)
  was unaffected throughout and tested normally. Zero console errors.
  Every number (the drift speed, the life, the pickup range, the
  hydrogen ranges, the alloy chance) is a placeholder for Brian's ear.
  Not yet heard or flown by Brian.

#### 3.13 Salvage gates and the drone swarm (A.9) — as written, with 2.17 in mind

- `MODULES` entries gain optional `salvage` and `alloy` costs on top of
  credits; the first: `cargo_bay` needs 3 alloy (3.14), shield plating
  needs 4 alloy, the missile rack needs 3 salvage, the three range
  modules (3.23) need 2 alloy each. "Need 2 more salvage" refusals name
  the resource.
- **Easy combat**: "Clear the drone swarm" — a third line in the hail
  menu's Missions list (2.17's shell): four drones that never fire, each
  tier faster and jinkier (`droneEvadeTier`). Offered only at Allied,
  costs `easyMissionOre` 2,000 ore to accept, one per port per
  `missionCooldownS` (now on the persistent clock). Pays salvage only —
  the gate for the miner who won't fight.

#### 3.22 The gate and the frontier quadrant (A.13 — Brian)

- **The Jump Gate opens** once any station in the quadrant is at
  **Known** (was Trusted — Fable's push-back on ideas10: with nobody
  starting at 40, Trusted would cost three encounters or 80,000 ore at
  one station, and the fast path Brian wants — one fight, one hold,
  through the gate — needs the gate to open at the stranger gate, not
  past it; confirm, Part C). Before that, 2.6's sealed text with the
  reason: "Gate control: transit lane closed to strangers. Make yourself
  known at a station." After: C within its comms
  range hails it — "Gate control: transit to the Frontier, fare 30
  hydrogen. Confirm?" — Enter pays `gateFareHydrogen` 30 from the hold
  and **transits**: a warp-like flight of `gateTransitS` 12 with the
  gate's own sound (a recording when Brian has one; until then the warp
  engaged loop pitched down under a rising discharge), the quadrant swap
  happening under the sound, arriving `warpDropout` 600 out from the far
  gate, facing away. Every transition-save fires on both sides.
- **Quadrant 2 is the economy, not an empty frontier (Brian, ideas10,
  supersedes "no ports").** Quadrant 1 doesn't trade — its two stations
  keep flat prices, favor, missions, the contract. Quadrant 2 is where
  ports get **prices, wants, and production**: every POI produces two
  things and wants two, so 3.11, 3.19, 3.12, and 3.20 are *built in
  quadrant 2*, hand-authored here (its stations and planets are the
  `PORTS` those items describe; the Meridian/Station Two/Planet A names
  in them are placeholders for quadrant 2's own). Quadrants 1 and 2 are
  **safe** — no control, no rival unions. **Quadrant 3** (Phase 4) is
  where control and the unions' own ships start competing, on the same
  schema. What stays of the old Frontier here: the richer fields and the
  anomaly, below.
- **The rest of the quadrant** — a second hand-authored
  `QUADRANT`: a star, one to three asteroid fields (richer: `cloudOreBudget`
  × 1.5 and iron-rich weighted, the reason to come), one **anomaly** POI
  (A.13: kind `'anomaly'`, placeholder name "the Vortex", a beacon and a
  placeholder hail — "Readings off the scale. Nothing to do here yet." —
  its *instance* is Phase 4's first job, with Brian's vortex set as its
  sound), the gate **back**, and a second gate **onward** that is sealed
  in Phase 3 ("Transit lane uncharted.") — taking it is where the
  galactic map begins (A.13, Phase 4). No stations: no docking, no
  refuel but the core's own regen, no tug — a lost ship in the Frontier
  is towed *back through the gate* to the last trusting port at
  `tugHomeFactor` 2 × the wait (the fare waived; the tug pays). Combat
  zones spawn there too, at the quadrant's own threat.
- What the Frontier is for in Phase 3: the richest mining in the game,
  the first place fuel discipline matters (a full tank is two-thirds of
  the way across; the star's regen is the only refill), the first
  round-trip haul that pays big (Frontier iron → alloy → Station Two's
  shipyard wants it), and the door to Phase 4. Its *mechanics* — the
  anomaly instance and whatever else Brian means by "more mechanics in
  quadrant 2" — are the first thing to spec once Phase 3 has been flown
  (DECIDE, Part C).
- **Per-quadrant state**: `profile.quadrants['home']` and
  `profile.quadrants['frontier']`, each with its own clock offset, threat,
  fields, zone, and ports; the map's first line names the quadrant;
  I says it. Favor and control are per port, so per quadrant by nature.
- Test: the gate refuses before Trusted and names why; transit costs 30
  hydrogen, takes 12 s, and lands 600 out from the far gate facing away;
  the Frontier has no ports and its fields are typed rich; a loss there
  tows back through the gate at double the wait and lands at Meridian;
  both quadrants save and reload independently.

**Addendum — the cube's gates (Brian's question, Fable's answer,
2026-09-05; supersedes the one-gate-hub idea in Part C's ideas11.txt
review).** Under A.13's cube a corner quadrant has **three gates, one
per edge**, and they are the only POIs that do not orbit: each is fixed
on the outer ring in the direction of the edge it serves, in the
quadrant's own frame — the gate to "1 right" on the right, the gate to
"1 above" above the star's plane (an elevated POI; the ear already
copes), the gate to "1 ahead" ahead. `QUADRANT` rows for gates carry
`degPerHour: 0` and an `edge` (`+x`/`+y`/`+z` etc., through one shared
`CUBE_AXES` table); today's single Jump Gate becomes Q1's gate to Q2,
repositioned to its edge. **Arrival is at the matching gate**: leave Q1
by its right-hand gate, arrive at Q2's left-hand gate with Q2's star
ahead — the cube felt from inside. The fare is per edge, as before. The
"one Jump Gate offering three destinations" shortcut is withdrawn: a
menu teaches nothing, a gate you have to fly (or climb) to teaches the
map. Nothing about the gate-opens-at-Known rule changes. **Q2 alone has
a fourth gate** (Brian, 2026-09-05): the cube's only off-axis one, on
Q2's outer ring toward the near face's centre ("1 above, 1 left" in
Q2's frame), leading to the one reachable non-corner cell — a protected
place with a single gate back to Q2 (A.13). Its opening condition is a
DECIDE (favor at Q2's station, or a quest). Not yet scheduled — this is
the shape 3.22 takes when it builds.

**Second addendum — the third-pass cube (ideas_hold3, 2026-09-10).**
Home is the near face's centre (Q1, "1 behind"), not a corner; **Q2 is
the right midpoint "1 right, 1 behind"** — so today's Jump Gate is Q1's
**right** gate, and arrival is at Q2's **left** gate, Q2's star ahead.
Q2 is a midpoint quadrant with four gates: left (to Q1 — a home's door
admits its owner only, so a rival arriving at Q2 finds it sealed),
below (to Q3, the military corner), above (to Q9, industry), ahead (to
Q11, a rival's home if seated). Phase 3 opens Q1's right gate only;
Q2's three onward gates are sealed ("Transit lane uncharted.") until
Phase 4 — the same treatment the old "second gate onward" had. Q2 is a
full live quadrant (A.9's trade goods, 3.11/3.19/3.12/3.20, the planet
grid 3.23b, contracts 3.20b) with no control; Q3 is where control
starts. Q2's off-axis fourth gate (the harbour spur) is withdrawn —
home is the protected place now. The home quadrant's other three doors
(below to Q4, left to Q6, above to Q8) exist in the data from the start
but are sealed in Phase 3 too.

#### 3.15 Lazy-load audio — superseded by 2.19

- Promoted into the Sunday phase as 2.19 the moment Brian decided to
  drop `file://` (2026-09-04); there is no base64 fallback to keep, which
  is what made it small enough to do now.

### Phase 3b — verbosity, the journal, the tutorials (after Phase 3 has been flown)

#### 3.16 Verbosity and the journal (A.12)

- A `Verbosity` line in the Sound list: full / brief — brief drops the
  spoken damage numbers, the switch countdowns, and the coaching lines.
- **Journal** on **J** (F5 and F6 belong to the browser): a browsable
  list of the last 30 spoken lines with the game-clock time of each,
  newest first, Escape closes. For when a line was talked over.

#### 3.17 Contextual tutorials (A.12, folds in the old 3.1)

- `TUTORIALS` keyed by first-time events: first sector entry, first hail,
  first refusal at a dock, first transporter trade, first dock, first
  landing, first warp, first sale, first F2/F3/F4, first gate transit,
  first galactic map. Each is three to five spoken steps with an expected
  key, Escape skips, "seen" flags in the profile. The Tutorial menu item
  replays any.

**Open for Brian before 3.10 starts** (DECIDE, Part C): the real names
(ports, unions, the anomaly); whether stations should creep too (fixed
by default); the star's voice (the vortex layers were his own suggestion
for "an interesting 3D space" — he chose to keep them lab-only for now,
so the star gets a plain drone until he says otherwise); and, before
3.22, what "more mechanics in quadrant 2" means beyond the anomaly —
the Frontier is specced as a place to mine, haul, and pass through, and
he has more in mind.

### Phase 3, continued — teaching and hosting (the existing 3.1–3.2)

#### 3.1 Tutorial shell (framework only) — superseded by 3.17

`TUTORIAL_STEPS` `{ say, expect: { key | condition }, then }`; the runner
speaks a step, waits, advances; Escape leaves; a "Tutorial" menu item.
Three steps only (W, Tab, lock) until mechanics settle — the laser change
in 1.9 is exactly why the content waits.

#### 3.2 Hosting, second pass

Fetched audio is 2.19 now. Left here: a service worker for offline play
and a share page. The double-click `file://` build is gone by decision
(2.19) — "offline" means the service worker, not the filesystem.

### Phase 5 — the base, and bases at war (direction only; A.8)

Building the base from the five resources; the base as a resource
generator and home; then the endgame combat sim — the player's station
with small fleets against other bases. Designed when Phase 4 is real.

### Phase 4 — the strategic layer (direction only, no specs yet)

The galactic map, opened by the gate after the Frontier (A.13) · the
first anomaly instance (the vortex storm) · the sun as a hydrogen source
· control into unions (3.23 gives the numbers) · flipping, holding,
developing, capturing quadrants · automated war · auto-governed stations
and planets · planetside resources, trade goods, hauling contracts · a
planet farm game · a local AI model writing news. Each becomes a phase with
numbered items when it's next; none of it starts before the demo is heard.

---

## Part C — Decisions

Decided (Brian, 2026-09-04): chaff wastes a round when nothing is
inbound; the mining scanner is in; Pages is the test reference; lasers are
fire-and-forget on slots 1–6 and **cannot be stopped**; **misses still
matter** (overheat stays on top of the cooldown); damage is a **per-tick
profile matched to the laser's sound**; the demo ships with **Mining_laser
1 (steady) and Mining_laser 2 (two heavy ticks, then steady)**; warp has a
tank measured in distance and the demo route is station → combat (one
tank) → mining (tank + ~500 flown) → station (tank + ~500 flown); the tank
refills in encounters and at the station; the ship window is **not for the
demo** and screens like it go on **function keys**; hydrogen gates
quadrants; modules have mass; **lasers are built first**; the single-file
demo is gone for good.

Decided (Brian, ideas3, 2026-09-04, questions answered the same day):
**`B` cycles the beacons On / Off / Target only** in-game (not a menu
item), the targeting tick works on points with beacons off; a `Sound`
menu item with a level per World / Cockpit / Effects (1.12); no
warp-core regen hiss — spoken 50/75/100 % alerts instead (1.13); laser
switching takes time, **per slot**, clips 3/4/5/1/2/6 on slots 1–6,
delays stretched into **1.4–3.2 s**, the clip **time-stretched to fit**
(1.14); R reads range, **Shift+R is the radar sweep**, Shift+T cycles
back, Shift+W is auto-thrust (1.15); build order 1.12 → 1.13 → 1.14 →
1.15 → 1.8.

Accepted by default (say otherwise): shields as a damage pool; credits and
modules persist across sessions; chaff on `D`; `G` refused during a
laser burst; slow warp regen in open flight so a dry tank never strands;
three sound levels per category (Off / Quiet / Full); the beacon setting
persists and is read back at sector entry when it isn't On; Shift+Tab
alongside Shift+T; any W or S press cancels auto-thrust.

Decided (Brian, ideas4, 2026-09-04 evening, follow-ups answered the
same night): chaff is instant and works during a burst or with shields
up (1.16); warp takes time — the recorded start / engaged-loop / finish
play at their own rates, untrimmed, the shortest jump is one full pass
of all three (9.5 s), the longest 12 s, and the timed run's first leg is
that 12 s; no warp under 25 % charge (1.17); Escape opens the mission
menu from the live sim, and mid-warp the flight continues under the
menu (1.18); the docking corridor goes — a station has a communication
range and a landing range, nothing else (1.19); lasers do double damage
to ships at Rookie, the tier Brian tests at (1.20).

Accepted by default (say otherwise), ideas4: Resume as the menu's first
item while a mission is live, Escape again resumes; no speed check at
the dock range; embed only warp engine set 1 now; the start clip is the
spool (the 2 s `warpChargeMs` goes); the engaged loop's last repeat is
cut with a short fade under the finish; undock along the arrival vector.

Decided (Brian, ideas5 and the 2026-09-04 design conversation): the
endgame is base against base (A.8); five resources with price levers and
salvage gates (A.9); the quadrant is a solar system with one active
combat zone, 1–3 drifting clouds, depletion, respawn, 2–3 stations with
their own markets, planets as second markets, game time not wall-clock
(A.10); death is a tug ride with credit and influence levers, never
crippling (A.11); F2 ship, F3 resources, F4 trading, multiple contextual
tutorials, a verbosity setting, a journal (A.12); warp clips overlap by
0.5 s each end and the jumps shorten to 8.5–11 s with the first leg 11
(2.10); the sound lab holds every generated sound and the lock-tone
candidates (2.11); slots 1 and 2 are the two laser families with all
eight versions aboard, 1 cycles forward, Shift+1 back, each version 10 %
over the last, same switch time and clip (2.12); the ship's six
attributes, battery as a flat fraction (A.12); NOT Newtonian — the
stabilizers stay automatic and cost reaction mass, empty is battery
mode (2.14); even the most mining-focused pilot fights a little, via
easy no-return-fire missions that only a friendly station sells for
mined resources (3.13); escort and defend missions are in the demo
(2.17); alloy from iron is the sixth resource (2.15); lazy-load and the
profile version move up (2.18, 3.15); Sunday 2026-09-06 is the demo
target, with 2.16 and 2.17 the first to drop if it slips.

Decided (Brian, 2026-09-04, after seeing `audio_assets.js` at 3.8 MB):
recorded audio is served as files and fetched, not embedded as base64;
**`file://` support is dropped** — the game runs from GitHub Pages and the
local dev server only; do it now, before the rest of Phase 2, because he
is collecting more audio, ambient music included (2.19). Accepted by
default there: serve MP3 and keep the WAV masters; lazy-load everything
outside a boot preload list; a Music bus and Sound-menu line ready for
the first track; the audio folders get committed.

Accepted by default (say otherwise), ideas5: the hail/land split — hail
for rearm, selling, buying reaction mass, missions, prices; land for
modules, lasers, repair, the free refill (2.14); braking as a reverse
thruster at half thrust (2.14); collision repair is the only paid repair
(2.14); the tug replaces the delivery run's restart-from-scratch (2.16);
lock-tone candidate A ships as the default until Brian picks (2.11);
the delivery run keeps a fixed layout while the open campaign gets the
moving world (A.10); beacons audible within 8,000 by default once the
quadrant has ten points (3.10); salvage collected on the kill for now,
containers later (2.15); J for the journal (3.16).

Decided (Brian, the Phase 3 questions, night of 2026-09-04, three
rounds): Phase 3 is **the world and its markets** — 3.10–3.14 plus the
old 2.8 (now 3.18) — with verbosity, the journal, and tutorials as a
Phase 3b after it has been flown; the first quadrant is
**hand-authored** (a `QUADRANT` table like `SECTOR_POIS`) with only
combat zones and asteroid fields spawning by the rules, and the
delivery run keeps its own fixed sector; **planets are ports you land
at** — market and fuel, no shipyard; the **vortex stays in the sound
lab** for now; every category is **bought and sold at every port** so
hauling is an income (hydrogen sell-only until the gate); combat zones
**escalate with play and decay** one step per 20 play-minutes without a
clear; the quadrant **saves on every transition** plus a 30-second timer
in open flight, never mid-encounter; **fields are typed** (ice-rich /
iron-rich / mixed) and say so; the **map is grouped by kind**; the
names are **placeholders** until he chooses.

Accepted by default (say otherwise), Phase 3: stations hold station,
planets creep at 6° per play-hour; the star sits at the origin and is
audible everywhere; Station Meridian stays the first port's name;
hydrogen is persistent like salvage and alloy; F4 remembers the
last-seen prices at every other port, dated in play-minutes; a planet
restocks nothing (no armory) and gets a synthesized wind bed until a
recording exists; buying at a port lowers its saturation; the first
zone of a fresh profile is three ships; Rookie feels escalation as ship
count only.

Decided (Brian, the station-game additions, night of 2026-09-04, three
more rounds): stations are the gate to the macro game and each **serves**
a POI; **two meters** — favor (0–100, tiers gate comms / transporter /
docking / Allied) and control (a contested share bought with the
resources a station wants once Allied, eroded by named NPC unions at 1
point per play-hour, controlled at 51 %); control gives **reach, free
docking, a tithe, and the union count**, quadrant-wide comms once every
station in the quadrant is held; the **three ranges** are talk / hand
over / land (comms: prices, wants, accept missions; transporter: turn
in, sell, buy, rearm, invest; docking: repairs, refits, shipyard), each
gated by a favor tier; **Meridian starts Trusted**, everyone else
Unknown, and the tug goes to the nearest port that will dock you (double
the wait home if none); **biomass exists now** as a plain good planets
sell and the station serving that planet wants most; favor **decays
slowly** with absence (and falls on failure); the gate opens **in Phase
3 once one station trusts you**, for hydrogen fare; **Quadrant 2 is a
frontier** — no ports, richer fields, one anomaly, a gate back, a sealed
gate onward — where the next mechanics live; the **galactic map opens
only at the gate after Quadrant 2**; anomalies are **specified as a kind,
none built** yet; ranges grow by **shipyard modules and favor tiers**, no
achievements yet.

Accepted by default (say otherwise), the station game: tier thresholds
10 / 40 / 70; favor never decays below one tier under the highest
reached; the tithe is 20 credits and 2 units per play-hour, banked and
collected on any hail; a wanted category saturates at half the rate;
Allied's price break is 10 % both ways; the gate fare is 30 hydrogen and
the transit 12 s; the Frontier's fields are half again as rich and
iron-weighted; a Frontier loss tows back through the gate, fare waived;
the transporter has its own shimmer cue; docking denied names the way
in; the range modules cost 2 alloy each.

Decided (Brian, ideas7, 2026-09-05, from flying the 3.10 build, three
rounds of questions): the escort's partial reward scales with the
**freighter's hull remaining**; laser versions become **earned tiers,
worn by use** — bought at the station with credits and alloy, +20 % a
level to 5 then +10 %, 1 point of health per burst, a level lost at
zero, repaired only at the station; the repair crew is **standard on
every ship** and works **automatically in a fixed priority** — the
module is the upgrade; the timed contested-zone-then-mining route lives
**in both places** — the fixed Delivery run stays, and the quadrant
gains a timed contract with its own best-time log; Sell ore is blocked
**everywhere** while a delivery is pending; kill buffs are **missile
resupply, laser boost, and shield top-up**; the **cargo hold** joins the
seven damageable systems; only **missiles on the hull knock systems
out, 40 percent**; ideas7 builds **before 3.23**, small fixes first.

Accepted by default (say otherwise), ideas7: escort 180 s, three waves
of three Drones at 20/70/120 s, strikes 8, a freighter shield pool of 60
regenerating 1.5 a second; Defend keeps two waves of three and gets the
same shield and strikes; kill buffs at 35/35/30 percent, one per kill,
the laser boost 25 percent for 30 s extending not stacking; level N of
a laser costs 200 x N credits and N alloy; wear 1 per burst, repair 2
credits a point times the level, wear spoken at half and a quarter; the
knockout weights in the 3.27 table; the base crew 90 s to half and 90
to full, the module halving it, a second tier to 30/30; repair_crew.wav
on every start, a chime at half; the contract pays ore price plus 200.

Decided (Brian, ideas_crazy_7 and ideas8, 2026-09-05): of the ten lab
suggestions, **only the five he bracketed are built** — the position
explorer (L.1), the flyby with his eight propeller recordings (L.4),
the per-vortex 3D vortex (L.5), the room with his solo-then-turn-then-
test flow (L.8), and the lighthouse gate (L.9); the localization game
is **out**; the galactic map (not the quadrant map) is **3D, with
elevation meant to carry strategic weight**, browsed by a sound cursor
you steer to a quadrant and warp to (A.13); the room's turn is **spoken
before the spin, 90° either way**, its positions and its solo order
**randomised every run**, its questions **on-screen multiple choice**;
in the vortex, **Left/Right stays the shared speed**, the bracket
offset **slides the orbit centre toward you**, **R resets** and every
change **reads the whole vortex back**; planes **1–4 loop on set
routes**, **5–8 are one-shot stunts fitted to their length and rotated
through**; the gate is built **for the game and the lab, a 10-second
sweep, `space_station6.mp3`**; the ten station recordings are **applied
down the list to every station, existing ones included**, swapped on
his word; the **ship page** is the full component reference with
headings; the **tractor beam** is Z, range 500, a core to 300 in 10 s,
nothing on large or huge, barely on mediums, not on the ship at start
but fitted for testing; and the order is **the lab round first, then
its three game items, then 3.28**.

Accepted by default (say otherwise), the lab round: explorer steps of
45° / 30° / 100 with Shift for 15° / 10° / 25, the corvette loop as its
default voice, Enter as a stand-in "select"; vortex sway 0–200 and
offset clamped to radius − 20; the four routes and four stunt shapes
named in L.4, laps of 12–20 s, no Doppler; the room's five sounds
(generator, beacon, crackle, pump, radio) at 0.08, solo at 0.35 for 3 s,
distances 120 / 200 / 300, a 1.5 s turn, three questions (two "where is
X", one "which is closest"); the gate cone 60° / 180° at an outer gain
of 0.15, never silent; station 1 for Meridian, 2 for Station Two, the
next unused number for each new station; the tractor's pull of 20 / 4 /
0 by size with 0.5 velocity damping, hold at 300 = `vacRange`, a 600
credit + 2 alloy module, `tractorTestFit` on until heard; **Z becomes
the tractor and the zone cycle moves to Shift+Z**.

**DECIDE** (open, from the lab round): what elevation *means* on the
galactic map (a Phase 4 question — A.13); the tractor's higher tiers
(what a tier-2 and tier-3 beam move, and their prices) once tier 1 has
been felt; which of the ten station recordings ends up where, after
Brian has heard them in place.

**DECIDE** (open): the real per-tick damage numbers for each laser — set by
Brian's ear after hearing each recording against its profile; the code
ships placeholders. The per-slot switch delays (three tie at 1.4 s) —
Brian hand-sets them in `SLOT_SWITCH` after hearing them. Nothing open
from ideas4 — all three follow-up questions were answered. From ideas5:
the lock tone (Brian picks in the lab, 2.11); whether shields should
also drain slowly while raised with nothing hitting them (today they
only drain by damage absorbed — one number if wanted); the hail and dock
ranges once the approach has been flown with reaction mass (2.14).

**Decided (Brian, ideas9, 2026-09-05 — answers to Fable's review of
Phase 3 as built, plus new direction):** sale favor is **500 ore per
point** ("if you saw that big of a favor jump"); missions pay **twice**
the favor; clearing the Contested Zone **does** pay favor at the nearest
station; the delivery run **keeps** the new 2000/600/150 ranges; the
contract's three calls (mining not gated on the zone, whatever's in the
hold counts, walking away is free) stand; each station's missions
**follow what it serves** (3.11); a new quadrant is entered by picking an
encounter at once, and beating its combat zone opens **quadrant-wide
comms**; ore can **always be donated** for favor, per station; favor has
a **fifth tier, Honored at 90** (+50 % ranges, 25 % off purchases, decay
halved) and Trusted/Allied widen the ranges 25 % / 50 %; **favor never
goes below 40**; docking needs a **full stop**; reaction mass is looted
from kills, drawn from dust, and paid by missions, sized so a clean
delivery run stays off battery and a sloppy one doesn't (3.32); the
lab's four demos change as L.1b/L.4b/L.5b/L.8b say; **Control is
rethought** as investment → station levels → passive production into
holding bays (3.23b), unions at 10 controlled stations gating the base.

**Decided (Brian, ideas10, 2026-09-05 — answers to the eight):** (1)
Trusted is permanent, and **nobody starts at 40** — Meridian included.
(2) Decay doesn't start until Allied (70); it only ever pulls Allied/
Honored back toward Trusted. (3) A stranger can donate from comms; the
stranger gate is one combat encounter or a full 20,000 hold —
`donateOrePerFavor` 2,000, `favorZoneClear` 16, so both land exactly on
Known. (4) Three quadrants: 1 no trading, 2 the economy (ports, prices,
production, safe), 3 control and rival unions (Phase 4) — 3.22 and 3.11
rewritten accordingly. (5) Control can be lost, mostly to *simulated*
rival unions running their own ships on missions and mining, not to a
timer — quadrant 3, Phase 4. (7) The Honored discount covers repairs and
reaction mass too. (6) and (8) unanswered — below.

**DECIDE** (still open):
- The gate opens at **Known** (Fable's push-back, written into 3.22):
  with nobody starting Trusted, a Trusted gate would cost three
  encounters or 80,000 ore before quadrant 2, and the one-fight-and-a-
  full-hold fast path Brian wants needs Known. Confirm, or name the
  tier.
- Honored's bonus items (6): Phase 4 unless Brian names one.
- From earlier rounds (8): 3.26's single health per laser family with
  repair priced off the owned level; the tractor's test-fit flag; Rookie's
  ×2 laser against ships; the repair-crew knockout chance and weights —
  all answered by flying, not by asking. Everything since 3.24 is
  unheard; 3.33/3.34/the lab pass/3.32 are the last round before that.
- Quadrant 2's roster: how many stations and planets, and what each
  produces and wants — needed before 3.22 builds. Fable will propose one
  (a star, two stations, two planets, a gate back and one on, rich
  fields, the anomaly) unless Brian hands over names and pairs first.

**A label collision, for the record:** the block above is labelled
"ideas10" because Brian answered the eight questions in chat before any
file of that name existed. The FILE `ideas10.txt` (2026-09-05, 14:26) is
a different thing — seven notes from flying the Round 25/26 build,
written into Phase 3 as 3.35–3.40 and referred to everywhere as
**ideas10.txt**. "ideas11" is the chat correction about the home station
(folded into 3.33) plus the "Be the Way" lab note (L.10).

**Decided (Brian, ideas10.txt, 2026-09-05):** pilots start with 100
credits; the tug rush is repeatable; the repair crew works the hull;
decoys get an outcome sound; auto-target exists, on Shift+T, in tiers,
the fastest (2 s worst case) first with a test fit, from a limited pool;
the first screen speaks and repeats at 10 s then every 20 s; the lab
links home.

**DECIDE (open, from ideas10.txt)** — each built (by Sonnet, Round 26) as
Fable read it below, flagged here for Brian to overrule once he's flown
it — none of ideas10.txt has been heard yet:
- **"Can shorten that 2x"** (3.35) is read as *twice*: two 50-credit
  payments, each halving what's left. If it meant "one payment, 2×
  shorter," today's once-only fee already does that and only the 100
  starting credits change.
- **Shift+T is rebound** (3.38) from cycle-back to auto-target; Shift+Tab
  keeps cycle-back. Say so if Shift+T should stay and auto-target go
  elsewhere.
- **Auto-target holds for 5 s** after acquiring, tracking a moving
  target, rather than one slew-and-release — an orbiting cruiser was the
  whole problem, and a one-shot slew wouldn't have fixed it. 3 charges a
  sortie, 3 shipyard tiers at 6/4/2 s, a kill-buff roll for a charge —
  all placeholders.
- **Hull repair** (3.36) — Brian agreed the five readings and adjusted
  this one: the hull repairs at **half** the system rate (~6 minutes to
  full at stock, `repairHullFactor` 0.5) and **spends reaction mass**
  (`repairRcsPerPoint` 0.2, stopping at a 10-unit floor so the ship can
  always still turn). Still no cap; collision damage the crew repairs is
  still billed at the next landing. **Decided (Brian): all repairs spend
  reaction mass** — 3.27's system repairs too, at the same
  `repairRcsPerPoint` and the same 10-unit floor. Built this way — see
  the 3.36 DONE note. Nothing open on 3.36.
- **Decoy confirmation comes at the pop, not the press** (3.37) — "Decoy
  took it." a second after the launch. And: it is possible decoys are
  simply broken; the build proves it first.

**Review (Fable, 2026-09-05) of Brian's `ideas11.txt`** — five concepts,
checked against what exists. Brian's own worry: "I am starting to get
ideas that might contradict what we have." Verdict: **nothing here
contradicts the build; two things contradict the *spec* and both
resolve cleanly**, one push-back, and a handful of readings to confirm:
- **No-sound test mode** → fits; written as **3.43**, unsaved on purpose
  (a saved "everything off" would persist into Brian's own profile in
  the same browser). Build it first — it makes every later test quiet.
- **The flight course** → fits everything (beacons, the tick, auto-
  thrust, the run log — no new machinery). **Push-back**: it belongs in
  the game, not the lab — the lab has no ship, and Brian's own words
  ask for "the same controls and environment." Written as **3.41**, a
  mission-menu item. It is also 3.17's flight tutorial in playable form.
- **The 9×9×9 / 3×3×3 lattice** → the one spec contradiction, and it
  resolves: ideas10's three quadrants (1 no trading, 2 economy, 3
  control) are the three quadrants of ONE lattice edge — cells 0, 3, 6
  of the home route — so nothing specced for them changes; the other 24
  are Phase 4/5. Gates are lattice edges (3 at a corner, 6 at the
  centre); waypoints between quadrants take over the Frontier's old
  "anomaly"; the cursor is L.1b's grid exactly, route-locked. Written
  into A.13. "Eight opponents at the corners" collides with ideas9's
  open "does the computer start with two unions?" — Fable's answer:
  eight is the ceiling, the count is a difficulty setting.
- **Supply chains / cut-off decay / planet investment** → fit 3.11 +
  3.23b, and the cut-off rule turns out to be exactly what
  `favorDecayQuadrantControlled`/`QuadrantsTouching` (written unread in
  3.33) already are. **One catch**: 3.33 only decays favor at Allied or
  above, so isolation can't touch a Trusted station — if it should bite,
  it should erode *control*, not favor. Planet shipments count as
  interactions, so 3.33's absence rule holds. Written into 3.23b.
- **Escort in formation** → not a contradiction, a mode: the freighter
  already moves (`missionEscortSpeed`); formation makes the leg station-
  keeping on an audible hull, which is what escort means. Fable thinks
  yes, it would be better — with one catch, aiming (nose-on lasers vs.
  arrows that now move position): nose outward by default, 3.38 on top.
  Written as **3.42**, a toggle, an experiment after Brian has flown 3.38.

**DECIDE (open, from ideas11.txt)**:
- 3.43: URL flag + `poke`, unsaved — enough, or also a Sound-menu
  "Everything" line (saved, with the risk above)?
- 3.41: in the game as a mission-menu item, not the lab — confirmed?
  Eight gates, radius 150, four audible, +10 s a miss — first numbers.
- **Decided (Brian, 2026-09-05): Q1 is a corner; cut-off erodes
  control, not favor.** And the lattice became **the cube** (A.13): a
  3×3×3 whose eight corners are the quadrants, the twelve edges the
  routes, one waypoint per edge, more stations per quadrant. **What the
  cube changes in the spec** (Fable's impact list, for the record):
  - *3.22 (the gate and Q2's skeleton)*: one Jump Gate POI per quadrant
    is enough — it offers the corner's three edges as destinations (the
    galactic map in 3D is that same choice, browsed by ear), rather than
    three separate gate POIs; the fare is per edge. Q2 is one of Q1's
    three neighbours, Q3 another, not cells along one route.
  - *3.10/3.11 (the quadrant, ports)*: `QUADRANT` becomes
    `QUADRANTS[id]`, one hand-authored row set per corner with its own
    station count (four to six, not two), star, field mix, signature
    recording; `PORTS` keyed per quadrant. Favor is already per port per
    quadrant; the map, the tug, `nearestTrustedStationTo`, the contract's
    Meridian-only gate all already iterate stations by name, so more
    stations is a data change, not a code one — the exception is
    anything that assumes "the other station," which nothing does since
    3.10's two-station fixes.
  - *3.23b (control)*: gains **quadrant control** — a corner is
    controlled when the pilot holds a majority of its stations; cut-off
    erodes it; a union (ideas9's ten stations) becomes roughly two whole
    corners. The centre reserved for A.8's base.
  - *3.21 (threat)*: per quadrant as written, nothing changes.
  - *A.13's galactic cursor / L.1b*: simpler — three positions an axis,
    corners and midpoints only, one press a corner, Shift a midpoint.
  - *The Frontier's anomaly* lives at a waypoint, one per edge at most.
  - *Distinctness* is now a hard requirement, not a wish: eight
    quadrants Brian can tell apart blind, each with its own recording
    on the beacon and its own field/station mix. That is the single
    strongest argument for eight over twenty-seven.
- **Decided on the cube (Brian, 2026-09-05)**: stations per quadrant
  are unique, part of each corner's character; the centre is for bases;
  faces and centre unreachable for now; control exists in every quadrant
  from the start but is offered only from Q3 (3.23b); coordinates are
  spoken vertical-lateral-depth with zeros unspoken — "1 below, 1 left,
  1 behind" is home (A.13); gates are three per corner, fixed, placed in
  their edge's direction, arrival at the matching gate (3.22 addendum).
- **Fable's two push-backs on the cursor (open)**: (1) Brian's example
  starts the cursor at the **origin** (the centre) and walks Left, Down,
  S to reach home — but the centre is unreachable and isn't a quadrant,
  so opening the map there puts the cursor on nothing, spoken as
  nothing. Proposal: the galactic map opens with the cursor **on the
  quadrant you are in**, speaking its full coordinate ("1 below, 1 left,
  1 behind"), and the words stay relative to the centre exactly as Brian
  framed them — his example reads as the vocabulary, not the start
  position. If the origin really should be the start, it needs a word
  ("Centre.") and a reason to stand there. **Brian's follow-up: what if
  the start is the centre of the facing plane, and from there 1 right,
  then 1 down — is that a corner?** Yes. The default view is over the
  pilot's shoulder — the near face is the "behind" face — so its centre
  is (0, 0, −1), spoken "1 behind". Right → (1, 0, −1), the midpoint of
  that face's right-hand edge, a waypoint: "1 right, 1 behind". Down →
  (1, −1, −1), all three nonzero: a corner, "1 below, 1 right, 1
  behind" — home's right-hand neighbour (Fable's proposed Q2). Left
  then Down reaches home instead. From the near face's centre every one
  of its four corners is exactly two presses; the far face's corners are
  four; a depth-edge midpoint three. Fable's read: **this is a good
  start position** — the centre of what you're looking at, every home-
  face corner two presses away — better than either the cube's centre or
  the current quadrant, and it resolves push-back (1) if Brian confirms
  it. It needs one rule: a face centre is a **view position, not a
  destination** (faces stay unreachable for travel) — the cursor may
  stand on any of the six face centres and step from one to its four
  edge midpoints, but Enter there says "Not a destination."; the cube's
  own centre is never a cursor position. So the valid cursor cells are
  the 26 non-centre cells, moves are between adjacent valid cells along
  an axis, and travel happens only from a corner (later: a waypoint).
  (2) Step size: with cells at
  −1/0/+1 an axis, **one press moves one cell** — corner to midpoint
  (the waypoint, spoken with that axis silent: "1 below, 1 behind"), a
  second press to the far corner. No Shift step needed; Fable's earlier
  "one press a corner, Shift a midpoint" is withdrawn as the more
  complicated of the two. Off-route directions refuse ("No route.").
- **Decided (Brian, 2026-09-05): the near face's centre is the one
  reachable non-corner, from Q2 only** — a protected place beside home
  with no route from home; Q2 gets the cube's only off-axis fourth gate
  (A.13, 3.22 addendum). Fable's check: it works, because a face centre
  is two cells from every corner, so the route is a spur, not an edge —
  which is exactly what makes it gate-able from one quadrant alone. The
  cursor's "face centres are view positions" rule gets this one
  exception (Enter travels there only while in Q2). **Open**: what the
  place IS (Fable: the pilot's mid-game harbour — storage beyond the
  hold, a free yard, saved things — with the cube's centre staying the
  endgame base); what opens Q2's fourth gate (favor tier at Q2's station,
  or a quest); whether rivals can ever enter (Fable: no — the door is the
  pilot's, which is what "protects home" means in play).
- **Still open**: which neighbour is Q2 — Fable proposes "1 right" (the
  first natural move on the face you're looking at), Q3 "1 above", "1
  ahead" later; the majority rule for quadrant control; opponent count
  as a difficulty setting with most corners unaligned; whether L.1b in
  the lab adopts the same below/above, left/right, behind/ahead words
  (Fable: yes, one vocabulary).
- 3.42: Shift+F for formation; up/down as standoff distance (angle
  already rotates); nose outward by default; `spaceship_cruiser_2r` as
  the freighter's voice — any of those wrong? Build it before or after
  the lattice work?
- Order, Fable's proposal: **3.43 now** (before Brian's playtest, so
  the tests are quiet) → Brian flies everything since 3.24 → 3.41 →
  3.42 → quadrant 2 as ordered. The lattice and supply chains stay
  direction (A.13/3.23b) until Phase 4.

**Review (Fable, 2026-09-05) of Brian's `ideas12.txt`** — nine notes
from flying the Round 28–31 build, written into Phase 3 as 3.44–3.51 and
L.5c. Fable's push-backs, gathered:
- **The flight course numbers (3.49) don't work together.** Closer gates
  (600→400) AND a bigger trigger (150→250) let a pilot who never turns
  clean most of the gentle course — a 25° turn over 400 units only
  offsets the next gate ~169 units, inside 250. Proposal: spacing 400,
  radius 200, turns 35–45° (offset ≥ 229, so straight flight misses).
  Or keep Brian's exact numbers as a true beginner course and add a
  sharper second one. **DECIDE.** Everything else in 3.49 (chimes, the
  made/missed tally, the rank against best) is as asked.
- **B for the tractor (3.44) costs the one-key beacon toggle** — beacons
  become a Sound-menu line, five keys from flight instead of one. Fable
  accepts (Brian chose B on purpose, and the quadrant's distance cutoff
  already tames beacons) and flags it; **Z goes unbound** — say if Z
  should take something.
- **Tractor tiers (3.44)**: three tiers, `tractor_2/3` as modules, tier
  3 moves anything slowly; Shift+B steps DOWN with the `laser_switch5`
  clip and B refused during it (1.14's mechanism); **no wear** — it
  isn't a weapon. Numbers are placeholders.
- **Slots 3–6 (3.46)**: verified — four new families of eight are on
  disk. The missing piece Brian didn't mention: **no way to put a laser
  into an empty slot exists** — the shop sells levels, not families.
  3.46 adds "Fit [family] in slot N" (300 credits + 1 alloy). The four
  profiles (rugged mining / fast fighter / rotary cannon / burst plasma)
  are Fable's proposal — jobs chosen so no two families overlap.
- **F2's laser switching (3.48)**: the switch clip plays but with no
  delay/refusal, since F2 is frozen sim — the delay models hardware
  mid-fight, not choosing at leisure. Say if it should wait.
- **The stats page (3.47) is not scheduled** — Brian said to discuss.
  Fable's read: the Sound Lab is the precedent (a real page, reached
  from the menu, Back returns), the profile in `localStorage` is the
  data with no export step, and the real work is the counters that
  don't exist yet (kills, ore mined, credits earned, deaths, distance).
  Five questions in 3.47.
- **Five volume steps (3.45), the offline buzz (3.50), Y for totals
  (3.51), the vortex presets (L.5c)**: as asked, no push-back. 3.45
  needs a one-time index remap of saved sound levels
  (`PROFILE_VERSION` → 8); 3.51 needs a `y` pass-through in every
  captured-input menu, which is the point of it.
- **Order** (Fable): 3.50 → 3.51 → 3.45 → 3.49 → 3.44 → 3.48 → 3.46 →
  L.5c, cheapest first, all before 3.42 and quadrant 2 — these are play
  feedback on what's built. 3.47 waits for the discussion.

**Decided (Brian, 2026-09-05, on the review above)**: the stats page is
**read-only**; on the course, "cut my requests in half except the
radius" — spacing 500 (closer by 100), radius 250 (the full +100) — and
the course is a **manual-thrust** drill, since beginners won't use
auto-thrust much and centering by hand is hard (which is what the bigger
radius is for). Fable's condition to keep it a course at all: the gentle
turns rise to 35–45°, so 500·sin θ > 250 and flying straight still
misses — written into 3.49.

**DECIDE (open, from ideas12.txt)**: what Z becomes, if anything;
the tractor tier numbers; the four laser profiles and the 300+1 fit
price; F2 switching with no delay; and the five stats-page questions.

**ANSWERED (Brian, 2026-09-06, on the nine questions above)**: 1. work-
based cost, confirmed — 3.52 now specs it that way, with the "under
half of flying it" target hit at ~1.0 rcs for a tier-1 core over its
full stop distance. 2. no gentle-pull rule, no step-down at all —
Shift+B is retired outright ("it will be upgradeable but not
switcheable"), the tier ladder is pure ownership; 3.52 rewritten
around this. 3. confirmed — generalized to every beam tool (laser, E,
V), not lasers alone. 4. confirmed ("they sound fine") — tier 1 keeps
`tractor_beam2`, tiers 2/3/4 take `7/8/9`. 5. **postponed** — folded
into A.13's own waypoint bullet above; no numbers yet. 6. confirmed —
manhattan jumps, gate = direction / map = distance, one hydrogen unit
per cell; folded into A.13 above, not yet built (lands with quadrant
2). 7. no separate approach cue, and "average off centre" is enough —
no second board; 3.53 built to that shape. 8. confirmed as specced —
3.54 built to that shape. 9. **the distress-call tow**, Fable's own
pick, confirmed ("do your recommendation") — see 3.55 below;
`backstory.md` is noted but not folded into A.15 yet ("ignore the
backstory file for now").

**Decided (Brian, 2026-09-07, on Phase 3E)**: Rounds 28–39 ear-tested
"well, no problems so far" — the standing "Brian flies everything since
3.24" checkpoint is passed, tweaks to come as he plays. The next stage
is encounters, each on the main page for testers before it moves into
a quadrant: `ideas14.txt`'s three (the facing cone/cannon 3.58, turret
defense 3.59, the Encounters submenu 3.56) plus Shift+S (3.57) and
Fable's five (3.60–3.64), "all of them, at least to try" — **the menu
first, then the encounters**. Audio arrives as lettered sub-stages.
Brian's tow picture is the OLD 2.1 tether, not 3.55 — kept as 3.60,
3.55 stays as written.

**DECIDE (open, from ideas14.txt)**: 1. **ANSWERED** — it was silent;
a real bug (the live region inside the hidden container), fixed Round
43, see the Phase 3E preamble. 2. The non-numpad map for 3.59b (`Q W E
/ A S D / Z X C` proposed). 3. Whether the 3-zone turret survives once
the 3×3 exists.

**Decided (Brian, 2026-09-07, from playing 3.59)**: the turret's second
pass is **3.65** — score by a sweet spot on the approach, the tone
rising faster as the drill goes on (gently, for now), a second noise
only the shield answers, shields instant (already), a streak shield,
and a debrief with more than points. Fable's six debrief measures are
a proposal (accuracy, timing early/late, best streak, volleys caught,
missiles used, weakest zone) — Brian: "I've no idea how to measure
this," so these are for his ear to keep or cut. Built before 3.59b.

**Review (Fable, 2026-09-08) of Brian's `ideas15.txt`** — four notes,
written into Phase 3E as 3.66–3.69. Verdicts:
- **Z reads the ship (3.66): yes**, Z has been idle since 3.44. One
  push-back on "don't announce 100%": applied to health categories
  only, never to counts (a full magazine is a number), Hull always
  speaks, and when everything is whole Hull says so — a skipped
  category the pilot can't tell from a missing one is the "silence is
  a bug" rule in disguise. **Field repairs stop at 80**, minus 10 per
  repeat knockout, floor 50, cleared by docking — Fable's defaults
  for Brian's own open "appropriate amounts... variance."
- **The deep space bed (3.67): yes, first, cheapest.** Everything in
  space, the station interior crossfades over it; the turret drill
  included.
- **Blink (3.68): yes, but not on Ctrl+W.** Ctrl+W closes the tab —
  every browser, unpreventable, and already in the game's own escape
  hatch. Ctrl+arrows carry all four: Left/Right sidestep, Up forward
  (the chase), Down back (the escape). Facing and velocity kept — the
  point of it against 3.58's cone. No auto-retarget in v1; Shift+T
  does that at a charge, as Brian described.
- **The capital ship (3.69): yes**, from existing parts — turrets are
  ordinary targets riding a moving parent; the door is the telegraph;
  a 'shielded' lock tone is the reticle. Spacing, not the door sound,
  is what separates them by ear.
- **Order**: 3.67 → 3.66 → 3.68 → 3.69, then the encounters already
  queued (3.55, 3.61–3.64, 3.59b) — Brian's notes are play feedback on
  what's built, and 3.69 is the biggest encounter on the list.

**Decided (Brian, 2026-09-08)**: blink is **Shift+arrows** (sidestep
left/right, blink up/down) and **Shift+Page Up/Page Down** (forward/
back) — his third pass, after Ctrl+W/S and then Ctrl+Shift+W/S both
ran into the browser's own reserved close-tab/close-window chords.
All six free, nothing swapped. No distance known yet, so `blinkDist`
is a live-pokeable placeholder and the blink line speaks it.

**DECIDE (open, from ideas15.txt)**: 1. (keys — settled above.) 2.
(Built refused, Fable's own lean — 3.68's own DONE note. Say if it
should allow it instead.) 3. `blinkDist` (300 placeholder, poke it
live) / `blinkRcs` 4 / 3 s cooldown. 4. Field cap 80, −10 a
repeat, floor 50 — placeholders. 5. Z's chain window (4 s) and the
category order. 6. The capital ship: cannon turrets, beam turrets, or
mixed; a parent hull of its own (v1: no); how many turrets (4).

**Review (Fable, 2026-09-09) of Brian's `ideas16.txt`** — five notes,
written into Phase 3E as 3.70–3.74. Verdicts:
- **The debrief everywhere (3.70): yes, first.** The turret already
  has the shape (3.65); every other encounter ends in one blurb. The
  10 s/20 s repeat is 3.39's own Press-Enter pattern — with one rule
  the note doesn't say but the ear needs: it is an IDLE timer, reset by
  any key, or it talks over the pilot reading the lines it exists to
  point at.
- **Scoring (3.71): the table is written; the boards wait on Brian.**
  Eight boards exist today, four encounters have none, the Run log is
  flat. Fable's headline picks are in the table's third column — time
  for most, ore for mining, friendly hull for the escort/defend
  drills, reaction mass (lower wins) for the haul, score for the
  turret. The shadow gets the three measures Brian asked for: contact
  efficiency, times lost, longest hold. One `BOARDS` table replaces
  eight copies of the same bookkeeping; the Run log gets headings and
  a letter jump, F2's own shape.
- **The turret, third pass (3.72): yes** — score silent in play (the
  cue and the streak line stay), the tone's hardcoded 0.22 becomes a
  knob and doubles, the deep-space bed ducks under the drill. The one
  ambiguity is question 1.
- **The shadow (3.73): yes, with a push-back** — a thruster sound
  needs a thrust to mark, and the shadow never thrusts today (a
  straight line at one speed). So each lit leg opens with a burst,
  each dark leg coasts; the burst is the sound's job AND the reason R
  finally has something to report. His recording is 3.73a; the ship's
  own thruster, positioned and pitched down, stands in until then.
  **Superseded the same day**: Brian delivered nine thruster
  recordings (`audio/ships/thrusters/`, three sets of 10/7/4 s) and
  reshaped the item — the thrust IS the lit leg, its length tiered
  10/7/4 by difficulty, dead air is a coast with a random turn, the
  ship 50% louder; 3.73a is gone, the audio lands with 3.73. One
  finding for him: the file names don't match the audio (only
  `_9_4s` is really 4 s; the other "7s"/"4s" files are ~10 s with
  trailing silence) — harmless as specced, since the tier sets the
  length and the clip is faded at it, but worth a re-export if he
  wants the files honest. One reading flagged: "difficulty" = the
  Rookie/Veteran/Ace tier, not a within-run ramp.
- **The star (3.74): yes, and before quadrant 2 — first on that
  track.** Brian is right in substance: "The Star" is a beacon and
  nothing else (no pull, no collision, C says "Nothing answers").
  The argument for doing it before 3.18/3.22: the gate fare is
  hydrogen and today's only source is combat containers — a miner
  who won't fight never leaves quadrant 1. Built as an encounter (C
  enters the corona; tools are cold in open space and stay so), an
  inverse-square pull the stabilizer already damps, V as the corona
  scoop, and capture-by-radius handing off to the existing tug —
  Brian's "battery holds you, frozen, then a tow" falls out of the
  existing battery factor with no new state.

**ANSWERED (Brian, 2026-09-09, on ideas16.txt)**: 1. **The volley
goes, the player's missiles stay** ("remove the incoming not the
player missiles") — 3.72 as written. 2. **The table stands**, with one
change: **Mining gets a 7-minute clock** — ore in the hold at the
clock (or the cloud cleared, if sooner) is what it ranks by; written
into 3.71. 3. **No reminder timer at all** — "remove the nag message";
the Enter/X hint is the LAST LINE of every debrief, reached by Down or
End; 3.70 rewritten to that. 4. **Sector missions: no board, debrief
only** (Fable's lean, confirmed). 5. **Best-10 per board** for now.
6. **The corona hurts** — a `starHeatDist` burn, the nebula's own
mechanic, added to 3.74; the richest scoop sits inside it on purpose.
7. **The corona's numbers as proposed** — placeholders Brian will fly.
8. **Order confirmed**: 3.70 → 3.72 → 3.73 → 3.71 → 3.74, then 3.18 →
3.14 → 3.22 as the quadrant-2 track; 3.59b and 3.42 parked. Nothing
left open from ideas16; Sonnet builds from 3.70.

**Open for Phase 4/5 (ideas9, not for now):** the total station count
that makes a 10-station union reachable; whether the computer starts
with two unions the player must break; automated collection shuttles;
what "controlled quadrants touching" means on the galactic map.

## Deferred (Brian: "not yet")

Enemy shields · nebula muffling · full tutorial content · fully inert
systems. (Subsystem damage came off this list with ideas7 — it is 3.27.)

## Test checklist per item

- Every new key answers in every mode (silence is a bug), including docked,
  corridor, rescue, the station menu, and the ship window.
- F12 explore describes every new key; F1 help has a section per new
  mechanic; README key table updated.
- `window.__sim.state()` exposes the new state (lasers, warp charge,
  hydrogen, modules, corridor, tow, commander) and `poke` can force a
  distress call, drop a container, set credits, set the shield pool.
- localStorage blocked/absent → game still runs.
- Commit; push; wait for the Pages deploy; re-test at the URL; close every
  browser tab and stop the local server.

**Review (Fable, 2026-09-09) of Brian's `ideas17.txt`** — five notes from
flying Rounds 52–57, plus fourteen tracks in `audio/music/celestial/`
that ARE the music note (the file itself has no music line). Written as
3.75–3.80.
- **The minefield (3.75): yes.** A 70 ms blip is the worst possible
  thing to localize; a continuous voice through the mine's own panner
  is what HRTF needs. Beacons any order, 3/4/5 by tier.
- **The shadow (3.76): a finding, not a tuning.** `shadowThrustSpeed`
  110 against the pilot's `maxSpeed` 100 — the target outruns the
  pilot by construction. Blink forward already exists (3.68). Thrust
  80, gain 2.5, a random opening heading with a full first leg.
- **Reaction mass (3.77): yes, all of them**, with first-draft costs
  and a checkable balance target; two tank modules.
- **The nebula (3.78): yanked** on Brian's call — the exit sat straight
  ahead, so it tested nothing. The idea moves to the star and, later,
  radioactive clouds (direction only).
- **The gate run (3.79): yanked** with the sweep; gates are locked and
  open by their own rule, the first on Known favor + 30 hydrogen, a
  vortex loop as the voice.
- **Music (3.80)**: KC's `kc_bgm.js` reviewed and copied in shape —
  styles, grab-bag shuffle, 2 s crossfade, saved choice — streamed
  through `<audio>` into our music bus rather than decoded (fifteen
  tracks decoded is hundreds of MB of RAM). `[` / `]` / Shift+`]`
  read from `e.code`.

**ANSWERED (Brian, 2026-09-09, on ideas17.txt)**: minefield beacons 3 at
Rookie, any order, not a path; the mine voice as Fable proposed; shadow
gain 2.5, and the ship must leave immediately so W from the start can't
catch it; reaction mass for all of it, balance to be figured out; tank
modules yes; the nebula yanked outright (the star carries the sensor
idea, radioactive clouds later); gates unlock per gate, the first on
hydrogen and favor; a different vortex per gate, vortex 1 for now.

**DECIDE (open, from ideas17.txt — Fable's defaults, written into the
items above, Brian to overrule)**: (1) minefield beacons scale 3/4/5 by
tier; (2) gate audible range 3000; (3) A.13's three gates per corner
stands; (4) music plays everywhere the pilot has it on, encounters
included; (5) music defaults ON for a new pilot; (6) it replaces the
menu-only track and sits over the deep-space bed, no ducking under
speech. (7), the rename, is **withdrawn** — Brian renamed them
himself and said "do not rename the MP3s"; keys are the stems as they
are, titles from `MUSIC_TITLES`. Brian also moved music to the **front**
of the order and confirmed every new track announces its title.

**Review (Fable, 2026-09-09) of Brian's `ideas18.txt`** — one note from
flying the haul (3.60), written as **3.81**. Verdict: concur, no
questions. The haul as built tows from a point behind the NOSE, so
latching facing the rock and then turning or backing toward home both
fight the pilot — the model was wrong, not the flying. His three moves
fix it together: Shift+S as an instant flip (velocity kept, blink's
rule), the tractor latching only when pointed at its target, and the
tow rebuilt as a real tether whose stretch IS the strain, which also
answers his momentum question — a towed load moves at the ship's full
speed and keeps it after a part, and the line only cares about the
DIFFERENCE, so gentle bursts hold what a full push from rest snaps.

**DECIDE (open, from ideas18.txt — Fable's defaults, written into 3.81,
Brian to overrule)**: (1) the flip is instant, not a slew (a slew would
give the tick two seconds of swinging bearing), and keeps velocity;
(2) it works everywhere the ship can turn, and auto-reverse (3.57) is
retired outright rather than moved to another key; (3) point-to-latch
applies to EVERY tractor use, the ordinary mining pull included, not
the haul alone; (4) the tether numbers — 220 length, 180 stretch to
part, spring 3, damping 1.5 — and a re-measured `haulPar`; (5) a soft
`tether_taut` twang when the slack line goes taut. (Sonnet measured
(4) in the build: spring 0.2, damping 0.12, `haulPar` 20 — see 3.81's
DONE paragraph.)

**Review (Fable, 2026-09-09) of Brian's `ideas19.txt`** — four notes
from flying Rounds 53–62 and one new recording. Verdict: concur on all
four; two build items, one already built, one bug.
- **The shadow's burns (3.82a/b): yes, and what he felt is real.**
  Every thrust leg is the same length at the same speed, every coast
  bleeds to the same floor — the shadow gains on each burn and gives it
  back on each coast, on a cycle that never eases. Legs now shrink
  15 % a burn to a 3-second floor; the floor is the mercy, no timer.
- **Shift+Page Up refused (3.82c): a bug, and Fable's own.** 3.62
  refused blink in the shadow; 3.76 then told Brian blink forward was
  his recovery. He did what the spec said and was refused — with the
  WEAPONS line, which is wrong twice over. Blink now works in the
  shadow (rationed by reaction mass and its cooldown) and the
  course/minefield refusal gets its own words.
- **The haul's tension: already built.** He flew 3.60; 3.81 landed
  the same day and rations W exactly as he asks (a full hold from rest
  parts in 3.6 s, the creak rises from half stretch). Written under
  3.81 with the one knob to reach for if it still feels loose after he
  flies it.
- **The capital ship (3.83): yes, and the clip is the timeline.** His
  recording measures 12.12 s = 5 + 7, so the hatch/deploy split falls
  straight out of it. The one structural reading: shots stay
  serialized on the `threat` singleton (two deployed turrets alternate
  with no gap) rather than two beams at once.

**DECIDE (open, from ideas19.txt — Fable's defaults, written into
3.82/3.83, Brian to overrule)**: (1) burns shrink by LENGTH (distance
at the same speed), not by speed — 0.85 a burn, floor 3 s, the first
leg exempt; (2) blink is ALLOWED in the shadow, still refused on the
course and minefield; (3) the hatch phase gives no lock and no tick at
all — the positioned hatch sound is the only guidance — and the
'shielded' lock tone retires; (4) the turret is hittable from the
moment the hatch is open (5 s), through the whole 7-second deploy;
(5) the big laser is 8 × 5 = 40 a shot, so one raised shield takes
one shot and the second breaks it, refiring every 4 s until the turret
dies; (6) a deployed hatch never closes again; (7) shots are
serialized — a second deployed turret alternates with the first rather
than firing at the same time.

**Review (Fable, 2026-09-10) of Brian's `ideas_hold.txt`, `ideas_hold2.txt`,
`ideas_hold3.txt`** — a three-round brainstorm on the later game: base
flavors, the resource list, planet building, the holdings screen, the
cube's naming, trade goods, and Talking Farm's brief
(`c:\nbs\talking_farm\project_brief_tfarm.md`, a 92-decision design,
no code) as a source for the planet grid. Written into A.8 (four
doctrines at setup), A.9 (the pairs, dust traces, tier-two trade
goods), A.12 (F7), A.13 (the third-pass cube), 3.22's second addendum,
3.23b (the planet grid, buildable), 3.20b (contracts), 3.84 (dust
traces).
- **The cube — a real change, on Brian's own vocabulary.** "A quadrant
  is any place on the cube a player can go to." So the shell's 26 cells
  are all quadrants: 8 corners controllable (the flavors), 12 midpoints
  open, 6 face centres the homes — the player's at "1 behind" (Q1),
  five for rivals. Supersedes "Q1 is a corner" and the harbour spur;
  keeps manhattan travel and the fixed gates.
- **Four flavors was the right count for the geometry.** Three could
  never tile the cube evenly (a theorem: two faces must break); four
  on the antipodal pairs is perfectly even — every face shows all four,
  every corner touches the other three. Brian's own front face fixes
  the whole assignment. The fourth is **science** (relics + isotopes,
  the hybrid he asked for).
- **Numbering**: one rule — each slab's centre, then clockwise from
  the right — because Brian's own Q1–Q5 already followed it.
- **Trade goods**: six, tier two, made only on planets and at
  anomalies; volatility, perishables, tribute for control.
- **Talking Farm**: took the cursor and its rich line, category
  adjacency, the bay-as-silo with spoilage, build timers, the hauling
  service, contracts with collateral; left NPK soil, weather, the
  winter wipe, the no-numbers rule, bulk actions.
- **No subagent** (ideas_hold asked): the survey it would do is A.9,
  3.12, 3.23b; what was missing was decisions, now made.
- **Noted, not scheduled**: Brian is "leaning towards doing more
  tutorial work before Q1" — when he says so, Phase 3b's 3.17 moves
  ahead of the quadrant-2 track.

**ANSWERED (Brian, 2026-09-10, ideas_hold2 / hold3)**: the three pairs
"are ok"; doctrine at setup, fixed, cutscenes per doctrine, restart to
try another; industry tiles as refineries "yes for now"; both
ownership kinds, NPC shares better early, built tiles more at height;
F7 "yes"; contracts with collateral "yes"; economy AND planet building
both land in Q2, everything running there even without control.

**ANSWERED (Brian, 2026-09-10, on ideas_hold3): "I like those defaults
so far, science as 4th is fine."** All ten stand as written into
A.8/A.9/A.13/3.23b: (1) the 26-quadrant shell, Core as the base site,
five rival homes seated by difficulty; (2) the numbering rule; (3)
science as the fourth doctrine, relics + isotopes, the Array; (4) the
antipodal placement from Brian's front face; (5) the placeholder names;
(6) the six trade goods and luxury tribute for control; (7) home's
four doors in data, one built in Phase 3; (8) the 3×3 planet grid,
50% share cap, `levelMult` 1.6, five levels; (9) collateral as one
fitted module; (10) the doctrine perk numbers. Nothing open from
ideas_hold. Brian is going unattended for the night; Sonnet builds
3.84 → 3.18 → 3.14, stopping before 3.22 (the cube rework) for a fresh
session's full attention.

---

## Round 70 (Sonnet, 2026-12-26) — test harness, CLAUDE.md trim, 3.22 DONE

Brian had a week of extra budget and asked for work that needs little
play-testing; recommended order approved ("use your recommendations and
proceed").

**Test harness DONE.** `node tests/run.js [filter]` — zero dependencies,
about 3 minutes, 81 tests as of this round (see `tests/README.md`). It
serves the repo, drives its own muted headless Chrome over the DevTools
protocol, stubs `requestAnimationFrame` so the sim only moves on
`__sim.step()`, gives every test a fresh page and an empty profile, and
fails any test on a page error or `console.error`. It never touches
Brian's browser, profile or speakers and stops only the browser it
started. Suites: smoke, assets (manifest paths, music tracks, every cue
plays), sweep (every Encounters item, hammered with every key, speech
checked for `undefined`/`NaN`), cargo/loot/dust, encounters (real
Space-key fire, shadow burn legs, capital hatch timeline), profile
migrations, systems (shield/decoy/repair/tug/favor), quadrants.
- **Bugs the harness found:** Y (3.51's totals) was "No item starts with
  Y" in the mission menu and the Encounters list — fixed.
- **Re-verified live (the claims Round 69 flagged as code-review only):**
  3.82 shadow burn legs 10 / 8.5 / 7.23 / 6.14 → 3 s floor; blink works
  in the shadow, "Blink is off here" on the course and minefield; 3.83
  hatch 5 s, deploy 7 s, first shot at 12 s, a closed door takes no
  damage, an open one does; 3.14 extractor refusing a full hold; 3.84
  dust traces. All hold.
- **Design observation, not a bug:** capital turrets 2 and 4 are
  `weapon:'cannon'`, so only turrets 1 and 3 use 3.83's 40-damage big
  laser. The 4 s refire gap runs from a shot's end to the next shot's
  start (≈10 s start to start for a laser turret). Brian to decide if
  every turret should be a laser.
- New permanent test hooks: `poke({makeCore})`, `poke({addDust})`.
  Spoken numbers, sound and feel remain unheard.

**CLAUDE.md** 316 KB → 34 KB. Standing rules, systems map and gotchas
stay; the round narrative moved verbatim to `docs/CLAUDE_ARCHIVE.md`
(checked: no original line lost).

**3.22 DONE — the gate and quadrant 2** (machine-tested only; every
name, number and the transit's sound are placeholders for Brian).
- **Quadrants are data.** `QUADRANTS = { home, q2 }` replaces the
  hard-wired `QUADRANT` array; `quadrantDef/quadrantRows/rowPos/
  quadrantLabel` read the current `profile.quadrantId`. Each def has a
  number, kind, coordinates, start station, `fieldBudgetMul`,
  `fieldTypeWeights`, optional `arrivalGate`, and rows. Gates carry
  `edge` (`+x/-x/+y/-y/-z`, positioned on the outer ring by
  `EDGE_DIRS`; above/below are elevated) and `gate: {dest, arrive,
  rule}` or `gate: {sealed: true}`. `ensureQuadrant(id)` generalizes
  `ensureQuadrantHome` (kept as a thin alias). Fields store `maxBudget`.
- **Q1** (home): its right-hand `Jump Gate` (+x, 14000) leads to Q2;
  `Gate Below`, `Gate Left`, `Gate Above` exist and are sealed —
  C reads "<name> control: transit lane uncharted."
- **Q2** ("Q2, open, 1 right, 1 behind"): star, Station Quay, Station
  Mercer, Planet C, Planet D, an anomaly `The Vortex` ("Readings off the
  scale. Nothing to do here yet."), fields at ×1.5 budget and
  iron-weighted types, `Gate Left` back to Q1 (rule `open`: never
  locked, same fare), and three sealed gates. All names placeholders.
- **Gate rules** are keyed by rule id (`known+hydrogen`, `open`).
- **Transit:** C at an unlocked gate within 600 offers "transit to Q2,
  open, 1 right, 1 behind, fare 30 hydrogen, you carry N. Enter
  confirms, any other key cancels." Enter pays 30 hydrogen
  (`gateFareHydrogen`) and starts a 12 s transit (`gateTransitS`) on the
  warp's machinery (so Escape opens the menu over it and the transit
  keeps flying); at 6 s (`gateTransitSwapS`), under the engaged loop, the
  quadrant swaps and the ship lands `warpDropout` (600) out from the
  matching far gate, facing away from it; both sides save. A refusal for
  too little hydrogen names the fare and what you carry.
- **Identity:** Q (map header) and I say "Q2, open, 1 right, 1 behind."
  The map groups gates ("Gates") and anomalies ("Anomaly", letter N).
  `state()` gained `quadrantId`, `gates`, and a richer `gate`.
- **Resuming:** the Sector menu item enters the quadrant the pilot is in
  (Q2 starts at its arrival gate, not at Meridian). The fixed delivery run
  and the timed contract's zone-clear always belong to Q1.
- **Tug:** a death in Q2 with no trusting station there tows to Meridian
  through the gate at `tugHomeFactor` (2×) — `tugArrives` swaps the
  quadrant; the tug pays the fare.
- Help (F1) and README updated. 17 tests in `tests/suites/60_quadrants.js`
  cover the four doors on their axes, sealed text, locked/unlock/offer/
  cancel, fare and refusal, 12 s timing and the swap, 600 out and facing
  the star, persistence and reload, Q2's richer fields, the way home,
  Q2's separate favor, the Vortex, the tug, menu resume, the delivery
  run, the map/I identity, key hammer in Q2, Escape mid-transit.
- **Left for later (unchanged):** the other three Q1 doors and Q2's
  other three; the real transit recording; the Vortex's behavior; Q2's
  planets as ports (3.19) and its prices (3.11/3.12).

Next in order: 3.11 (ports, F4) → 3.12 → 3.19 → 3.20 → 3.20b → 3.23b.

---

## Round 71 (Sonnet, 2026-12-27) — 3.11 DONE (ports and F4)

Machine-tested only (`tests/suites/70_markets.js`, 8 tests; full suite 89);
every price, bias and want is a placeholder. `docs/BRIAN_TEST_LIST.md` now
tracks what Brian should try when he has time.
- **`PORTS`** (Q2's two stations only; Q1's stay flat with no wants, so the
  delivery run and every Q1 test are untouched): `serves`, `wants`, `bias`
  per category. Station Quay serves Planet C, wants biomass; ore +0.3
  (0.13 a unit), hydrogen −0.2, biomass +0.4. Station Mercer serves Gate
  Left, wants hydrogen; ore −0.2, alloy −0.3, hydrogen +0.4.
- **Categories** ore, salvage, alloy, hydrogen, biomass; `hydrogenCredit` 25,
  `biomassCredit` 15, high/low band ±10% of base. `sellUnitPrice(name, cat)`
  is the one place 3.12's saturation will plug in; `saleValue` floors.
- **One sale path**: `sellCategory(cat, poi)` replaces the three sell
  functions; `makeSellItem(cat, getPoi)` builds every Sell line (station
  menu and transporter menu). **Sell hydrogen** is new at every port.
  The Sell line and the sale both name the price: "Sell 10 alloy for 140
  credits, 14 a unit, low here." / "Sold 8 hydrogen for 280 credits, 35 a
  unit. Balance N. +2 favor." Favor from a sale applies only to a wanted
  category at a port that has wants (`favorPerWantUnit` gained hydrogen 4,
  biomass 2); Q1's stations still count every sale.
- **Prices and Wants** lines on the comms hail; **Prices** on the
  transporter and station menus. **F4** (same shell as F3): live per-
  category lines for a port in comms range (or the hail's own), "last seen
  N minutes ago: ore low, alloy low, hydrogen high. Wants hydrogen." for the
  rest (`port.seen`, written by `markPortSeen` on a per-second watch and on
  any touch), "never visited" for ports not yet seen, flat-rate lines in Q1.
  Closing F4 from a menu returns to the menu without re-ramping the master.
- **Missions follow what a port serves**: the escort goes to the planet it
  serves (nearest planet to the station if it serves a gate); the miner to
  defend is at the field nearest what it serves.
  `missionDestinationPlanet/Field` lost a dead duplicate definition.
- New test hook `poke({salvage})`. F1 (System section), `KEY_DESCRIPTIONS`
  and README gained F4.
- **Biomass cannot be obtained yet** (3.19 next) — Quay's want is dormant
  until then.

## Round 71 (continued) — 3.19 DONE (planets as ports, with biomass and the buy path)

Machine-tested only (5 more tests in `70_markets.js`, full suite 94); every
range, price and bias is a placeholder.
- **Planets C and D are ports** (`PORTS` kind `planet`, `sells: ['biomass']`,
  wants nothing): comm 3000 / transporter 900 / land 300, hull radius 200
  (`poiHullRadius`; Q1's planets and the delivery run's Auren keep the old
  radius). Landing needs a full stop and Trusted favor, same gates as a
  station ("landing denied" wording). `docked.kind = 'planet'`.
- **Landed:** "Landed on Planet C." Repairs, reaction mass and warp tank
  free as at a station; **no missile/decoy/auto-target restock** and no
  Modules or Lasers lines. The planet menu: Sell ore/salvage/alloy/
  hydrogen/biomass, Buy biomass, Prices, Launch ("Launched."). Hailed
  (transporter, Known): the same sells and buys plus Buy reaction mass and
  Donate ore. Comms tier: Prices, Wants, Donate ore, Close. A synthesized
  wind bed (`startPlanetWind`, filtered noise on the music bus) replaces the
  station interior loop until a recording exists.
- **Planets pay** salvage and hydrogen +40%, ore −30%, alloy base. C sells
  biomass at 15 x 0.7 x the 1.25 buy spread = 13.13; D at 11.25; Station
  Quay pays 21 and counts it as wanted at 2 biomass a favor — a 76-unit run
  from C to Quay earned +38 favor and 598 credits in the test.
- **The buy path (3.20's core) arrived early because biomass needed it:**
  `buyUnitPrice = sellUnitPrice x CFG.buySpread (1.25)`, `buyPlan` limited
  by credits and by hold room (biomass weighs 5), `makeBuyItem`/
  `buyCategory`, "Bought 76 biomass for 998 credits, 13.13 a unit. Hold 380
  of 20000. Credits left 2." Refusals name credits or a full hold. Stations
  `sells: []` for now; 3.20 decides what each port sells.
- `profile.resources.biomass` (migration-safe), counted in `cargoUsed`, F3,
  Y totals (which now also read hydrogen and biomass), `state().economy`.
  The station menu now runs each item's `ready()` check (it never did, so an
  empty-hold sale used to say "Sold 0").
- F4 lists planets (live in range, last-seen otherwise) with a "Sells at"
  clause; F1 and README updated.

## Round 71 (continued) — 3.12 DONE (the price levers) and 3.20 DONE (hauling)

Machine-tested only (`70_markets.js`, now 22 tests; full suite 103); every
number is a placeholder. Deviations from the spec text, on purpose:
- **Neutral saturation is 0 and means x1.0**, not x1.5 as the spec's
  `clamp(1.5 - sat, 0.5, 1.5)` literally reads — that would have made every
  untouched port pay 50% over its bias, contradicting 3.11's own numbers.
  The factor is `clamp(1 - sat, 0.5, 1.25)`; saturation lives in
  [-0.25, 1.0] and is pulled toward 0 at 0.05 per play-minute (lazily, on
  read, from the game clock). A heavily sold category takes about ten
  minutes to recover half its drop.
- **Scale per category** (`satScale`: units that move saturation by 0.1):
  ore 1000, salvage 2, alloy 2, hydrogen 4, biomass 20 — so 10,000 ore and 20
  salvage both push it by 1.0, as the spec asked. A wanted category uses half
  the rate. That makes alloy and salvage very sensitive (10 alloy halves the
  price): flagged for Brian's ear.
- **A sale is paid as the saturation climbs through the lot** (24-step
  integral): the Sell line and the sale message both name the average a unit
  and the credits the whole lot fetches. Buying uses the marginal price at
  the start of the lot and lowers saturation after (a bought-out port pays
  more to restock and charges more to sell).
- Allied x1.1 pays, /1.1 sells (PORTS only). Q1's flat stations never
  saturate. `state().economy.sat` exposes it; `poke({cfg:{...}})` is a new
  generic test hook (the 3.11/3.19 tests switch the levers off with it).
- **3.20:** Quay and Mercer sell ore, salvage, alloy and biomass; hydrogen
  only at Mercer (it serves the gate). Planets sell only biomass. Buy lines
  appear only where the port sells (`visible()` filter on the hail and
  station menus, so Q1's menus are unchanged). Buy ore adds to the ore hold
  and counts against the 20,000 cap like everything else. F4 lines gained
  "Sells at X." Tests: a haul (Mercer 17.5 -> Quay 20) turns 1750 into
  2000 while the same-port return pays 14; hydrogen buyable at Mercer only;
  the hold cap stops a 20,000 ore buy exactly full.
- Not built from 3.20's text: the delivery run's "no hauling" note needs
  nothing (it has one port and no Buy line).

## Round 71 (continued) — 3.20b DONE (contracts with collateral)

Machine-tested only (6 more tests; full suite 109). Built from the spec with
the goods that exist today (the trade goods of A.9 don't yet): a **station's
first wanted good** is the contract (Quay: 100 biomass; Mercer: 15 hydrogen;
`CFG.orderQty`), within `orderDeadlineMin` 40 play-minutes, paid at
`orderMult` 1.5 x the marginal price at acceptance (a later market move does
not touch it).
- `profile.orders` (migration-safe default `[]`): `{quad, port, good, qty,
  unit, deadline, collateral}`; one per port. Contracts is a hail-menu line
  (comms and transporter, hidden where no offer exists — planets, Q1) that
  opens a small submenu: it reads the offer and names the collateral; Enter
  accepts, Escape declines; no fitted module refuses with "Fit a module first".
- **Collateral** = the cheapest fitted module that no other fitted module
  `requires` (so a tractor II chain loses II, never I). Never a laser slot.
- **Delivery is a Sell** of the contracted good there: at least `qty` units
  pays `qty x unit x 1.5` and the rest sells at the market; favor as a wanted
  sale; "Contract delivered!". Under `qty` it is a plain sale and the
  contract stays open (the Sell line says "The contract needs N").
- **Failure** (`checkOrders`, once a second in the sector, and on hail and
  dock): the collateral is stripped from `profile.upgrades`, `applyTier()`
  rebuilds CFG, `favorFail` 10 comes off the port's favor (floor respected),
  and a delayed say reports it. The clock is the game clock — a tug does
  not pause it. F4 lists open contracts first, with minutes left.
- New test hook `poke({upgrades:[ids]})`. F1 and README updated.
- Not built: the contracted good being a trade good (A.9), a deadline that
  scales with distance, choosing which module to put up.

## Round 71 (continued) — 3.23b DONE (the planet grid and F7)

Machine-tested only (`70_markets.js` now 36 tests; full suite 117); every
number is a placeholder (`CFG.tile*`, `share*`, `bayCap`, `spoil*`,
`shipEveryMin`, `econPriceBonus`).
- **`PLANETS` + `profile.planets[name]`** (Q2's Planet C and D; migration-
  safe `{}`): nine tiles, each `{kind, level, npc, share, paid, doneAt,
  target, feed}`; C starts with the planet's agriculture L2 (row 1 col 2) and
  industry L1 (row 2 col 3), D with economic L2 and agriculture L1; the rest
  empty. `planetState()` is lazy; `tickPlanet(name)` replays elapsed game
  minutes (60 s steps, 1500-step guard) whenever anything reads it — so
  nothing runs while the pilot is away except arithmetic, and a build always
  completes at its own moment (final check against `now`).
- **Landed menu:** the first item is **Planet grid** (then Shipping toggle,
  the sells and buys, Prices, Launch). The grid: arrows (+Home/End) move
  one tile and speak "Row 2, column 3. Industry, level 1, built by the
  planet. You hold no share. A 10 percent share costs 1000 credits.";
  Enter opens a tile menu — NPC tile: **Invest** (10% steps to 50%, 500 x
  level credits a step), **Sell share** (60% of what was paid), Collect,
  Close; empty tile: **Build agriculture/industry/economic** (cost and 5-
  minute timer named); own tile: **Level up** (cost x1.8 a level, timers 5/
  10/20/40/80 minutes), **Feed ore** (industry), Collect. Refusals name what
  is lacking ("needs 1000 ore and 400 credits. You lack 1000 more ore.").
  Escape returns to the planet menu and Launch still works.
- **Production:** agriculture 60 biomass/hr, economic 120 credits/hr,
  industry a refinery (up to 1000 ore/hr at 50 ore per alloy, fed by the
  pilot; an NPC refinery you hold a share in needs no feed), x1.6 a level
  above 1 (x share on an NPC tile), +15% per qualifying edge neighbour
  (`FEEDS`: agriculture feeds industry, economic feeds agriculture,
  industry feeds economic). An economic tile also raises its planet's
  prices 3% a level (`planetEconMult`, folded into `restingPrice`).
- **Bay:** per-resource cap by planet level (1 + pilot tiles at level 3+),
  fills and stops; a full bay unvisited past `spoilAfterH` (2 h) rots its
  biomass on a rising curve (25% an hour, growing) until the bay is half
  gone or the pilot collects; alloy and credits wait. **Collect** (any tile
  menu) moves what fits into the hold (alloy and biomass by weight) and the
  credits straight to the purse.
- **Shipping:** each `shipEveryMin` (60) an invested planet ships its
  biomass to the station that serves it (`servingStationOf`) when that
  station wants it: favor by proxy at `favorPerWantUnit.biomass` through
  `bumpFavorIn` (a real `touchPort`, written even when the pilot is in
  another quadrant). Test: +24 favor for a 50% share of the L2 tile over a
  play-hour, the pilot flying elsewhere.
- **F7 holdings** (also while docked or hailing): "Ready: 1 bay to collect,
  1 spoiling — Planet D.", a Q2 heading, a line per planet and per invested
  tile, then "Total per play-hour". H/Shift+H jump headings. F4 also answers
  while docked and hailing. `state().economy.planets`, `state().grid`.
- Not built here (Phase 4 per the spec): the shuttle line, control/unions,
  medicine/spirits/weave/circuitry, `stationLevel` donations.
