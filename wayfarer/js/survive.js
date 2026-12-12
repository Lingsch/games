// Wayfarer: the Survival and talk step (Build 15.0 onward).
// 15.0: Mercantile (prices are its now, not Speech's), Tongues, Climbing, Swimming (with diving for what the water
//       keeps), Riding, Boating and Hunting, each a skill with its own tree.
import { G, S, X, on, dayOf, damp, pick } from './core.js';
import { ITEMS, SKILLS } from './data.js';
import * as R from './rules.js';
import { NPCS } from './people.js';
import { SKILL_IC } from './ui.js';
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
// ---------- Swimming: dive (press sneak while swimming), hold your breath, find what the water keeps ----------
const DIVE = [['gem_pearl', 30], ['gold', 30], ['x_ring', 6], ['x_cup', 10], ['x_goblet', 5], ['m_silk', 4], ['gem_sapphire', 3], ['gem_amber', 8], ['j_ring_silver', 4]];
X.swimTire = () => R.hasPerk('swim', 4) ? 0 : 1 - R.sk('swim') * .005;
let breath = 1, found = 0;
X.diveY = (p, I, dt) => { const c = G.cell; if (!p.dive || !p.swim) { p.diveD = damp(p.diveD || 0, 0, 4, dt); breath = Math.min(1, breath + dt * .3); return p.diveD; }
  const floor = c.hgt(p.x, p.z), room = Math.max(0, (c.water ?? 0) - 1.28 - floor - .6); p.diveD = damp(p.diveD || 0, Math.min(room, 6), 2.5, dt);
  breath -= dt / (12 * (R.hasPerk('swim', 2) ? 2 : 1) * (1 + R.sk('swim') / 100) * (R.fxP('waterBr') > 0 ? 99 : 1)); R.gain('swim', dt * .4);
  if (breath <= 0) { breath = 0; if ((p.drown2 = (p.drown2 || 0) + dt) > 1) { p.drown2 = 0; X.toast?.('You need air.', 'warn', 'air'); p.hp -= 6; } }
  if (p.diveD > 1.5 && (found -= dt) < 0) { found = 2.5; const key = `${Math.round(p.x / 25)},${Math.round(p.z / 25)}`, dv = S.dove || (S.dove = {}); if (dv[key] !== dayOf() && Math.random() < .25 + R.sk('swim') * .004 + (R.hasPerk('swim', 3) ? .2 : 0)) { dv[key] = dayOf();
    let tot = DIVE.reduce((a, b) => a + b[1], 0), r = Math.random() * tot, got = DIVE[0][0]; for (const [id, w] of DIVE) if ((r -= w) <= 0) { got = id; break; }
    if (ITEMS[got] || got === 'gold') { const n = got === 'gold' ? 5 + ((Math.random() * 25) | 0) : 1; R.addItem(got, n); X.toast?.(`On the bottom: ${got === 'gold' ? `${n} coin` : ITEMS[got].name}.`, 'loot'); R.gain('swim', 4); V.splash?.(p.x, c.water ?? 0, p.z, 4); } } }
  return p.diveD; };
X.breath = () => breath;
// a breath bar while under
let bar = null; { const was = X.hud; X.hud = dt => { was?.(dt); const p = P(); if (!p) return; const show = p.swim && (p.diveD || 0) > .3;
  if (!bar) { bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:50%;top:64%;width:90px;height:7px;margin-left:-45px;border-radius:4px;background:rgba(10,18,24,.55);border:2px solid rgba(255,255,255,.8);overflow:hidden;z-index:4;display:none'; bar.innerHTML = '<i style="display:block;height:100%;background:#8fd8ff"></i>'; document.body.appendChild(bar); }
  bar.style.display = show ? 'block' : 'none'; if (show) bar.firstChild.style.width = Math.round(breath * 100) + '%'; }; }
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
  admire: { ok: ['That is kind of you to say.', 'Well. I will take that.', 'You have a good eye, then.', 'Not many people notice. Thank you.', 'Hm. I think I like you.'],
    no: ['I can see what you are doing.', 'Save it for someone who needs it.', 'Is there something you want?', 'I do not need telling.', 'That sort of thing does not work on me.'] },
  reason: { ok: ['When you put it like that, yes.', 'All right. That is fair.', 'I had not thought of it that way.', 'You make sense. I will grant you that.', 'Fine. I am listening.'],
    no: ['I do not see why I should.', 'That is your side of it.', 'No. I have heard that before.', 'You will have to do better than that.', 'Why would I believe you?'] },
  scare: { ok: ['All right. All right. No need for that.', 'I hear you.', 'Easy. I am not looking for trouble.', 'Whatever you say.', 'I will not cross you.'],
    no: ['Try it.', 'You do not frighten me.', 'Is that a threat? Go on, then.', 'I have seen worse than you before breakfast.', 'Walk away.'] },
  lie: { ok: ['Is that so? Then I owe you some thanks.', 'Oh. I did not know that.', 'Well, that changes things.', 'If you say so, I believe you.', 'Good. That is good to hear.'],
    no: ['That is not true, and we both know it.', 'You are lying to me.', 'I was there. That is not how it went.', 'Do you take me for a fool?', 'I will remember you said that.'] },
  bribe: { ok: ['I did not see that. I did, however, feel it.', 'That is generous. We understand each other.', 'Well. Friends, then.', 'This stays between us.', 'You know how things work. Good.'] },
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
