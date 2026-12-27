'use strict';
// Start every encounter, fly it a while, hammer every key, and read every
// line it spoke: no exceptions, and no undefined / NaN / [object leaking
// into speech (the class of bug that gave us "hull 68.27777777777759").
const BAD = /undefined|NaN|\[object|Infinity|\d\.\d{6,}/;

const ENCOUNTERS = ['Combat training', 'Mining', 'Flight course', 'Minefield', 'The shadow',
    'Escort drill', 'Defend drill', 'Turret defense', 'The haul', 'Capital ship'];

// Everything a pilot can press in the raw sim, minus the keys that leave it
// (Escape, X) — those are exercised by the lifecycle tests below.
const KEYS = ['w', 's', 'a', 'd', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Tab',
    '1', '2', '3', '4', '5', '6', 'f', 'g', 'v', 'e', 'b', 't', 'r', 'i', 'y', 'z', 'c', 'h', 'q',
    'F2', 'F3', 'F1', 'F12'];
const SHIFTED = [['w'], ['t'], ['s'], ['r'], ['z'], ['Tab'], ['1'], ['2'], ['ArrowLeft'], ['ArrowRight'],
    ['ArrowUp'], ['ArrowDown'], ['PageUp'], ['PageDown']];

async function hammer(p, t, label) {
    await p.clearSaid();
    for (const k of KEYS) {
        await p.key(k);
        // overlays (help/map/ship screens) swallow keys until closed
        if (['q', 'F1', 'F2', 'F3', 'F12', 'h'].indexOf(k) >= 0) { await p.key('Escape'); }
        await p.step(0.25);
    }
    for (const [k] of SHIFTED) { await p.key(k, { shift: true }); await p.step(0.25); }
    const said = await p.said();
    said.forEach(function (l) { if (BAD.test(l)) t.fail(label + ' spoke bad text: ' + l); });
    t.ok(said.length >= 15, label + ': the key hammer should draw plenty of speech, got ' + said.length + ' lines');
    return said;
}

const tests = [
    { name: 'the Encounters list matches this sweep (add new encounters here)', fn: async function (t) {
        await t.page.key('e'); await t.page.key('Enter');
        const s = await t.page.state();
        t.eq(s.menuSub.count, ENCOUNTERS.length, 'encounter count — a new encounter needs a sweep entry in tests/suites/10_sweep.js');
    } },
];

ENCOUNTERS.forEach(function (label) {
    tests.push({ name: 'sweep: ' + label + ' starts, flies, answers every key, speaks clean', fn: async function (t) {
        const p = t.page;
        await p.startEncounter(label);
        await p.poke({ beacons: 'off', mute: true });
        await p.step(5);
        const first = await p.said();
        t.ok(first.length > 0, 'the encounter should introduce itself');
        await hammer(p, t, label);
        await p.step(10);
        // The I status line must always answer, in every mode.
        await p.clearSaid(); await p.key('i');
        const i = await p.lastSaid();
        t.ok(i.length > 0 && !BAD.test(i), label + ' status line: ' + i);
        // F1/F2/F3 must open in-mission too.
        for (const k of ['F1', 'F2', 'F3']) {
            await p.key(k);
            for (let n = 0; n < 60; n++) { await p.key('ArrowDown'); const l = await p.lastSaid(); if (BAD.test(l)) t.fail(label + ' ' + k + ' line bad: ' + l); }
            await p.key('Escape');
        }
    } });
});

tests.push({ name: 'sweep: Sector (open quadrant) starts, flies, answers every key', fn: async function (t) {
    const p = t.page;
    await p.key('s'); await p.key('Enter'); await p.wait(750);
    await p.waitState(function (s) { return !s.menu; }, 'sector start');
    await p.poke({ beacons: 'off', mute: true });
    await p.step(5);
    await hammer(p, t, 'Sector');
}});

tests.push({ name: 'sweep: Delivery run starts and answers every key', fn: async function (t) {
    const p = t.page;
    await p.key('Enter'); await p.wait(750);
    await p.waitState(function (s) { return !s.menu; }, 'delivery start');
    await p.poke({ beacons: 'off', mute: true });
    await p.step(5);
    await hammer(p, t, 'Delivery run');
}});

tests.push({ name: 'lifecycle: Escape opens the menu over a mission, Resume returns, X leaves', fn: async function (t) {
    const p = t.page;
    await p.startEncounter('Combat training');
    await p.step(2);
    await p.key('Escape');
    let s = await p.state();
    t.ok(s.menu, 'Escape opens the menu');
    await p.key('Escape');
    s = await p.state();
    t.ok(!s.menu, 'second Escape resumes');
    await p.key('x');
    await p.wait(300);
    s = await p.state();
    t.ok(s.menu, 'X returns to the mission menu');
}});

module.exports = tests;
