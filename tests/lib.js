'use strict';
// Zero-dependency test harness for The Silence.
//   - a tiny static server over the repo root (random free port)
//   - headless Chrome/Edge driven over the DevTools protocol (Node's built-in
//     WebSocket, so no npm install and no browser download)
//   - requestAnimationFrame is stubbed out BEFORE the game loads, so the sim
//     advances only when a test calls __sim.step() — fully deterministic, and
//     none of the "rAF double-advances while I step manually" trouble the
//     browser-pane tests kept hitting. Real-time things (setTimeout chains:
//     the menu's 600 ms beat, beam ticks) still run on the real clock.
//   - the browser is started muted (--mute-audio) and pages boot with
//     mute + beacons off, so a test run never reaches anyone's speakers.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
    '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.txt': 'text/plain', '.md': 'text/plain',
    '.png': 'image/png', '.ico': 'image/x-icon' };

function startServer() {
    return new Promise(function (resolve) {
        const server = http.createServer(function (req, res) {
            let rel = decodeURIComponent(req.url.split('?')[0]);
            if (rel === '/') rel = '/index.html';
            const file = path.join(ROOT, rel);
            if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
                res.writeHead(404); res.end('not found'); return;
            }
            const size = fs.statSync(file).size;
            const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
            const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
            if (range) {
                const start = range[1] ? parseInt(range[1], 10) : 0;
                const end = range[2] ? parseInt(range[2], 10) : size - 1;
                res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes',
                    'Content-Range': 'bytes ' + start + '-' + end + '/' + size, 'Content-Length': end - start + 1 });
                fs.createReadStream(file, { start: start, end: end }).pipe(res);
            } else {
                res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size });
                fs.createReadStream(file).pipe(res);
            }
        });
        server.listen(0, '127.0.0.1', function () { resolve(server); });
    });
}

function findBrowser() {
    const c = [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    ];
    for (const p of c) if (fs.existsSync(p)) return p;
    throw new Error('No Chrome or Edge found');
}

const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

// Page-side helpers, injected before any game script runs.
const PRELOAD = function () {
    // Freeze the frame loop: the sim moves only via __sim.step().
    window.requestAnimationFrame = function () { return 0; };
    // Record everything the game says (the aria-live div) as it changes.
    window.__said = [];
    window.__errors = [];
    window.addEventListener('error', function (e) { window.__errors.push(String(e.message)); });
    window.addEventListener('unhandledrejection', function (e) { window.__errors.push('rejection: ' + String(e.reason)); });
    const startObs = function () {
        const el = document.getElementById('announce');
        if (!el) { return setTimeout(startObs, 5); }
        new MutationObserver(function () {
            const t = (el.textContent || '').replace(/\u200a/g, '');
            if (t) window.__said.push(t);
        }).observe(el, { childList: true, characterData: true, subtree: true });
    };
    document.addEventListener('DOMContentLoaded', startObs);
    // Key dispatch the way a real keyboard sends it. Space and other named
    // keys go through e.code with an empty e.key (what keyName() falls back
    // to) — dispatching key:'Space' is silently refused, a trap that cost a
    // lot of earlier "live-fire" claims their validity.
    window.__key = function (k, o) {
        o = o || {};
        const named = { Space: ' ' };
        let key = k, code = k;
        if (k === 'Space') { key = ''; code = 'Space'; }
        else if (/^[a-zA-Z]$/.test(k)) { code = 'Key' + k.toUpperCase(); key = o.shift ? k.toUpperCase() : k.toLowerCase(); }
        else if (/^[0-9]$/.test(k)) { code = 'Digit' + k; }
        else if (k === '[') { code = 'BracketLeft'; }
        else if (k === ']') { code = 'BracketRight'; key = o.shift ? '}' : ']'; }
        const init = { key: key, code: code, shiftKey: !!o.shift, ctrlKey: !!o.ctrl, altKey: !!o.alt, bubbles: true, cancelable: true };
        window.dispatchEvent(new KeyboardEvent('keydown', init));
        window.dispatchEvent(new KeyboardEvent('keyup', init));
    };
};

class Page {
    constructor(ws) {
        this.ws = ws; this.id = 0; this.pending = new Map(); this.consoleErrors = [];
        ws.addEventListener('message', (m) => {
            const d = JSON.parse(m.data);
            if (d.id && this.pending.has(d.id)) {
                const p = this.pending.get(d.id); this.pending.delete(d.id);
                d.error ? p.rej(new Error(d.error.message)) : p.res(d.result);
            } else if (d.method === 'Runtime.exceptionThrown') {
                const x = d.params.exceptionDetails;
                this.consoleErrors.push('exception: ' + ((x.exception && x.exception.description) || x.text));
            } else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') {
                this.consoleErrors.push('console.error: ' + d.params.args.map(function (a) { return a.value || a.description; }).join(' '));
            }
        });
    }
    send(method, params) {
        const id = ++this.id;
        return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params: params || {} })); });
    }
    // Evaluate an expression in the page; awaits promises; returns by value.
    async eval(expr) {
        const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) {
            const e = r.exceptionDetails;
            throw new Error('page eval failed: ' + ((e.exception && e.exception.description) || e.text) + '\n  in: ' + expr.slice(0, 200));
        }
        return r.result.value;
    }
    async goto(url) {
        await this.send('Page.navigate', { url });
        for (let i = 0; i < 200; i++) {
            if (await this.eval('document.readyState').catch(function () { return ''; }) === 'complete') return;
            await sleep(50);
        }
        throw new Error('page load timeout: ' + url);
    }
    // ---- game helpers ----
    state() { return this.eval('JSON.stringify(window.__sim.state())').then(JSON.parse); }
    poke(o) { return this.eval('window.__sim.poke(' + JSON.stringify(o) + ')'); }
    // Advance the simulation by `seconds` of game time, in 1/30 s chunks.
    step(seconds) { return this.eval('window.__sim.step(' + seconds + ')'); }
    key(k, o) { return this.eval('window.__key(' + JSON.stringify(k) + ',' + JSON.stringify(o || {}) + ')'); }
    async keys(list) { for (const k of list) await this.key(k); }
    said() { return this.eval('window.__said.slice()'); }
    lastSaid() { return this.eval('window.__said[window.__said.length-1] || ""'); }
    clearSaid() { return this.eval('window.__said.length = 0'); }
    errors() { return this.eval('window.__errors.slice()').then((e) => e.concat(this.consoleErrors)); }
    // Wait (real time) until fn(state) is true.
    async waitState(fn, label, ms) {
        const end = Date.now() + (ms || 5000);
        for (;;) {
            const s = await this.state();
            if (fn(s)) return s;
            if (Date.now() > end) throw new Error('timed out waiting for: ' + (label || fn));
            await sleep(50);
        }
    }
    // Real-time wait on the page's own timers (menu beat, beam ticks).
    wait(ms) { return sleep(ms); }

    // Boot the game past the Press-Enter gate, muted, beacons off.
    async boot(opts) {
        opts = opts || {};
        await this.eval('document.getElementById("initBtn").click()');
        await this.waitState(function (s) { return s.menu === true; }, 'menu after boot');
        await this.poke({ mute: true, beacons: 'off' });
        await sleep(900);   // let the boot handler's own delayed menuAnnounce land
    }
    // Start an encounter from the Encounters list by its label.
    async startEncounter(label) {
        await this.key('e');                       // jump to "Encounters"
        await this.key('Enter');                   // open the sublist
        for (let i = 0; i < 30; i++) {
            const s = await this.state();
            if (s.menuSub && s.menuSub.label === label) break;
            await this.key('ArrowDown');
        }
        const s = await this.state();
        if (!s.menuSub || s.menuSub.label !== label) throw new Error('encounter not found: ' + label);
        await this.key('Enter');
        await sleep(750);                          // the menu's 600 ms confirm beat
        await this.waitState(function (st) { return !st.menu; }, 'mission start: ' + label);
    }
    // Fresh page at the game, empty profile, muted. extra = ?query without '?'.
    async fresh(base, seed) {
        await this.goto(base + '/index.html?__blank=1');
        await this.eval('localStorage.clear()');
        if (seed) await this.eval('localStorage.setItem("hss_profile", ' + JSON.stringify(JSON.stringify(seed)) + ')');
        await this.goto(base + '/index.html');
    }
}

async function launch() {
    const server = await startServer();
    const base = 'http://127.0.0.1:' + server.address().port;
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hss-test-'));
    const exe = findBrowser();
    const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + userDir,
        '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run',
        '--no-default-browser-check', '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'],
        { stdio: 'ignore' });
    let port = null;
    for (let i = 0; i < 100 && !port; i++) {
        await sleep(100);
        const f = path.join(userDir, 'DevToolsActivePort');
        if (fs.existsSync(f)) port = parseInt(fs.readFileSync(f, 'utf8').split('\n')[0], 10);
    }
    if (!port) { proc.kill(); throw new Error('browser did not expose a debugging port'); }

    async function newPage() {
        const t = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
        const ws = new WebSocket(t.webSocketDebuggerUrl);
        await new Promise(function (res, rej) { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
        const page = new Page(ws);
        page.targetId = t.id;
        await page.send('Runtime.enable');
        await page.send('Page.enable');
        await page.send('Page.addScriptToEvaluateOnNewDocument', { source: '(' + PRELOAD.toString() + ')()' });
        return page;
    }
    async function close() {
        try { proc.kill(); } catch (e) { /* already gone */ }
        server.close();
        await sleep(300);
        try { fs.rmSync(userDir, { recursive: true, force: true }); } catch (e) { /* locked on Windows; temp dir, harmless */ }
    }
    return { base, newPage, close, server };
}

module.exports = { launch, sleep, ROOT };
