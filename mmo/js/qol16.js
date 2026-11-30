// Build 16f: quality of life. Rod's picks from the usual MMO asks:
// auto-loot, sell junk, gear durability and repair, a mailbox in every town, target of target, marking mobs for the tank's
// pull, a ready check, a damage and healing meter with a death recap, auto-run, faster running in towns, rebindable keys,
// a HUD you can drag around, and a dungeon journal.
import { S, X, chat, dist, pick } from './core.js';
import { world, hgt } from './world.js';
import { CLASSES, MOBS, RARITY } from './data.js';
import { INSTANCES, DBOSSES, FINALS } from './dungeons.js';
import { TIER, TIER_LVL, COLLECT } from './loot5.js';
import { PLANS } from './kit9.js';
import { SET, setOpt } from './settings.js';
import { addKinds } from './render.js';
import { build, P, T, Box, Cyl } from './models.js';
import * as Cb from './combat.js';
import * as Game from './game.js';
import * as UI from './ui.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; };
const inFight = () => S.ents.some(m => m.mob && !m.dead && m.engaged && !m.evading && m.threat && [...m.threat.keys()].some(k => S.party.includes(k)));
const homeOf = () => INSTANCES[S.zone] ? null : S.zone;

// ---------- auto-loot: after a fight, bodies near you empty themselves into your bags (gear goes to the usual rolls) ----------
let lootT = 0;
function autoLoot(dt) {
  if (SET.autoLoot !== 'on' || (lootT -= dt) > 0) return; lootT = .5;
  const h = S.hero; if (!h || h.dead || inFight() || S.scene) return;
  if (X.rollsOpen?.() > 2) return;
  const m = S.ents.find(e => e.mob && e.dead && !e.remove && e.lootFor === 'party' && (e.loot?.length || e.lootGold) && dist(e, h) < 30 && !e._al);
  if (!m) return;
  if (!m.loot?.length) { if (m.lootGold) { S.gold += m.lootGold; chat('loot', null, `You loot ${m.lootGold} gold.`); m.lootGold = 0; } m._al = 1; return; }
  UI.openLoot(m, true); m._al = 1;
}

// ---------- durability: every death costs your gear a tenth; broken gear does nothing until it's mended ----------
const GS = () => Game.GEAR_SLOTS;
const worn = () => GS().map(s => S.gear[S.heroCls]?.[s]).filter(Boolean);
const durOf = it => it.dur ?? 100;
export const repairCost = it => Math.round((100 - durOf(it)) / 100 * Math.max(2, (it.lvl || 1) * (1 + (it.rarity || 0) * .5) * .6));
const repairAll = () => worn().reduce((a, it) => a + repairCost(it), 0);
(X.humanDeath = X.humanDeath || []).push(e => {
  if (!e.isHero) return;
  let broke = 0;
  for (const it of worn()) { const was = durOf(it); it.dur = Math.max(0, was - 10); if (was > 0 && it.dur === 0) broke++; }
  if (broke) { Game.applyGear(S.hero, S.gear[S.heroCls]); chat('sys', null, `${broke > 1 ? broke + ' pieces of your gear have' : 'A piece of your gear has'} broken and does nothing until it's repaired. Any vendor can mend it.`); }
  else chat('sys', null, 'Your gear takes a beating (-10% durability). Any vendor can repair it.');
});
function repair() {
  const c = repairAll(); if (!c) return 'Nothing needs mending.';
  if (S.gold < c) return `Repairs come to ${c} gold. You have ${S.gold}.`;
  S.gold -= c; for (const it of worn()) it.dur = 100;
  Game.applyGear(S.hero, S.gear[S.heroCls]); chat('sys', null, `Your gear is good as new. (${c} gold)`); Game.save(); return null;
}
// junk: trade goods, plus plain gear far below every class you play
function junkList() {
  const top = Math.max(...Object.values(S.classes || {}).map(c => c.lvl || 1), S.hero?.lvl || 1);
  return S.bag.filter(it => it.junk || (it.stats && Game.GEAR_SLOTS.includes(it.slot) && !it.book && (it.rarity || 0) === 0 && (it.lvl || 0) <= top - 10 && !it.signature));
}
function sellJunk() {
  const j = junkList(); if (!j.length) return;
  const g = j.reduce((a, it) => a + (it.value || 0), 0);
  S.bag = S.bag.filter(it => !j.includes(it)); S.gold += g;
  chat('sys', null, `You sell ${j.length} junk item${j.length > 1 ? 's' : ''} for ${g} gold.`); Game.save();
}
X.vendorExtra = body => {
  const j = junkList(), jg = j.reduce((a, it) => a + (it.value || 0), 0), rc = repairAll();
  const c = el(`<div class="card"><h3>Junk &amp; repairs</h3>
    <p class="dim" style="margin:0 0 6px;font-size:12px">Junk is trade goods, plus plain white gear ten or more levels below your best class.</p>
    <div class="acts"><button data-a="junk" ${j.length ? '' : 'disabled'}>Sell junk${j.length ? ` (${j.length} · ${jg}g)` : ''}</button>
    <button data-a="fix" ${rc ? '' : 'disabled'}>${rc ? `Repair all (${rc}g)` : 'Nothing to repair'}</button></div>
    ${worn().some(it => durOf(it) < 100) ? `<p style="margin:6px 0 0;font-size:12px">${worn().filter(it => durOf(it) < 100).map(it => `${esc(it.name)} <b style="color:${it.dur === 0 ? '#ff6a5a' : it.dur < 25 ? '#ffb03a' : 'var(--ink)'}">${it.dur === 0 ? 'broken' : it.dur + '%'}</b>`).join(' · ')}</p>` : ''}</div>`);
  c.onclick = ev => { const a = ev.target.closest('button')?.dataset.a; if (a === 'junk') sellJunk(); if (a === 'fix') { const m = repair(); if (m) UI.toast(m); } UI.refreshSheet(); };
  body.appendChild(c);
};
X.durWorst = () => Math.min(100, ...worn().map(durOf));

// ---------- the mailbox: a post box beside every town's waystone ----------
const box3 = (c = '#3a5a8a', d = '#24374f') => build([
  P(T(Cyl(.07, .08, 1.0, 6), 0, .5, 0), 0, [0, 0, 0], '#4a3a2a'),
  P(T(Box(.62, .5, .42), 0, 1.22, 0), 0, [0, 0, 0], c), P(T(Cyl(.21, .21, .62, 10, 1, false, 0, Math.PI), 0, 1.47, 0, 0, 0, Math.PI / 2), 0, [0, 0, 0], c),
  P(T(Box(.36, .05, .02), 0, 1.33, .22), 0, [0, 0, 0], d), P(T(Box(.04, .3, .04), .33, 1.5, .05), 0, [0, 0, 0], '#c83a2a'), P(T(Box(.12, .08, .04), .33, 1.62, .1), 0, [0, 0, 0], '#c83a2a'),
]);
try { addKinds({ mailbox16: [box3(), [0, 0, 0, 0], 0, .03] }); } catch (e) { }
const mail = () => (S.ext.mail = S.ext.mail || []);
export function sendMail(m) { mail().unshift({ t: Date.now(), read: false, items: [], gold: 0, ...m }); if (mail().length > 60) mail().length = 60; }
X.mailItem = (it, why) => { sendMail({ from: 'The Post', subject: why || 'A parcel', body: `${why || 'Something came for you'}, so it was sent here instead.`, items: [it] }); chat('sys', null, `Your bags are full: ${it.name} went to your mailbox.`); };
X.mailGold = (g, from, subject, body) => sendMail({ from, subject, body, gold: g });
X.zone.push(() => {
  if (!homeOf()) return;
  for (const s of S.ents.filter(e => e.bindstone && !e.remove)) {
    if (S.ents.some(e => e.mailbox && Math.hypot(e.x - s.x, e.z - s.z) < 6)) continue;
    const a = (s.yaw || 0) + Math.PI / 2, x = s.x + Math.sin(a) * 3, z = s.z + Math.cos(a) * 3;
    Cb.makeEnt({ team: 'npc', maxHp: 1, hp: 1, name: 'Mailbox', title: 'Letters · parcels', kind: 'mailbox16', x, z, y: hgt(x, z), yaw: s.yaw || 0, mailbox: true, scale: 1.2 });
  }
});
X.openMail = () => {
  UI.openSheet('Mailbox', body => {
    const L = mail();
    for (const m of L) m.read = true;
    // gifts to friends
    const fr = (S.friends || []).filter(f => !f.left);
    if (fr.length) {
      const g = el(`<div class="card"><h3 style="margin:0 0 4px">Send a gift</h3><p class="dim" style="margin:0 0 6px;font-size:12px">Post something from your bags to a friend. Friends like being thought of.</p><div class="acts">${fr.map((f, i) => `<button data-f="${i}">${esc(f.name)}</button>`).join('')}</div></div>`);
      g.onclick = ev => { const b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.f !== undefined) { const f = fr[+b.dataset.f]; const acts = g.querySelector('.acts'); const give = S.bag.filter(it => !it.book); acts.innerHTML = give.length ? give.slice(0, 30).map((it, i) => `<button data-g="${i}" style="--c:${RARITY[it.rarity || 0].c};border-color:var(--c)">${esc(it.name)}</button>`).join('') : '<span class="dim">Your bags are empty.</span>'; g._f = f; g._give = give; return; }
        if (b.dataset.g !== undefined) { const it = g._give[+b.dataset.g], f = g._f; S.bag = S.bag.filter(x => x !== it); X.loyaltyBump?.(f.name, 1 + (it.rarity || 0) * 2, 'your gift');
          pending.push({ at: S.time + 60 + Math.random() * 120, from: f.name, it }); chat('sys', null, `You post ${it.name} to ${f.name}.`); Game.save(); UI.refreshSheet(); }
      };
      body.appendChild(g);
    }
    if (!L.length) { body.appendChild(el('<p class="dim">No letters.</p>')); return; }
    for (const m of L) {
      const has = m.items?.length || m.gold;
      const c = el(`<div class="card"><h3 style="margin:0 0 2px">${esc(m.subject || 'A letter')}</h3><p class="dim" style="margin:0 0 4px;font-size:12px">From ${esc(m.from || 'someone')}</p>${m.body ? `<p style="margin:0 0 4px">${esc(m.body)}</p>` : ''}
        ${m.items?.length ? `<p style="margin:0 0 4px">${m.items.map(it => `<b style="color:${RARITY[it.rarity || 0].c}">${esc(it.name)}</b>`).join(', ')}</p>` : ''}${m.gold ? `<p style="margin:0 0 4px">Gold: <b style="color:var(--acc)">${m.gold}</b></p>` : ''}
        <div class="acts">${has ? '<button class="pri" data-a="take">Take</button>' : ''}<button data-a="del">Delete</button></div></div>`);
      c.onclick = ev => { const a = ev.target.closest('button')?.dataset.a; if (!a) return;
        if (a === 'take') { if (m.gold) { S.gold += m.gold; m.gold = 0; } m.items = (m.items || []).filter(it => !(S.bag.length < 30 && (S.bag.push(it), true))); if (m.items.length) UI.toast('Your bags are full.'); Game.save(); }
        if (a === 'del') { if (m.items?.length || m.gold) { UI.toast('Take what\'s inside first.'); return; } S.ext.mail = mail().filter(x => x !== m); Game.save(); }
        UI.refreshSheet(); };
      body.appendChild(c);
    }
  });
};
// friends write back, and now and then send something unasked
const pending = [];
let letterT = 0;
function letters(dt) {
  for (const p of [...pending]) if (S.time >= p.at) { pending.splice(pending.indexOf(p), 1);
    sendMail({ from: p.from, subject: pick(['Thank you!', 'You shouldn\'t have', 'Got your parcel']), body: pick([`The ${p.it.name}! I'll think of you every time.`, `Who taught you to wrap things? Thank you, though. Really.`, `I was having a rotten week. This helped.`]) }); }
  if ((letterT += dt) < 1500) return; letterT = 0;
  const fr = (S.friends || []).filter(f => !f.left); if (!fr.length || Math.random() < .4) return;
  const f = pick(fr), L = S.hero?.lvl || 1;
  sendMail(Math.random() < .5
    ? { from: f.name, subject: pick(['Found these', 'Spare potions', 'For the road']), body: pick(["I bought too many. Don't ask.", 'You looked low last time. Take these.', 'Drink one for me.']), gold: Math.round(5 + L * 2) }
    : { from: f.name, subject: pick(['How are you?', 'Saw this and thought of you', 'News from the inn']), body: pick(["The barman asked after you. I said you were busy saving everyone. He laughed.", "I've been practising. Next time we fight together, watch me.", "Write back. Or don't, and just turn up. That works too."]) });
}

// ---------- target of target, and marking mobs for the tank's pull ----------
const MARKS = ['', '✖', '❷', '❸', '❹', '❺'];
function markTarget() {
  const t = S.target; if (!t || !t.mob || t.dead) { UI.toast('Target an enemy to mark it.'); return; }
  if (t.mark) { const n = t.mark; t.mark = 0; for (const m of S.ents) if (m.mark > n) m.mark--; return; }
  const n = S.ents.filter(m => m.mark && !m.dead).length + 1; if (n > 5) { UI.toast('Five marks at most.'); return; }
  t.mark = n;
  const tank = S.party.find(p => !p.isHero && !p.dead && CLASSES[p.cls].role === 'tank');
  if (n === 1 && tank) chat('party', tank.name, pick(["Marked. I'll pull that one first.", 'Got the mark.', "That one first. Right."]));
}
function readyCheck() {
  const mates = S.party.filter(p => !p.isHero && !p.dead); if (!mates.length) { UI.toast('No one to ask.'); return; }
  chat('party', S.hero.name, 'Ready check.');
  let wait = 0;
  mates.forEach((p, i) => setTimeout(() => {
    const low = p.hp < p.maxHp * .7 || (p.resType === 'mana' && p.res < p.resMax * .6);
    p._rdy = { ok: !low, until: S.time + 12 };
    if (low) { wait++; p.sit = true; chat('party', p.name, pick([p.resType === 'mana' && p.res < p.resMax * .6 ? 'Drinking. Give me a moment.' : 'Bandaging up. One second.', 'Not yet.', 'Nearly. Hold on.'])); }
    else chat('party', p.name, pick(['Ready.', 'Ready!', 'Go when you like.', '✓']));
    if (i === mates.length - 1 && !wait) setTimeout(() => chat('sys', null, 'Everyone is ready.'), 300);
  }, 350 + i * 300));
}
X.keyAction = a => { if (a === 'mark') markTarget(); if (a === 'ready') readyCheck(); };

// ---------- the meter, and what killed you ----------
const fight = { on: false, t0: 0, last: 0, by: {}, heal: {} };
const recap = [];
let lastRecap = [];
const nameOf = e => e?.pet?.owner && !e.charmed ? e.pet.owner.name : e?.name || '?';
{ const prev = X.dmgLog; X.dmgLog = (src, tgt, amt, school) => {
  prev?.(src, tgt, amt, school);
  const mine = s => s && (S.party.includes(s) || (s.pet && S.party.includes(s.pet.owner)));
  if (mine(src) && tgt?.mob) { if (!fight.on || S.time - fight.last > 6) { fight.on = true; fight.t0 = S.time; fight.by = {}; fight.heal = {}; } fight.last = S.time; const n = nameOf(src); fight.by[n] = (fight.by[n] || 0) + amt; }
  if (tgt?.isHero) { recap.push({ t: S.time, who: src?.name || '?', amt, school, ab: src?.lastAb && S.time - (src.lastCast || 0) < .3 ? Cb.abilityOf(src, src.lastAb)?.name : null, hp: Math.max(0, tgt.hp - amt) }); if (recap.length > 14) recap.shift(); }
}; }
{ const prev = X.healLog; X.healLog = (src, tgt, real, amt) => {
  prev?.(src, tgt, real, amt);
  if (src && S.party.includes(src) && real > 0 && fight.on && S.time - fight.last < 6) { fight.heal[src.name] = (fight.heal[src.name] || 0) + real; }
  if (tgt?.isHero && real > 0) { recap.push({ t: S.time, who: src?.name || '?', heal: real, hp: tgt.hp }); if (recap.length > 14) recap.shift(); }
}; }
X.humanDeath.push(e => { if (e.isHero) lastRecap = recap.slice(-10); });
function meterHtml() {
  const dur = Math.max(1, (fight.last || S.time) - fight.t0), rows = Object.entries(fight.by).sort((a, b) => b[1] - a[1]).slice(0, 6), top = rows[0]?.[1] || 1;
  const hr = Object.entries(fight.heal).sort((a, b) => b[1] - a[1]).slice(0, 3), htop = hr[0]?.[1] || 1;
  return `<b>Damage</b> <span class="dim">${Math.round(dur)}s</span>${rows.map(([n, v]) => `<div class="mr"><i style="width:${v / top * 100}%"></i><span>${esc(n)}</span><em>${Math.round(v / dur)}</em></div>`).join('') || '<div class="dim">No fight yet</div>'}
    ${hr.length ? `<b>Healing</b>${hr.map(([n, v]) => `<div class="mr h"><i style="width:${v / htop * 100}%"></i><span>${esc(n)}</span><em>${Math.round(v / dur)}</em></div>`).join('')}` : ''}`;
}
function showRecap() {
  UI.openSheet('What killed you', body => {
    if (!lastRecap.length) { body.appendChild(el('<p class="dim">Nothing recorded.</p>')); return; }
    const t1 = lastRecap[lastRecap.length - 1].t;
    body.appendChild(el(`<div class="card">${lastRecap.map(r => `<p style="margin:2px 0">${(r.t - t1).toFixed(1)}s · ${r.heal ? `<span style="color:#7dff7a">${esc(r.who)} healed you for ${r.heal}</span>` : `<b>${esc(r.who)}</b>${r.ab ? ` (${esc(r.ab)})` : ''} hit you for <b style="color:#ff8a6a">${r.amt}</b>${r.school && r.school !== 'phys' ? ' ' + r.school : ''}`} <span class="dim">→ ${Math.round(r.hp)} hp</span></p>`).join('')}</div>`));
    const big = lastRecap.filter(r => r.amt).sort((a, b) => b.amt - a.amt)[0];
    if (big) body.appendChild(el(`<p class="dim">Biggest hit: ${esc(big.who)}${big.ab ? `'s ${esc(big.ab)}` : ''}, ${big.amt}.</p>`));
  });
}

// ---------- running faster in town ----------
const inTown = () => { const h = S.hero; if (!h || !homeOf()) return false; const ts = [...(world.towns || [])]; if (world.town && S.zone === 'vale') ts.push(world.town); return ts.some(t => Math.hypot(h.x - t.x, h.z - t.z) < (t.R || 30) + 6); };

// ---------- the HUD: drag frames where you want them ----------
const HUD_IDS = ['me', 'party', 'tgt', 'track', 'chat', 'mapbox', 'hot', 'util', 'meter16', 'rolls'];
const HUD_NAME = { me: 'You', party: 'Group', tgt: 'Target', track: 'Quests', chat: 'Chat', mapbox: 'Map', hot: 'Action bars', util: 'Potions', meter16: 'Meter', rolls: 'Loot rolls' };
function applyHud() { const H = SET.hud || {}; for (const id of HUD_IDS) { const e = $(id); if (!e) continue; const o = H[id]; e.style.translate = o ? `${o.x}px ${o.y}px` : ''; } }
X.hudReset = () => { setOpt('hud', {}); applyHud(); };
let drag = null;
X.hudEdit = on => {
  document.body.classList.toggle('hudedit', on);
  let bar = $('hudDone');
  if (on && !bar) { bar = el('<div id="hudDone"><span>Drag the frames where you want them</span><button>Done</button><button data-a="reset">Reset</button></div>'); document.body.appendChild(bar);
    bar.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.a === 'reset') { X.hudReset(); return; } X.hudEdit(false); }; }
  if (!on && bar) bar.remove();
  for (const id of HUD_IDS) { const e = $(id); if (e) e.dataset.hudn = HUD_NAME[id]; }
};
const hudDown = ev => {
  if (!document.body.classList.contains('hudedit')) return;
  const t = ev.target.closest(HUD_IDS.map(i => '#' + i).join(',')); if (!t || ev.target.closest('#hudDone')) return;
  ev.preventDefault(); ev.stopPropagation();
  const o = (SET.hud || {})[t.id] || { x: 0, y: 0 }; drag = { id: t.id, el: t, sx: ev.clientX, sy: ev.clientY, ox: o.x, oy: o.y };
};
addEventListener('pointerdown', hudDown, true);
addEventListener('pointermove', ev => { if (!drag) return; ev.preventDefault(); const x = Math.round(drag.ox + ev.clientX - drag.sx), y = Math.round(drag.oy + ev.clientY - drag.sy); drag.el.style.translate = `${x}px ${y}px`; drag.x = x; drag.y = y; }, true);
addEventListener('pointerup', ev => { if (!drag) return; ev.stopPropagation(); const H = { ...(SET.hud || {}) }; if (drag.x !== undefined) H[drag.id] = { x: drag.x, y: drag.y }; setOpt('hud', H); drag = null; }, true);
addEventListener('click', ev => { if (document.body.classList.contains('hudedit') && !ev.target.closest('#hudDone')) { ev.preventDefault(); ev.stopPropagation(); } }, true);

// ---------- keys you choose ----------
X.kbCard = box => {
  if (!box) return;
  const B = UI.binds(), rows = [...Object.keys(UI.KB_NAME), ...Array.from({ length: 12 }, (_, i) => 'b1_' + i), ...Array.from({ length: 12 }, (_, i) => 'b2_' + i)];
  const nm = a => UI.KB_NAME[a] || `${a[1] === '1' ? 'Bar 1' : 'Bar 2'}, button ${+a.slice(3) + 1}`;
  box.innerHTML = `<h3>Keys</h3><p class="dim" style="margin:0 0 6px;font-size:12px">Tap an action, then press the key you want for it. WASD moves, Q and E turn. Book pages keep their letters.</p>
    <div class="kbl">${rows.map(a => `<button data-k="${a}"><span>${esc(nm(a))}</span><kbd>${esc(UI.comboName(B[a]))}</kbd></button>`).join('')}</div>
    <div class="acts"><button data-r="1">Reset keys</button></div>`;
  box.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation();
    if (b.dataset.r) { setOpt('keys', {}); X.kbCard(box); UI.refreshKeysPub?.(); return; }
    const a = b.dataset.k; if (!a) return;
    b.querySelector('kbd').textContent = 'press a key…'; b.classList.add('on');
    const cap = e2 => {
      if (/^(Shift|Control|Alt|Meta)/.test(e2.code)) return;   // wait for the real key
      UI.setCapture(null);
      if (e2.code === 'Escape') { X.kbCard(box); return; }
      const c = UI.comboOf(e2), K = { ...(SET.keys || {}) }, cur = UI.binds();
      for (const x of Object.keys(cur)) if (cur[x] === c && x !== a) K[x] = '';   // one key, one action
      K[a] = c; setOpt('keys', K); X.kbCard(box); UI.refreshKeysPub?.();
    };
    UI.setCapture(cap);
  };
};

// ---------- the dungeon journal ----------
const MECH = {
  cleave: 'Cleave: a cone in front of it. Only the tank should stand there.', slam: 'Slam: a ring around it, then a stun. Step out when it raises its arms.',
  pool: 'Pools: a circle under someone who isn\'t the tank. Move out.', volley: 'Volley: circles under up to three of you at once. Move.',
  charge: 'Charge: jumps on someone at range and hits hard.', spawn: 'Adds: calls two helpers every 20 seconds or so.',
  call: 'Calls for help when the fight starts going badly, and again at a quarter health.', hounds: 'Comes with two hounds, and calls more.',
  heal: 'Heals itself: interrupt or burst it down while it mends.', fear: 'Terrifying cry: stuns everyone close for a moment.',
  web: 'Webs someone in place for a few seconds.', knock: 'Knocks the tank back six metres.', shield: 'Bone shield: soaks a slice of damage. Hit harder.',
  enrage: 'Enrages at 30% health, and goes berserk after four minutes.', aura: 'An aura that hurts everyone near it every few seconds. Resistance helps.',
};
const SCH = { fire: 'Fire', frost: 'Frost', shadow: 'Shadow', nature: 'Nature', storm: 'Storm', holy: 'Holy', earth: 'Earth', phys: 'Physical' };
const DNAME = { keep: "Varro's Keep", grove: 'The Blighted Grove' };
const PARENT = { keep: 'vale', grove: 'vale' };
const dmap = () => (S.ext.dmap = S.ext.dmap || {});
X.zone.push(zone => { if (INSTANCES[zone] && X.lastPlan16?.rects && DBOSSES[zone]) dmap()[zone] = { r: X.lastPlan16.rects, b: (X.lastPlan16.bosses || []).map(b => [Math.round(b[0]), Math.round(b[1])]) }; });
function mapSvg(k) {
  const I = INSTANCES[k], pl = I?.plan && PLANS[I.plan], m = pl ? { r: pl.rects, b: DBOSSES[k].map((_, i, a) => pl.bosses[i === a.length - 1 ? pl.bosses.length - 1 : i]) } : dmap()[k];
  if (!m) return '<p class="dim" style="font-size:12px;margin:4px 0">Map: go in once and it\'s drawn here.</p>';
  const xs = m.r.flatMap(r => [r[0], r[2]]), zs = m.r.flatMap(r => [r[1], r[3]]), x0 = Math.min(...xs) - 4, x1 = Math.max(...xs) + 4, z0 = Math.min(...zs) - 4, z1 = Math.max(...zs) + 4;
  return `<svg viewBox="${x0} ${z0} ${x1 - x0} ${z1 - z0}" style="width:100%;max-width:260px;max-height:260px;display:block;margin:6px auto;background:#0006;border-radius:8px">
    ${m.r.map(r => `<rect x="${r[0]}" y="${r[1]}" width="${r[2] - r[0]}" height="${r[3] - r[1]}" fill="#c9a95c33" stroke="#c9a95c" stroke-width="1"/>`).join('')}
    ${m.b.map((b, i) => `<g><circle cx="${b[0]}" cy="${b[1]}" r="3.5" fill="#d8402a"/><text x="${b[0]}" y="${b[1] + 1.6}" font-size="4.5" text-anchor="middle" fill="#fff" font-weight="700">${i + 1}</text></g>`).join('')}
    <text x="${(x0 + x1) / 2}" y="${z1 - 1}" font-size="5" text-anchor="middle" fill="#c9a95c">entrance ▼</text></svg>`;
}
let jOpen = null;
X.book.push(['dungeons', 'Dungeons', body => {
  const keys = Object.keys(DBOSSES).filter(k => DBOSSES[k]?.length && !/^(h_|x_|bg_)/.test(k));
  const lvlOf = k => INSTANCES[k]?.lvl || (TIER[k] !== undefined ? [Math.max(1, TIER_LVL[TIER[k]] - 3), TIER_LVL[TIER[k]]] : null);
  keys.sort((a, b) => (lvlOf(a)?.[0] ?? 99) - (lvlOf(b)?.[0] ?? 99));
  body.appendChild(el('<p class="dim" style="margin-top:0">Every dungeon and raid: who\'s inside, what they do, and what they drop. Tap one to open it.</p>'));
  const done = S.ext.finals || {};
  for (const k of keys) {
    const I = { ...(INSTANCES[k] || {}), raid: INSTANCES[k]?.raid || X.RAIDS?.has?.(k) }, L = lvlOf(k), nm = I.name || DNAME[k] || k, par = I.parent || PARENT[k], cleared = DBOSSES[k].some(b => done[b]);
    const c = el(`<div class="card"><h3 style="margin:0;cursor:pointer">${I.raid ? '🛡️ ' : ''}${esc(nm)} <span class="dim" style="font:500 12px 'Alegreya Sans'">${L ? `· levels ${L[0]}–${L[1]}` : ''}${par && X.zoneName ? ` · ${esc(X.zoneName(par))}` : ''}${cleared ? ' · ✓ cleared' : ''}${INSTANCES['x_' + k] ? ' · hard mode' : ''}${INSTANCES['h_' + k] ? ' · heroic' : ''}</span></h3></div>`);
    if (jOpen === k) {
      const tier = TIER[k], drops = Object.values(COLLECT).filter(x => x.from === k);
      c.insertAdjacentHTML('beforeend', mapSvg(k));
      c.insertAdjacentHTML('beforeend', DBOSSES[k].map((b, i) => { const M = MOBS[b] || {}; const fin = FINALS.includes(b);
        return `<div style="margin:8px 0;padding-top:6px;border-top:1px solid #fff2"><b>${i + 1}. ${esc(M.name || b)}</b>${fin ? ' <span class="dim">· last boss</span>' : ''}${done[b] ? ' <span style="color:#7fd35a">✓</span>' : ''}
          <p style="margin:2px 0;font-size:12px">${M.weak ? `Weak to ${SCH[M.weak] || M.weak}. ` : ''}${M.resist ? `Resists ${SCH[M.resist] || M.resist}. ` : ''}${M.school && M.school !== 'phys' ? `Hits with ${SCH[M.school] || M.school}. ` : ''}${M.adds && MOBS[M.adds] ? `Helpers: ${esc(MOBS[M.adds].name)}.` : ''}</p>
          ${(M.mechs || []).map(x => MECH[x] ? `<p style="margin:1px 0 1px 8px;font-size:12px">• ${MECH[x]}</p>` : '').join('')}</div>`; }).join(''));
      c.insertAdjacentHTML('beforeend', `<p style="margin:6px 0 0;font-size:12px"><b>Loot:</b> ${tier !== undefined ? `armour set pieces around level ${TIER_LVL[tier]}, one from each boss and two from the last; ` : ''}rare recipes${drops.length ? '; ' + drops.map(d => `${esc(d.name)} (${d.type})`).join(', ') : ''}.</p>`);
    }
    c.querySelector('h3').onclick = () => { jOpen = jOpen === k ? null : k; UI.refreshSheet(); };
    body.appendChild(c);
  }
}]);

// ---------- the little frames: target of target, marks, ready marks, the meter, auto-run, durability, mail ----------
function frames() {
  const h = S.hero; if (!h) return;
  // mark button on the target frame (target of target is the → line already there)
  const t = S.target, tf = $('tgt');
  if (tf) {
    let mk = $('mark16'); if (!mk) { mk = el('<button id="mark16" title="Mark for the pull (Z)">✖</button>'); mk.onclick = ev => { ev.stopPropagation(); markTarget(); }; tf.appendChild(mk); }
    const can = t && t.mob && !t.dead; mk.style.display = can ? '' : 'none'; if (can) { const s = t.mark ? MARKS[t.mark] + ' Unmark' : '✖ Mark'; if (mk.textContent !== s) mk.textContent = s; }
  }
  // ready marks on the party frames
  document.querySelectorAll('#party .pf').forEach(d => { const p = d._p, r = p?._rdy && p._rdy.until > S.time ? p._rdy : null; let s = d.querySelector('.rdy16');
    if (r && !s) { s = document.createElement('span'); s.className = 'rdy16'; d.appendChild(s); } if (!r && s) s.remove(); if (r && s) s.textContent = r.ok ? '✓' : '⏳'; });
  // ready-check button with the group orders
  const cmds = $('cmds'); if (cmds && !cmds.querySelector('.rc16')) { const b = el('<button class="rc16" title="Ready check (Y)">✓?</button>'); b.onclick = ev => { ev.stopPropagation(); readyCheck(); }; cmds.appendChild(b); }
  // meter
  let mt = $('meter16'); if (SET.meter === 'on') { if (!mt) { mt = el('<div id="meter16" class="plate"></div>'); document.getElementById('hud')?.appendChild(mt) || document.body.appendChild(mt); applyHud(); } const s = meterHtml(); if (mt._s !== s) { mt.innerHTML = s; mt._s = s; } } else if (mt) mt.remove();
  // auto-run button
  let rb = $('runBtn16'); if (SET.runBtn === 'on') { if (!rb) { rb = el('<button id="runBtn16" title="Auto-run (R)">🏃</button>'); rb.onclick = ev => { ev.stopPropagation(); S.autorun = !S.autorun; }; $('util')?.prepend(rb); } rb.classList.toggle('on', !!S.autorun); } else if (rb) rb.remove();
  // durability warning and new mail, under your own frame
  let dw = $('dur16'); const w = X.durWorst(); if (w < 25) { if (!dw) { dw = el('<span id="dur16"></span>'); dw.onclick = () => UI.toast(w === 0 ? 'Broken gear does nothing. Any vendor can repair it.' : 'Your gear is wearing out. Any vendor can repair it.'); $('me')?.appendChild(dw); } dw.textContent = w === 0 ? '🛠️ broken' : '🛠️ ' + w + '%'; dw.classList.toggle('bad', w === 0); } else if (dw) dw.remove();
  let mm = $('mail16'); const un = mail().filter(m => !m.read).length; if (un) { if (!mm) { mm = el('<span id="mail16"></span>'); $('me')?.appendChild(mm); } mm.textContent = '✉ ' + un; } else if (mm) mm.remove();
  // the death screen offers the recap
  const dt = $('death'); if (dt && !dt.classList.contains('hide') && !$('recap16')) { const b = el('<button id="recap16">What killed me?</button>'); b.onclick = showRecap; dt.querySelector('.acts')?.appendChild(b); }
}

let acc = 0, ft = 0;
X.tick.push(dt => {
  if (!S.running || !S.hero) return;
  autoLoot(dt); letters(dt);
  if ((acc += dt) >= .5) { acc = 0;
    if (SET.sprint === 'on' && !S.hero.dead && !inFight() && inTown()) for (const p of S.party) if (!p.dead) Cb.buff(p, 'townstride', 1.2, { spd: .45 });
    // old saves: gear that was never worn down starts at full
  }
});
setInterval(() => { if (S.running && S.hero) { try { frames(); } catch (e) { console.warn(e); } } }, 150);
X.qolApply = () => { applyHud(); if (S.running) frames(); };
setTimeout(applyHud, 500);
