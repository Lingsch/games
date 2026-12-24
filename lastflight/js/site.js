'use strict';
// ---------- Last Flight Out on Rod's Games: keeps the whole game on this device, so it starts without a connection ----------
(() => {
  const SW = navigator.serviceWorker, had = !!SW && !!SW.controller, O = window.LFO_OFF = { state: '', pct: 0, line() { return { save: 'Saving the game on this device: ' + this.pct + '%', done: '<i></i>Ready to play offline', part: 'Not all of it is saved for offline yet. Open it once with internet.' }[this.state] || ''; } };
  const show = s => { if (s) O.state = s; const e = document.getElementById('offl'); if (e) { const t = O.line(); if (e._t !== t) { e._t = t; e.innerHTML = t; } } }, idle = () => { try { return !!window.READY && !Game.on && String(Game.mode).startsWith('title') && !document.body.classList.contains('picking'); } catch (e) { return false; } };
  const hex6 = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 6).map(q => q.toString(16).padStart(2, '0')).join('');
  // the bigger maps come after the title is up. each is checked off in the drawer the game reads from
  const fill = async () => {
    const m = await (await fetch('files.json')).json(), c = await caches.open('lfo-maps'), all = m.maps.reduce((a, f) => a + f[2], 0); let got = 0, bad = 0;
    for (const [u, h, n] of m.maps) { try { if (!(await c.match(u + '?' + h))) { O.pct = Math.min(99, Math.round(got / all * 100)); show('save'); const r = await fetch(u + '?' + h, { cache: 'reload' }); if (!r.ok) throw 0; const b = await r.arrayBuffer(); if (await hex6(b) !== h) throw 0; await c.put(u + '?' + h, new Response(b, { headers: { 'content-type': 'text/javascript' } })); } } catch (e) { bad++; } got += n; O.pct = Math.min(99, Math.round(got / all * 100)); if (O.state === 'save') show(); }
    show(bad ? 'part' : 'done'); if (!bad && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => 0);
  };
  if (SW && window.caches && window.crypto && crypto.subtle) {
    let once = false; SW.addEventListener('controllerchange', () => { if (had && !once && !Game.on) { once = true; location.reload(); } });
    const start = () => SW.register('sw.js').then(r => { if (had) { let n = 0; const look = () => { if (r.waiting && idle()) r.waiting.postMessage('go'); else if (n++ < 200) setTimeout(look, 1500); }; look(); } return SW.ready; }).then(() => { const go = () => window.READY ? fill().catch(() => show('part')) : setTimeout(go, 500); go(); }).catch(() => 0);
    if (had) start(); else { const w = () => window.READY ? start() : setTimeout(w, 400); w(); }
  }
  // your save follows you between devices the way it does for the other games on the shelf
  window.LFO_FIRST = (async () => { if (window.RodSync) try { await RodSync.start({ game: 'lastflight', keys: ['lfo.save'], wait: navigator.onLine === false ? 300 : 5000 }); } catch (e) { console.warn(e); } const arm = () => window.READY ? window.RodSync && RodSync.arm() : setTimeout(arm, 500); arm(); })();
})();
