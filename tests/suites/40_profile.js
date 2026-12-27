'use strict';
// Profile persistence and migration: seeded old saves must load intact and
// come out at the current version; a save from a NEWER build must never be
// downgraded or have unknown fields dropped. (Brian's own tester profile is
// the thing these protect.)
const CURRENT = 15;

async function savedProfile(p) { return JSON.parse(await p.eval('localStorage.getItem("hss_profile")')); }
// Anything that calls saveProfile(): change the difficulty line once.
async function forceSave(p) { await p.key('ArrowDown'); await p.key('ArrowDown'); await p.key('ArrowDown'); await p.key('ArrowDown'); await p.key('ArrowRight'); await p.wait(100); }

module.exports = [
    { name: 'a fresh profile is the current version with an empty board per encounter', fn: async function (t) {
        const s = await t.page.state();
        t.eq(s.economy.version, CURRENT, 'version');
        const keys = Object.keys(s.boards).sort().join(',');
        t.eq(keys, ['capital', 'combat', 'contract', 'course', 'defend', 'escort', 'haul', 'minefield', 'mining', 'runs', 'shadow', 'turret'].join(','), 'boards');
        t.ok(!('nebula' in s.boards) && !('gaterun' in s.boards), 'the removed encounters have no board');
    } },

    { name: 'v14 save carrying a nebula board and a gate-run array drops both and keeps the rest', seed: {
        version: 14, credits: 777, boards: { course: [{ seconds: 61, tier: 0 }], nebula: [{ seconds: 40, tier: 0 }] },
        gateRunRuns: [{ seconds: 9 }], nebulaRuns: [{ seconds: 8 }] }, fn: async function (t) {
        const s = await t.page.state();
        t.eq(s.economy.credits, 777, 'credits survive');
        t.eq(s.boards.course.length, 1, 'course board survives');
        t.ok(!('nebula' in s.boards), 'nebula board dropped');
        await forceSave(t.page);
        const raw = await savedProfile(t.page);
        t.ok(!('gateRunRuns' in raw) && !('nebulaRuns' in raw), 'old flat arrays gone from the persisted copy');
        t.eq(raw.version, CURRENT, 'persisted at the current version');
    } },

    { name: 'v13 flat run arrays fold into boards with their entries intact', seed: {
        version: 13, runs: [{ seconds: 300, tier: 1, upgrades: 2 }], contractRuns: [{ seconds: 500, tier: 0 }],
        courseRuns: [{ seconds: 55, tier: 0 }, { seconds: 70, tier: 0 }] }, fn: async function (t) {
        const s = await t.page.state();
        t.eq(s.boards.runs.length, 1, 'delivery runs');
        t.eq(s.boards.contract.length, 1, 'contract runs');
        t.eq(s.boards.course.length, 2, 'course runs');
        t.eq(s.boards.runs[0].seconds, 300, 'entry preserved');
    } },

    { name: 'pre-3.45 three-step volume indexes remap onto the five-step scale', seed: {
        version: 7, sound: { world: 2, cockpit: 1, effects: 0 } }, fn: async function (t) {
        const s = await t.page.state();
        // {0:0, 1:2, 2:4}: old "full" (2) must still be full, old "quiet" (1) the new "quiet" (2)
        t.eq(s.sound.world, 4, 'old full stays full');
        t.eq(s.sound.cockpit, 2, 'old quiet maps to quiet');
        t.eq(s.sound.effects, 0, 'old off stays off');
    } },

    { name: 'pre-3.26 slots become owned laser levels (the migration that once never fired)', seed: {
        version: 3, slots: ['mining5', 'rapid2'] }, fn: async function (t) {
        const s = await t.page.state();
        t.eq(s.economy.laserLevels.mining, 5, 'mining level recovered');
        t.eq(s.economy.laserLevels.rapid, 2, 'rapid level recovered');
        t.eq(s.economy.laserLevels.rugged_mining || 0, 0, 'the four later families are NOT handed out free');
    } },

    { name: 'a fresh profile owns exactly mining and rapid — nothing for slots 3-6', fn: async function (t) {
        const s = await t.page.state();
        t.eq(s.economy.laserLevels.mining, 1, 'mining');
        t.eq(s.economy.laserLevels.rapid, 1, 'rapid');
        const others = Object.keys(s.economy.laserLevels).filter(function (k) { return k !== 'mining' && k !== 'rapid' && s.economy.laserLevels[k] > 0; });
        t.eq(others.length, 0, 'unowned families: ' + others.join(','));
    } },

    { name: 'a save from a NEWER build keeps its version and its unknown fields', seed: {
        version: 99, credits: 5, futureThing: { keep: 'me' } }, fn: async function (t) {
        await forceSave(t.page);
        const raw = await savedProfile(t.page);
        t.eq(raw.version, 99, 'never downgraded');
        t.ok(raw.futureThing && raw.futureThing.keep === 'me', 'unknown field survives a save');
    } },

    { name: 'a corrupt save does not stop the game booting', noBoot: true, fn: async function (t) {
        await t.page.eval('localStorage.setItem("hss_profile", "{not json")');
        await t.page.goto(t.base + '/index.html');
        await t.page.boot();
        t.ok((await t.page.state()).menu, 'booted to the menu on a corrupt profile');
    } },

    { name: 'the tier choice persists across a reload', fn: async function (t) {
        const p = t.page;
        for (let i = 0; i < 4; i++) await p.key('ArrowDown');   // Difficulty line
        await p.key('ArrowRight');                               // Rookie -> Veteran
        await p.wait(100);
        await p.goto(t.base + '/index.html');
        await p.boot();
        await p.clearSaid();
        for (let i = 0; i < 4; i++) await p.key('ArrowDown');
        const l = await p.lastSaid();
        t.ok(/Difficulty: Veteran/.test(l), 'difficulty line after reload: ' + l);
    } },
];
