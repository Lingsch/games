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
  const c = card({ title: `${LOCK_NAMES[lv]} lock`, sub: esc(ob.name || ''), cls: 'sm', body: `<div id="pinS" style="display:flex;justify-content:space-between;font-weight:800;font-size:13px;margin-bottom:8px"></div><canvas id="pinc" style="width:100%;aspect-ratio:320/196;display:block;touch-action:none;cursor:pointer"></canvas><p class="dim" id="pinT">Tap when the top of the moving pin crosses the gold line.</p>`, foot: '<button data-a="close">Give up</button><button class="pri" id="pinSet">Set the pin</button>' });
  const done = ok => { if (!alive) return; alive = false; close(); cb(ok); };
  bind(c, {}); open(c, { name: 'lock', onClose: () => { alive = false; removeEventListener('keydown', kd); } });
  const cv = document.getElementById('pinc'), g = cv.getContext('2d'), T = document.getElementById('pinT'), ST = document.getElementById('pinS'); let jolt = 0;
  const h = p => (Math.sin(p.ph) * .5 + .5);      // 0 at the bottom of its travel, 1 at the top
  const tryset = () => { if (!alive || cur >= n) return; const p = pins[cur], y = h(p);
    if (Math.abs(y - LINE) <= band) { p.set = true; cur++; flash = .25; X.sfx?.('lock'); R.gain('lock', .6 + lv * .3); if (cur >= n) { msg = 'It turns.'; setTimeout(() => done(true), 220); } }
    else { strain++; jolt = .3; X.sfx?.('deny'); msg = y > LINE ? 'Too late. It had passed the line.' : 'Too early. It had not reached the line.';
      if (strain >= lim) { strain = 0; R.removeItem('lockpick', 1); R.gain('lock', 1); X.sfx?.('snap'); msg = 'The pick snaps.'; if (cur > 0) { cur--; pins[cur].set = false; }
        if (!R.itemCount('lockpick')) { X.toast?.('Your last pick snaps.', 'warn'); done(false); return; } } } };
  const kd = e => { if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); tryset(); } }; addEventListener('keydown', kd);
  cv.addEventListener('pointerdown', e => { e.preventDefault(); tryset(); }); document.getElementById('pinSet').addEventListener('click', tryset);
  let last = performance.now(), said = ''; const dots = Math.min(2, window.devicePixelRatio || 1) * 1.5; cv.width = 320 * dots; cv.height = 196 * dots;
  // the lock, cut open: brass outside, a chamber for every pin with its spring and its two halves, and the pick underneath
  const box = (x, y, w, q, r) => { g.beginPath(); g.roundRect(x, y, w, q, r); }, INK = '#22343c', down = (y0, y1, ...cs) => { const L = g.createLinearGradient(0, y0, 0, y1); cs.forEach((k, i) => L.addColorStop(i / (cs.length - 1), k)); return L; }, over = (x0, x1, ...cs) => { const L = g.createLinearGradient(x0, 0, x1, 0); cs.forEach((k, i) => L.addColorStop(i / (cs.length - 1), k)); return L; };
  const TOP = 56, BOT = 122, LEN = 34, yOf = v => BOT - v * (BOT - TOP), ly = yOf(LINE), bh = band * (BOT - TOP) * 2, w = 264 / n, cw = Math.min(32, w * .56);
  const draw = () => { g.setTransform(dots, 0, 0, dots, 0, 0); g.clearRect(0, 0, 320, 196); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = '#6b4a30'; box(1, 1, 318, 194, 14); g.fill(); g.strokeStyle = 'rgba(40,24,12,.45)'; g.lineWidth = 1.5; for (const x of [58, 160, 262]) { g.beginPath(); g.moveTo(x, 2); g.lineTo(x, 194); g.stroke(); }      // the door
    g.fillStyle = down(10, 186, '#f0cd74', '#cf9f42', '#9b6f2c'); box(12, 10, 296, 176, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = 'rgba(255,244,205,.6)'; g.lineWidth = 1.5; box(16, 14, 288, 168, 12); g.stroke();
    for (const [x, y] of [[26, 24], [294, 24], [26, 172], [294, 172]]) { g.fillStyle = '#8a6228'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); g.fillStyle = 'rgba(255,240,190,.8)'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 1.6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(92,58,18,.30)'; box(26, ly, 268, 158 - ly, 8); g.fill(); g.fillStyle = '#2a323a'; box(4, 156, 292, 14, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();      // the part that turns, and the way in for the key
    const near = cur < n && Math.abs(h(pins[cur]) - LINE) <= band, hear = near && R.hasPerk('lock', 2);
    for (let i = 0; i < n; i++) { const x = 28 + w * i + w / 2; g.fillStyle = over(x - cw / 2 - 2, x + cw / 2 + 2, '#171d22', '#333d46', '#171d22'); box(x - cw / 2 - 2, 30, cw + 4, 132, 5); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = hear ? 'rgba(255,226,110,.62)' : 'rgba(255,206,84,.34)'; g.fillRect(24, ly - bh / 2, 272, bh); g.strokeStyle = hear ? '#fffbe0' : '#ffe27a'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, ly); g.lineTo(296, ly); g.stroke();
    for (let i = 0; i < n; i++) { const p = pins[i], x = 28 + w * i + w / 2, on = i === cur, y = p.set ? ly : yOf(on ? h(p) : 0), k = cw / 2;
      g.strokeStyle = '#aeb9c4'; g.lineWidth = 2; g.beginPath(); const y1 = y - 15, m = 6; g.moveTo(x, 32); for (let q = 0; q <= m * 8; q++) g.lineTo(x + Math.sin(q / 8 * Math.PI * 2) * k * .62, 33 + (y1 - 33) * q / (m * 8)); g.stroke();      // the spring
      g.strokeStyle = INK; g.lineWidth = 1.8; g.fillStyle = over(x - k, x + k, '#7d8a97', '#dfe7ee', '#74808c'); box(x - k + 1, y - 15, cw - 2, 14, 3); g.fill(); g.stroke();      // the steel half
      const lit = p.set && i === cur - 1 && flash > 0; g.fillStyle = p.set ? over(x - k, x + k, lit ? '#d8ffc0' : '#5fae58', lit ? '#fff' : '#b9f0a0', lit ? '#d8ffc0' : '#4f9a4a') : on ? over(x - k, x + k, '#d39a2c', '#fff0a8', '#c2871f') : over(x - k, x + k, '#8f6a2c', '#cfa556', '#80602a');
      g.beginPath(); g.moveTo(x - k + 1, y + 2); g.quadraticCurveTo(x - k + 1, y, x - k + 3, y); g.lineTo(x + k - 3, y); g.quadraticCurveTo(x + k - 1, y, x + k - 1, y + 2); g.lineTo(x + k - 1, y + LEN - 9); g.lineTo(x, y + LEN); g.lineTo(x - k + 1, y + LEN - 9); g.closePath(); g.fill(); g.stroke(); }      // the brass half, that the pick lifts
    if (cur < n) { const x = 28 + w * cur + w / 2 + (jolt > 0 ? Math.sin(jolt * 70) * 2.5 : 0), y = yOf(h(pins[cur])) + LEN + 1; for (const [c1, lw] of [[INK, 6.5], ['#c9d3dc', 3.4]]) { g.strokeStyle = c1; g.lineWidth = lw; g.beginPath(); g.moveTo(0, 165); g.lineTo(x - 7, 165); g.quadraticCurveTo(x, 165, x, 158); g.lineTo(x, Math.min(157, y)); g.stroke(); } } };
  const step = now => { if (!alive) return; const dt = Math.min(.05, (now - last) / 1000); last = now; for (let i = 0; i < n; i++) if (!pins[i].set && i === cur) pins[i].ph += dt * pins[i].sp; flash = Math.max(0, flash - dt); jolt = Math.max(0, jolt - dt); draw();
    const t = `<span>Pins ${pins.filter(p => p.set).length} of ${n}</span><span>Picks ${R.itemCount('lockpick')}</span><span>${lim > 99 ? 'They do not break' : `Strain ${'●'.repeat(strain)}${'○'.repeat(Math.max(0, lim - strain))}`}</span>`; if (ST && t !== said) ST.innerHTML = said = t;
    if (T && msg && T.textContent !== msg) T.textContent = msg; requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
