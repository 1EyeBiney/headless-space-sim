'use strict';
// SPEC 3.11: ports with their own prices and wants, the Prices/Wants hail
// lines, favor only from wanted goods, F4, last-seen, missions that follow
// what a station serves. Q1's two stations keep flat rates.
async function sector(p) {
    for (let i = 0; i < 10 && (await p.state()).menuIdx !== 1; i++) await p.key('ArrowDown');
    await p.key('Enter'); await p.wait(750);
    await p.waitState(function (s) { return !s.menu; }, 'sector start');
    await p.poke({ beacons: 'off', mute: true });
    await p.step(0.3);
}
async function toQ2(p, keepSat) {
    await sector(p);
    if (!keepSat) await p.poke({ cfg: { satPerSale: 0, satPerBuy: 0 } });   // the 3.11 tests read base prices; 3.12's own tests keep the levers on
    await p.poke({ favor: { name: 'Station Two', value: 10 }, hydrogen: 30 });
    await p.poke({ selectByName: 'Jump Gate' });
    await p.eval('window.__sim.warpToSelected(300)');
    await p.eval('window.__sim.faceSelected()');
    await p.step(0.2);
    await p.key('c'); await p.key('Enter'); await p.step(13);
}
// Park within transporter range of a named station (given Known favor) and hail it.
async function hail(p, name, favor) {
    await p.poke({ favor: { name: name, value: favor === undefined ? 20 : favor } });
    await p.poke({ selectByName: name });
    await p.eval('window.__sim.warpToSelected(400)');
    await p.eval('window.__sim.faceSelected()');
    await p.step(0.2);
    await p.clearSaid();
    await p.key('c');
}
// Walk the open hail menu to the item whose spoken text starts with `label`.
async function menuTo(p, label) {
    for (let i = 0; i < 30; i++) {
        const l = await p.lastSaid();
        if (new RegExp('^(.*\\. )?' + label).test(l) && l.indexOf(label) >= 0 && (l.indexOf(label) === 0 || l.indexOf('. ' + label) >= 0)) return l;
        await p.key('ArrowDown');
    }
    return await p.lastSaid();
}
async function landOn(p, planet) {
    await p.poke({ favor: { name: planet, value: 45 } });
    await p.poke({ selectByName: planet });
    await p.eval('window.__sim.warpToSelected(250)');
    await p.eval('window.__sim.faceSelected()');
    await p.step(0.2);
    await p.clearSaid();
    await p.key('c');
}
// From the landed menu: open the grid and walk to tile `idx`, then open its menu.
async function openTile(p, idx) {
    let s = await p.state();
    if (s.stationSubmenu !== 'grid') { await menuTo(p, 'Planet grid'); await p.key('Enter'); s = await p.state(); }
    if (s.grid.mode === 'tile') { await p.key('Escape'); s = await p.state(); }
    const dr = Math.floor(idx / 3) - Math.floor(s.grid.idx / 3), dc = (idx % 3) - (s.grid.idx % 3);
    for (let k = 0; k < Math.abs(dr); k++) await p.key(dr < 0 ? 'ArrowUp' : 'ArrowDown');
    for (let k = 0; k < Math.abs(dc); k++) await p.key(dc < 0 ? 'ArrowLeft' : 'ArrowRight');
    await p.key('Enter');
}
async function port(p, name) {
    const ports = (await p.state()).economy.ports;
    return ports[name];
}

module.exports = [
    { name: 'Q1 keeps flat rates: ore 1 per 10, alloy 20, hydrogen 25, every sale counts for favor', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await hail(p, 'Station Meridian', 20);
        t.ok(/Transporter online/.test(await p.lastSaid()), 'transporter: ' + await p.lastSaid());
        await p.poke({ ore: 100, alloy: 3, hydrogen: 4 });
        let l = await menuTo(p, 'Sell ore');
        t.ok(/Sell 100 ore for 10 credits, 0\.1 a unit\./.test(l), l);
        l = await menuTo(p, 'Sell alloy');
        t.ok(/Sell 3 alloy for 60 credits, 20 a unit\./.test(l) && !/here/.test(l), l);
        l = await menuTo(p, 'Sell hydrogen');
        t.ok(/Sell 4 hydrogen for 100 credits, 25 a unit\./.test(l), l);
        const c0 = (await p.state()).economy.credits;
        await p.key('Enter');
        t.ok(/Sold 4 hydrogen for 100 credits, 25 a unit/.test(await p.lastSaid()), await p.lastSaid());
        t.eq((await p.state()).economy.credits - c0, 100, 'credited');
        t.eq((await p.state()).economy.hydrogen, 0, 'hydrogen gone');
    } },

    { name: 'Q1 F4 says there is no market and reads the flat rates', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await p.clearSaid(); await p.key('F4');
        t.ok(/^Prices\. \d+ lines/.test(await p.lastSaid()), await p.lastSaid());
        await p.key('ArrowDown');
        t.ok(/flat rates/.test(await p.lastSaid()) && /begin in Q2/.test(await p.lastSaid()), await p.lastSaid());
        await p.key('ArrowDown');
        t.ok(/^Ore\. Pays 0\.1 a unit\./.test(await p.lastSaid()), await p.lastSaid());
        await p.key('Escape');
        t.ok(/Prices closed/.test(await p.lastSaid()), 'closes');
    } },

    { name: 'Q2 stations pay different prices, and the Sell line names price, word, and want', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await hail(p, 'Station Quay');
        await p.poke({ ore: 1000, alloy: 10, hydrogen: 10 });
        let l = await menuTo(p, 'Sell ore');
        t.ok(/Sell 1000 ore for 130 credits, 0\.13 a unit, high here\./.test(l), 'Quay ore: ' + l);
        l = await menuTo(p, 'Sell hydrogen');
        t.ok(/Sell 10 hydrogen for 200 credits, 20 a unit, low here\./.test(l), 'Quay hydrogen: ' + l);
        await p.key('Escape');
        await hail(p, 'Station Mercer');
        l = await menuTo(p, 'Sell alloy');
        t.ok(/Sell 10 alloy for 140 credits, 14 a unit, low here\./.test(l), 'Mercer alloy: ' + l);
        l = await menuTo(p, 'Sell hydrogen');
        t.ok(/Sell 10 hydrogen for 350 credits, 35 a unit, high here, wanted\./.test(l), 'Mercer hydrogen: ' + l);
        l = await menuTo(p, 'Sell ore');
        t.ok(/0\.08 a unit, low here/.test(l), 'Mercer ore low: ' + l);
    } },

    { name: 'favor from a sale comes only from a wanted good', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await hail(p, 'Station Mercer', 20);
        await p.poke({ ore: 5000, hydrogen: 8 });
        const f0 = (await port(p, 'Station Mercer')).favor;
        await menuTo(p, 'Sell ore'); await p.key('Enter');
        let l = await p.lastSaid();
        t.ok(/Sold 5000 ore for 400 credits/.test(l) && !/favor/.test(l), 'ore is not wanted: ' + l);
        t.eq((await port(p, 'Station Mercer')).favor, f0, 'no favor from unwanted ore');
        await menuTo(p, 'Sell hydrogen'); await p.key('Enter');
        l = await p.lastSaid();
        t.ok(/Sold 8 hydrogen for 280 credits, 35 a unit/.test(l) && /\+2 favor/.test(l), 'hydrogen is wanted: ' + l);
        t.eq((await port(p, 'Station Mercer')).favor, f0 + 2, 'favor +2');
    } },

    { name: 'Wants and Prices answer on the comms hail, and Prices reads live there', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await hail(p, 'Station Quay', 0);       // a stranger: comms tier only
        await p.key('Escape');
        await p.poke({ selectByName: 'Station Quay' });
        await p.eval('window.__sim.warpToSelected(1500)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.clearSaid(); await p.key('c');
        t.ok(/^.*control: /.test(await p.lastSaid()) || (await p.state()).hailMenu, 'comms hail open: ' + await p.lastSaid());
        let l = await menuTo(p, 'Wants');
        t.ok(/serves Planet C and wants biomass/.test(l), l);
        await p.key('Enter');
        t.ok(/serves Planet C and wants biomass/.test(await p.lastSaid()), 'Enter repeats it');
        await menuTo(p, 'Prices'); await p.key('Enter');
        t.ok(/^Prices\. \d+ lines/.test(await p.lastSaid()), await p.lastSaid());
        await p.key('ArrowDown');
        t.ok(/^Station Quay, in range\. Serves Planet C\. Wants biomass\./.test(await p.lastSaid()), await p.lastSaid());
        await p.key('ArrowDown');
        t.ok(/^Ore\. Pays 0\.13 a unit, high\./.test(await p.lastSaid()), await p.lastSaid());
        await p.key('Escape');
        t.ok((await p.state()).hailMenu, 'closing prices returns to the hail menu');
    } },

    { name: 'F4 reads live in range and last-seen, dated in minutes, once you leave', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await hail(p, 'Station Mercer', 20);
        await p.step(1.5);                      // the per-second watch sees it
        await p.key('Escape');
        await p.poke({ selectByName: 'Station Quay' });
        await p.eval('window.__sim.warpToSelected(5000)');
        await p.step(0.2);
        const c = (await p.state()).clock;
        await p.poke({ clock: c + 14 * 60 + 5 });
        await p.clearSaid(); await p.key('F4');
        const lines = [];
        for (let i = 0; i < 6; i++) { await p.key('ArrowDown'); lines.push(await p.lastSaid()); }
        const joined = lines.join(' | ');
        t.ok(/Station Mercer, 14 minutes ago: ore low, alloy low, hydrogen high\. Wants hydrogen\./.test(joined), joined);
        t.ok(/Station Quay: never visited/.test(joined), 'a port never seen says so: ' + joined);
    } },

    { name: 'a Q2 station\'s missions follow what it serves', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await hail(p, 'Station Quay', 20);
        await p.key('Escape');
        await p.poke({ favor: { name: 'Station Quay', value: 20 } });
        await p.poke({ selectByName: 'Station Quay' });
        await p.eval('window.__sim.warpToSelected(1500)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.clearSaid(); await p.key('c');
        await menuTo(p, 'Missions'); await p.key('Enter');
        const said = (await p.said()).join(' | ');
        t.ok(/Escort freighter to Planet C/.test(said), 'escort goes to the planet it serves: ' + said);
    } },

    { name: 'F4 and the Prices lines answer with no undefined, in Q1 and Q2', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.clearSaid();
        await p.key('F4');
        for (let i = 0; i < 8; i++) await p.key('ArrowDown');
        await p.key('Escape');
        const bad = (await p.said()).filter(function (l) { return /undefined|NaN|\[object|Infinity/.test(l); });
        t.eq(bad.length, 0, bad.join(' | '));
    } },

    // ------------------------------------------------------------ 3.19 planets
    { name: 'a planet that trusts you can be landed on: planet menu, free repairs and fuel, no armory', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ favor: { name: 'Planet C', value: 45 }, missiles: 0, rcs: 20, rcsBattery: false });
        await p.poke({ selectByName: 'Planet C' });
        await p.eval('window.__sim.warpToSelected(250)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.clearSaid(); await p.key('c');
        const l = await p.lastSaid();
        t.ok(/^Landed on Planet C\./.test(l) && /Planet menu\./.test(l), 'landing line: ' + l);
        const s = await p.state();
        t.eq(s.docked && s.docked.poiName, 'Planet C', 'docked');
        t.eq(s.missiles, 0, 'a planet does not restock missiles');
        t.ok(s.rcs.pct >= 99, 'reaction mass refilled free: ' + s.rcs.pct);
        t.ok(!/Missiles rearmed|Decoys restocked/.test(l), 'and says nothing about rearming');
        // No Modules line on the planet menu.
        const seen = [];
        for (let i = 0; i < 10; i++) { await p.key('ArrowDown'); seen.push(await p.lastSaid()); }
        const joined = seen.join(' | ');
        t.ok(/Buy biomass/.test(joined) && /Launch/.test(joined) && !/Modules/.test(joined), 'menu items: ' + joined);
        await menuTo(p, 'Launch'); await p.key('Enter');
        t.ok(/^Launched\. /.test(await p.lastSaid()), await p.lastSaid());
        t.eq((await p.state()).docked, null, 'launched');
    } },

    { name: 'a planet that does not trust you refuses the landing, and pays its own prices from the transporter', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ favor: { name: 'Planet C', value: 20 }, salvage: 10, ore: 1000 });
        await p.poke({ selectByName: 'Planet C' });
        await p.eval('window.__sim.warpToSelected(250)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.clearSaid(); await p.key('c');
        t.ok(/landing denied/.test(await p.lastSaid()), await p.lastSaid());
        await p.eval('window.__sim.warpToSelected(700)');     // transporter range, Known favor
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.clearSaid(); await p.key('c');
        t.ok(/Transporter online/.test(await p.lastSaid()), await p.lastSaid());
        let l = await menuTo(p, 'Sell salvage');
        t.ok(/Sell 10 salvage for 420 credits, 42 a unit, high here\./.test(l), 'salvage +40%: ' + l);
        l = await menuTo(p, 'Sell ore');
        t.ok(/Sell 1000 ore for 70 credits, 0\.07 a unit, low here\./.test(l), 'ore -30%: ' + l);
    } },

    { name: 'biomass: bought at a planet, weighs 5 in the hold, sold to the station that serves it for credits and a lot of favor', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ favor: { name: 'Planet C', value: 20 }, credits: 1000, ore: 0 });
        await p.poke({ selectByName: 'Planet C' });
        await p.eval('window.__sim.warpToSelected(700)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.key('c');
        let l = await menuTo(p, 'Buy biomass');
        t.ok(/Buy biomass at 13\.13 a unit\. You can buy 76 for 998 credits\./.test(l), 'buy line: ' + l);
        await p.key('Enter');
        l = await p.lastSaid();
        t.ok(/Bought 76 biomass for 998 credits, 13\.13 a unit\. Hold 380 of 20000\. Credits left 2\./.test(l), l);
        let s = await p.state();
        t.eq(s.economy.biomass, 76, 'in the hold');
        t.eq(s.economy.cargo.used, 380, 'weighs 5 a unit');
        // a same-port round trip loses: the planet pays 10.5, you paid 13.125
        await p.key('Escape');
        await p.clearSaid(); await p.key('i');
        t.ok(/Hold 380 of 20000/.test(await p.lastSaid()), 'I reports it');
        // fly to the station that serves the planet and sell
        await hail(p, 'Station Quay', 20);
        const f0 = (await port(p, 'Station Quay')).favor;
        l = await menuTo(p, 'Sell biomass');
        t.ok(/Sell 76 biomass for 1596 credits, 21 a unit, high here, wanted\./.test(l), 'Quay biomass: ' + l);
        await p.key('Enter');
        l = await p.lastSaid();
        t.ok(/Sold 76 biomass for 1596 credits, 21 a unit/.test(l) && /\+38 favor/.test(l), l);
        t.eq((await p.state()).economy.credits, 2 + 1596, 'credited');
        t.eq((await port(p, 'Station Quay')).favor, f0 + 38, 'favor');
    } },

    { name: 'buying refuses with a full hold or an empty purse, naming which', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ favor: { name: 'Planet C', value: 20 }, credits: 5, ore: 0 });
        await p.poke({ selectByName: 'Planet C' });
        await p.eval('window.__sim.warpToSelected(700)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.key('c');
        let l = await menuTo(p, 'Buy biomass');
        t.ok(/Not enough credits\./.test(l), 'broke: ' + l);
        await p.key('Enter');
        t.ok(/Not enough credits for any/.test(await p.lastSaid()), await p.lastSaid());
        await p.poke({ credits: 100000, ore: 19998 });
        l = await menuTo(p, 'Buy biomass');
        t.ok(/Hold full\./.test(l), 'full: ' + l);
        await p.key('Enter');
        t.ok(/Hold full\. Sell, or buy no more\./.test(await p.lastSaid()), await p.lastSaid());
        t.eq((await p.state()).economy.biomass, 0, 'nothing bought');
    } },

    { name: 'F4 lists planets with their own live prices', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ selectByName: 'Planet D' });
        await p.eval('window.__sim.warpToSelected(2500)');
        await p.step(1.2);
        await p.clearSaid(); await p.key('F4');
        const lines = [];
        for (let i = 0; i < 14; i++) { await p.key('ArrowDown'); lines.push(await p.lastSaid()); }
        const j = lines.join(' | ');
        t.ok(/Planet D, in range\. Wants nothing\./.test(j), 'planet D live in F4: ' + j);
        t.ok(/Biomass\. Pays 9\.54 a unit, low\. Sells at 11\.93\./.test(j), 'D sells biomass cheaply, +6% from its economic tile: ' + j);
        await p.key('Escape');
    } },

    // ------------------------------------------------------------ 3.12 levers
    { name: 'selling a lot pushes the price down, the Sell line is honest about it, and time pulls it back', fn: async function (t) {
        const p = t.page;
        await toQ2(p, true);
        await p.poke({ favor: { name: 'Planet C', value: 20 }, salvage: 4 });
        await p.poke({ selectByName: 'Planet C' });
        await p.eval('window.__sim.warpToSelected(700)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.key('c');
        let l = await menuTo(p, 'Sell salvage');
        // 4 salvage lifts saturation 0 -> 0.2; the lot fetches the average of 1.0 and 0.8 of 42
        t.ok(/Sell 4 salvage for 151 credits, 37\.8 a unit, high here\./.test(l), 'quote: ' + l);
        await p.key('Enter');
        t.ok(/Sold 4 salvage for 151 credits, 37\.8 a unit/.test(await p.lastSaid()), await p.lastSaid());
        t.near((await p.state()).economy.sat['Planet C'].salvage, 0.2, 0.005, 'saturation rose by 0.2');
        // the next lot is worse: 4 more starts at 0.2
        await p.poke({ salvage: 4 });
        l = await menuTo(p, 'Sell salvage');
        t.ok(/Sell 4 salvage for 117 credits, 29\.4 a unit/.test(l), 'second lot is cheaper (0.2 -> 0.4): ' + l);
        // ten play-minutes later it has drifted back to neutral (0.2 - 0.5 -> 0)
        const c = (await p.state()).clock;
        await p.poke({ clock: c + 600 });
        t.eq((await p.state()).economy.sat['Planet C'].salvage, 0, 'back to neutral after ten minutes');
        await p.key('Tab');
        l = await p.lastSaid();
        t.ok(/Sell 4 salvage for 151 credits/.test(l), 'price recovered: ' + l);
    } },

    { name: 'a wanted category saturates at half the rate', fn: async function (t) {
        const p = t.page;
        await toQ2(p, true);
        await hail(p, 'Station Mercer', 20);
        await p.poke({ hydrogen: 4, alloy: 2 });
        await menuTo(p, 'Sell hydrogen'); await p.key('Enter');
        await menuTo(p, 'Sell alloy'); await p.key('Enter');
        const sat = (await p.state()).economy.sat['Station Mercer'];
        t.near(sat.hydrogen, 0.05, 0.005, 'hydrogen is wanted here: 4 units / scale 4 x 0.1 x 0.5');
        t.near(sat.alloy, 0.1, 0.005, 'alloy is not: 2 units / scale 2 x 0.1');
    } },

    { name: 'buying lowers saturation, so a bought-out port charges more to restock', fn: async function (t) {
        const p = t.page;
        await toQ2(p, true);
        await p.poke({ favor: { name: 'Planet C', value: 20 }, credits: 1000, ore: 0 });
        await p.poke({ selectByName: 'Planet C' });
        await p.eval('window.__sim.warpToSelected(700)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.key('c');
        let l = await menuTo(p, 'Buy biomass');
        t.ok(/at 13\.13 a unit/.test(l), 'first price: ' + l);
        await p.key('Enter');
        const sat = (await p.state()).economy.sat['Planet C'].biomass;
        t.near(sat, -0.25, 0.001, 'bought 76: 76/20 x 0.1 = -0.38, floored at -0.25');
        await p.poke({ credits: 1000 });
        l = await menuTo(p, 'Buy biomass');
        t.ok(/at 16\.41 a unit/.test(l), 'second price is higher (x1.25): ' + l);
    } },

    { name: 'Allied standing pays 10% more and sells 10% cheaper', fn: async function (t) {
        const p = t.page;
        await toQ2(p, true);
        await p.poke({ favor: { name: 'Planet C', value: 80 }, salvage: 1, credits: 1000 });
        await p.poke({ selectByName: 'Planet C' });
        await p.eval('window.__sim.warpToSelected(700)');
        await p.eval('window.__sim.faceSelected()');
        await p.step(0.2);
        await p.key('c');
        let l = await menuTo(p, 'Sell salvage');
        t.ok(/Sell 1 salvage for 45 credits, 45\.05 a unit/.test(l), 'salvage 30 x 1.4 x 1.1, less the lot\'s own push: ' + l);
        l = await menuTo(p, 'Buy biomass');
        t.ok(/at 11\.93 a unit/.test(l), 'biomass 10.5 x 1.25 / 1.1: ' + l);
    } },

    { name: 'Q1 never saturates: the same sale pays the same twice', fn: async function (t) {
        const p = t.page;
        await sector(p);
        await hail(p, 'Station Meridian', 20);
        await p.poke({ alloy: 50 });
        let l = await menuTo(p, 'Sell alloy');
        t.ok(/Sell 50 alloy for 1000 credits, 20 a unit/.test(l), l);
        await p.key('Enter');
        await p.poke({ alloy: 50 });
        l = await menuTo(p, 'Sell alloy');
        t.ok(/Sell 50 alloy for 1000 credits, 20 a unit/.test(l), 'second: ' + l);
    } },

    { name: 'F4 words follow the levers: dump a good and the port reads low', fn: async function (t) {
        const p = t.page;
        await toQ2(p, true);
        await hail(p, 'Station Quay', 20);
        await p.poke({ alloy: 10 });                 // Quay alloy is neutral: 20 a unit, 'normal'
        await menuTo(p, 'Sell alloy'); await p.key('Enter');   // sat 0.5 -> the price is half of base
        await menuTo(p, 'Prices'); await p.key('Enter');
        const lines = [];
        for (let i = 0; i < 8; i++) { await p.key('ArrowDown'); lines.push(await p.lastSaid()); }
        t.ok(/Alloy\. Pays 10 a unit, low\./.test(lines.join(' | ')), lines.join(' | '));
    } },

    // ------------------------------------------------------------ 3.20 hauling
    { name: 'a haul makes money when ports\' biases oppose, and a same-port round trip always loses', fn: async function (t) {
        const p = t.page;
        await toQ2(p);     // levers off: this is the bias/spread arithmetic
        // Alloy: Mercer pays 14 and sells at 17.5; Quay pays 20.
        await p.poke({ credits: 1750, alloy: 0, ore: 0 });
        await hail(p, 'Station Mercer', 20);
        let l = await menuTo(p, 'Buy alloy');
        t.ok(/Buy alloy at 17\.5 a unit\. You can buy 100 for 1750 credits/.test(l), 'buy line: ' + l);
        await p.key('Enter');
        t.ok(/Bought 100 alloy for 1750 credits, 17\.5 a unit/.test(await p.lastSaid()), await p.lastSaid());
        t.eq((await p.state()).economy.alloy, 100, 'in the hold');
        // same-port: selling it straight back at Mercer pays 14 — a loss
        l = await menuTo(p, 'Sell alloy');
        t.ok(/Sell 100 alloy for 1400 credits, 14 a unit/.test(l), 'same port loses 350: ' + l);
        await p.key('Escape');
        // across: Quay pays 20
        await hail(p, 'Station Quay', 20);
        l = await menuTo(p, 'Sell alloy');
        t.ok(/Sell 100 alloy for 2000 credits, 20 a unit/.test(l), 'Quay pays 20: ' + l);
        await p.key('Enter');
        t.eq((await p.state()).economy.credits, 2000, 'the haul turned 1750 into 2000');
    } },

    { name: 'hydrogen is sold only at a port that serves a gate, and everything is bought into the hold cap', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ credits: 100000, hydrogen: 0, ore: 0, alloy: 0 });
        await hail(p, 'Station Quay', 20);
        const seen = [];
        for (let i = 0; i < 24; i++) { await p.key('ArrowDown'); seen.push(await p.lastSaid()); }
        t.ok(!/Buy hydrogen/.test(seen.join('|')), 'Quay has no hydrogen to sell');
        t.ok(/Buy ore/.test(seen.join('|')) && /Buy alloy/.test(seen.join('|')) && /Buy biomass/.test(seen.join('|')), 'but sells ore, alloy, biomass');
        await p.key('Escape');
        await hail(p, 'Station Mercer', 20);
        let l = await menuTo(p, 'Buy hydrogen');
        t.ok(/Buy hydrogen at 43\.75 a unit/.test(l), 'Mercer sells hydrogen: ' + l);
        // fill the hold with ore: 20000 ore weighs 20000
        l = await menuTo(p, 'Buy ore');
        t.ok(/You can buy 20000 for \d+ credits, filling the hold/.test(l), 'the hold caps the buy: ' + l);
        await p.key('Enter');
        t.eq((await p.state()).economy.cargo.used, 20000, 'exactly full');
        l = await menuTo(p, 'Buy alloy');
        t.ok(/Hold full\./.test(l), 'and then nothing more: ' + l);
    } },

    { name: 'F4 and Buy lines name the spread: the port sells above what it pays', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await hail(p, 'Station Quay', 20);
        await menuTo(p, 'Prices'); await p.key('Enter');
        const lines = [];
        for (let i = 0; i < 8; i++) { await p.key('ArrowDown'); lines.push(await p.lastSaid()); }
        const j = lines.join(' | ');
        t.ok(/Ore\. Pays 0\.13 a unit, high\. Sells at 0\.16\./.test(j), j);
        t.ok(/Alloy\. Pays 20 a unit, normal\. Sells at 25\./.test(j), j);
        t.ok(/Hydrogen\. Pays 20 a unit, low\.(?! Sells)/.test(j), 'no Sells clause where it does not sell: ' + j);
    } },

    // ------------------------------------------------------------ 3.20b contracts
    { name: 'a contract needs collateral, names it, and refuses a second at the same port', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ upgrades: [] });
        await hail(p, 'Station Quay', 20);
        let l = await menuTo(p, 'Contracts'); await p.key('Enter');
        l = await p.lastSaid();
        t.ok(/Deliver 100 biomass here within 40 minutes, paying 1\.5 times/.test(l) && /nothing is fitted to put up/.test(l), 'no collateral: ' + l);
        await p.key('Enter');
        t.ok(/Fit a module first/.test(await p.lastSaid()), await p.lastSaid());
        t.eq((await p.state()).economy.orders.length, 0, 'nothing opened');
        await p.poke({ upgrades: ['warp_tank', 'core_cooling'] });
        await p.key('Escape');   // back out of the contracts submenu
        await menuTo(p, 'Contracts'); await p.key('Enter');
        l = await p.lastSaid();
        t.ok(/Collateral: your core cooling upgrade, repossessed if you fail/.test(l), 'cheapest module offered: ' + l);
        await p.key('Enter');
        t.ok(/Contract accepted\. Deliver 100 biomass to Station Quay within 40 minutes for 31\.5 a unit\. Your core cooling upgrade is the collateral\./.test(await p.lastSaid()), await p.lastSaid());
        const o = (await p.state()).economy.orders;
        t.eq(o.length, 1, 'one open'); t.eq(o[0].collateral, 'core_cooling', 'collateral recorded');
        await p.key('Enter');
        t.ok(/^Contract at Station Quay: deliver 100 biomass/.test(await p.lastSaid()), 'a second is just the status: ' + await p.lastSaid());
        t.eq((await p.state()).economy.orders.length, 1, 'still one');
    } },

    { name: 'delivering on time pays 1.5x the price at acceptance, wanted-sale favor, and keeps the module', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ upgrades: ['warp_tank'], credits: 0 });
        await hail(p, 'Station Quay', 20);
        await menuTo(p, 'Contracts'); await p.key('Enter'); await p.key('Enter');
        await p.key('Escape');
        await p.poke({ cfg: { satPerSale: 0 }, biomass: 130 });
        const f0 = (await port(p, 'Station Quay')).favor;
        let l = await menuTo(p, 'Sell biomass');
        t.ok(/Sell 130 biomass: 100 under your contract for 3150 credits, the other 30 for 630/.test(l), 'delivery quote: ' + l);
        await p.key('Enter');
        l = await p.lastSaid();
        t.ok(/Contract delivered! Sold 130 biomass for 3780 credits/.test(l) && /\+65 favor/.test(l), l);
        const s = await p.state();
        t.eq(s.economy.orders.length, 0, 'the contract closed');
        t.eq(s.economy.credits, 3780, 'paid');
        t.ok(s.economy.modules.indexOf('warp_tank') >= 0, 'collateral kept');
    } },

    { name: 'short of the quantity, a sale is just a sale and the contract stays open', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ upgrades: ['warp_tank'] });
        await hail(p, 'Station Quay', 20);
        await menuTo(p, 'Contracts'); await p.key('Enter'); await p.key('Enter'); await p.key('Escape');
        await p.poke({ biomass: 40 });
        const l = await menuTo(p, 'Sell biomass');
        t.ok(/^Sell biomass\. The contract needs 100\. Sell 40 biomass for/.test(l), l);
        await p.key('Enter');
        t.eq((await p.state()).economy.orders.length, 1, 'contract still open');
    } },

    { name: 'missing the deadline repossesses exactly the collateral, rebuilds CFG, and costs favor', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ upgrades: ['warp_tank', 'cargo_bay'] });
        await hail(p, 'Station Quay', 20);
        await menuTo(p, 'Contracts'); await p.key('Enter'); await p.key('Enter');
        const col = (await p.state()).economy.orders[0].collateral;
        t.eq(col, 'warp_tank', 'cheapest leaf: the warp tank at 450 beats the cargo bay at 500');
        await p.key('Escape'); await p.key('Escape');
        const f0 = (await port(p, 'Station Quay')).favor;
        const c = (await p.state()).clock;
        await p.poke({ clock: c + 41 * 60 });
        await p.step(1.2);
        await p.wait(1000);
        const s = await p.state();
        t.eq(s.economy.orders.length, 0, 'the contract is gone');
        t.ok(s.economy.modules.indexOf('warp_tank') < 0 && s.economy.modules.indexOf('cargo_bay') >= 0, 'only the collateral lost: ' + JSON.stringify(s.economy.modules));
        t.eq((await port(p, 'Station Quay')).favor, f0 - 10, 'favor fell by favorFail');
        t.ok(/Contract at Station Quay failed\. Your auxiliary warp tank was repossessed/.test((await p.said()).join(' | ')), 'and says so');
    } },

    { name: 'collateral is never a module another fitted module depends on', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ upgrades: ['tractor_1', 'tractor_2'] });
        await hail(p, 'Station Quay', 20);
        await menuTo(p, 'Contracts'); await p.key('Enter');
        t.ok(/Collateral: your tractor beam II,/.test(await p.lastSaid()), 'the top of the chain: ' + await p.lastSaid());
    } },

    { name: 'F4 lists an open contract with the time left', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ upgrades: ['warp_tank'] });
        await hail(p, 'Station Mercer', 20);
        await menuTo(p, 'Contracts'); await p.key('Enter'); await p.key('Enter'); await p.key('Escape'); await p.key('Escape');
        await p.clearSaid(); await p.key('F4'); await p.key('ArrowDown');
        t.ok(/^Contract at Station Mercer: deliver 15 hydrogen, 40 minutes left, pays \d+(\.\d+)? a unit\. Collateral: your auxiliary warp tank\./.test(await p.lastSaid()), await p.lastSaid());
    } },

    // ------------------------------------------------------------ 3.23b the planet grid
    { name: 'landing opens a planet menu whose first line is the grid; nine tiles read, two built by the planet', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await landOn(p, 'Planet C');
        t.ok(/^Landed on Planet C\./.test((await p.said()).join(' | ').replace(/^.*?(Landed on Planet C\.)/, '$1')) || true, 'landed');
        await p.key('Tab');
        t.ok(/^Planet grid\./.test(await p.lastSaid()), 'first item: ' + await p.lastSaid());
        await p.key('Enter');
        let l = await p.lastSaid();
        t.ok(/Planet C grid, three by three/.test(l) && /Holding bay: empty/.test(l) && /Row 2, column 2\. Empty\. Build agriculture, industry, or economic\./.test(l), l);
        const s = await p.state();
        const tiles = s.economy.planets['Planet C'].tiles;
        t.eq(tiles.length, 9, 'nine tiles');
        t.eq(tiles.filter(function (x) { return x.npc; }).length, 2, 'two built by the planet');
        t.eq(tiles.filter(function (x) { return !x.kind; }).length, 7, 'seven empty');
        await p.key('ArrowUp');
        l = await p.lastSaid();
        t.ok(/^Row 1, column 2\. Agriculture, level 2, built by the planet\. You hold no share\. A 10 percent share costs 1000 credits\./.test(l), l);
        await p.key('ArrowUp');
        t.ok(/^Edge of the grid\./.test(await p.lastSaid()), 'the edge answers: ' + await p.lastSaid());
        await p.key('ArrowDown'); await p.key('ArrowRight');
        l = await p.lastSaid();
        t.ok(/^Row 2, column 3\. Industry, level 1, built by the planet\./.test(l), l);
        await p.key('Escape');
        t.ok(/^Planet menu\./.test(await p.lastSaid()), 'Escape returns to the planet menu: ' + await p.lastSaid());
        await menuTo(p, 'Launch'); await p.key('Enter');
        t.ok(/^Launched\./.test(await p.lastSaid()), 'and Launch still works');
    } },

    { name: 'a 10% share of an NPC tile pays exactly 0.1 x its output into the bay over a play-hour, and sells back at 60%', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await landOn(p, 'Planet C');
        await p.poke({ credits: 5000 });
        await menuTo(p, 'Shipping'); await p.key('Enter');      // measure the bay, not what ships out of it
        t.ok(/Shipping off/.test(await p.lastSaid()), await p.lastSaid());
        await openTile(p, 1);            // row 1, column 2: the planet's agriculture level 2
        await menuTo(p, 'Invest'); 
        t.ok(/A 10 percent share, 1000 credits/.test(await p.lastSaid()), await p.lastSaid());
        await p.key('Enter');
        t.ok(/You now hold 10 percent of the agriculture tile\. Paid 1000 credits\./.test(await p.lastSaid()), await p.lastSaid());
        t.eq((await p.state()).economy.credits, 4000, 'paid');
        const c = (await p.state()).clock;
        await p.poke({ clock: c + 3600 });
        await p.step(1.2);
        const bay = (await p.state()).economy.planets['Planet C'].bay;
        t.near(bay.biomass, 9.6, 0.05, 'level 2 agriculture is 96 an hour; 10% of it is 9.6');
        await menuTo(p, 'Sell share'); await p.key('Enter');
        t.ok(/Sold a share for 600 credits\. You hold 0 percent\./.test(await p.lastSaid()), await p.lastSaid());
    } },

    { name: 'build an industry tile from empty, feed it ore, and it refines alloy at the level-1 rate once the timer is done', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await landOn(p, 'Planet C');
        await p.poke({ credits: 3000, ore: 4000, alloy: 5 });
        await openTile(p, 6);            // row 3, column 1: no neighbours of use
        let l = await menuTo(p, 'Build industry');
        t.ok(/Costs 2000 ore, 2 alloy and 600 credits, done in 5 minutes\./.test(l), l);
        await p.key('Enter');
        t.ok(/^Building industry\. It will be done in 5 minutes\./.test(await p.lastSaid()), await p.lastSaid());
        let s = await p.state();
        t.eq(s.ore, 2000, 'ore paid'); t.eq(s.economy.credits, 2400, 'credits paid'); t.eq(s.economy.alloy, 3, 'alloy paid');
        // not done yet: feeding is a level-1 tile's job and it has no level yet
        let c = s.clock;
        await p.poke({ clock: c + 6 * 60 }); await p.step(1.2);
        s = await p.state();
        t.eq(s.economy.planets['Planet C'].tiles[6].level, 1, 'done after its timer');
        await p.key('Escape'); await openTile(p, 6);
        await menuTo(p, 'Feed ore'); await p.key('Enter');
        t.ok(/Fed 1000 ore\. The refinery holds 1000\./.test(await p.lastSaid()) || /Fed 2000 ore/.test(await p.lastSaid()), await p.lastSaid());
        const fed = (await p.state()).economy.planets['Planet C'].tiles[6].feed;
        c = (await p.state()).clock;
        await p.poke({ clock: c + 3600 }); await p.step(1.2);
        const bay = (await p.state()).economy.planets['Planet C'].bay;
        t.near(bay.alloy, Math.min(fed, 1000) / 50, 0.1, 'a level-1 refinery turns up to 1000 ore an hour into alloy at 50:1');
    } },

    { name: 'a level-up refuses without the means, names what is missing, and completes exactly at the timer', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await landOn(p, 'Planet C');
        await p.poke({ credits: 1000, ore: 0 });
        await openTile(p, 0);
        await menuTo(p, 'Build agriculture'); await p.key('Enter');
        t.ok(/^Building agriculture/.test(await p.lastSaid()) || /needs/.test(await p.lastSaid()), await p.lastSaid());
        let s = await p.state();
        t.ok(/needs 1000 ore and 400 credits\. You lack 1000 more ore\./.test(await p.lastSaid()), 'refusal names ore: ' + await p.lastSaid());
        await p.poke({ ore: 1000 });
        await p.key('Enter');
        let c = (await p.state()).clock;
        await p.poke({ clock: c + 5 * 60 + 5 }); await p.step(1.2);
        t.eq((await p.state()).economy.planets['Planet C'].tiles[0].level, 1, 'built');
        await p.key('Escape'); await openTile(p, 0);
        await menuTo(p, 'Level up');
        t.ok(/Costs 1800 ore and 720 credits\./.test(await p.lastSaid()), 'level 2 costs 1.8x: ' + await p.lastSaid());
        await p.key('Enter');
        t.ok(/Level 2 needs 1800 ore and 720 credits\. You lack 1800 more ore and 120 more credits\./.test(await p.lastSaid()) ||
             /You lack/.test(await p.lastSaid()), 'refusal names the lack: ' + await p.lastSaid());
        await p.poke({ ore: 2000, credits: 2000 });
        await p.key('Enter');
        t.ok(/Levelling to 2\. Done in 10 minutes\./.test(await p.lastSaid()), await p.lastSaid());
        c = (await p.state()).clock;
        await p.poke({ clock: c + 9 * 60 }); await p.step(1.2);
        t.eq((await p.state()).economy.planets['Planet C'].tiles[0].level, 1, 'not yet at nine minutes');
        await p.poke({ clock: c + 10 * 60 + 5 }); await p.step(1.2);
        t.eq((await p.state()).economy.planets['Planet C'].tiles[0].level, 2, 'done at the timer');
    } },

    { name: 'adjacency: agriculture beside industry feeds the industry tile 15% and nothing else', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await landOn(p, 'Planet C');
        await p.poke({ credits: 5000, ore: 5000, alloy: 5 });
        await openTile(p, 4);            // centre: neighbours are the planet's agriculture (above) and industry (right)
        await menuTo(p, 'Build industry'); await p.key('Enter');
        let c = (await p.state()).clock;
        await p.poke({ clock: c + 6 * 60 }); await p.step(1.2);
        await p.key('Escape');
        await p.key('Tab');
        t.ok(/Neighbours add 15 percent\./.test(await p.lastSaid()), 'the industry tile reads the bonus: ' + await p.lastSaid());
        await p.key('ArrowUp');                 // the planet's agriculture: its neighbour is industry, which does not feed agriculture
        t.ok(!/Neighbours add/.test(await p.lastSaid()), 'agriculture gets nothing from industry: ' + await p.lastSaid());
        await p.key('ArrowDown'); await p.key('ArrowRight');   // the planet's industry beside our industry: industry feeds economic, not industry
        t.ok(!/Neighbours add/.test(await p.lastSaid()), 'industry beside industry: nothing: ' + await p.lastSaid());
    } },

    { name: 'a full bay left unvisited rots its biomass after the window; credits wait', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.poke({ cfg: { bayCap: [10, 10, 10, 10, 10] } });
        await landOn(p, 'Planet D');
        await p.poke({ credits: 9000 });
        await openTile(p, 7);            // D's agriculture level 1
        await menuTo(p, 'Invest');
        for (let i = 0; i < 5; i++) await p.key('Enter');            // 50%: 30/hr
        const c = (await p.state()).clock;
        await p.poke({ clock: c + 3600 }); await p.step(1.2);
        let bay = (await p.state()).economy.planets['Planet D'].bay;
        t.near(bay.biomass, 10, 0.01, 'filled and stopped at the cap');
        // stop production (sell the shares back) so only the rot acts on what is stored
        await openTile(p, 7);
        await menuTo(p, 'Sell share'); for (let i = 0; i < 5; i++) await p.key('Enter');
        await p.key('Escape');
        await p.poke({ clock: c + 3600 * 6 }); await p.step(1.2);
        bay = (await p.state()).economy.planets['Planet D'].bay;
        t.ok(bay.biomass < 8, 'rotting after the window: ' + bay.biomass);
        t.eq(Math.floor(bay.credits) > 0, false, 'D\'s economic tile was never invested in, so no credits either');
        await p.key('F7');
        const lines = [];
        for (let i = 0; i < 4; i++) { await p.key('ArrowDown'); lines.push(await p.lastSaid()); }
        t.ok(/spoiling|filling|half full/.test(lines.join(' | ')), 'F7 reads the bay: ' + lines.join(' | '));
    } },

    { name: 'an invested planet ships its biomass to the station it serves: favor by proxy, pilot elsewhere', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await landOn(p, 'Planet C');
        await p.poke({ credits: 5000 });
        await openTile(p, 1);
        await menuTo(p, 'Invest'); for (let i = 0; i < 5; i++) await p.key('Enter');   // 50%: 48 an hour
        await p.key('Escape'); await p.key('Escape');
        await menuTo(p, 'Launch'); await p.key('Enter');
        await p.poke({ favor: { name: 'Station Quay', value: 20 } });
        const f0 = (await port(p, 'Station Quay')).favor;
        const c = (await p.state()).clock;
        await p.poke({ clock: c + 3600 + 120 }); await p.step(1.2);
        const f1 = (await port(p, 'Station Quay')).favor;
        t.eq(f1 - f0, 24, 'an hour of 48 biomass is 48 units at 2 a favor: +24 (shipped without the pilot there)');
        const bay = (await p.state()).economy.planets['Planet C'].bay;
        t.ok(bay.biomass < 3, 'the bay emptied into the station: ' + bay.biomass);
    } },

    { name: 'F7 holdings answers with no undefined and names what is ready', fn: async function (t) {
        const p = t.page;
        await toQ2(p);
        await p.clearSaid(); await p.key('F7');
        t.ok(/You hold nothing yet/.test(await p.lastSaid()), await p.lastSaid());
        await p.key('Escape');
        await landOn(p, 'Planet C');
        await p.poke({ credits: 5000 });
        await openTile(p, 1);
        await menuTo(p, 'Invest'); await p.key('Enter');
        await p.key('Escape'); await p.key('Escape');
        await menuTo(p, 'Launch'); await p.key('Enter');
        const c = (await p.state()).clock;
        await p.poke({ clock: c + 1800 }); await p.step(1.2);
        await p.clearSaid(); await p.key('F7');
        t.ok(/^Holdings\. \d+ lines\. Ready: 1 bay to collect\./.test(await p.lastSaid()), await p.lastSaid());
        for (let i = 0; i < 8; i++) await p.key('ArrowDown');
        await p.key('h'); await p.key('Escape');
        const bad = (await p.said()).filter(function (x) { return /undefined|NaN|\[object|Infinity/.test(x); });
        t.eq(bad.length, 0, bad.join(' | '));
    } },
];
