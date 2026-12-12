// Wayfarer: picking a lock, our own way (Build 15.1). Inside the lock is a row of pins, one more for every grade
// (a Novice lock has three, a Master lock seven). Each pin bobs on its own spring, at its own pace. Set a pin by
// tapping (or Space, or E, or the Set button) at the moment its top crosses the shear line, the gold band. A set pin
// stays; the next one starts to move. Tap at the wrong moment and the pick takes the strain; too much strain and it
// snaps, and the last pin you set drops again. Skill widens the band and slows the springs. "Hear the pin" lights the
// band as a pin crosses it; the first perk halves breakage, the last means picks never break.
import { G, S, X, clamp } from './core.js';
import { LOCK_NAMES } from './data.js';
import * as R from './rules.js';
import { card, bind, open, close } from './ui.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
X.lockpick = (ob, lk, cb) => {
  const lv = clamp(lk.lvl | 0, 1, 5), n = lv + 2, sk = R.sk('lock'), band = clamp(.11 - lv * .012 + sk * .0009 + R.luck() * .001, .035, .2) * (R.hasPerk('lock', 2) ? 1.3 : 1);
  const pins = Array.from({ length: n }, (_, i) => ({ ph: Math.random() * 6.28, sp: (1.6 + Math.random() * 1.4 + lv * .25) * (1 - sk * .004), set: false })), LINE = .5;
  let cur = 0, strain = 0, alive = true, flash = 0, msg = '';
  const lim = R.hasPerk('lock', 4) ? 1e9 : R.hasPerk('lock', 1) ? 4 : 2;
  const c = card({ title: `${LOCK_NAMES[lv]} lock`, sub: esc(ob.name || ''), cls: 'sm', body: `<canvas id="pinc" width="320" height="210" style="width:100%;touch-action:none;cursor:pointer"></canvas><p class="dim" id="pinT">Tap as each moving pin's top crosses the gold line.</p>`, foot: '<button data-a="close">Give up</button><button class="pri" id="pinSet">Set the pin</button>' });
  const done = ok => { if (!alive) return; alive = false; close(); cb(ok); };
  bind(c, {}); open(c, { name: 'lock', onClose: () => { alive = false; removeEventListener('keydown', kd); } });
  const cv = document.getElementById('pinc'), g = cv.getContext('2d'), T = document.getElementById('pinT');
  const h = p => (Math.sin(p.ph) * .5 + .5);      // 0 at the bottom of its travel, 1 at the top
  const tryset = () => { if (!alive) return; const p = pins[cur], y = h(p);
    if (Math.abs(y - LINE) <= band) { p.set = true; cur++; flash = .25; X.sfx?.('lock'); R.gain('lock', .6 + lv * .3); if (cur >= n) { msg = 'It turns.'; setTimeout(() => done(true), 220); } }
    else { strain++; X.sfx?.('deny'); msg = y > LINE ? 'Too late. It had passed the line.' : 'Too early. It had not reached the line.';
      if (strain >= lim) { strain = 0; R.removeItem('lockpick', 1); R.gain('lock', 1); X.sfx?.('snap'); msg = 'The pick snaps.'; if (cur > 0) { cur--; pins[cur].set = false; }
        if (!R.itemCount('lockpick')) { X.toast?.('Your last pick snaps.', 'warn'); done(false); return; } } } };
  const kd = e => { if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); tryset(); } }; addEventListener('keydown', kd);
  cv.addEventListener('pointerdown', e => { e.preventDefault(); tryset(); }); document.getElementById('pinSet').addEventListener('click', tryset);
  let last = performance.now();
  const step = now => { if (!alive) return; const dt = Math.min(.05, (now - last) / 1000); last = now; for (let i = 0; i < n; i++) if (!pins[i].set && i === cur) pins[i].ph += dt * pins[i].sp; flash = Math.max(0, flash - dt);
    g.clearRect(0, 0, 320, 210); g.fillStyle = '#2a3238'; g.fillRect(10, 30, 300, 150); g.fillStyle = '#c9a23a'; g.fillRect(10, 160, 300, 20);      // the plug and its brass
    const top = 40, bot = 150, yOf = v => bot - v * (bot - top), ly = yOf(LINE), bh = band * (bot - top) * 2, near = cur < n && Math.abs(h(pins[cur]) - LINE) <= band;
    g.fillStyle = near && R.hasPerk('lock', 2) ? 'rgba(255,220,90,.55)' : 'rgba(232,166,28,.28)'; g.fillRect(10, ly - bh / 2, 300, bh); g.fillStyle = '#e8a61c'; g.fillRect(10, ly - 1, 300, 2);
    const w = 300 / n; for (let i = 0; i < n; i++) { const p = pins[i], x = 10 + w * i + w / 2, y = p.set ? ly : yOf(i === cur ? h(p) : 0);
      g.strokeStyle = '#7a8088'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(x + (k % 2 ? 6 : -6), (top - 8) + k * ((y - 6) - (top - 8)) / 8); g.stroke();      // the spring
      g.fillStyle = p.set ? '#7ad07a' : i === cur ? (flash > 0 ? '#fff' : '#e9cf7a') : '#8a8f9c'; g.fillRect(x - w * .22, y - 6, w * .44, 120 - (y - top) * .4); g.fillStyle = '#22343c'; g.fillRect(x - w * .22, y - 6, w * .44, 4); }
    g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(`${pins.filter(p => p.set).length} of ${n} set · picks ${R.itemCount('lockpick')} · strain ${lim > 99 ? '-' : `${strain} of ${lim}`}`, 14, 22);
    if (T && msg) T.textContent = msg; requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
