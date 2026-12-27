'use strict';
// SPEC 3.14 (cargo limit), 3.18 (loot containers), 3.84 (dust traces) —
// including the paths that were only reasoned about, never run live.
async function enter(p, label) { await p.startEncounter(label); await p.poke({ beacons: 'off', mute: true }); }

module.exports = [
    { name: 'a fresh profile starts with 100 credits and an empty hold', fn: async function (t) {
        const s = await t.page.state();
        t.eq(s.economy.credits, 100, 'start credits');
        t.eq(s.economy.cargo.used, 0, 'hold used');
        t.eq(s.economy.cargo.max, 20000, 'hold max');
    } },

    { name: 'cargo weights: ore 1, alloy 20, hydrogen 10', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Mining');
        await p.poke({ ore: 490 });
        t.eq((await p.state()).economy.cargo.used, 490, 'ore only');
        await p.poke({ alloy: 1, hydrogen: 46 });
        t.eq((await p.state()).economy.cargo.used, 490 + 20 + 460, 'ore + 1 alloy + 46 hydrogen');
    } },

    { name: 'I and F3 read the weighted hold, not raw ore', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Mining');
        await p.poke({ ore: 100, alloy: 2 });
        await p.clearSaid(); await p.key('i');
        t.ok(/Hold 140 of 20000/.test(await p.lastSaid()), 'I says "Hold 140 of 20000": ' + await p.lastSaid());
        await p.key('F3');
        let found = false;
        for (let i = 0; i < 20 && !found; i++) { await p.key('ArrowDown'); if (/Hold: 140 of 20000/.test(await p.lastSaid())) found = true; }
        t.ok(found, 'F3 has a "Hold: 140 of 20000." line');
    } },

    { name: 'a kill drops a container that is never Tab-cycled', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ spawnLoot: 'Raider' });
        const s = await p.state();
        t.eq(s.loot.length, 1, 'one container');
        const h = s.loot[0].hydrogen !== undefined ? s.loot[0].hydrogen : null;
        if (h !== null) t.ok(h >= 10 && h <= 20, 'interceptor-class hydrogen 10..20, got ' + h);
        // Tab through everything — the container must never be selected.
        const seen = [];
        for (let i = 0; i < 12; i++) { await p.key('Tab'); seen.push(await p.lastSaid()); }
        t.ok(!seen.some(function (l) { return /container/i.test(l); }), 'Tab must not land on a container');
    } },

    { name: 'containers drift, expire at 90 s, and V collects within 100 only', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ spawnLoot: 'Cruiser' });
        let s = await p.state();
        const life0 = s.loot[0].life !== undefined ? s.loot[0].life : null;
        await p.step(10);
        s = await p.state();
        t.eq(s.loot.length, 1, 'still there after 10 s');
        if (life0 !== null) t.near(s.loot[0].life, life0 - 10, 0.6, 'life counts down 1:1');
        // Out of reach: park the ship far away, V must refuse by distance.
        await p.poke({ pos: { x: 0, y: 0, z: 5000 } });
        await p.clearSaid(); await p.key('v');
        await p.wait(300);
        s = await p.state();
        t.eq(s.loot.length, 1, 'container survives a V from far away');
        // Close enough: put the ship on top of it.
        await p.poke({ spawnLoot: 'Cruiser' });   // spawns at the ship
        await p.clearSaid(); await p.key('v');
        const said = (await p.said()).join(' | ');
        t.ok(/Container: \d+ hydrogen/.test(said), 'collect line: ' + said);
        // 90 s expiry
        await p.poke({ pos: { x: 0, y: 0, z: 5000 } });
        await p.step(95);
        s = await p.state();
        t.eq(s.loot.length, 0, 'every container gone after 95 s');
    } },

    { name: 'a full hold refuses a container pickup and leaves it', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ ore: 20000 });
        await p.poke({ spawnLoot: 'Cruiser' });
        await p.clearSaid(); await p.key('v');
        const said = (await p.said()).join(' | ');
        t.ok(/Hold full\. Sell, or leave it\./.test(said), 'refusal text: ' + said);
        t.eq((await p.state()).loot.length, 1, 'container stays');
        await p.poke({ ore: 0 });
        await p.clearSaid(); await p.key('v');
        t.eq((await p.state()).loot.length, 0, 'collected once there is room');
    } },

    { name: 'Shift+R sweep counts containers last', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.poke({ spawnLoot: 'Raider' });
        await p.clearSaid(); await p.key('r', { shift: true });
        await p.wait(1500); await p.step(0.1);
        await p.wait(2500);
        const said = (await p.said()).join(' | ');
        t.ok(/1 container/.test(said), 'sweep summary mentions the container: ' + said);
    } },

    { name: 'the extractor takes only what fits, then refuses once the hold is full', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Mining');
        await p.key('Tab');
        await p.poke({ makeCore: 5000, ore: 19700 });      // 300 of room
        await p.eval('window.__sim.faceSelected()');
        await p.clearSaid();
        await p.key('e');
        // vacTickMs is 600; two ticks is plenty. Real time: beams ride setTimeout.
        await p.wait(2600);
        const said = (await p.said()).join(' | ');
        const s = await p.state();
        t.ok(/Hold full\. Sell, or extract no more\./.test(said), 'refusal spoken: ' + said);
        t.eq(s.ore, 20000, 'ore capped exactly at the hold limit');
        t.eq(s.laser.tool, null, 'the beam stopped itself');
    } },

    { name: 'the extractor drains a small core and says so', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Mining');
        await p.key('Tab');
        await p.poke({ makeCore: 100, ore: 0 });
        await p.eval('window.__sim.faceSelected()');
        await p.clearSaid();
        await p.key('e');
        await p.wait(1500);
        const said = (await p.said()).join(' | ');
        t.ok(/Core depleted\. Ore hold 100\./.test(said), 'depletion line: ' + said);
        t.eq((await p.state()).ore, 100, 'ore gained');
    } },

    { name: 'dust traces: vacuuming an ice field pays whole hydrogen units, the remainder stays in the accumulator', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Mining');
        await p.poke({ ore: 0, hydrogen: 0, addDust: { type: 'Ice', amount: 3000 } });
        let s = await p.state();
        t.ok(s.dust.length >= 1 && s.dust.some(function (d) { return d.trace && d.trace.hydrogen > 0; }), 'the ice field carries a hydrogen trace');
        await p.key('v');
        // drain: 3000 units at 150-400 per 600 ms tick
        for (let i = 0; i < 30; i++) { await p.wait(500); s = await p.state(); if (s.laser.tool === null && i > 2) break; }
        t.eq(s.laser.tool, null, 'vacuum finished');
        t.near(s.ore, 3000 * 0.75, 2, 'the whole field (x0.75 debrisScale) became ore');
        const total = s.economy.hydrogen + s.dustTraceAccum.hydrogen;
        t.near(total, s.ore * 0.0005, 0.01, 'hydrogen (whole + fraction) matches ore vacuumed x 0.0005');
        t.ok(Number.isInteger(s.economy.hydrogen), 'spoken hydrogen is a whole number');
        t.ok(s.dustTraceAccum.hydrogen < 1, 'accumulator holds less than one unit');
    } },

    { name: 'dust traces: iron sheds alloy and stone sheds nothing', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Mining');
        await p.poke({ ore: 0, alloy: 0, hydrogen: 0, addDust: { type: 'Stone', amount: 2000 } });
        let s = await p.state();
        t.ok(s.dust.every(function (d) { return !d.trace || (!d.trace.hydrogen && !d.trace.alloy); }), 'stone carries no trace');
        await p.poke({ addDust: { type: 'Iron', amount: 4000 } });
        s = await p.state();
        t.ok(s.dust.some(function (d) { return d.trace && d.trace.alloy > 0; }), 'iron field carries an alloy trace');
    } },
];
