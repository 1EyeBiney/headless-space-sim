'use strict';
// Ship systems and the sector economy: reaction mass as currency (3.77),
// the repair crew and field-repair caps (3.27/3.36/3.66), the flip (3.81),
// the tug (2.16/3.35), hull speech, favor tiers (3.23/3.33).
async function enter(p, label) { await p.startEncounter(label); await p.poke({ beacons: 'off', mute: true }); }
async function sector(p) {
    // The menu cursor is remembered, and 's' cycles Sector -> Sound -> Sound Lab,
    // so walk to the Sector line (index 1) explicitly.
    for (let i = 0; i < 10 && (await p.state()).menuIdx !== 1; i++) await p.key('ArrowDown');
    await p.key('Enter'); await p.wait(750);
    await p.waitState(function (s) { return !s.menu; }, 'sector start');
    await p.poke({ beacons: 'off', mute: true });
}

module.exports = [
    // ------------------------------------------------- reaction mass (3.77)
    { name: 'shields cost 5 reaction mass, decoys 2 (3.77)', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ rcs: 80, rcsBattery: false });
        let r0 = (await p.state()).rcs.charge;
        await p.key('d');
        t.near(r0 - (await p.state()).rcs.charge, 2, 0.5, 'a decoy costs 2');
        r0 = (await p.state()).rcs.charge;
        await p.key('g');
        t.near(r0 - (await p.state()).rcs.charge, 5, 0.5, 'a shield raise costs 5');
    } },

    { name: 'on battery power shields and decoys are refused outright, nothing spent', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ rcs: 50, rcsBattery: true });
        const c0 = (await p.state()).chaff;
        await p.key('g'); await p.step(3);
        let s = await p.state();
        t.ok(!s.shield.up && !(s.shield.raising >= 0), 'shield did not raise on battery: ' + JSON.stringify(s.shield));
        await p.key('d');
        s = await p.state();
        t.eq(s.chaff, c0, 'no decoy spent on battery');
    } },

    { name: 'too little mass refuses a shield even off battery', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ rcs: 4, rcsBattery: false });
        await p.key('g'); await p.step(3);
        const s = await p.state();
        t.ok(!s.shield.up && !(s.shield.raising >= 0), 'a 4-point tank cannot pay 5: ' + JSON.stringify(s.shield));
        t.near(s.rcs.charge, 4, 0.5, 'and nothing was spent');
    } },

    // ------------------------------------------------------ hull speech
    { name: 'hull is spoken as a whole number everywhere (the 68.27777 bug)', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ hull: 68.27777777777759 });
        await p.clearSaid(); await p.key('i');
        let l = await p.lastSaid();
        t.ok(/hull 68\b/i.test(l) && !/\d\.\d/.test(l), 'I: ' + l);
        await p.key('z');
        const said = (await p.said()).join(' | ');
        t.ok(!/\d\.\d{3,}/.test(said), 'Z/I speech has no long decimals: ' + said);
    } },

    // ------------------------------------------- repair crew and caps (3.66)
    { name: 'a knocked-out system repairs 50% in 90 s and the field repair stops at its 80 cap', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ shieldPool: 9999 });
        await p.poke({ knockout: 'sensor' });
        let s = await p.state();
        t.ok(s.systems.sensor !== undefined && s.systems.sensor < 50, 'sensor broke: ' + JSON.stringify(s.systems));
        t.eq(s.systemCaps.sensor, 80, 'first knockout caps the field repair at 80');
        await p.step(95);
        s = await p.state();
        t.ok(s.systems.sensor >= 49 && s.systems.sensor <= 60, 'about half after 90 s: ' + s.systems.sensor);
        await p.step(120);
        s = await p.state();
        t.near(s.systems.sensor, 80, 1.5, 'field repair stops at the cap');
        t.ok(s.systems.sensor < 100, 'still counted as broken (the cap never says whole)');
    } },

    { name: 'every repair costs reaction mass and the crew pauses at the floor', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ shieldPool: 9999, hull: 50, rcs: 60, rcsBattery: false });
        const r0 = (await p.state()).rcs.charge;
        await p.step(60);
        const s = await p.state();
        t.ok(s.hull > 50, 'the crew mends the hull when nothing else is broken: ' + s.hull);
        t.ok(r0 - s.rcs.charge > 0.5, 'and it spent mass doing it: ' + (r0 - s.rcs.charge));
        await p.poke({ rcs: 10 });
        const h = (await p.state()).hull;
        await p.step(30);
        t.near((await p.state()).hull, h, 0.01, 'at the 10 floor the crew freezes');
    } },

    // ---------------------------------------------------------- flip (3.81)
    { name: 'Shift+S flips 180 degrees and keeps velocity; auto-reverse is gone', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.key('Tab');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.1);
        await p.poke({ vel: { x: 0, y: 0, z: -30 } });
        const before = (await p.state()).lockDebug.errDeg;
        await p.key('s', { shift: true });
        const s = await p.state();
        t.near(s.lockDebug.errDeg, 180, 4, 'now facing away from the target (was ' + before + ')');
        t.near(s.vel.z, -30, 0.5, 'velocity untouched');
        t.ok(/Flipped/.test((await p.said()).join(' ')), 'it says so');
        t.eq(s.autoThrust, false, 'no auto-thrust side effects');
    } },

    // ---------------------------------------------------------- tug (2.16)
    { name: 'a standalone drill death has no tug; a sector death waits 90 s and the fee halves it again and again', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ kill: true });
        t.eq((await p.state()).tug, null, 'drill: no tug');
        await p.key('x'); await p.wait(300);
        await sector(p);
        await p.poke({ kill: true });
        await p.wait(1200);
        let s = await p.state();
        t.ok(s.tug, 'sector death starts a tug');
        t.near(s.tug.total, 90, 0.5, 'the wait is 90 s at Meridian (trusted)');
        await p.key('Enter');
        s = await p.state();
        t.near(s.tug.remaining, 45, 1.5, 'first 50-credit rush halves it');
        t.eq(s.economy.credits, 50, 'costs 50');
        await p.key('Enter');
        s = await p.state();
        t.near(s.tug.remaining, 22.5, 1.5, 'second rush halves again');
        t.eq(s.economy.credits, 0, 'broke now');
        await p.clearSaid(); await p.key('Enter');
        t.eq((await p.state()).economy.credits, 0, 'no credits, no third rush');
    } },

    { name: 'the tug arrives, docks, repairs, and opens the station menu', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await p.poke({ kill: true });
        await p.wait(1200);
        await p.poke({ tugRemaining: 1 });
        await p.step(2);
        await p.wait(400);
        const s = await p.state();
        t.eq(s.tug, null, 'tug cleared');
        t.ok(s.docked && /Meridian/.test(s.docked.poiName), 'docked at Meridian');
        t.eq(s.hull, 100, 'hull repaired');
    } },

    // ------------------------------------------------- favor and ports (3.23)
    { name: 'Meridian starts Trusted (40) and every other port a stranger (0)', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await p.step(0.3);
        const ports = (await p.state()).economy.ports;
        const names = Object.keys(ports);
        t.ok(names.length >= 2, 'two stations known: ' + names.join(','));
        t.eq(ports['Station Meridian'].favor, 40, 'home station favor');
        t.eq(ports['Station Meridian'].peakFavor, 40, 'home station floor');
        t.eq(ports['Station Two'].favor, 0, 'second station favor');
    } },

    { name: 'home favor never drops below 40, however stale or however hard the loss', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await p.poke({ clock: 1e9 });
        await p.step(0.1);
        t.ok((await p.state()).economy.ports['Station Meridian'].favor >= 40, 'floor holds after a very long absence');
    } },
];
