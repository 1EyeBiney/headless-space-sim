# CLAUDE.md — The Silence (working name: Headless Space Sim)

## What this is

**Named "The Silence" on 2026-09-08** (Brian; the page title, heading,
begin line, aria-label, README, and the sound lab all say so — the repo,
the Pages URL, and `hss_profile` keep the working name). Brian's
audio-only ("headless" = no visuals) space sim, played entirely through
3D positional audio (Web Audio `PannerNode`, HRTF — the browser's OpenAL) and
NVDA speech. Started 2026-09-01 as an HRTF tech demo; grew into a game with
three connected states plus a timed delivery run. Brian is blind; every design
decision serves ear-first play. Long-range vision: sectors with POI, combat +
mining + economy (trade at stations), quadrant/system/universe maps as it
expands.

## Files

- `index.html` — the game itself (one IIFE, section banners CONFIG→STATE→MATH→
  SPEECH→AUDIO→TARGETING→WEAPONS (laser, missiles, enemy evasion, enemy fire,
  shields, debris, rocks)→RADAR→SECTOR (map, warp, call, delivery run)→INPUT→
  LOOP→SHELL). AUDIO now holds only simulation-driven sound (ship/rock/beacon
  voices, the beam, the lock tick, thrusters) — the generic engine and the
  discrete-cue registry moved out as of Round 12; see "Audio architecture"
  below. Runs from GitHub Pages or the local static server — NOT from a
  double-clicked `file://` page any more (Brian dropped that on 2026-09-04,
  SPEC 2.19; recorded audio is fetched, and `file://` can't fetch). Needs
  `audio_assets.js`, `audio_engine.js`, `audio_cues.js` loaded before it,
  in that order.
- `audio_assets.js` — as of SPEC 2.19, a ~3 KB MANIFEST (was a 3.8 MB
  base64 sound bank before): `window.AUDIO_MANIFEST = { key:
  'audio/path.mp3' }`, one line per recording, plus `window.AUDIO_PRELOAD`
  (today the same 37 keys the old bank embedded) — fetched on demand by
  `SIM.audio.load(key)`; the recordings under `audio/` are now the served
  assets and must be committed for Pages to have them.
- `audio_engine.js` / `audio_cues.js` — see "Audio architecture" below.
- (There is no longer a single-file `space_sim_demo.html`: Brian dropped it
  on 2026-09-04 now that the Pages URL is the share link. Do not regenerate
  or restore it.)
- `soundlab.html` (SPEC 2.11) — a standalone auditioning page, NOT part of
  the game or linked from it: loads `audio_assets.js`/`audio_engine.js`/
  `audio_cues.js` unmodified behind a small inline `CFG`/`clamp` shim
  (index.html's closure normally supplies these to the other two files;
  here a minimal object stands in), then lists every `SIM.cues` entry
  (generated from `categories()`/`list()`), a handful of raw-primitive
  presets, every recording IN `AUDIO_MANIFEST` (a button per key, loads
  on click if the background preload hasn't landed it yet), and every
  recording under `audio/` that has NO manifest key yet, as plain
  `<audio controls>` (paths with spaces `encodeURI`'d). Native HTML
  buttons/audio elements, not the game's custom key-trap shell — Tab and
  Enter/Space already work. Test at the local server (`soundlab.html`,
  not `index.html`). As of ideas6 (Round 16) it also hosts the **vortex
  orbit demo**: eight looping HRTF panners orbiting the listener
  (`VORTEX_ORBITS`, `vortexStart/Stop/Frame`), arrow keys in a focused
  `role=application` box for shared height (Up/Down) and a shared speed
  multiplier (Left/Right), Escape stops — Brian's testbed for what the
  HRTF layer can do with moving sources, the seed of a future 3D space.
  **As of Round 21 (Phase 3L) it's the HRTF laboratory** — the vortex
  demo gained per-vortex sway/height/offset (see the "Phase 3L" bullet
  below), and four new demos joined it: the Position Explorer (L.1,
  fixed-step polar navigation with compass-word readback), the flyby
  (L.4, Brian's propeller-plane clips on routes and stunts), the
  spatial room (L.8, a solo-then-turn-then-multiple-choice localization
  test), and the lighthouse gate (L.9, a directional cone). **Round 26
  (ideas11) added L.10, "Be the Way"**: four of Brian's new voice/song
  clips, each on its own independent (not shared/grouped, unlike L.5's
  vortex) HRTF orbit, firing in a staggered sequence rather than all at
  once — see the "Be the Way" bullet further down. **Round 36 turned
  L.1's own sibling, the grid cursor (L.1b, Round 25), into L.1c** —
  the actual decided galactic-map cube (A.13), not a free-roaming grid
  any more; see the "Round 36" bullet further down for the full shape.
  Shared
  helpers (`labPolarToPos`, `labNormAz`, `labDescribeAz`/`labDescribeEl`,
  `LAB_NAMES8`, `labShuffle`, `labResetListener`) sit above all of them;
  `window.__lab` (`tick(ms)`/`state()`) is this page's test hook, the
  same role `__sim.step()`/`__sim.state()` play for the game — needed
  because this pane's own `requestAnimationFrame` proved unreliable in
  isolation for one-shot timed demos, so every timed demo here runs on
  an explicit millisecond accumulator rather than diffing
  `performance.now()` directly. **Round 28 (SPEC 3.40, ideas10.txt)
  linked it back to the game** — Brian had no way back except the
  browser's own Back button. Three plain `<a href="index.html">Back to
  the game</a>` links: on the start gate (before the Start audio button
  in DOM/tab order, so a screen-reader user can leave without ever
  starting audio), first in Quick Navigation, and once more at the very
  bottom of the page. No custom key handling needed. Confirmed via
  `read_page` that the start-gate link precedes the Start button in tab
  order, and that clicking it lands on the mission menu.
- (F2, the ship status screen, SPEC 2.13 — same browsable shell as the run
  log, listing hull/shields/warp/cargo/missiles/chaff, one line per laser
  slot with its family matchup in words, fitted modules, and total mass;
  works from any live mission or the mission menu. **Grown into the full
  component reference by SPEC 3.29 (Round 21)** — one heading per system,
  H/Shift+H and a cycling first-letter jump, every number read live; see
  the "Round 21 also built SPEC 3.29" bullet near the end of this file
  for the full shape.)
- `README.md` — player-facing intro for the GitHub share (keys, delivery run).
- `audio/` — Brian's recordings, organized by category as of Round 12's
  housekeeping pass. As of SPEC 2.19 these ARE the runtime assets
  (`AUDIO_MANIFEST` points at them by path), fetched over the wire, so
  every served file has to be committed and a move means a manifest edit
  — 2.19's own commit staged `audio/` explicitly (never `git add -A`,
  since two subfolders were untracked and `audio/missiles/` had pending
  deletions from Brian's reorganization). ~25 MB on disk:
  `audio/mining/` = 3 asteroid loops + 3 asteroid explosions, WAV masters
  with served MP3 siblings (all 6 in the manifest), plus (Round 34,
  Brian's own new batch) 6 `asteroid_core1-6` (2 per rock type — 1/2
  Ice, 3/4 Iron marked `_iron`, 5/6 Stone, matching ROCK_TYPES' order)
  swapped in when a rock collapses to its core (`swapRockCoreVoice`),
  and 6 `asteroid_large_crumble1-6` for a 'large' rock's own stage
  blast (`explosion_rock`'s `opts.size === 'large'` branch) — all 12
  in the manifest; `audio/ships/` = 18
  ship loops (interceptor ×6, corvette ×7, cruiser ×5; only 5 in the
  manifest so far — one per roster class) plus 6 more `spaceship_drone_
  1r-6r` (Round 34, Brian's own batch — Drone previously borrowed
  `ship_corvette_1`; now `ship_drone_1` is its own dedicated manifest
  key, wired into both roster sites) plus `repair_crew.wav` (Round
  20, SPEC 3.27's damage-control voice, WAV master with a served MP3
  sibling, manifest key `repair_crew`) plus `audio/ships/warp/` = 18
  warp recordings for SPEC 1.17 (`warp_start1-6`, `warp_finish1-6` at
  4.0 s each, `warp_engaged1r-6r` loops at 1.5 s, all stereo 48 kHz;
  engine 1's three clips in the manifest, the other five stay on disk
  until a second drive exists — see "Sector" above) plus
  `audio/ships/thrusters/` = 9 `ship_thruster_N_{10s,7s,4s}` (Brian,
  2026-09-09, for SPEC 3.73's shadow — set one, files 1–3, are the
  ones to wire as `shadow_thruster_10/7/4`; sets two and three stay on
  disk; NOTE the name suffixes don't match the real lengths, see 3.73);
  `audio/weapons/
  missiles/` = the one manifest missile-firing mp3, `audio/weapons/lasers/`
  = 48 lasers (Mining ×8, Rapid-pulse ×8, all 48 in the manifest — the
  four newest families, Rugged mining/Fast fighter/Rotary cannon/Burst
  plasma ×8 each, wired in as of SPEC 3.46, real lengths 7.0s/5.0s/7.0s/
  5.0s per ffprobe, refitting each family's tick count/spacing to match),
  `audio/weapons/tractor_beams/` = 8 hums (Round 34, Brian's own batch,
  numbered 2-9, no 1) — `tractor_beam2` is the one wired in (manifest
  key `tractor_beam`, replacing `tractorStartHum`'s old synthesized
  90Hz tone for every tier), the other 7 stay on disk, auditionable in
  `soundlab.html`
  plus 6 `laser_switch1-6` switch clips (2.02–2.67 s, WAV
  masters with served MP3 siblings, all 6 in the manifest — the per-slot
  switch delay is timed off their original lengths); `audio/demo/`
  = `propeller_plane1–8.mp3` (Brian, 2026-09-05, for the lab's flyby
  L.4 — 1–3 are 5 s, 4 is 8 s,
  5–8 are 12 s, all stereo 48k; in the manifest as of Round 21, lab-only,
  excluded from `AUDIO_PRELOAD`) plus, as of Round 26 (ideas11),
  `be_the_way1.mp3`/`be_the_truth1.mp3`/`be_the_light.mp3` (short voice/
  song clips, a few seconds each) and three `outro_*` clips (13s/18s/
  full-song — only the full-song ending is in the manifest so far, as
  `way_outro`, a placeholder pick) for L.10's "Be the Way" demo; all four
  wired-in keys share a `way_` prefix (`way_the_way`/`way_the_truth`/
  `way_the_light`/`way_outro`), lab-only, excluded from `AUDIO_PRELOAD`
  same as the flyby set (`audio/demo/"be the way vortex demo1.txt"` is
  Brian's own note describing what to build — kept untracked like every
  other ideas file, not duplicated into this file); and `audio/stations/` =
  `space_station1–10.mp3` (same day, for 3.31's recorded station
  beacons and L.9's gate — number 6 is the gate by Brian's pick; all
  ten in the manifest as of Round 21 and DO preload, real station voices
  now, not lab-only) plus (Round 34, Brian's own batch, deliberately left
  UNWIRED) 7 pulsar1-8 (no 4) and 7 space_loop1-8 (no 2), staged ahead
  of a nebula/pulsar environmental feature that doesn't exist yet —
  audio/stations/"sound description for nebulae.txt" is Brian's own
  ElevenLabs prompt set (10 nebula-type descriptions, #1 "normal," #3/5/
  8/10 as danger variants) for whenever that gets designed; his own
  call (asked directly) was to leave these alone until then;
  `audio/Explosions/`
  = 8 `system_explosion1-8` (still unintegrated hull-breach candidates,
  no manifest key yet — unrelated to the batch below) plus (Round 35,
  Brian's own new batch) 25 `ship_<size>_explode<N>` across four size
  tiers — capital ×6, large ×8, medium ×5 (no 5), small
  ×6 — all 25 wired into the manifest and into `explosion_kill`
  (`audio_cues.js`), which now picks from the tier matching the
  destroyed ship's own name (`shipExplosionSize()`, index.html) instead
  of the old pure-synthesis noise-and-thump, which survives only as the
  fallback for an undecoded tier. `soundlab.html` is the up-to-date
  "what's connected" checker — trust it over this paragraph for the
  current count. `audio/z.old/` (Backups/Media/peaks, REAPER scratch)
  is gitignored.
- `.claude/launch.json` — a static-file server config (`npx serve`, port
  8934) for `preview_start`, same convention as `ag`'s and `kc`'s own
  `.claude/launch.json`. Needed now that the game is split across four
  script files: a `file://` page (and this session's browser-preview tool,
  which renders local files as an opaque `data:` snapshot) can't resolve
  relative `<script src>` tags, read `localStorage`, or fetch audio, so
  testing needs a real origin. Test at `http://localhost:8934` during
  development; the Pages URL is the release reference (see Working
  agreements). There is no double-click build any more (SPEC 2.19).
- Git repo, public on GitHub: https://github.com/1EyeBiney/headless-space-sim
  Served live via GitHub Pages at
  https://1eyebiney.github.io/headless-space-sim/ — this URL is the
  reference build; `?run=delivery` skips the menu into the timed run.
  The plan: `SPEC.md` (Part A direction, Part B build order, Part C
  decisions) — superseded PHASE_PLAN.md and Brian's ideas2 notes on 2026-09-04.
  (The original build's plan: `~\.claude\plans\you-said-do-not-functional-hammock.md`.)

## Audio architecture (Round 12)

Brian's direction: pull the audio code out of the single file before it grows
further, following the multi-file namespace convention from his other
projects (`KC.audio`/`KC.bgm`, `BASE.audio`) — a shared `window.SIM` object,
one namespace per concern. Researched `ag` (`golf_audio_bank.js`'s
categorized `{id, name, source, recipe, args}` registry + `playGolfSound()`
dispatcher — the direct model for this), `kc` (a cautionary tale: two
parallel switch/case registries with numeric IDs assigned reactively per
feature, no plan behind the numbers — avoided on purpose), `afish` (full
event-bus decoupling — architecturally the purest, but too big a structural
change for this project's current size), `baseball`/`abible` (function-per-
cue over shared primitives, no registry). All three of Brian's testers
(`.soundtester v2.0.html` here, `ag`'s `.golf_soundbank_tester`, `afish`'s
`afish_synth_tester.html`) confirmed the same workflow: audition candidate
sounds in a standalone page, port winners into the game by name later.

**The load-bearing design call**: Brian said almost every cue now playing
will be replaced by "engineered stuff" UNLESS it's coupled to gameplay
mechanics still in flux. That's the actual split point:
- `audio_engine.js` (`SIM.audio`) — the generic Web Audio layer: ctx/bus/
  asset-bank state, `audioStart`/`assetsReady`, plus (SPEC 2.19)
  `load`/`preload`/`ready`/`playMusic`/`stopMusic` over `fetch` — the old
  `decodeAssets`, which read base64 out of `audio_assets.js`, is gone,
  plus (SPEC 3.80) `SIM.music`, a sibling namespace in the same file for
  the background music player — see the "The background music player"
  bullet under Sector for its own shape,
  `ramp`,
  `makePanner`/`movePanner`/`worldOut`, and the primitives `sfxTone`/
  `sfxNoise`/`sfxChord`/`sfxArpeggio`/`blip`/`playAsset`/`noiseBurst` — plus
  two additions this round, `sfxEcho` and `sfxSweep`, ported faithfully from
  `.soundtester v2.0.html`'s `playEcho`/`playSweep` since the cue registry
  needed that vocabulary and this project didn't have it yet. Knows nothing
  about gameplay.
- `audio_cues.js` (`SIM.cues`) — the discrete, one-shot "moment" registry:
  explosions, chimes, clicks, warnings. Categorized entries, each either
  `{recipe, args}` (dispatched through a small `playRecipe()` switch —
  `args` is an OBJECT matching the primitive's own param names, not a
  positional array like `ag`'s, since this project's primitives are already
  object-shaped) or `{fn}` for composite/multi-step sounds (explosions,
  the victory fanfare, the disrepair ratchet). `SIM.cues.play(id, opts)` is
  the one dispatcher gameplay calls; `opts` overrides `args` by name (e.g.
  `{dur: secs}` for shield_raise/warp_charge/laser_overheat, whose duration
  tracks a live, tier-varied CFG value rather than a fixed number). 22 cues
  migrated this round — every discrete moment that existed in index.html
  before Round 12 (see git log for the full list). A `source` field per
  entry (`'v11-extraction'` for all of these) mirrors `ag`'s provenance
  tracking; new entries ported from a future sound-lab tester should use a
  `source` naming where they came from, same idea.
- Deliberately NOT migrated: anything simulation-driven — engine/rock/
  beacon voices (`buildVoice`/`buildRockVoice`/`buildPoiVoice`), the laser
  beam's live pitch tracking, the lock tick, missile/enemy flight hum,
  thrusters/stabilizers, the shield hum. These track a number that changes
  every frame; no registry entry helps there, and they stay in index.html
  next to the state they read. Swapping their underlying waveform for a
  recorded loop later (the way ship engines already pitch a recorded MP3
  via `shipAsset.rate`) is a different, smaller change than what the cue
  registry solves.
- New recorded assets Brian is auditioning do NOT get cue-registry entries
  until they're wired to a moment in the game. Before 2.19 they also
  weren't in `audio_assets.js` at all; after 2.19, connecting a recording
  is one manifest line (`key: 'audio/path.mp3'`) plus whatever plays it —
  the sound lab (`soundlab.html`) lists every manifest key and, separately,
  the on-disk files that don't have one yet, so it doubles as the "what's
  connected" checker.

**The multi-file gotcha that bit this refactor once already**: `index.html`'s
main script is one IIFE (`(function(){'use strict'; ...})();`), so
everything it declares — `CFG`, `clamp`, all of `TARGETING`/`WEAPONS`/etc —
is PRIVATE to that closure. The instant code moved into a separate top-level
script file, `audio_engine.js`/`audio_cues.js` referencing bare `CFG` or
`clamp` threw `ReferenceError` (only caught by testing at a real origin,
since the closure itself still parses fine standalone). Fixed by exposing
`window.CFG = CFG;` and `window.clamp = clamp;` right after their
declarations in the main script — `CFG` is mutated in place by `applyTier()`,
never reassigned, so the external reference stays live. Any FUTURE code
pulled out of the main IIFE into its own file needs the same check: grep the
new file for bare identifiers and confirm each one is either self-contained,
a real JS/DOM global, or explicitly exposed via `window.X = X` from the
closure that owns it.

## Systems at a glance

The long per-system narrative (every round, every bug, every test) lives in
`docs/CLAUDE_ARCHIVE.md` — search it by SPEC number or function name. The
authoritative per-item DONE paragraphs are in SPEC.md. This is the map.

- **Shell and menus** — `MENU_ITEMS`; the Encounters sublist `ENCOUNTER_ITEMS`
  (3.56, `menuSub`, remembered `encounterIdx`); Escape over a live mission opens
  the same menu with an APPENDED Resume item (1.18 — never prepend, indexes
  would shift); Sound menu with a Music submenu (3.45/3.80); F1 help, F2 ship
  page (per-slot laser switching, 3.29/3.48), F3 resources, F12 explore, Y
  totals (3.51 — answers in every menu), Z system-status cycle (3.66).
- **Profile** — `hss_profile` in localStorage, `PROFILE_VERSION` 15. Every
  read/write is try/catch-guarded. Migrations run in `loadProfile()` and MUST
  test the raw saved JSON, never the already-defaulted `profile` (see gotchas).
  Run boards: one `BOARDS`/`BOARD_ORDER` table + `recordRun(kind, entry)`
  (3.71); `profile.boards[kind]`.
- **Difficulty** — `TIERS` Rookie/Veteran/Ace; `CFG_DEFAULTS` is frozen, `CFG`
  is rebuilt by `applyTier()` (+ owned modules via `moduleCfgOverlay()`), so any
  help string that interpolates a tier-varying CFG value must be a function.
- **Quadrant and warp** — `QUADRANT` (six fixed rows today), `ringPos()`
  computes positions from `profile.clock`; moving zone + typed asteroid fields
  in `profile.quadrants.home`; warp takes 8.5–11 s and plays three recorded
  phases (1.17/2.10); the delivery run (`demo`) and the timed contract
  (`contract`, 3.28) are overlays on the sector. **The 26-cell cube (3.22) is
  specced, not built.**
- **Stations** — three ranges (comm / transporter / dock) gated by per-port
  favor (`decayedFavor` is pure; `touchPort` commits; `writeFavor` clamps to the
  floor; home station Meridian starts at 40 and can never fall below);
  full stop to dock (`dockMaxSpeed` 2); hail menu, station menu, modules,
  lasers shop; gates are locked by rule id in `GATE_RULES` (3.79/3.22).
  **Q2 has a market (Round 71):** `PORTS` (prices by bias, wants, serves,
  sells), one sale path `sellCategory`/`buyCategory`, saturation levers
  (`satNow`/`addSat`, sale integrated over the lot), planets as ports (land at
  Trusted, no armory), contracts with module collateral (`profile.orders`),
  the planet grid and holding bay (`PLANETS`, `profile.planets`, `tickPlanet`
  replays elapsed game time lazily), F4 prices, F7 holdings. Q1's two stations
  stay flat. Control/unions (Phase 4), the shuttle line, trade goods: specced.
- **Combat** — roster with recorded engine loops; at Rookie ships are passive
  until hit (`provoke`); enemy lasers/missiles/cannons with a facing cone
  (3.58); shield damage pool with disrepair; decoys; semi-active missiles; kill
  buffs; loot containers (3.18); salvage/RCS per kill; tug on death (2.16/3.35);
  auto-target (3.38); blink (3.68); flip (3.81). Reaction mass pays for shields,
  missiles, decoys, auto-target, blink, repairs — and all refuse on battery
  (`rcsGateRefuse`, 3.77).
- **Lasers** — six slots, six families (`LASER_FAMILIES`), levels are earned and
  worn (3.26), burst is fire-and-forget, per-slot switch clips (1.14).
- **Ship systems** — `shipSystems`/`systemCaps`; a landed missile can knock one
  system offline; the repair crew (`updateRepairCrew`) works the worst one,
  then the hull, spending reaction mass; field repairs stop at an 80 cap that
  drops 10 per repeat knockout (floor 50); docking restores everything.
- **Mining and hold** — three rock types, hidden per-stage hp, cores by `E`,
  dust by `V`, dust traces of hydrogen/alloy (3.84), tractor tiers by module
  (3.52, point to latch 3.81), weighted cargo limit 20,000 (3.14).
- **Encounters (Phase 3E)** — flight course, minefield, shadow, escort/defend
  drills, turret defense, the haul, capital ship — all started from the
  Encounters list, all ending in the shared debrief (3.70). `10_sweep.js`
  fails until a new encounter is added to its list. Station-offered missions
  (escort/defend/contract/distress tow) layer on `mission`/`contract`/
  `distress`. The star is an encounter via `C` at the star (3.74).
  Removed on purpose: nebula transit (3.78), gate run (3.79).
- **Music and ambience** — `SIM.music` background player (3.80; `[` `]`
  Shift+`]` read from `e.code`), deep-space bed under every mode (3.67),
  station interior loop while docked.
- **Audio** — see "Audio architecture" above: `SIM.audio` engine, `SIM.cues`
  registry, manifest-fetched recordings, simulation-driven voices in index.html.

## Rules and gotchas that cost real time (read before changing code)

1. **One `say()` per event.** `say()` writes an aria-live div; two calls in one
   synchronous tick collapse and only the last is heard. Build one combined
   string, or separate with a real `setTimeout`. (SPEC 2.15)
2. **Migrations check the raw saved JSON**, not the merged `profile`:
   `defaultProfile()` pre-fills every field, so "was it missing?" is always
   "no". And a migration iterates a **frozen** list, never a live data table
   (3.26, 3.45, 3.46, 3.71 each bit this).
3. **Spoken resources are raw.** `salvage/alloy/hydrogen` are read out without
   rounding, so they must stay integers (private accumulators flush whole
   units — 3.84). Hull and anything computed is `Math.round`ed at the say site.
4. **Key names.** `keyName()` reads `e.key` first. Space is `code:'Space'`
   with an EMPTY key; Shift+digit, `[`/`]` are read from `e.code` (a real
   Shift+1 sends `!`). Ctrl+W/T/N and friends are the browser's.
5. **Split files.** Anything moved out of index.html's IIFE needs
   `window.X = X` from the closure; grep the new file for bare identifiers.
6. **A new mode/encounter checklist:** roster dispatch in BOTH `newGame()` and
   `startMission()`; its state object set AFTER `newGame()` (its `clearMission()`
   nulls it); reset in `clearMission()`; an explicit branch in the Enter-retry
   handler (without it the retry speaks the combat intro — the 3.62 bug);
   `shipDestroyed`/`openLossDebrief`; `onKeyDown` gating (weapons cold? blink?);
   an F1 heading; an Encounters item; a `10_sweep.js` entry; README.
7. **Retiring a feature** means grepping every reference, including dead
   `mode !== 'x'` terms inside exclusion arrays (3.78 found several).
8. **Beam tools tick on `setTimeout`**, not on `__sim.step()`; a beam test needs
   real waiting. Anything driven by `simTick` is step-able.
9. **`setTargetAtTime`, not `ramp()`,** for any audio param that can be
   re-targeted mid-flight. Never start a new ramp from `param.value`.
10. **Vocabulary collisions in cues:** `opts.size` means rock size to
    `explosion_rock` and ship size to `explosion_kill`; never forward `opts`
    wholesale between them.
11. **A distance check on "did it move"** — verify movement relative to the thing
    it should be leaving, not just that `pos` changed (the undock-yaw bug).
12. **Test-only hooks** (`poke`, `state`, `step`, `makeCore`, `addDust`,
    `spawnLoot`, `selectByName`, `turretDoor`…) are permanent and harmless; add a
    field to `state()` whenever a new mechanic needs one to be testable.

## Key map (left-hand doctrine — right hand stays on arrows)

Arrows yaw/pitch · W thrust / S brake (Shift+W toggles
auto-thrust — `autoThrust` reads as a held W inside `simTick` via an
effective-keys object `k`; any W or S press, Shift+W, a warp jump,
docking, or `clearMission` ends it; the Shift chords are checked in
`onKeyDown` BEFORE the `HELD` branch, since Shift+W arrives as `lname`
'w') · 1-6 select laser slot (a switch takes 1.4–3.2 s by slot, SPEC 1.14) · Space fires
selected laser (fire-and-forget, cannot be stopped) · F missile · D decoy (spoofs the incoming missile, SPEC 1.8; "chaff" in the code, "decoy" to the player as of ideas6) · G shields
· Tab cycle targets (Shift+Tab cycles back; **SPEC 3.38 rebound Shift+T
away from cycle-back to auto-target — see the Combat section**) · T report selected
target (lock onset also speaks distance) · Shift+T auto-target (SPEC
3.38: the stabilizers aim the ship at the selected target for you,
never fires, limited pool, not standard gear) · R range to target with
closing/opening (Shift+R = the radar sweep) · E extractor · V vacuum · B
tractor beam (mining, SPEC 3.30; tiered and moved here from Z, SPEC 3.44
— "B for beam") · Shift+B steps the selected tier down, wrapping to the
top · Z unbound ("Z does nothing here") · Shift+Z zone size · Q map ·
H warp · C call · I
status (adds hull, missiles, laser slot, shields, laser heat, demo clock +
objective) · `[` music on/off · `]` next track, Shift+`]` previous (SPEC
3.80 — read via `e.code` BracketLeft/BracketRight, never `e.key`, since a
real Shift+`]` sends `}`; live everywhere onKeyDown reaches, checked right
after the describeMode branch and before every overlay's own capture) ·
X leave · F1 help · F12 explore · Escape opens the mission
menu (SPEC 1.18 — see below; no separate pause any more). Shift+S is
the flip (SPEC 3.81, ideas18.txt — `flipKey()`, retiring 3.57's own
auto-reverse: an instant 180-degree turn, velocity untouched). Menu: arrows +
Enter (first letters D/S/E/H jump, S cycles Sector, then Sound, then
Sound Lab; **as of SPEC 3.56 the five drills — Combat training, Mining,
Flight course, Escort drill, Defend drill — live under one
`Encounters` item (`ENCOUNTER_ITEMS`, opened with Right/Enter, closed
with Left/Escape, its own remembered cursor `encounterIdx`, `menuSub`
non-null while open, handled by `menuSubKey`); every new Phase 3E
encounter is appended to `ENCOUNTER_ITEMS`, never to `MENU_ITEMS`**);
Left/Right on the Difficulty line cycles Rookie/Veteran/Ace in place. Beacons (on/off/target only) live in the
Sound menu as of SPEC 3.45, not on a direct key any more.

## Accessibility architecture (non-negotiable)

- Shell ported from `C:\nbs\accessible_football`: role=application,
  Press-Enter-to-Begin gesture (AudioContext), focusin recapture, ONE
  capture-phase keydown, BROWSER_KEYS escape hatch (F5/F6/F11, Ctrl+R/F/W/T),
  lowercase single chars (Caps Lock = NVDA modifier), `keyName()` e.code
  fallback, "silence is a bug" (every key answers).
- **The Press-Enter screen itself speaks now (Round 28, SPEC 3.39,
  ideas10.txt)**: it used to be genuinely silent until Enter — `say()`
  works fine before the gesture (an aria-live div, no AudioContext
  needed), it just never got called. `init()` now speaks
  "Headless Space Sim. Press Enter to begin. Wear headphones." the
  instant `liveEl` is assigned, then repeats it once at
  `CFG.beginRemindFirstMs` (10s) and every `CFG.beginRemindEveryMs`
  (20s) after via a `setTimeout`+`setInterval` pair, both cleared at the
  top of `initBtn`'s own click handler. The repeat rides `say()`'s
  existing hair-space trick for free. Machine-tested: the line is
  spoken at load and unchanged (no hair space) through 2.8s; a genuine
  ~10.4s real wait showed the repeat had landed; clicking Enter and
  waiting 22 more real seconds confirmed both timers are fully dead.
  Zero console errors. **Brian heard NONE of it (2026-09-07) — a real
  bug, fixed Round 43 (Fable)**: `#announce` sat inside `<div id="game"
  hidden>`, and a `display:none` subtree is not in the accessibility
  tree, so every `say()` before Enter wrote text NVDA could never see.
  The live region now lives on the body beside the button. A second
  hole: `<body role="application">` puts NVDA in focus mode from the
  first frame, so a Down arrow before Enter reached `onKeyDown` and died
  on `if (!running) return;` — now any pre-Enter key other than Enter/
  Space/Tab re-speaks `BEGIN_LINE` (hoisted to module scope). **Testing
  rule from this**: a live region must be tested for EXPOSURE, not just
  for text — `read_page` (the accessibility tree) before the gesture,
  never `textContent` alone. Round 28's test passed because it checked
  the wrong thing.
- Speech = single aria-live assertive div (`say()`), hair-space trick for
  repeats. NOT speechSynthesis. All visuals aria-hidden. Ship's own hull is
  always "Your hull N" so it never collides with a target's "Hull N percent".
- Help (F1) and map (Q) are virtual pop-ups: arrows read line by line,
  H/Shift+H jump help headings, Escape closes, sim freezes + audio ducks.
- World audio = HRTF panners (enemy lock chirps, enemy beam, enemy missile,
  evade burner all positioned at the enemy); cockpit instruments (tick,
  tools, thrusters, shield hum/splash, hull thud, overheat hiss) = stereo UI
  bus, deliberately separate. Front/back cue = lowpass muffle. Elevation cue
  = tick pitch + spoken bearings.
- Thrusters sound from the jet doing the work (opposite the motion); W/S were
  SWAPPED at Brian's request — he may revisit after listening. Stabilizers:
  audible auto-braking puffs while coasting; silence = stopped.
- SFX layer = Bunker Audio Laboratory primitives upgraded with an `out` param
  for 3D routing; `playAsset()` for recorded one-shots.

## Working agreements

- **Test with the harness first:** `node tests/run.js` (about 2.5 minutes, no
  install — see `tests/README.md`). It serves the repo, drives its own muted
  headless Chrome over the DevTools protocol, stubs `requestAnimationFrame` so
  the sim moves only on `__sim.step()`, and gives every test a fresh page and
  empty profile. It never touches Brian's browser, profile, or speakers, and it
  stops only the browser it started. New mechanics get a test in the matching
  `tests/suites/` file in the same round; a new encounter must be added to
  `10_sweep.js`. A real bug a test finds gets fixed and the test stays.
- **Then, for anything audio-visual or feel-based, say plainly that it is
  machine-tested only** — Brian's ear is the tiebreaker on every sound and
  every tuning number, and most numbers are placeholders until he has flown
  them. Report every file change explicitly.
- Manual browser-pane checks (rarely needed now): `preview_start` with the
  `"static"` config (`http://localhost:8934`) — a `file://` or `data:` page can't
  load the split scripts, read localStorage, or fetch audio. The pane strips
  query strings from local URLs, so use `poke({mute:true, beacons:'off'})` after
  boot. Always close every tab and stop the server afterwards; leftover audio
  fights Brian's screen reader. An unattended pane is hidden and Chrome
  throttles `setTimeout` chains — the harness avoids all of that.
- **Silent by default:** pages the harness opens are muted; for any other
  testing use `?mute=1` (SPEC 3.43) plus beacons off — both live and unsaved.
- The release reference is the Pages URL
  (https://1eyebiney.github.io/headless-space-sim/); wait ~60–90 s after a push
  (`gh run list`) before checking it. There is no `file://` build (SPEC 2.19).
- All tuning numbers live in `CFG` and the data tables — tune there, not inline.
- Keep help text, `KEY_DESCRIPTIONS`, and README in sync with mechanics; hidden
  mining thresholds must never leak into speech; every key answers ("silence is
  a bug").
- Stage files explicitly (never `git add -A`: `ideas*.txt`, `backstory.md`,
  `z.old/`, `audio/quadrant/desktop.ini` and several recordings stay
  untracked). Commit and push after every round; Brian asked for no demo file.
- Nothing past what Brian has explicitly asked for starts without his word.

## Where we are (2026-12-26)

Phases 1, 2 and 3E are built. **Round 70 built the test harness and 3.22**
(the gate and quadrant 2: `QUADRANTS` data, edge gates, a 12 s hydrogen-fare
transit, Q2 with its own fields/ports, tug home through the gate). Phase 3's
quadrant-2 track is built: 3.11 (ports, F4), 3.19 (planets as ports,
biomass), 3.12 (price levers), 3.20 (hauling), 3.20b (contracts with
collateral), 3.23b (the planet grid + F7) — all Q2-only, all in index.html's
ports/market/grid sections, all covered by `tests/suites/70_markets.js`. Parked: 3.59b, 3.42, 3.47, and the Phase 3b
tutorials (3.17, which Brian leans toward doing before Q1). The 26-cell cube
beyond Q1/Q2 (A.13) stays specced.

**Brian has not flown anything since Round 39.** Every round from 40 to 71 is
machine-tested only (`docs/BRIAN_TEST_LIST.md` is what he should try, newest
first); the harness (117 tests) backs that up, but sound, pacing,
and every number are unheard.

Design direction already decided (SPEC.md Part A/C): the 3×3×3 cube — 26 shell
cells are quadrants (8 controllable corners, 12 open edge midpoints, 6 face
centres as homes; Q1 is the player's, Q2 the economy quadrant, Q3 the first
military corner); four doctrines (military/industry/economy/science); trade
goods; the planet grid and F7 holdings; manhattan-distance jumps at one
hydrogen per cell.

Round history, Round 10–69, is in `docs/CLAUDE_ARCHIVE.md`; Round 70 is at
the end of SPEC.md.
