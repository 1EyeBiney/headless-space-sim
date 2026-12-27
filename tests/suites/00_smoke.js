'use strict';
// Boot, the Press-Enter page, the menu, and the three info screens.
const BAD = /undefined|NaN|\[object|Infinity|null\b/;

module.exports = [
    { name: 'Press-Enter page speaks and the live region is exposed', noBoot: true, fn: async function (t) {
        const p = t.page;
        const said = await p.said();
        t.ok(said.length > 0 && /Press Enter to begin/.test(said[0]), 'begin line spoken at load: ' + JSON.stringify(said[0]));
        // Exposure: the live region must not be inside a display:none subtree.
        const exposed = await p.eval('(function(){var e=document.getElementById("announce");var n=e;while(n){var cs=getComputedStyle(n);if(cs.display==="none"||n.hidden)return false;n=n.parentElement;}return true;})()');
        t.ok(exposed, 'live region must not sit inside a hidden / display:none ancestor');
        // A key before Enter re-speaks the line instead of dying silently.
        await p.clearSaid();
        await p.key('ArrowDown');
        const after = await p.said();
        t.ok(after.length > 0 && /Press Enter to begin/.test(after[after.length - 1]), 'a pre-Enter key re-speaks the begin line');
    } },

    { name: 'boots to the mission menu with no errors', fn: async function (t) {
        const s = await t.page.state();
        t.ok(s.menu, 'menu open');
        const said = (await t.page.said()).join(' | ');
        t.ok(/Mission menu/.test(said), 'menu announced');
    } },

    { name: 'every top-level menu item reads clean when browsed', fn: async function (t) {
        const p = t.page; const seen = [];
        for (let i = 0; i < 12; i++) { await p.key('ArrowDown'); seen.push(await p.lastSaid()); }
        seen.forEach(function (l) { t.ok(!BAD.test(l), 'bad text in menu line: ' + l); t.ok(l.length > 0, 'silent menu step'); });
        t.ok(seen.some(function (l) { return /Encounters/.test(l); }), 'Encounters item present');
    } },

    { name: 'every Encounters item reads clean when browsed', fn: async function (t) {
        const p = t.page;
        await p.key('e'); await p.key('Enter');
        const n = (await p.state()).menuSub.count;
        t.ok(n >= 10, 'expected at least 10 encounters, got ' + n);
        for (let i = 0; i < n; i++) { const l = await p.lastSaid(); t.ok(!BAD.test(l), 'bad text: ' + l); await p.key('ArrowDown'); }
    } },

    { name: 'F1 help, F2 ship screen, F3 resources open from the menu and read clean', fn: async function (t) {
        const p = t.page;
        for (const k of ['F1', 'F2', 'F3']) {
            await p.key(k);
            // Walk the whole virtual page with Down, checking every line.
            let prev = '', lines = 0;
            for (let i = 0; i < 400; i++) {
                await p.key('ArrowDown');
                const l = await p.lastSaid();
                t.ok(!BAD.test(l), k + ' line ' + i + ' has bad text: ' + l);
                lines++;
                if (l === prev && i > 3) break;
                prev = l;
            }
            t.ok(lines > 10, k + ' should be a real page, got ' + lines + ' lines');
            await p.key('Escape');
        }
    } },

    { name: 'Y totals line reads clean from the menu', fn: async function (t) {
        await t.page.key('y');
        const l = await t.page.lastSaid();
        t.ok(/credits/i.test(l) && !BAD.test(l), 'totals line: ' + l);
    } },
];
