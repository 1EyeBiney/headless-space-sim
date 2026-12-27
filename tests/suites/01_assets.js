'use strict';
// The audio manifest, the preload list, the music playlists: every path must
// actually be served, because a typo only shows up as a silent fallback.
module.exports = [
    { name: 'every AUDIO_MANIFEST path is served', noBoot: true, fn: async function (t) {
        const bad = await t.page.eval('(async function(){var out=[];var m=window.AUDIO_MANIFEST;for(var k in m){var r=await fetch(m[k],{method:"HEAD"});if(!r.ok)out.push(k+" -> "+m[k]+" ("+r.status+")");}return out;})()');
        t.eq(bad.length, 0, 'missing manifest files: ' + bad.join('; '));
        const n = await t.page.eval('Object.keys(window.AUDIO_MANIFEST).length');
        t.ok(n > 150, 'manifest should hold the full sound bank, has ' + n);
    } },

    { name: 'every AUDIO_PRELOAD key is a manifest key', noBoot: true, fn: async function (t) {
        const bad = await t.page.eval('window.AUDIO_PRELOAD.filter(function(k){return !(k in window.AUDIO_MANIFEST);})');
        t.eq(bad.length, 0, 'preload keys with no manifest entry: ' + bad.join(', '));
    } },

    { name: 'every music track is served and has a spoken title', noBoot: true, fn: async function (t) {
        const r = await t.page.eval('(async function(){var out={bad:[],untitled:[],n:0};for(var st in window.MUSIC_STYLES){var list=window.MUSIC_STYLES[st];for(var i=0;i<list.length;i++){out.n++;var key=list[i];var path=window.AUDIO_MANIFEST[key];if(!path){out.bad.push(key+" (not in AUDIO_MANIFEST)");continue;}var r=await fetch(path,{method:"HEAD"});if(!r.ok)out.bad.push(key+" ("+r.status+")");if(!(window.MUSIC_TITLES&&window.MUSIC_TITLES[key]))out.untitled.push(key);}}return out;})()');
        t.eq(r.bad.length, 0, 'unserved tracks: ' + r.bad.join('; '));
        t.eq(r.untitled.length, 0, 'tracks with no spoken title: ' + r.untitled.join('; '));
        t.ok(r.n >= 15, 'expected the fifteen celestial tracks, got ' + r.n);
    } },

    { name: 'every cue in the registry plays without throwing', fn: async function (t) {
        // Each discrete cue is dispatched once through the real registry
        // (muted). A typo'd primitive or a missing option shows up here.
        const r = await t.page.eval('(function(){var bad=[];var cats=SIM.cues.categories?SIM.cues.categories():null;var ids=[];if(SIM.cues.list){ids=SIM.cues.list().map(function(c){return c.id||c;});}ids.forEach(function(id){try{SIM.cues.play(id,{pos:{x:0,y:0,z:-100},fromPos:{x:0,y:0,z:0},toPos:{x:0,y:0,z:-100}});}catch(e){bad.push(id+": "+e.message);}});return {n:ids.length,bad:bad};})()');
        t.ok(r.n >= 30, 'expected the full cue registry, found ' + r.n);
        t.eq(r.bad.length, 0, 'cues that threw: ' + r.bad.join('; '));
    } },

    { name: 'soundlab.html loads clean and links back to the game', noBoot: true, fn: async function (t) {
        await t.page.goto(t.base + '/soundlab.html');
        const links = await t.page.eval('Array.prototype.map.call(document.querySelectorAll("a[href=\\"index.html\\"]"),function(a){return a.textContent;})');
        t.ok(links.length >= 3, 'three ways back to the game, found ' + links.length);
        const errs = await t.page.errors();
        t.eq(errs.length, 0, 'soundlab errors: ' + errs.join('; '));
    } },
];
