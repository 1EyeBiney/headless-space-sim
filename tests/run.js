'use strict';
// node tests/run.js [substring-filter]
// Each file in tests/suites/ exports an array of { name, fn(t) }. Every test
// gets a brand-new page (empty profile, muted) so nothing leaks between them.
// t.ok(cond, msg) / t.eq(a, b, msg) / t.near(a, b, tol, msg) record failures
// without stopping the test, so one run reports everything that's wrong.
const fs = require('fs');
const path = require('path');
const { launch } = require('./lib');

async function main() {
    const filter = (process.argv[2] || '').toLowerCase();
    const files = fs.readdirSync(path.join(__dirname, 'suites')).filter(function (f) { return f.endsWith('.js'); }).sort();
    const tests = [];
    files.forEach(function (f) {
        require('./suites/' + f).forEach(function (t) { tests.push({ file: f, name: t.name, fn: t.fn, seed: t.seed, noBoot: t.noBoot }); });
    });
    const chosen = tests.filter(function (t) { return !filter || (t.file + ' ' + t.name).toLowerCase().indexOf(filter) >= 0; });
    if (!chosen.length) { console.log('no tests match "' + filter + '"'); process.exit(2); }

    const env = await launch();
    let pass = 0, fail = 0;
    const failures = [];
    const t0 = Date.now();
    try {
        for (const test of chosen) {
            const page = await env.newPage();
            const problems = [];
            const t = {
                page: page, base: env.base,
                ok: function (c, m) { if (!c) problems.push(m || 'assertion failed'); },
                eq: function (a, b, m) { if (a !== b) problems.push((m || 'eq') + ': expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a)); },
                near: function (a, b, tol, m) { if (typeof a !== 'number' || Math.abs(a - b) > tol) problems.push((m || 'near') + ': expected ' + b + ' ±' + tol + ', got ' + a); },
                fail: function (m) { problems.push(m); },
            };
            const started = Date.now();
            try {
                await page.fresh(env.base, test.seed);
                if (!test.noBoot) await page.boot();
                await test.fn(t);
                const errs = await page.errors();
                errs.forEach(function (e) { problems.push('page error: ' + e); });
            } catch (e) {
                problems.push('threw: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
            }
            const ms = Date.now() - started;
            if (problems.length) {
                fail++; failures.push({ test: test, problems: problems });
                console.log('FAIL  ' + test.file + ' :: ' + test.name + '  (' + ms + ' ms)');
                problems.forEach(function (p) { console.log('        - ' + p); });
            } else {
                pass++;
                console.log('ok    ' + test.file + ' :: ' + test.name + '  (' + ms + ' ms)');
            }
            try { await page.send('Target.closeTarget', { targetId: page.targetId }); page.ws.close(); } catch (e) { /* tab already closed */ }
        }
    } finally {
        await env.close();
    }
    console.log('\n' + pass + ' passed, ' + fail + ' failed, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
    process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.error(e); process.exit(2); });
