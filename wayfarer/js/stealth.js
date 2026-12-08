// Wayfarer: sneaking and the Watch. The eye on the screen while you creep now has three states: shut (nobody sees you),
// half open (somebody has noticed you, but nobody minds yet) and open red (seen by someone who will act on it).
// Throwing stones (start with six; Gant and Hobb sell more): a stone lands where you are facing, about fourteen paces
// out, and anything near it looks that way and pays you less mind for a few seconds; beasts go and look.
// Break-ins: take something from a house unseen and the owner finds it gone. Next day a guard in Halwick has questions.
// Disguise: in a Watch tabard, guards at a distance take you for one of their own while your bounty is small.
import * as THREE from './three.js';
import { G, S, X, dayOf, pick, clamp } from './core.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { V } from './vfx.js';
import { M } from './toon.js';
import { NPCS } from './people.js';
import { card, bind, open, close } from './ui.js';

// ---------- the eye ----------
const EYES = ['<path d="M3 12c3 3 6 4 9 4s6-1 9-4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M3 12c3-2.5 6-3.5 9-3.5s6 1 9 3.5c-3 2.5-6 3.5-9 3.5s-6-1-9-3.5z" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12.4" r="2.2" fill="#fff"/>',
  '<path d="M2 12c3-4.5 6.5-6.5 10-6.5s7 2 10 6.5c-3 4.5-6.5 6.5-10 6.5S5 16.5 2 12z" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3.6" fill="#fff"/>'];
const WORD = ['hidden', 'noticed', 'seen'];
let shown = -1;
X.eyeDraw = (eye, sneak) => { const a = sneak ? (G.aware ?? (G.detected ? 2 : 0)) : -1; if (a === shown) return; shown = a; if (a < 0) { eye.classList.remove('on'); return; }
  eye.classList.add('on'); eye.classList.toggle('seen', a === 2); eye.classList.toggle('half', a === 1); eye.innerHTML = `<svg viewBox="0 0 24 24" style="width:26px;height:26px;display:block;margin:0 auto">${EYES[a]}</svg><span style="font-size:9px;letter-spacing:.12em">${WORD[a].toUpperCase()}</span>`; };
// ---------- stones ----------
let stones = [], geo = null;
X.throwStone = () => {
  const p = G.player, c = G.cell; if (!c || p.ride || p.boat || p.swim || G.busk || G.crow) return false;
  if (!R.removeItem('x_stones', 1)) { X.toast?.('No stones left.', 'warn'); return false; }
  const t = G.lockOn && !G.lockOn.dead ? G.lockOn : null, fy = t ? Math.atan2(t.x - p.x, t.z - p.z) : G.camYaw + Math.PI, d = t ? Math.min(18, Math.hypot(t.x - p.x, t.z - p.z) + 1.5) : 14;
  let tx = p.x + Math.sin(fy) * d, tz = p.z + Math.cos(fy) * d; for (let s = 1; s < d; s += .5) if (c.col.blocked(p.x, p.z, p.x + Math.sin(fy) * s, p.z + Math.cos(fy) * s)) { tx = p.x + Math.sin(fy) * (s - .4); tz = p.z + Math.cos(fy) * (s - .4); break; }
  geo = geo || new THREE.SphereGeometry(.07, 6, 4); const m = new THREE.Mesh(geo, M.char); c.group.add(m);
  const y0 = p.y + 1.5, y1 = c.hgt(tx, tz) + .05; stones.push({ m, x0: p.x, z0: p.z, y0, tx, tz, y1, t: 0, dur: .3 + d * .045, cell: c });
  p.yaw = fy; p.act = { name: 'pickup', t: 0, dur: .35, hitU: 2 }; X.sfx?.('whiz'); S.stats.stones = (S.stats.stones || 0) + 1; return true;
};
function land(s) {
  s.cell.group.remove(s.m); V.dust?.(s.tx, s.y1, s.tz, 4); X.sfx?.('land'); window.__stone = { x: s.tx, z: s.tz, heard: [] };
  for (const e of G.ents) { if (e === G.player || e.dead || e.gone || e.team === 'summon' || e.ai?.tgt) continue; const d = Math.hypot(e.x - s.tx, e.z - s.tz); if (d > 11) continue;
    e.distractT = G.time + 6; e.yaw = Math.atan2(s.tx - e.x, s.tz - e.z); if (e.model) e.model.root.rotation.y = e.yaw; window.__stone.heard.push(e.key || e.mk);
    if (e.t === 'npc') { if (Math.random() < .5) X.bark?.(e, pick(['What was that?', 'Hello?', 'Who is there?', 'Rats.'])); }
    else if (e.ai) { e.ai.wx = s.tx; e.ai.wz = s.tz; e.ai.t = 6; e.ai.graze = false; } }
}
// ---------- break-ins ----------
X.unseen = (type, val) => { const c = G.cell; if (type !== 'theft' || !c || c.outdoor || c.dungeon || !(val > 0)) return; const o = c.owner && NPCS[c.owner] ? c.owner : null;
  const L = S.world.breakins = S.world.breakins || []; const b = L.find(q => q.cell === c.id && q.day === dayOf()); if (b) b.val += val; else L.push({ cell: c.id, name: c.name, owner: o, val, day: dayOf() }); };
let askT = 0, asked = false;
function question(g, b) {
  if (G.menu) return; asked = true; Gm.talkCam?.(g); const hot = S.inv.some(i => (i.s || 0) > 0), who = b.owner ? NPCS[b.owner].name : 'somebody';
  const odds = clamp(45 + R.sk('speech') * .4 + (R.at('per') - 40) * .8 + R.luck() - (hot ? 25 : 0) - b.val * .1, 5, 95), bribe = Math.max(10, Math.round(b.val * .8));
  const done = msg => { b.done = 1; close(); if (msg) X.toast?.(msg); R.save(); };
  const c = card({ title: g.name, noX: true, cls: 'sm', body: `<p class="say">A word. Somebody went through ${b.owner ? who + "'s place" : b.name} the other night. You would not know anything about that.</p><div class="rows"><div class="row" data-a="no"><span class="n">No. Nothing.<small>${Math.round(odds)}%${hot ? ', with stolen things on you' : ''}</small></span></div>${R.sk('speech') >= 30 && S.gold >= bribe ? `<div class="row" data-a="bribe"><span class="n">Here, for your trouble (${bribe} coin)</span></div>` : ''}<div class="row" data-a="yes"><span class="n">It was me. I will pay it back (${b.val} coin, and ${Math.round(b.val / 2)} to the Watch)</span></div></div>` });
  bind(c, { no: () => { if (Math.random() * 100 < odds) { done(); X.bark?.(g, pick(['Hm. Keep your nose clean.', 'Right. Off you go.'])); R.gain('speech', 4); return; }
      let n = 0; for (const i of S.inv.slice()) if ((i.s || 0) > 0) { const k = i.s; n += k; i.s = 0; R.removeItem(i.id, k); } S.bounty += Math.round(b.val / 2); done(n ? `Turn out your pockets. ${n} stolen ${n === 1 ? 'thing' : 'things'} taken; ${Math.round(b.val / 2)} on your bounty.` : `Not believed. ${Math.round(b.val / 2)} on your bounty.`); X.bark?.(g, 'I did not think so.'); },
    bribe: () => { S.gold -= bribe; done(); X.bark?.(g, 'I never saw you.'); },
    yes: () => { const owe = b.val + Math.round(b.val / 2); if (S.gold >= owe) { S.gold -= owe; done('Paid back. Honest, at least.'); } else { S.bounty += owe; done(`You cannot pay it; ${owe} on your bounty.`); } } });
  open(c, { name: 'questioned' });
}
// ---------- the tick ----------
let disgSaid = false;
function tick(dt) {
  for (let i = stones.length - 1; i >= 0; i--) { const s = stones[i]; s.t += dt; const u = Math.min(1, s.t / s.dur); s.m.position.set(s.x0 + (s.tx - s.x0) * u, s.y0 + (s.y1 - s.y0) * u + Math.sin(u * Math.PI) * 2.2, s.z0 + (s.tz - s.z0) * u); if (u >= 1) { stones.splice(i, 1); land(s); } }
  const p = G.player, c = G.cell; if (!p || !c || !S.world) return;
  if (R.wearing('watch')) { if (!disgSaid) { disgSaid = true; X.toast?.('In the Watch\'s tabard, at a distance, you are one of them.'); } } else disgSaid = false;
  const L = S.world.breakins; if (!L?.length || (askT -= dt) > 0) return; askT = 1;
  S.world.breakins = L.filter(b => !b.done && dayOf() - b.day <= 4); const b = S.world.breakins.find(q => dayOf() > q.day && q.val >= 5); if (!b || c.id !== 'vale' || Math.hypot(p.x, p.z) > 60 || G.menu || G.cut || p.dead) return;
  const g = G.ents.find(e => e.t === 'npc' && e.npc?.guard && !e.dead && !e.hostilePC && Math.hypot(e.x - p.x, e.z - p.z) < 6); if (g) question(g, b);
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.stealthTest = { question, land, stones: () => stones.length };
