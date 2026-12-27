# Regression harness

Zero dependencies: Node 22+ and an installed Chrome or Edge. No `npm install`.

```powershell
node tests/run.js              # everything (about 2.5 minutes)
node tests/run.js sweep        # only tests whose file or name contains "sweep"
node tests/run.js "capital ("  # quote anything with spaces
```

What it does: serves the repo on a random local port, starts headless Chrome
(`--mute-audio`, its own temp profile), and drives each test in a **fresh page
with an empty profile**, over the DevTools protocol. It never touches the
real browser, the real profile, or the speakers, and it stops only the browser
it started.

## Why the sim is deterministic here

`requestAnimationFrame` is stubbed out before the game loads, so the simulation
moves **only** when a test calls `page.step(seconds)` (which is `__sim.step`).
The old browser-pane tests kept double-advancing (rAF running on top of manual
steps); that cannot happen here. Real-time things — the menu's 600 ms confirm
beat, beam ticks, the tug's `setTimeout`s — still run on the real clock, so a
test that needs one uses `page.wait(ms)`.

## Writing a test

Files in `tests/suites/*.js` export an array of `{ name, fn(t), seed?, noBoot? }`.

- `t.page` — `key(name, {shift})`, `step(s)`, `wait(ms)`, `state()`, `poke({...})`,
  `said()` / `lastSaid()` / `clearSaid()`, `startEncounter('Label')`, `eval(js)`.
- `t.ok / t.eq / t.near / t.fail` record failures without stopping the test.
- `seed` is a profile object written to localStorage before boot; `noBoot`
  leaves the Press-Enter page untouched.
- Every test also fails on any uncaught page error or `console.error`.

**Keys.** `key('Space')` dispatches `code:'Space'` with an EMPTY `key`, the way
`keyName()` expects. Dispatching `key:'Space'` is silently refused by the game —
that trap invalidated a lot of earlier "live-fire" claims.

**Adding an encounter** to the game makes `10_sweep.js` fail on purpose until it
is listed there: the sweep starts every encounter, presses every key, and fails
on any `undefined` / `NaN` / `[object` / six-decimal number in speech.

## Suites

| File | Covers |
|---|---|
| `00_smoke` | Press-Enter page speaks and is exposed; menus, F1/F2/F3, Y read clean |
| `01_assets` | every manifest/preload/music path served; every cue plays |
| `10_sweep` | every encounter + sector + delivery run: starts, flies, answers every key |
| `20_cargo_loot_dust` | cargo limit, loot containers, dust traces, extractor |
| `30_encounters` | live laser fire, shadow burn decay, blink rules, capital hatch timing |
| `40_profile` | migrations from old saves, newer-save safety, corrupt save |
| `50_systems` | reaction-mass costs, repair crew and caps, flip, tug, favor floor |

Test-only hooks in `index.html` that exist for this harness: `poke({makeCore,
addDust, spawnLoot, selectByName, ...})`, `state()`, `step()`.
