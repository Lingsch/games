// Wayfarer: busking. Jory the Fiddler (Fair Day, in the square) and Old Hobb sell a fiddle; it comes knowing one tune,
// and Jory teaches two more. Use it and you play: a ring closes on each beat, and you tap (or press Space) as it lands.
// Whoever is near and listening may throw a coin, according to how it went, the tune, the place and the hour, and
// your Speech. Each person pays once a day at most. Moving, being hit, or riding, swimming and the like stop the tune.
import { G, S, X, dayOf, hourOf, clamp, pick } from './core.js';
import * as R from './rules.js';
import { V } from './vfx.js';
import { Q } from './quests.js';
import { close } from './ui.js';

const F = { d4: 293.66, e4: 329.63, fs4: 369.99, g4: 392, a4: 440, b4: 493.88, cs5: 554.37, d5: 587.33, e5: 659.25, fs5: 739.99 };
export const TUNES = {
  cat: { n: 'The Wrong Cat', what: 'a jig', bpm: 150, notes: ['a4', 'd5', 'd5', 'e5', 'd5', 'b4', 'a4', 'b4', 'd5', 'e5', 'fs5', 'd5'], likes: () => G.cell?.id === 'in_inn' ? 2 : 1 },
  lantern: { n: 'Lantern Road', what: 'a slow air', bpm: 84, notes: ['d4', 'fs4', 'a4', 'b4', 'a4', 'fs4', 'e4', 'd4', 'e4', 'fs4', 'e4', 'd4'], likes: () => hourOf() >= 19 || hourOf() < 5 ? 2 : 1 },
  fair: { n: 'Halwick Fair', what: 'a reel', bpm: 172, notes: ['d5', 'e5', 'fs5', 'e5', 'd5', 'b4', 'd5', 'a4', 'b4', 'd5', 'e5', 'd5'], likes: () => dayOf() % 7 === 0 ? 2 : 1 },
};
const SAY = {
  rough: ['My ears.', 'Is something the matter with it?', 'Was it meant to sound like that?', 'Stop. Please.'],
  fair: ['That is not bad. I could hear what it was.', 'They played that when we buried my uncle. I did not know that I remembered it.', 'Do go on. Would you mind doing it a little further away? The baby is asleep.'],
  good: ['That was nice. I put my bag down for that.', 'Again!', 'Look at that. My feet did it by themselves.'],
  fine: ['Now that is what I call playing.', 'Has Jory heard you? He ought to hear you.', 'Do you know any others? Would you do that one again?'],
};
const LEAD = 2;      // beats counted in before the first note
let B = null, el = null, flashT = 0;
const known = () => S.world.tunes || (S.world.tunes = ['cat']);
const beatAt = i => (LEAD + i) * B.per, win = () => Math.min(.16, B.per * .42);

X.busk = () => {
  if (B) { stop('You stop.'); return true; }
  const p = G.player; if (G.menu) close();
  if (p.ride || p.boat || p.swim || p.glide || p.barrel || !p.grounded) { X.toast?.('You cannot play here. You need to have both your hands free, and to be standing on something.', 'warn'); return false; }
  if (G.threat || G.combatT > 0) { X.toast?.('There is somebody trying to kill you. It will have to wait.', 'warn'); return false; }
  const ks = known(); if (ks.length === 1) return start(ks[0]);
  pickTune(ks); return true;
};
function start(k) {
  const T = TUNES[k], p = G.player; if (!T) return false;
  B = { k, T, t: 0, per: 60 / T.bpm, hit: T.notes.map(() => 0), wrong: 0, hp0: p.hp, cell: G.cell, x: p.x, z: p.z }; G.busk = B;
  ui(); el.querySelector('.bk-pick').style.display = 'none'; el.querySelector('.bk-w').style.display = ''; el.style.display = '';
  document.body.classList.add('busking'); return true;
}
function stop(msg) { B = null; G.busk = null; document.body.classList.remove('busking'); if (el) el.style.display = 'none'; if (msg) X.toast?.(msg); }
function hit() {
  if (!B) return; const n = B.T.notes.length, i = Math.round(B.t / B.per - LEAD), w = win();
  if (i < 0 || i >= n || B.hit[i] || Math.abs(B.t - beatAt(i)) > w) { B.wrong++; X.fidSqueak?.(); flash('#c9443a'); return; }
  const good = Math.abs(B.t - beatAt(i)) <= w * .5; B.hit[i] = good ? 2 : 1;
  const f = F[B.T.notes[i]]; X.fidNote?.(good ? f : f * 1.03, B.per * .9); const p = G.player; V.note(p.x, p.y + 2, p.z, good ? [1, .92, .55] : [.8, .9, 1]); flash(good ? '#e8a61c' : '#ffffff');
}
function finish() {
  const b = B, n = b.T.notes.length, good = b.hit.filter(h => h === 2).length, ok = b.hit.filter(h => h === 1).length;
  const q = clamp((good + ok * .6 - b.wrong * .5) / n, 0, 1), word = q < .35 ? 'rough' : q < .6 ? 'fair' : q < .85 ? 'good' : 'fine';
  stop(null); const p = G.player, sp = R.sk('speech'), lk = b.T.likes() > 1, day = dayOf();
  const W = S.world.busk && S.world.busk.day === day ? S.world.busk : (S.world.busk = { day, paid: {} });
  const ls = G.ents.filter(e => e.t === 'npc' && e !== p && !e.dead && !e.gone && !e.asleep && !e.ai?.tgt && Math.hypot(e.x - p.x, e.z - p.z) < 14);
  let coin = 0, payers = 0;
  for (const e of ls) { const k = e.key || e.name; if (W.paid[k] || e.key === 'fiddler' || e.key === 'bryn') continue;      // Jory does not pay for his own trade; Bryn owes everyone
    if (Math.random() < q * (.45 + sp / 220) * (lk ? 1.4 : 1)) { const c = Math.max(1, Math.round((1 + q * 3 + sp / 35) * (lk ? 1.5 : 1) * (e.key === 'thorne' ? 4 : 1))); coin += c; payers++; W.paid[k] = 1; } }
  if (coin) { S.gold += coin; X.sfx?.('coin'); }
  S.stats.busked = (S.stats.busked || 0) + 1; S.stats.buskCoin = (S.stats.buskCoin || 0) + coin; R.gain('speech', 3 + good);
  if (word === 'fine') S.world.flags.buskFine = 1;
  const jory = ls.find(e => e.key === 'fiddler'), who = jory || (ls.length ? pick(ls) : null);
  if (who) X.bark?.(who, who === jory ? pick(['That is not bad at all. Keep your elbow in. I had to have mine tied, when I was learning.', 'That is where I stand. No, go on. I will have a listen.', 'I taught you that, did I not? I must have. Nobody else puts that note in.']) : pick(SAY[word]));
  const dog = G.ents.find(e => e.mk === 'muddlef' && !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 10); if (dog && S.world.flags.muddleSang !== day) { S.world.flags.muddleSang = day; X.bark?.(dog, 'Aroooo.'); }
  const W2 = word[0].toUpperCase() + word.slice(1);
  X.toast?.(ls.length ? `${W2}. ${ls.length === 1 ? 'Somebody stopped to listen' : ls.length + ' people stopped to listen'}. ${payers ? 'There are ' + coin + ' coin in the hat.' : 'There is nothing in the hat.'}` : `${W2}. There was nobody there to hear it.`);
  window.__busk = { q, word, good, ok, wrong: b.wrong, ls: ls.length, payers, coin };
}
function tick(dt) {
  if (flashT > 0 && (flashT -= dt) <= 0 && el) el.querySelector('.bk-t').setAttribute('fill', 'rgba(18,30,38,.62)');
  if (!B) return; const p = G.player;
  if (G.cell !== B.cell || p.dead || p.hp < B.hp0 - .5 || G.menu || p.ride || p.swim || p.boat || Math.hypot(p.x - B.x, p.z - B.z) > .8) return stop('You stop.');
  B.t += dt; const n = B.T.notes.length, w = win();
  for (let i = 0; i < n; i++) if (!B.hit[i] && B.t > beatAt(i) + w) { B.hit[i] = -1; X.fidScrape?.(); }      // a beat that went by untouched
  if (B.t > beatAt(n - 1) + w + .35) return finish();
  draw();
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };

// ---------- the ring, the tune list, and the keys ----------
function ui() {
  if (el) return el; el = document.createElement('div'); el.id = 'busk'; el.style.cssText = 'position:fixed;inset:0;z-index:4;touch-action:none;display:none';
  const btn = 'background:var(--paper);color:var(--ink);border:0;border-radius:12px;padding:9px 16px;font:inherit;box-shadow:0 2px 6px rgba(0,0,0,.3)';
  el.innerHTML = `<div class="bk-w" style="position:absolute;left:50%;top:max(60px, calc(50% - 190px));transform:translateX(-50%);width:140px;text-align:center;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6);font-size:13px;pointer-events:none">`
    + `<svg width="120" height="120" viewBox="-60 -60 120 120"><circle class="bk-t" r="14" fill="rgba(18,30,38,.62)" stroke="#fff" stroke-width="3"/><circle class="bk-o" r="48" fill="none" stroke="#e8a61c" stroke-width="3"/></svg><div class="bk-n"></div></div>`
    + `<div class="bk-pick" style="position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);display:none;flex-direction:column;gap:8px;align-items:stretch"></div>`
    + `<button class="bk-x" style="${btn};position:absolute;right:14px;bottom:calc(var(--sb) + 8px)">Stop</button>`;
  el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); hit(); });
  el.querySelector('.bk-x').addEventListener('click', () => stop(B ? 'You stop.' : null));
  el.dataset.btn = btn; document.body.appendChild(el); return el;
}
function pickTune(ks) {
  ui(); const pk = el.querySelector('.bk-pick'); el.querySelector('.bk-w').style.display = 'none';
  pk.innerHTML = ks.map(k => `<button data-k="${k}" style="${el.dataset.btn}">${TUNES[k].n}<br><span style="font-size:12px;opacity:.7">${TUNES[k].what}</span></button>`).join('') + `<button data-k="" style="${el.dataset.btn}">Put it away</button>`;
  for (const b of pk.querySelectorAll('button')) b.addEventListener('click', () => { const k = b.dataset.k; if (k) start(k); else stop(null); });
  pk.style.display = 'flex'; el.style.display = ''; document.body.classList.add('busking');
}
function draw() {
  const ph = (B.t / B.per) % 1, i = Math.floor(B.t / B.per) - LEAD + 1, n = B.T.notes.length;      // i: the beat the ring is closing on
  el.querySelector('.bk-o').setAttribute('r', (14 + (1 - ph) * 34).toFixed(1));
  el.querySelector('.bk-n').textContent = i < 0 ? B.T.n : i === 0 ? 'Now' : i < n ? `${i + 1} of ${n}` : '';
}
function flash(c) { if (!el) return; el.querySelector('.bk-t').setAttribute('fill', c); flashT = .14; }
addEventListener('keydown', e => {
  if (!B) return; const c = e.code;
  if (c === 'Escape') { stop('You stop.'); e.stopPropagation(); e.preventDefault(); return; }
  if (c === 'Space' || c === 'Enter' || c === 'KeyE' || c === 'KeyF') { if (!e.repeat) hit(); e.stopPropagation(); e.preventDefault(); return; }
  if (!/^Key[WASD]$|^Arrow/.test(c)) e.stopPropagation();      // nothing else while the tune lasts; walking off ends it
}, true);

// ---------- Jory teaches ----------
const { topic, flag } = Q;
const learn = (k, cost, lines) => () => { if (S.gold < cost) return { lines: [`It is ${cost}. I cannot read, but I can count.`] }; S.gold -= cost; X.sfx?.('coin'); known().push(k); X.toast?.(`Learned: ${TUNES[k].n}.`, 'skill'); return { lines }; };
topic('fiddler', 'Teach me a tune', () => R.itemCount('x_fiddle') > 0 && !known().includes('lantern'), ['It is called Lantern Road. It is a slow one. When I play it people go quiet, and then they go home. I used to think that they did not like it. They were going to see if somebody was all right.', 'It is twenty-five coin. And do not play it at a wedding. I did, once.'], null,
  () => [{ t: 'Pay 25', then: learn('lantern', 25, ['There. Do it slowly. You are not doing it slowly enough. You have to be able to hear them walking. And play it when it is dark, they like it better in the dark.']) }, { t: 'Not today.', then: () => null }]);
topic('fiddler', 'The quick one you play', () => R.itemCount('x_fiddle') > 0 && !known().includes('fair'), () => flag('buskFine') ? ['Halwick Fair. That is the reel. I heard you, the other day, when you thought that there was nobody about. I think that you could do it.', 'It is forty coin. You will get it back, on a fair day. They cannot help it.'] : ['The reel? You would hurt yourself. Get the Cat clean, right through, without stopping, and then ask me again. I had to wait for two years.'], null,
  () => flag('buskFine') ? [{ t: 'Pay 40', then: learn('fair', 40, ['It is faster than you think. And then, when you think that you have got it, it is faster than that. You will see their feet start. That is what it is for.']) }, { t: 'Not today.', then: () => null }] : [{ t: 'Fair enough.', then: () => null }]);
X.buskTest = { start, hit, stop, state: () => B && { t: B.t, per: B.per, lead: LEAD, n: B.T.notes.length, hit: B.hit.slice(), k: B.k }, beatAt: i => B && beatAt(i), known, TUNES };
