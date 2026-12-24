// Wayfarer: the Survival and talk step (Build 15.0 onward).
// 15.0: Mercantile (prices are its now, not Speech's), Tongues, Climbing, Swimming (with diving for what the water
//       keeps), Riding, Boating and Hunting, each a skill with its own tree.
import { G, S, X, on, dayOf, damp, pick } from './core.js';
import { ITEMS, SKILLS } from './data.js';
import * as R from './rules.js';
import { NPCS } from './people.js';
import { SKILL_IC, icon } from './ui.js';
import { V } from './vfx.js';

const P = () => G.player;
Object.assign(SKILL_IC, { merc: 'coin', tongues: 'speech', climb: 'up', swim: 'run', ride: 'run', boat: 'star', hunt: 'bow' });
// ---------- Speech and Tongues: how people feel about you ----------
X.dispK = n => { let k = R.hasPerk('speech', 1) ? 5 : 0; if (n?.people && n.people !== 'human') k += R.sk('tongues') * .1 + (R.hasPerk('tongues', 2) ? 10 : 0); return k; };
on('talk', key => { const n = NPCS[key]; if (n?.people && n.people !== 'human') R.gain('tongues', 1.5); });
X.leaveBe = a => { const lv = a.lvl || a.def?.lvl || 1; if (a.def?.beast && R.hasPerk('tongues', 3) && lv < (S.lvl || 1)) return true; if ((a.def?.undead || a.def?.ghostly) && R.hasPerk('tongues', 4) && lv < (S.lvl || 1)) return true; return false; };
X.seenBy = e => (e.def?.beast ? (R.hasPerk('hunt', 3) ? .7 : 1) * (R.hasPerk('tongues', 1) ? .85 : 1) : 1);
// ---------- Riding and Boating ----------
X.rideK = () => (1 + R.sk('ride') * .003) * (R.hasPerk('ride', 1) ? 1.1 : 1) * (R.hasPerk('ride', 4) ? 1.2 : 1);
X.helmK = () => (1 + R.sk('boat') * .006) * (R.hasPerk('boat', 1) ? 1.4 : 1);
X.sailK = () => (1 + R.sk('boat') * .002) * (R.hasPerk('boat', 2) ? 1.1 : 1) * (R.hasPerk('boat', 4) ? 1.2 : 1);
// ---------- Climbing: push into a cliff and you go up it, slowly, for stamina ----------
X.climb = (p, I, rise, dt) => { if (p.ride || p.boat || p.swim || !(Math.hypot(I.mx, I.my) > .3) || p.st < 3) return false;
  const cost = 9 * (1 - R.sk('climb') / 160) * (R.hasPerk('climb', 1) ? .65 : 1) * (R.hasPerk('climb', 4) ? .15 : 1); if (rise > 2.2 + R.sk('climb') * .05 && !R.hasPerk('climb', 3)) return false;
  p.st = Math.max(0, p.st - cost * dt * 4); p.climbing = true; R.gain('climb', dt * 1.5); return true; };
{ const was = X.moveK; X.moveK = p => (was ? was(p) : 1) * (p.climbing ? (R.hasPerk('climb', 2) ? .6 : .4) : 1); }
// ---------- Swimming: dive (press sneak while swimming), hold your breath, and look for what the water keeps ----------
// Build 18.2: whoever dives goes down to the floor, however deep it is, and swims a little over it. Jump takes you up for as long as you hold it, and you
// sink again slowly when you let go; sneak once more, and you come up for good. What lies on the floor is seafloor.js; it used to be a throw of the dice here.
X.swimTire = () => R.hasPerk('swim', 4) ? 0 : 1 - R.sk('swim') * .005;
const SINK = 2.8, RISE = 3.7, AIR = 26; let breath = 1, hang = 0;
export const airTime = () => AIR * (R.hasPerk('swim', 2) ? 2 : 1) * (1 + R.sk('swim') / 100);
X.diveY = (p, I, dt) => { const c = G.cell, d0 = p.diveD || 0; let v = 0;
  if (!p.dive || !p.swim) { p.diveV = damp(p.diveV || 0, d0 > .02 ? -RISE * 1.15 : 0, 6, dt); p.diveD = Math.max(0, d0 + p.diveV * dt); if (!p.diveD) p.diveV = 0; if (d0 < 1) breath = Math.min(1, breath + dt * .4); return p.diveD; }
  const floor = Math.max(c.hgt(p.x, p.z), X.seaTop?.(p.x, p.z, p.y) ?? -99), room = Math.max(0, (c.water ?? 0) - 1.28 - floor - .5), up = I.jumpHeld && !G.cut && !G.menu;
  if (up) { v = -RISE; hang = 1.4; } else if ((hang -= dt) > 0) v = SINK * .12; else v = SINK * (d0 > 1.5 && hang > -2 ? .45 : 1);
  p.diveV = damp(p.diveV || 0, v, 5, dt); p.diveD = Math.min(room, Math.max(0, d0 + p.diveV * dt)); if (p.diveD >= room) p.diveV = Math.min(p.diveV, 0); if (up && p.diveD < .06) { p.dive = false; p.diveD = 0; }
  if (p.diveD > .85) S.stats.deepest = Math.max(S.stats.deepest || 0, Math.round((p.diveD + 1.28) * 10) / 10);
  const air = X.airAt?.(p) || 0; breath = Math.min(1, breath + dt * (air - 1 / (airTime() * (R.fxP('waterBr') > 0 ? 99 : 1)))); R.gain('swim', dt * .4);
  if (breath <= 0) { breath = 0; if ((p.drown2 = (p.drown2 || 0) + dt) > 1) { p.drown2 = 0; X.toast?.('You need air.', 'warn', 'air'); p.hp -= 6; } }
  return p.diveD; };
X.breath = () => breath;
// a breath bar while under
let bar = null; { const was = X.hud; X.hud = dt => { was?.(dt); const p = P(); if (!p) return; const show = p.swim && (p.diveD || 0) > .3;
  if (!bar) { bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:50%;top:64%;width:90px;height:7px;margin-left:-45px;border-radius:4px;background:rgba(10,18,24,.55);border:2px solid rgba(255,255,255,.8);overflow:hidden;z-index:4;display:none'; bar.innerHTML = '<i style="display:block;height:100%;background:#8fd8ff"></i>'; document.body.appendChild(bar); }
  bar.style.display = show ? 'block' : 'none'; if (show) { const i = bar.firstChild, low = breath < .25; i.style.width = Math.round(breath * 100) + '%'; i.style.background = low && Math.sin(G.time * 9) > 0 ? '#ff8a6a' : '#8fd8ff'; }
  // the button that sneaks on land takes you under in the water, and says so; and whoever is out of their depth for the first time is told how
  const b = p.swim ? p.dive ? 'surf' : 'dive' : 'sneak'; if (G.touch && b !== btn) { btn = b; const e = document.getElementById('bSnk'); if (e) e.innerHTML = icon(b); }
  if (p.swim && !p.dive && !S.hints?.dive && !G.threat && G.cell && G.cell.water - G.cell.hgt(p.x, p.z) > 2.6) { if ((out += dt) > 1.2) X.hint?.('dive', 'Going under', G.touch ? 'The button with the arrow into the waves takes you down to the bottom. Hold the jump button to rise, and let go to sink. Press the arrow again to come up for good. The blue bar is your breath.' : 'Press C to go down to the bottom. Hold Space to rise, and let go to sink. Press C again to come up for good. The blue bar is your breath.'); } else out = 0; }; } let btn = 'sneak', out = 0;
// ---------- Hunting ----------
on('kill', (e, byMe) => { if (!byMe || !e.def?.beast || e.def?.owned || e.team === 'summon') return; R.gain('hunt', 4 + (e.lvl || 1));
  const mult = R.hasPerk('hunt', 4) ? 2 : R.hasPerk('hunt', 1) ? 1.5 : 1 + R.sk('hunt') * .004; if (mult > 1 && e.loot) for (const it of e.loot) if (/^(m_|f_meat|f_venison)/.test(it[0])) it[1] = Math.max(it[1], Math.round(it[1] * mult + (Math.random() < mult % 1 ? 1 : 0))); });
{ const was = X.elemHit; X.elemHit = (src, tgt, amt, el, o) => { amt = was ? was(src, tgt, amt, el, o) ?? amt : amt; if (src === P() && tgt.def?.beast && !tgt.def?.owned && amt > 0) { amt *= (1 + R.sk('hunt') * .002) * (R.hasPerk('hunt', 2) ? 1.1 : 1); R.gain('hunt', .3); } return amt; }; }

// ---------- Build 15.2: persuasion through talk: mood, trust and lies ----------
// Five ways to move someone: Admire, Reason, Intimidate, Lie, and Bribe. Each person can be tried once a day each way.
// Admiring works on people already in a good mood and goes badly with people who are not. Reasoning leans on how much
// they trust you. Intimidating leans on your level and strength, and costs trust even when it works; officials and
// the Watch report it. A lie works until it is noticed: Speech against how closely they listen; once caught, they
// trust you less for a week and every approach is harder. A bribe always works, and costs more with people who do
// not like you and with people who have money of their own.
import { card, bind, open, close } from './ui.js';
import { moodOf } from './talkview.js';
const MOODW = { happy: 'glad to see you', calm: 'easy with you', rude: 'short with you', deflect: 'guarded', ignore: 'cold', yell: 'angry', attack: 'hostile' };
const isOfficial = n => !!(n.guard || /warden|watch|captain|clerk|priest|mayor|teller|lieutenant|admiral/i.test(n.title || n.name || ''));
const nlv = n => n.lvl || (n.guard ? 8 : 4);
const SAYP = {
  admire: { ok: ['That is kind of you to say.', 'Well. I will take that.', 'You have a good eye, then.', 'Not many people notice. Thank you.', 'I do believe that I like you.'],
    no: ['I can see what you are doing.', 'Save it for someone who needs it.', 'Is there something you want?', 'I do not need telling.', 'That sort of thing does not work on me.'] },
  reason: { ok: ['When you put it like that, yes.', 'All right. That is fair.', 'I had not thought of it that way.', 'You make sense. I will grant you that.', 'Fine. I am listening.'],
    no: ['I do not see why I should.', 'That is your side of it.', 'No. I have heard that before.', 'You will have to do better than that.', 'Why would I believe you?'] },
  scare: { ok: ['All right. All right. No need for that.', 'I hear you.', 'Easy. I am not looking for trouble.', 'Whatever you say.', 'I will not cross you.'],
    no: ['Try it.', 'You do not frighten me.', 'Is that a threat? Go on, then.', 'I have seen worse than you, and I was younger then.', 'Walk away.'] },
  lie: { ok: ['Is that so? Then I owe you some thanks.', 'Oh. I did not know that.', 'Well, that changes things.', 'If you say so, I believe you.', 'Good. That is good to hear.'],
    no: ['That is not true, and we both know it.', 'You are lying to me.', 'I was there. That is not how it went.', 'Do you take me for a fool?', 'I will remember you said that.'] },
  bribe: { ok: ['I did not see that. I felt it, though.', 'That is generous. We understand each other.', 'Well. Friends, then.', 'This stays between us.', 'You know how things work. Good.'] },
};
let saidN = 0; for (const a of Object.values(SAYP)) for (const l of Object.values(a)) saidN += l.length; X.persuadeLines = saidN;      // 45 lines
X.persuade = (e, back) => { const n = e.npc; if (!n) return; const st = S.npc[e.key] = S.npc[e.key] || {}, day = dayOf(), pd = st.pd && st.pd.d === day ? st.pd : (st.pd = { d: day }), caught = st.caught && day - st.caught < 7;
  const like = R.dispOf(n), mood = moodOf(like, { official: isOfficial(n) }), sp = R.sk('speech'), pen = caught ? 20 : 0, cost = Math.round((20 + nlv(n) * 6 + (n.gold || 0) * .1) * (like < 40 ? 1.6 : like > 70 ? .7 : 1));
  const ch = { admire: 25 + sp * .5 + (like - 50) * .5 + (mood === 'happy' ? 15 : mood === 'calm' ? 5 : mood === 'rude' ? -10 : -25) - pen,
    reason: 20 + sp * .55 + (like - 50) * .8 + (R.at('int') - 40) * .3 - pen, scare: 15 + sp * .25 + ((S.lvl || 1) - nlv(n)) * 5 + (R.at('str') - 40) * .6 - (isOfficial(n) ? 30 : 0) - pen,
    lie: 35 + sp * .55 + (R.hasPerk('speech', 2) ? 15 : 0) + (R.at('per') - 40) * .3 - (S.bounty > 0 ? 10 : 0) - (S.stats?.murders || 0) * 5 - (isOfficial(n) ? 10 : 0) - pen };
  const NAMES = [['admire', 'Admire them', 'Say something good about them.'], ['reason', 'Reason with them', 'Put your case. Works on people who trust you.'], ['scare', 'Intimidate them', 'Make them afraid. Costs trust even when it works.'], ['lie', 'Tell them what they want to hear', 'A lie. If they notice, they will remember.'], ['bribe', `Bribe them (${cost} coin)`, 'It always works. It is not cheap.']];
  const pc = k => Math.round(Math.max(5, Math.min(95, ch[k] ?? 100)));
  const c = card({ title: `Persuade ${n.name || e.name}`, cls: 'sm', body: `<p class="say">${esc2(n.name || e.name)} is ${MOODW[mood]}. Trust ${Math.round(like)} of 100.${caught ? ' They caught you lying, not long ago.' : ''}</p><div class="rows">${NAMES.map(([k, t, d]) => { const used = pd[k], off = used || (k === 'bribe' && S.gold < cost);
      return `<div class="row ${off ? 'off' : ''}" data-a="go" data-id="${k}"><span class="n">${t}<small>${used ? 'tried today' : d}</small></span><span class="v">${k === 'bribe' ? '' : pc(k) + '%'}</span></div>`; }).join('')}</div>`, foot: '<button data-a="close">Never mind</button>' });
  bind(c, { go: d => { const k = d.id; if (pd[k] || (k === 'bribe' && S.gold < cost)) return; pd[k] = 1; let ok = k === 'bribe' || Math.random() * 100 < pc(k), dd = 0, line;
    if (k === 'bribe') { S.gold -= cost; dd = 10 + sp * .08; R.gain('speech', 2); }
    else if (ok) { dd = { admire: 8, reason: 10, scare: 6, lie: 9 }[k]; if (k === 'scare') { st.fear = day; dd -= 0; } R.gain('speech', 4 + (k === 'reason' ? 1 : 0)); }
    else { dd = { admire: -5, reason: -3, scare: -10, lie: -12 }[k]; if (k === 'lie') st.caught = day; if (k === 'scare' && isOfficial(n) && n.guard) { S.bounty = (S.bounty || 0) + 10; } R.gain('speech', 1.5); }
    st.disp = Math.max(-60, Math.min(60, (st.disp || 0) + Math.round(dd))); line = pick(SAYP[k][ok ? 'ok' : 'no']); close(); back({ lines: [line, ok ? '' : ''].filter(Boolean) }); } });
  open(c, { name: 'persuade' }); };
const esc2 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Build 15.5: climbing any surface (Rod: "it's a magical skill, so any surface can be climbed given skill and stamina") ----------
// Jump at a wall to take hold of it. Hold forward to climb; let go of the stick to hang; jump again to let go.
// At the top you go over and down the far side. Speed rises and the stamina cost falls with Climbing and its perks.
const BLD = () => import('./places.js').then(m => m.BUILDINGS);
let BUILD = null; BLD().then(b => BUILD = b);
function nearCols(c, x, z) { const g = c.col, cs = g.cs, out = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = g.m.get((Math.floor(x / cs) + a + 512) * 2048 + Math.floor(z / cs) + b + 512); if (l) for (const k of l) if (!k.off && !out.includes(k)) out.push(k); } return out; }
// the surface in front of you: within reach, and roughly the way you are facing
function faceWall(p, c) { const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), r = p.r || .4;
  for (const k of nearCols(c, p.x, p.z)) { if (k.low) continue; let nx, nz, d;
    if (k.hw === undefined) { const dx = p.x - k.x, dz = p.z - k.z, L = Math.hypot(dx, dz); if (L < 1e-4 || k.r < .9) continue; d = L - k.r; nx = dx / L; nz = dz / L; }
    else { const dx = p.x - k.x, dz = p.z - k.z, lx = dx * k.c - dz * k.s, lz = dx * k.s + dz * k.c, qx = Math.max(-k.hw, Math.min(k.hw, lx)), qz = Math.max(-k.hd, Math.min(k.hd, lz)), ex = lx - qx, ez = lz - qz; d = Math.hypot(ex, ez); if (d < 1e-4) continue; const ux = ex / d, uz = ez / d; nx = ux * k.c + uz * k.s; nz = -ux * k.s + uz * k.c; }
    if (d < r + .35 && -(nx * fx + nz * fz) > .6) return { k, nx, nz }; }
  return null; }
function topOf(k, base) { if (k.top !== undefined) return k.top;
  for (const b of Object.values(BUILD || {})) if (b.w && Math.abs(b.x - k.x) < .05 && Math.abs(b.z - k.z) < .05) return (b.y ?? base) + .5 + (b.o?.h || 3) * (b.o?.floors || 1) + .2;
  return base + (k.hw !== undefined ? 5.5 : Math.min(6, 1.5 + k.r * 1.2)); }
X.wallStart = (p, I, c) => { if (!c?.col || p.ride || p.boat || p.swim || p.barrel || p.st < 8 || !(Math.hypot(I.mx || 0, I.my || 0) > .3)) return false;
  const w = faceWall(p, c); if (!w) return false; const base = c.hgt(p.x, p.z), top = topOf(w.k, base); if (top - base < 1.2) return false;
  p.wc = { ...w, top, x: p.x, z: p.z }; p.grounded = false; p.vy = 0; p.climbing = true; X.toast?.('You take hold of the wall.', 'skill', 'climb'); return true; };
const climbRate = () => (1.1 + R.sk('climb') * .018) * (R.hasPerk('climb', 2) ? 1.3 : 1), climbCost = () => 7 * (1 - R.sk('climb') / 160) * (R.hasPerk('climb', 1) ? .65 : 1) * (R.hasPerk('climb', 4) ? .15 : 1);
function over(p, c) { const w = p.wc, k = w.k, dx = -w.nx, dz = -w.nz; let ext;
  if (k.hw === undefined) ext = k.r; else { const lx = dx * k.c - dz * k.s, lz = dx * k.s + dz * k.c; ext = Math.abs(lx) * k.hw + Math.abs(lz) * k.hd; }
  const through = (k.x - p.x) * dx + (k.z - p.z) * dz + ext + (p.r || .4) + .6, q = { x: p.x + dx * through, z: p.z + dz * through };
  const t = { x: q.x, z: q.z }; c.col.resolve(t, p.r || .4, 0); const wl = c.water;
  if (Math.hypot(t.x - q.x, t.z - q.z) > .5 || (wl != null && c.hgt(q.x, q.z) < wl - 1)) { X.toast?.('No way down on the other side. You hang on.', 'warn', 'climbover'); return false; }
  p.x = q.x; p.z = q.z; p.y = c.hgt(q.x, q.z); p.vy = 0; p.grounded = true; p.wc = null; p.climbing = false; R.gain('climb', 4); X.toast?.('Up and over.', 'skill', 'climb'); return true; }
{ const f0 = X.floatVy; X.floatVy = (p, I, dt) => { const w = p.wc; if (!w) return f0 ? f0(p, I, dt) : false; const c = G.cell;
    p.vx = p.vz = 0; p.x = w.x; p.z = w.z; p.vy = 0; p.climbing = true;
    if (I.jumpTap || p.dead) { p.wc = null; p.climbing = false; p.vx = w.nx * 2; p.vz = w.nz * 2; return false; }      // let go, and drop
    const push = Math.hypot(I.mx || 0, I.my || 0) > .3;
    if (push) { p.y += climbRate() * dt; p.st -= climbCost() * dt; R.gain('climb', dt * 1.6); } else p.st -= climbCost() * .25 * dt;      // hanging still costs a little
    if (p.st <= 0) { p.st = 0; p.wc = null; p.climbing = false; X.toast?.('Your grip goes.', 'warn', 'climbfall'); return false; }
    if (p.y >= w.top && !over(p, c)) p.y = w.top;
    return true; }; }
{ const was = X.moveK; X.moveK = p => p.wc ? 0 : (was ? was(p) : 1); }

// ---------- Build 15.5: talking to beasts (Rod: "yes, a short beast talk box") ----------
// With Tongues at 10 or more, a beast can be spoken to like a person. It answers in what it means rather than in words.
// Calm it (it stops hunting you for a while), tell it to go (it leaves), or ask what it has seen (the nearest of its
// kind's enemies, or ground somebody dug and filled). How it goes rests on Tongues, how hurt and angry it is, and levels.
const BEAST_N = e => (e.def?.n || 'The beast').replace(/^(Old|Great) /, ''), lowN = e => BEAST_N(e).toLowerCase();
const DIRW = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const dirTo = (p, q) => { const a = Math.atan2(q.x - p.x, -(q.z - p.z)); return DIRW[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; };
const beastOK = e => e?.t === 'mob' && !e.dead && !!e.def?.beast && e.team !== 'summon' && !e.def?.mount && !e.def?.pet && R.sk('tongues') >= 10;
const MOOD_B = e => { const hurt = e.hp < (e.hpMax || e.hp) * .5, angry = e.ai?.tgt === G.player || e.hostilePC; return angry ? (hurt ? 'hurt and angry' : 'ready to fight') : hurt ? 'hurt, and wary of you' : (e.calmUntil || 0) > G.time ? 'easy with you' : 'watchful'; };
const chance = (e, k) => { const t = R.sk('tongues'), lv = (S.lvl || 1) - (e.lvl || e.def?.lvl || 1), hurt = e.hp < (e.hpMax || e.hp) * .5, angry = e.ai?.tgt === G.player || e.hostilePC;
  const b = 25 + t * .7 + lv * 4 - (hurt ? 15 : 0) - (angry ? 20 : 0) + (R.hasPerk('tongues', 1) ? 10 : 0) + ({ calm: 0, go: -5, seen: 10 }[k] || 0); return Math.round(Math.max(5, Math.min(95, b))); };
const SAYB = {
  calm: { ok: ['Its hackles go down. What it means comes across plainly: you are not prey, and you are not a threat. Not today.', 'It lowers its head and breathes out, long and slow. It will not hunt you for a while.'],
    no: ['It shows its teeth. What it means comes across plainly: words are what prey makes before it runs.', 'It does not believe you. It circles to your left, and its eyes do not leave your throat.'] },
  go: { ok: ['It looks at you a long moment, then turns and goes, unhurried, as if leaving had been its own idea.', 'It gives ground. What it means is clear enough: this place is not worth the blood. It lopes off.'],
    no: ['It stays where it is. This ground is its ground, and it has decided you are the one who should leave.', 'It does not move, except to set its feet.'] },
  seen: { no: ['It will not tell you anything. You have not earned that.', 'It turns its head away. What it has seen is its own.'] } };
function seen(e) { const p = G.player, c = G.cell; let best = null, bd = 160;
  for (const o of G.ents) { if (o === e || o === p || o.dead || o.t !== 'mob' || o.team === 'summon' || o.def?.n === e.def?.n) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd && d > 15) { bd = d; best = { k: 'foe', o, d }; } }
  for (const o of c.objs || []) { if (o.kind !== 'dig' || S.world.flags['dug_' + o.id]) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < 150 && (!best || d < best.d * .8)) best = { k: 'dig', o, d }; }
  if (!best) return 'Nothing it cares to mention. The ground round here is quiet, and it has walked all of it.';
  const far = best.d < 50 ? 'not far' : best.d < 100 ? 'a good way' : 'far off', dir = dirTo(p, best.o);
  return best.k === 'dig' ? `It remembers a smell of turned earth to the ${dir}, ${far}: somebody dug there and filled it in again, and they did not come back for it.` : `It points its nose ${dir}, ${far}. ${best.o.def?.n ? `There are ${best.o.def.n.toLowerCase()}s that way` : 'Something is that way'}, and it does not go there.`; }
function beastTalk(e) { const st = e.btalk || (e.btalk = {}); e.yaw = Math.atan2(G.player.x - e.x, G.player.z - e.z);
  const NAMES = [['calm', 'Speak calmly', 'Tell it you mean no harm.'], ['go', 'Tell it to go', 'Ask it to leave this ground to you.'], ['seen', 'Ask what it has seen', 'Beasts know the land better than anyone.']];
  const c = card({ title: `Speak to the ${lowN(e)}`, cls: 'sm', body: `<p class="say">The ${lowN(e)} is ${MOOD_B(e)}. Your Tongues is ${Math.round(R.sk('tongues'))}.</p><div class="rows">${NAMES.map(([k, t, d]) => `<div class="row ${st[k] ? 'off' : ''}" data-a="go" data-id="${k}"><span class="n">${t}<small>${st[k] ? 'already tried' : d}</small></span><span class="v">${chance(e, k)}%</span></div>`).join('')}</div>`, foot: '<button data-a="close">Leave it be</button>' });
  bind(c, { go: d => { const k = d.id; if (st[k]) return; st[k] = 1; const ok = Math.random() * 100 < chance(e, k); let line;
    if (k === 'seen') line = ok ? seen(e) : pick(SAYB.seen.no);
    else { line = pick(SAYB[k][ok ? 'ok' : 'no']); if (ok) { e.calmUntil = G.time + 180; if (e.ai) { e.ai.tgt = null; e.ai.alertT = 0; } e.hostilePC = false; if (k === 'go') e.dismissBeastAt = G.time + 2.5; } else if (e.ai && k !== 'seen') { e.ai.tgt = G.player; e.ai.alertT = 6; } }
    R.gain('tongues', ok ? 5 : 2); close(); X.toast?.(line, ok ? 'skill' : 'warn', 'beast');
    } });
  open(c, { name: 'beast' }); }
{ const c0 = X.canHail; X.canHail = e => beastOK(e) || (c0 ? c0(e) : false); }
{ const h0 = X.hail; X.hail = e => beastOK(e) && !(c0n(e)) ? beastTalk(e) : h0?.(e); }
const c0n = e => !!e.def?.undead;
{ const l0 = X.leaveBe; X.leaveBe = a => ((a.calmUntil || 0) > G.time) || (l0 ? l0(a) : false); }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); for (const e of G.ents) if (e.dismissBeastAt && G.time > e.dismissBeastAt && !e.dead) { e.dismissBeastAt = 0; X.removeBeast?.(e) || import('./game.js').then(Gm => Gm.removeEnt(e)); } }; }
