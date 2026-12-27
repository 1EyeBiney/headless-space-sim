'use strict';
// Encounter mechanics with real numbers — and, crucially, REAL keys: Space
// goes through code:'Space' with an empty key (what a keyboard does). The
// 3.82/3.83 live-fire claims of the earlier rounds used a dispatch that was
// silently refused; these are the proper re-checks.
async function enter(p, label) { await p.startEncounter(label); await p.poke({ beacons: 'off', mute: true }); }

module.exports = [
    // ---------------------------------------------------------------- laser
    { name: 'Space fires the selected laser and a hit provokes a passive ship (live fire)', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Combat training');
        await p.key('Tab');
        await p.eval('window.__sim.warpToSelected(300)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.5);
        let s = await p.state();
        t.eq(s.hostile.length, 0, 'Rookie ships hold fire until hit');
        await p.clearSaid();
        await p.key('Space');
        s = await p.state();
        t.ok(s.laser.burstLeft > 0 || s.laser.tool === 'laser', 'a burst is running after Space: ' + JSON.stringify(s.laser));
        await p.wait(7500);
        s = await p.state();
        t.ok(s.hostile.length >= 1 || s.targets.some(function (x) { return !x.alive; }), 'the target was hit (provoked or destroyed)');
    } },

    // --------------------------------------------------------------- shadow
    { name: 'shadow (3.82): thrust legs shrink by 15% to a 3 s floor, first leg exempt', fn: async function (t) {
        const p = t.page;
        await enter(p, 'The shadow');
        const legs = [];
        let lastLeg = 0;
        for (let i = 0; i < 4000 && legs.length < 10; i++) {
            await p.step(0.25);
            const s = (await p.state()).shadow;
            if (s.thrustLegNum > lastLeg) { lastLeg = s.thrustLegNum; legs.push(s.phaseLen); }
        }
        t.ok(legs.length >= 8, 'saw at least 8 thrust legs, got ' + legs.length);
        t.near(legs[0], 10, 0.05, 'leg 1 (Rookie)');
        t.near(legs[1], 8.5, 0.05, 'leg 2');
        t.near(legs[2], 7.23, 0.05, 'leg 3');
        t.near(legs[3], 6.14, 0.05, 'leg 4');
        for (let i = 1; i < legs.length; i++) t.ok(legs[i] <= legs[i - 1] + 0.001, 'legs never grow: ' + legs.join(', '));
        t.ok(legs[legs.length - 1] >= 3 - 0.01, 'never below the 3 s floor: ' + legs.join(', '));
        t.near(legs[legs.length - 1], 3, 0.05, 'the floor is reached and held');
    } },

    { name: 'shadow (3.76): thrust speed stays under the pilot cap and the opening heading avoids head-on and tail-on', fn: async function (t) {
        const p = t.page;
        await enter(p, 'The shadow');
        const s0 = (await p.state()).shadow;
        const f = ((s0.facingDeg % 360) + 360) % 360;
        t.ok(!(f < 30 || f > 330), 'opening facing must not be within 30 deg of 0: ' + f);
        t.ok(!(f > 150 && f < 210), 'opening facing must not be within 30 deg of 180: ' + f);
        let max = 0;
        for (let i = 0; i < 160; i++) { await p.step(0.25); max = Math.max(max, (await p.state()).shadow.speed); }
        t.ok(max <= 80.5, 'the shadow never outruns the pilot (max 100): peak ' + max);
        t.ok(max > 60, 'it does thrust hard: peak ' + max);
    } },

    { name: 'blink works in the shadow (3.82) but is refused on the course and minefield with its own line', fn: async function (t) {
        const p = t.page;
        await enter(p, 'The shadow');
        await p.poke({ blinkDist: 300 });
        const before = (await p.state()).pos;
        await p.clearSaid();
        await p.key('PageUp', { shift: true });
        const after = (await p.state()).pos;
        const moved = Math.hypot(after.x - before.x, after.y - before.y, after.z - before.z);
        t.near(moved, 300, 2, 'blink moved the ship blinkDist');
        t.ok(!/cold/i.test(await p.lastSaid()), 'must not answer with the weapons-cold line: ' + await p.lastSaid());
    } },

    { name: 'blink is off on the flight course', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Flight course');
        await p.clearSaid();
        await p.key('PageUp', { shift: true });
        t.ok(/Blink is off here/.test(await p.lastSaid()), 'course blink line: ' + await p.lastSaid());
    } },

    { name: 'blink is off in the minefield', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Minefield');
        await p.clearSaid();
        await p.key('PageUp', { shift: true });
        t.ok(/Blink is off here/.test(await p.lastSaid()), 'minefield blink line: ' + await p.lastSaid());
    } },

    // -------------------------------------------------------------- capital
    { name: 'capital (3.83): hatch 5 s dark, deploy 7 s, first shot at 12 s, 4 s from a shot ending to the next; the hatch never closes', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Capital ship');
        await p.poke({ shieldPool: 9999 });   // keep the pilot alive so shots resolve but never end the run
        // Which turret fires, and with what (laser or cannon — turrets are
        // assigned either), varies by run; the timings below hold for both.
        let tOpen = null, tDeploy = null, tShot1 = null, name = null, clock = 0;
        let threatWas = false, tEnd = null, tNext = null, shots = 0;
        for (let i = 0; i < 1500 && tNext === null; i++) {
            await p.step(0.1); clock += 0.1;
            const s = await p.state(); const c = s.capital;
            if (!c) continue;
            if (tOpen === null && c.door) { tOpen = clock; name = c.door.turret; }
            if (!name) continue;
            const tu = c.turrets.filter(function (x) { return x.name === name; })[0];
            if (tDeploy === null && tu.dark === false) tDeploy = clock;
            const mine = !!(s.threat && s.threat.from === name);
            if (mine && !threatWas) { shots++; if (shots === 1) tShot1 = clock; if (tEnd !== null && tNext === null) tNext = clock; }
            if (!mine && threatWas && tEnd === null) tEnd = clock;
            threatWas = mine;
        }
        t.ok(tOpen !== null, 'a hatch opened on its own');
        t.ok(tDeploy !== null && tShot1 !== null && tNext !== null, 'deploy and two shots happened: ' + [tOpen, tDeploy, tShot1, tEnd, tNext].join(', '));
        t.near(tDeploy - tOpen, 5, 0.3, 'hatch phase is 5 s');
        t.near(tShot1 - tOpen, 12, 0.5, 'first shot at the 12 s mark');
        t.near(tNext - tEnd, 4, 0.3, 'refire gap: 4 s from a shot ending to the next one');
        // The hatch never closes: the shielded flag stays false once deployed.
        await p.step(20);
        const c = (await p.state()).capital;
        const tu = c.turrets.filter(function (x) { return x.name === name; })[0];
        t.ok(tu && tu.doorUp === false && tu.dark === false, 'a deployed turret stays open: ' + JSON.stringify(tu));
    } },

    { name: 'capital: a closed door takes no damage; an open one does (live fire)', fn: async function (t) {
        const p = t.page;
        await enter(p, 'Capital ship');
        await p.poke({ shieldPool: 9999 });
        await p.step(1);
        let c = (await p.state()).capital;
        const victim = c.turrets[0].name;
        // Closed first.
        await p.poke({ turretDoor: { name: victim, up: true }, selectByName: victim });
        await p.eval('window.__sim.warpToSelected(250)');
        await p.eval('window.__sim.faceSelected()');
        const hp0 = (await p.state()).capital.turrets.filter(function (x) { return x.name === victim; })[0].hp;
        await p.key('Space');
        await p.wait(7500);
        const hpClosed = (await p.state()).capital.turrets.filter(function (x) { return x.name === victim; })[0].hp;
        t.eq(hpClosed, hp0, 'a closed hatch takes no damage');
        // Open: refire needs the slot ready.
        await p.poke({ turretDoor: { name: victim, up: false }, laserReady: true });
        await p.eval('window.__sim.faceSelected()');
        await p.key('Space');
        await p.wait(7500);
        const hpOpen = (await p.state()).capital.turrets.filter(function (x) { return x.name === victim; })[0];
        t.ok(!hpOpen.alive || hpOpen.hp < hp0, 'an open hatch takes damage: ' + hp0 + ' -> ' + hpOpen.hp);
    } },
];
