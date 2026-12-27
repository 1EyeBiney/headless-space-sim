'use strict';
// SPEC 3.22: quadrants as data, edge gates, the 12-second transit, Q2.
async function sector(p) {
    for (let i = 0; i < 10 && (await p.state()).menuIdx !== 1; i++) await p.key('ArrowDown');
    await p.key('Enter'); await p.wait(750);
    await p.waitState(function (s) { return !s.menu; }, 'sector start');
    await p.poke({ beacons: 'off', mute: true });
    await p.step(0.3);
}
// Park the ship `d` units from a named gate, facing it.
async function atGate(p, name, d) {
    await p.poke({ selectByName: name });
    await p.eval('window.__sim.warpToSelected(' + (d || 300) + ')');
    await p.eval('window.__sim.faceSelected()');
    await p.step(0.2);
}
const near = function (a, b, tol) { return Math.abs(a - b) <= tol; };

// Make the Jump Gate openable and walk into the transit offer.
async function offerAtJumpGate(p) {
    await p.poke({ favor: { name: 'Station Two', value: 10 }, hydrogen: 30 });
    await atGate(p, 'Jump Gate', 300);
    await p.clearSaid();
    await p.key('c');
}

module.exports = [
    { name: 'Q1 has its right gate to Q2 and three sealed doors, each on its own axis', fn: async function (t) {
        const p = t.page;
        await sector(p);
        const s = await p.state();
        t.eq(s.quadrantId, 'home', 'quadrant id');
        const by = {}; s.gates.forEach(function (g) { by[g.name] = g; });
        t.eq(s.gates.length, 4, 'four doors: ' + s.gates.map(function (g) { return g.name; }).join(','));
        t.ok(by['Jump Gate'] && !by['Jump Gate'].sealed && by['Jump Gate'].dest === 'q2', 'Jump Gate leads to q2');
        ['Gate Below', 'Gate Left', 'Gate Above'].forEach(function (n) { t.ok(by[n] && by[n].sealed, n + ' is sealed'); });
        t.ok(near(by['Jump Gate'].pos.x, 14000, 2) && by['Jump Gate'].pos.y === 0 && by['Jump Gate'].pos.z === 0, 'right gate on +x: ' + JSON.stringify(by['Jump Gate'].pos));
        t.ok(near(by['Gate Below'].pos.y, -14000, 2) && by['Gate Below'].pos.x === 0, 'below gate on -y (an elevated POI)');
        t.ok(near(by['Gate Above'].pos.y, 14000, 2), 'above gate on +y');
        t.ok(near(by['Gate Left'].pos.x, -14000, 2), 'left gate on -x');
    } },

    { name: 'a sealed gate says its lane is uncharted', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await atGate(p, 'Gate Above', 300);
        await p.clearSaid(); await p.key('c');
        t.ok(/transit lane uncharted/i.test(await p.lastSaid()), await p.lastSaid());
    } },

    { name: 'the Jump Gate reads locked, and what it needs, until a station knows you and you carry the fare', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await atGate(p, 'Jump Gate', 300);
        await p.clearSaid(); await p.key('c');
        const l = await p.lastSaid();
        t.ok(/locked/i.test(l) && /Known favor/.test(l) && /30 hydrogen/.test(l), 'locked line: ' + l);
        t.eq((await p.state()).gate.offer, false, 'no offer while locked');
    } },

    { name: 'meeting the rule unlocks it once and offers the transit; any other key withdraws the offer', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        const l = await p.lastSaid();
        t.ok(/unlocked/i.test(l) && /Q2, open, 1 right, 1 behind/.test(l) && /fare 30 hydrogen/.test(l) && /Enter confirms/.test(l), 'offer line: ' + l);
        t.eq((await p.state()).gate.offer, true, 'offer open');
        await p.key('i');
        t.eq((await p.state()).gate.offer, false, 'another key withdraws it');
        t.eq((await p.state()).economy.hydrogen, 30, 'and nothing was charged');
    } },

    { name: 'a transit costs 30 hydrogen, lasts 12 s, swaps the quadrant under the sound, and lands 600 out facing away', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter');
        let s = await p.state();
        t.eq(s.economy.hydrogen, 0, 'fare paid from the hold');
        t.ok(s.warping && s.warpFlight, 'in flight');
        t.near(s.warpFlight.totalTime, 12, 0.01, 'twelve seconds');
        await p.step(5.5);
        s = await p.state();
        t.eq(s.quadrantId, 'home', 'not swapped before the sound is under way');
        await p.step(1);
        s = await p.state();
        t.eq(s.quadrantId, 'q2', 'swapped at 6 s');
        t.ok(s.warping, 'still in transit after the swap');
        t.ok(s.gates.some(function (g) { return g.name === 'Gate Left' && g.dest === 'home'; }), 'Q2 roster is live: its own Gate Left leads home');
        const gl = s.gates.filter(function (g) { return g.name === 'Gate Left'; })[0];
        const d = Math.hypot(s.pos.x - gl.pos.x, s.pos.y - gl.pos.y, s.pos.z - gl.pos.z);
        t.near(d, 600, 3, 'arrives warpDropout (600) out from the far gate');
        await p.step(6.5);
        s = await p.state();
        t.ok(!s.warping, 'transit over at 12 s');
        // Facing away from the gate = toward the star: the star must be dead ahead.
        await p.poke({ selectByName: 'The Star' });
        const err = (await p.state()).lockDebug.errDeg;
        t.ok(err < 10, 'the star is dead ahead after arrival (off by ' + err + ' deg)');
        await p.wait(500);
        t.ok(/Q2, open, 1 right, 1 behind/.test((await p.said()).join(' | ')), 'arrival line names the quadrant');
    } },

    { name: 'both quadrants persist and reload independently', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        const raw = JSON.parse(await p.eval('localStorage.getItem("hss_profile")'));
        t.eq(raw.quadrantId, 'q2', 'saved as being in q2');
        t.ok(raw.quadrants.home && raw.quadrants.home.zone, 'home kept its own zone');
        t.ok(raw.quadrants.q2 && raw.quadrants.q2.zone && raw.quadrants.q2.fields.length === 2, 'q2 has its own zone and fields');
        t.ok(raw.quadrants.home.gates['Jump Gate'].unlocked, 'the unlock is remembered');
        const homeZone = JSON.stringify(raw.quadrants.home.zone), q2Zone = JSON.stringify(raw.quadrants.q2.zone);
        t.ok(homeZone !== q2Zone, 'the two zones are different places');
        await p.goto(t.base + '/index.html'); await p.boot();
        t.eq((await p.state()).quadrantId, 'q2', 'reload keeps the pilot in q2');
    } },

    { name: 'Q2 fields are richer: 1.5x budget and iron-leaning', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        const q = (await p.state()).quadrant;
        t.ok(q && q.fields.length === 2, 'two fields');
        q.fields.forEach(function (f) { t.eq(f.budget, 60000, f.name + ' budget (1.5 x 40000)'); });
    } },

    { name: 'the way home is never locked, costs the same fare, and lands at Q1\'s Jump Gate', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        await p.poke({ hydrogen: 30 });
        await atGate(p, 'Gate Left', 300);
        await p.clearSaid(); await p.key('c');
        const l = await p.lastSaid();
        t.ok(!/locked|unlocked/i.test(l) && /transit to Q1, home/.test(l) && /fare 30 hydrogen/.test(l), 'home offer: ' + l);
        await p.key('Enter'); await p.step(13);
        const s = await p.state();
        t.eq(s.quadrantId, 'home', 'back in Q1');
        const jg = s.gates.filter(function (g) { return g.name === 'Jump Gate'; })[0];
        t.near(Math.hypot(s.pos.x - jg.pos.x, s.pos.y - jg.pos.y, s.pos.z - jg.pos.z), 600, 3, 'arrives 600 out from Q1\'s Jump Gate');
        t.eq(s.economy.hydrogen, 0, 'fare charged both ways');
    } },

    { name: 'no fare, no transit: the offer refuses by name with what you carry', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.poke({ hydrogen: 12 });
        await p.clearSaid();
        await p.key('Enter');
        const l = await p.lastSaid();
        t.ok(/fare is 30 hydrogen/.test(l) && /carry 12/.test(l), l);
        t.eq((await p.state()).economy.hydrogen, 12, 'nothing charged');
        t.ok(!(await p.state()).warping, 'no transit');
    } },

    { name: 'Q2 holds its own ports: strangers at both stations, favor separate from Q1', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        await p.step(0.3);
        const ports = (await p.state()).economy.ports;
        t.ok(ports['Station Quay'] === undefined || ports['Station Quay'].favor === 0, 'Station Quay is a stranger');
        t.ok(!('Station Meridian' in ports), 'Meridian\'s favor belongs to Q1, not Q2');
        // And Q1's favor survived the trip.
        const raw = JSON.parse(await p.eval('localStorage.getItem("hss_profile")'));
        t.ok(raw.quadrants.home.ports['Station Meridian'].favor >= 40, 'Q1 favor intact');
    } },

    { name: 'the Vortex anomaly answers "nothing to do here yet"', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        await p.poke({ selectByName: 'The Vortex' });
        await p.eval('window.__sim.warpToSelected(200)');
        await p.clearSaid(); await p.key('c');
        t.ok(/Nothing to do here yet/.test(await p.lastSaid()), await p.lastSaid());
    } },

    { name: 'a death in Q2 with no trusting port tows home through the gate at double the wait', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        await p.poke({ kill: true });
        await p.wait(1200);
        let s = await p.state();
        t.ok(s.tug, 'a tug is on its way');
        t.near(s.tug.total, 180, 1, 'twice the base 90 s');
        t.eq(s.tug.poi, 'Station Meridian', 'bound for Meridian');
        await p.poke({ tugRemaining: 1 });
        await p.step(2); await p.wait(500);
        s = await p.state();
        t.eq(s.quadrantId, 'home', 'the tug carried the pilot back to Q1');
        t.ok(s.docked && /Meridian/.test(s.docked.poiName), 'docked at Meridian');
    } },

    { name: 'Sector from the menu resumes in the pilot\'s quadrant, at its gate home', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        await p.key('Escape');            // the menu over the live sector
        await p.key('x'); await p.wait(300);
        // x at the Resume-capable menu leaves; make sure we're at the plain menu then re-enter
        let s = await p.state();
        if (!s.menu) { await p.key('Escape'); }
        await sector(p);
        s = await p.state();
        t.eq(s.quadrantId, 'q2', 'still in q2');
        const gl = s.gates.filter(function (g) { return g.name === 'Gate Left'; })[0];
        t.near(Math.hypot(s.pos.x - gl.pos.x, s.pos.y - gl.pos.y, s.pos.z - gl.pos.z), 600, 3, 'resumed 600 out from its gate home');
        t.ok(/Q2, open/.test((await p.said()).join(' | ')), 'and says where it is');
    } },

    { name: 'the fixed delivery run always belongs to Q1, wherever the pilot last was', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        await p.key('Escape');
        // Resume item is last; walk up to Delivery run (index 0) and start it.
        for (let i = 0; i < 12 && (await p.state()).menuIdx !== 0; i++) await p.key('ArrowDown');
        await p.key('Enter'); await p.wait(800);
        const s = await p.state();
        t.eq(s.quadrantId, 'home', 'delivery run resets to home');
        t.ok(s.demo, 'and the run is on');
    } },

    { name: 'the map names the quadrant and groups the anomaly', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        await p.clearSaid(); await p.key('q');
        t.ok(/Q2, open, 1 right, 1 behind/.test(await p.lastSaid()), 'map header: ' + await p.lastSaid());
        let found = false;
        for (let i = 0; i < 40 && !found; i++) { await p.key('ArrowDown'); if (/Anomaly, 1/.test(await p.lastSaid())) found = true; }
        t.ok(found, 'an Anomaly heading is in the map');
        await p.key('Escape');
        await p.clearSaid(); await p.key('i');
        t.ok(/Q2, open/.test(await p.lastSaid()), 'I says the quadrant: ' + await p.lastSaid());
    } },

    { name: 'Q2 answers every key without a bad word or an error', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(13);
        await p.clearSaid();
        const keys = ['w', 's', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Tab', '1', '2', 'f', 'g', 'v', 'e', 'b', 't', 'r', 'i', 'y', 'z', 'c', 'h'];
        for (const k of keys) { await p.key(k); await p.step(0.25); }
        for (const k of ['q', 'F1', 'F2', 'F3']) { await p.key(k); await p.key('Escape'); }
        const bad = (await p.said()).filter(function (l) { return /undefined|NaN|\[object|Infinity|\d\.\d{6,}/.test(l); });
        t.eq(bad.length, 0, 'bad lines: ' + bad.join(' | '));
    } },

    { name: 'Escape mid-transit opens the menu and the transit keeps going underneath', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await offerAtJumpGate(p);
        await p.key('Enter'); await p.step(2);
        await p.key('Escape');
        t.ok((await p.state()).menu, 'menu opened');
        await p.key('Escape');
        t.ok((await p.state()).warping, 'transit still in flight after resuming');
        await p.step(11);
        const s = await p.state();
        t.ok(!s.warping && s.quadrantId === 'q2', 'it completed');
    } },
];
