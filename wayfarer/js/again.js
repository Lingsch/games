// Wayfarer: a second life (Build 17.7). Rod's design, 15 December: "New Game Plus supports selected carryover of equipment, skills, spells and
// companions. Discoveries can unlock races, professions and magic schools. Later runs can begin outside the Vale, including as citizens of calamity
// territories." Once one journey has come to the end of the last story (last.js), a new one may keep some of it: three things, three skills, three
// spells and one friend, and it may begin on the coast, in the desert, in the jungle, in the ash, in a town of the far lands, or in a town that one of
// the four already holds, as somebody who was born there. Six professions are found by doing what they do. What is kept lies outside every save, in
// 'wf_plus': {n, ends, hero, calls}. S.plus says what this journey began with. The makers' school is in reckon.js; the words in againwords.js.
import { G, S, X, dayOf, esc, on } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import * as F from './farscript.js';
import { ITEMS, SKILLS, SPELLS, CALLINGS } from './data.js';
import { NPCS, npcAlive } from './people.js';
import { COMP } from './companions.js';
import { TRAITS } from './character.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
import { seedFrom } from './farmap.js';
import * as RL from './realms.js';
import { plus } from './reckon.js';
import { npcSpot } from './marks.js';
import * as W from './againwords.js';
const { topic, set, setFlag, give } = Q, { max, min, abs, round } = Math, cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, say1 = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
const write = o => { try { localStorage.setItem('wf_plus', JSON.stringify(o)); return true; } catch (e) { return false; } };

// ---------- professions that somebody has found ----------
const known = () => plus().calls || [], have = k => { if (!W.CALL[k] || CALLINGS[k]) return; const c = W.CALL[k]; CALLINGS[k] = { n: c.n, d: c.d, maj: c.maj, kit: c.kit, spells: c.spells }; };
for (const k in W.CALL) TRAITS.calling[k] = W.CALL[k].t.map(([n, d, e]) => ({ n, d, e })); for (const k of known()) have(k);
export function find(k) { if (!W.CALL[k] || known().includes(k)) return false; const p = plus(); p.calls = [...(p.calls || []), k]; write(p); have(k); X.toast?.(say1(W.FOUND, { n: W.CALL[k].n }), 'quest'); X.sfx?.('quest'); return true; }
const BYEND = { names: 'lister', broken: 'breaker', count: 'minder', alone: 'undersigned' };

// ---------- keeping who you were ----------
const worth = d => (d.val || 0) + (d.unique ? 400 : 0) + (d.ench ? 200 : 0), keepable = id => { const d = ITEMS[id]; return !!d && !d.quest && (d.type === 'weapon' || d.type === 'armor' || d.type === 'shield' || !!d.wear); };
// Save the completion number with the journey before either storage write.
// Replaying an autosave can recover its unlock but cannot count a second win
// or replace the equipment of a more recent winner.
X.plusMark = () => {
  const e = S.world.fin, p = plus();
  if (!e.legacy) e.legacy = {
    at: Math.max(Date.now(), (Number(p.at) || 0) + 1),
    n: (Number(p.n) || 0) + 1, calls: p.calls || [], ends: p.ends || []
  };
};
export function keep(finished = false) {
  const e = S.world?.fin;
  if (!e?.end || !S.stats?.lastDone) return;
  const p = plus(), mark = e.legacy;
  if (p.hero && (p.at || 0) > (mark?.at || 0)) return true;
  if (mark) {
    p.at = mark.at;
    p.calls = [...new Set([...(p.calls || []), ...mark.calls])];
    p.ends = [...new Set([...(p.ends || []), ...mark.ends])];
  }
  const worn = new Set(Object.values(S.eq || {})); const gear = S.inv.filter(i => keepable(i.id)).map(i => ({ id: i.id, n: ITEMS[i.id].name, v: worth(ITEMS[i.id]) + (worn.has(i.id) ? 5000 : 0), e: S.ench?.items?.[i.id], r: S.runed?.[i.id] })).sort((a, b) => b.v - a.v).slice(0, 24);
  const friends = [...new Set([...(S.followers || []), S.world.spouse?.k, ...Object.keys(S.world.approve || {}).filter(k => S.world.approve[k] >= 15)])].filter(k => k && COMP[k] && NPCS[k] && npcAlive(k)).map(k => ({ k, n: NPCS[k].name })); const y = S.world.realms?.R?.Y;
  const calling = e.end === 'alone' && e.signed === 'them' ? null : BYEND[e.end];
  p.n = Math.max(1, Number(p.n) || 0, mark?.n || 0);
  p.ends = [...new Set([...(p.ends || []), e.end])];
  const unlocked = calling && !(p.calls || []).includes(calling);
  if (unlocked) p.calls = [...(p.calls || []), calling];
  p.hero = { name: S.name, lvl: S.lvl, day: dayOf(), end: e.end === 'alone' && e.signed === 'them' ? 'other' : e.end, gear, skills: Object.fromEntries(Object.entries(S.skills).filter(([, v]) => v.v >= 20).map(([k, v]) => [k, v.v])), spells: S.spells.filter(k => SPELLS[k]), friends, realm: y ? y.name : '' };
  // A spell made by the player is defined by this save, not by the game's spellbook.
  p.hero.custom = Object.fromEntries(p.hero.spells.filter(k => /^cs_\d+$/.test(k) && S.custom?.sp?.[k]).map(k => [k, S.custom.sp[k]]));
  if (!write(p)) { if (finished) X.toast?.('The next journey could not be saved. Check available browser storage.', 'warn'); return false; }
  for (const k of p.calls || []) have(k);
  if (unlocked) { X.toast?.(say1(W.FOUND, { n: W.CALL[calling].n }), 'quest'); X.sfx?.('quest'); }
  return true;
}
X.plusKeep = keep;
on('enter', id => {
  const e = S.world?.fin, p = S.plus;
  if (p?.arriving === id) delete p.arriving;
  if (e?.end && S.stats?.lastDone) {
    const old = plus();
    if (!old.hero || (e.legacy?.at || 0) > (old.at || 0)) keep();
  }
});

// ---------- before a new journey ----------
const lands = (seed, size) => { const n = F.SIZES[size] || 16, w = v => ((v % n) + n + (n >> 1)) % n - (n >> 1), L = []; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) { const d = max(abs(x), abs(y)); if (!d) continue; const l = F.landAt(seed, ((x % n) + n) % n, ((y % n) + n) % n, size); if (l.makers) continue; L.push({ l, d, x: w(l.gx), y: w(l.gy) }); } return L.sort((a, b) => a.l.level - b.l.level); };
const DIR = { lich: 'north', gold: 'west', green: 'south', titan: 'east' };
const townFor = (pk, start) => { const A = pk.lands.filter(q => DIR[start] ? q.l.dir === DIR[start] : q.d <= 2); return A[pk.turn % min(8, A.length)] || pk.lands[0]; };
const carriedSpell = (h, k) => /^cs_\d+$/.test(k) ? h.custom?.[k] : SPELLS[k];
export const plusOpen = () => !!plus().n && !!plus().hero;
X.plusAsk = (cr, go, back) => { if (!plusOpen()) return go(); const H = plus().hero; if (!String(cr.seed || '').trim()) cr.seed = String(100000 + ((Math.random() * 899999) | 0));
  const size = F.SIZES[cr.wsize] ? cr.wsize : 'medium', pk = cr.plus = cr.plus || { start: 'vale', gear: [], skills: [], spells: [], friend: '', turn: 0 }; pk.lands = lands(seedFrom(cr.seed), size);
  const T = W.ASK, o = { H: H.name }, chips = (a, list, on) => `<div class="chips">${list.map(([id, t]) => `<button data-a="${a}" data-id="${esc(id)}" class="${on.includes(id) ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>`, toggle = (L, id, n) => { const i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else if (L.length < n) L.push(id); };
  const draw = keepTop => { const old = document.querySelector('#modal .body'), top = keepTop && old ? old.scrollTop : 0; const starts = Object.entries(W.START).map(([k, [n, d]]) => { const t = /\{T\}/.test(n) ? townFor(pk, k) : null, nm = t ? say1(n, { T: t.l.town }) : n; return `<div class="pick ${pk.start === k ? 'sel' : ''}" data-a="start" data-id="${k}"><h3>${esc(nm)}</h3><p>${esc(d)}</p>${t && pk.start === k ? `<p><button data-a="other" style="font-size:12.5px;padding:3px 10px;min-height:0">${esc(T.more)}</button></p>` : ''}</div>`; }).join('');
    const c = card({ title: T.title, noX: true, cls: 'sm', body: `${[...T.top, T.end[H.end] || '', T.not].filter(Boolean).map(t => `<p>${esc(say1(t, o))}</p>`).join('')}<h4 style="margin-top:12px">${esc(T.where)}</h4><div style="display:grid;gap:7px">${starts}</div>${H.gear.length ? `<h4 style="margin-top:14px">${esc(T.gear)}</h4>${chips('gear', H.gear.map(g => [g.id, g.n]), pk.gear)}` : ''}${Object.keys(H.skills).length ? `<h4 style="margin-top:14px">${esc(T.hands)}</h4>${chips('skill', Object.entries(H.skills).filter(([k]) => SKILLS[k]).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, `${SKILLS[k].n} ${v}`]), pk.skills)}` : ''}${H.spells.length ? `<h4 style="margin-top:14px">${esc(T.words)}</h4>${chips('spell', H.spells.filter(k => carriedSpell(H, k)).map(k => [k, carriedSpell(H, k).n]), pk.spells)}` : ''}${H.friends.length ? `<h4 style="margin-top:14px">${esc(T.friend)}</h4>${chips('friend', [...H.friends.map(q => [q.k, q.n]), ['', T.none]], [pk.friend])}` : ''}`, foot: `<button data-a="back">${esc(T.back)}</button><button class="pri" data-a="go">${esc(T.go)}</button>` });
    bind(c, { start: d => { pk.start = d.id; draw(1); }, other: () => { pk.turn++; draw(1); }, gear: d => { toggle(pk.gear, d.id, 3); draw(1); }, skill: d => { toggle(pk.skills, d.id, 3); draw(1); }, spell: d => { toggle(pk.spells, d.id, 3); draw(1); }, friend: d => { pk.friend = d.id || ''; draw(1); }, back: () => { close(); back(); }, go: () => { close(); go(); } });
    open(c, { name: 'create', low: true }); const m = document.getElementById('modal'); m.style.placeItems = innerWidth > 760 ? 'center end' : 'end center'; c.style.maxHeight = innerWidth > 760 ? '100%' : '64%'; const b = c.querySelector('.body'); if (b) b.scrollTop = top; }; draw(); };
{ const a0 = X.newWorldApply; X.newWorldApply = cr => { const r = a0?.(cr), c = W.CALL[cr.calling]; if (c?.gold) S.gold = c.gold; if (cr.plus && plusOpen()) {
  apply(cr.plus);
  // Pace is available from the opening menu, before the first world tick.
  RL.catchUp();
} return r; }; }
function apply(pk) { const P0 = plus(), H = P0.hero, t = /^(far|lich|gold|green|titan)$/.test(pk.start) ? townFor(pk, pk.start) : null; S.plus = { n: P0.n, from: H.name, end: H.end, start: pk.start, friend: pk.friend || '', at: t ? [t.l.gx, t.l.gy] : null };
  for (const id of pk.gear) { const g = H.gear.find(q => q.id === id); if (!g) continue; if (g.e) { S.ench = S.ench || { n: 0, items: {} }; S.ench.items[id] = g.e; S.ench.n = max(S.ench.n || 0, +(String(id).split('~')[1] || 0)); X.enchScan?.(); } if (!ITEMS[id]) X.gradeVariant?.(id); if (!ITEMS[id]) continue; R.addItem(id, 1); if (g.r) (S.runed = S.runed || {})[id] = g.r; }
  for (const k of pk.skills) if (S.skills[k]) S.skills[k].v = max(S.skills[k].v, min(100, H.skills[k] || 0)); 
  for (const k of pk.spells) {
    const sp = carriedSpell(H, k);
    if (!sp || !H.spells.includes(k) || S.spells.includes(k)) continue;
    if (/^cs_\d+$/.test(k)) {
      const book = S.custom || (S.custom = {n: 0, sp: {}});
      book.n = max(book.n, Number(k.slice(3)));
      book.sp[k] = sp;
      SPELLS[k] = sp;
    }
    S.spells.push(k);
  }
  if (!S.spell && S.spells[0]) S.spell = S.spells[0];
  if (pk.friend) { (S.world.approve = S.world.approve || {})[pk.friend] = 30; const n = S.npc[pk.friend] = S.npc[pk.friend] || {}; n.disp = max(n.disp || 0, 35); }
  // somebody who begins out there has already lived a little: level ten, and the picks of the last level to make
  if (t) { const up = 9; S.lvl = 10; S.base.hp += up * 10; S.base.mp += up * 5; S.base.st += up * 5; for (const k in S.attr) S.attr[k] = min(100, S.attr[k] + 14); S.lvlPts = 10; S.lvlReady = true; S.gold = max(S.gold, 180); } }

// ---------- waking up somewhere else ----------
const spot = k => G.cells.vale?.spots?.[k], at = (k, dx = 0, dz = 3, yaw = Math.PI) => { const s = spot(k); if (!s) return false; Gm.enterCell('vale', { x: s.x + dx, z: s.z + dz, yaw }); return true; };
const THERE = {
  north: () => { setFlag('northOpen'); set('salt1', 100); set('salt2', 10); at('saltquay', 3, 8); S.track = 'salt2'; },
  west: () => { for (const k of ['shaftOk', 'liftWorks', 'westSeen']) setFlag(k); for (const k of ['west1', 'west2', 'west3']) set(k, 100); set('west4', 20); at('ironwater', 4, 10); S.track = 'west4'; },
  south: () => { if (!S.look?.female && !R.itemCount('c_veil')) give('c_veil'); if (X.riverDown) X.riverDown(); else at('landing'); S.track = 'south1'; },
  east: () => { set('east1', 100); set('east2', 10); if (!at('lastember', 0, 7)) at('ashcircle', 0, 2); S.track = 'east2'; } };
function there(p) { setFlag('tutDone', 1); setFlag('tutSkipped', 1); S.quests.first = { st: 100, day: dayOf() }; const T = p.at ? F.landAt(S.seed, p.at[0], p.at[1], S.worldSize || 'medium') : null, o = { T: T?.town || '', L: T?.name || '' };
  if (THERE[p.start]) THERE[p.start](); else if (T) { const fs = X.farLandTest.FS(); fs.open = 1; RL.catchUp(); if (DIR[p.start]) held(p.start, T, fs); p.arriving = T.id; X.farGo(T.gx, T.gy); }
  R.journal(p.at ? `I live in ${T.town}, in ${T.name}. ${DIR[p.start] ? 'It has been theirs for as long as I can remember.' : 'I have a room over a shop.'} I dream about a valley that I have never seen.` : `I have come to ${W.START[p.start][0].replace(/,.*/, '')}. I dream about a valley that I have never seen.`); const say = () => { if (S.plus !== p) return; if (G.menu) return setTimeout(say, 500); X.say?.(p.at ? T.town : W.START[p.start][0].replace(/,.*/, ''), W.WAKE[p.start].map(t => say1(t, o))); R.save?.(); }; setTimeout(say, p.at ? 2600 : 900); }
// a town that has been held since before you were born, and two of its neighbours with it. You are down as one of theirs
function held(k, T, fs) { const w = S.world.realms, c = RL.RUIN[k], n = RL.nOf(), i = RL.at(T.gx, T.gy, n), nb = RL.sectors(n).nb[i] || [], own = w.own.split(''), day = dayOf(); fs.fronts = fs.fronts || {}; const dir = DIR[k]; if (!fs.fronts[dir]) fs.fronts[dir] = { day: day - 12, pace: 7, held: 0 }; if (!w.R[c] || w.R[c].end) w.R[c] = { name: '', ruin: k, temper: 'cruel', str: 1, ex: 0, ally: '', over: '', you: 20, wars: {}, seat: 0, born: day }; own[i] = c; let m = 0; for (const j of nb) if (m < 2 && own[j] === '.') { own[j] = c; m++; } w.own = own.join(''); fs.rav = { id: k, rank: 0, done: 0 }; S.world.born = k; S.track = 'envoy'; }
{ const i0 = X.intro; X.intro = () => { const p = S.plus; if (!p || p.start === 'vale') return i0?.();
  // The first save can precede the travel fade. Resume the trip only.
  if (p.arriving && p.at) return X.farGo(...p.at);
  there(p); }; }

// ---------- people who have a feeling about you ----------
for (const k in W.MET) if (k !== 'q' && NPCS[k]) topic(k, W.MET.q, () => !!S.plus && !(S.plus.met || []).includes(k), W.MET[k], () => { (S.plus.met = S.plus.met || []).push(k); const n = S.npc[k] = S.npc[k] || {}; n.disp = (n.disp || 0) + 8; });
for (const k in COMP) if (NPCS[k]) { topic(k, W.FRIEND.q, () => S.plus?.friend === k && !S.plus.told && !(S.followers || []).includes(k), W.FRIEND.a, () => { S.plus.told = 1; }); }
{ const ok0 = X.compOk, js0 = X.compJoin; X.compOk = n => S.plus?.friend === n.id && !!S.plus.told || !!ok0?.(n); X.compJoin = n => S.plus?.friend === n.id && S.plus.told && !S.plus.went ? (S.plus.went = 1, W.FRIEND.yesSay) : js0?.(n); }

// ---------- the Clerk, who knows, and who teaches ----------
X.clerkMore = () => { const L = []; if (S.plus) L.push([W.CLERK.q, W.CLERK.a]); return L; };
const school = () => Object.keys(SPELLS).filter(k => SPELLS[k].sch === 'reck'), NEEDS = [0, 20, 45, 70, 90];
X.clerkTeach = () => X.reckOpen?.() ? { q: W.TEACH.q, fn: () => teach() } : null;
function teach(msg) { const L = school().filter(k => !S.spells.includes(k)), first = !S.world.flags.reckMet; S.world.flags.reckMet = 1; const T = W.TEACH, body = msg || (!L.length ? T.none : first ? T.first : T.more), acts = { x: () => close() }, rows = L.map(k => { const sp = SPELLS[k], can = R.sk('reck') >= NEEDS[sp.tier]; acts['s_' + k] = () => { if (!can) return teach([T.need]); S.spells.push(k); if (!S.spell) S.spell = k; X.sfx?.('quest'); X.toast?.(`Spell: ${sp.n}`, 'skill'); teach(T.ok); }; return `<div class="row" data-a="s_${k}" style="${can ? '' : 'opacity:.6'}"><span class="n">${esc(sp.n)}<small>${esc(sp.d)}${can ? '' : ` Needs ${NEEDS[sp.tier]} in Reckoning.`}</small></span></div>`; }).join(''); const c = card({ title: 'The Clerk', sub: 'Teaches Reckoning', cls: 'sm', body: `${body.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px">${rows}<div class="row" data-a="x"><span class="n">${esc(T.bye)}</span></div></div>` }); bind(c, acts); open(c, { name: 'makerclerk' }); }

// ---------- now and then ----------
let tK = 20; { const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tK -= dt) > 0 || !S.world || !G.player || G.titleCam) return; tK = 30; const e = S.world.fin, w = S.world.realms; if (S.stats?.lastDone && e?.end) keep(); if (w) { if (w.R.Y) find('founder'); if (Object.values(w.R).some(q => (q.rank || 0) >= 3 && !q.mine)) find('rider'); } }; }
X.plusTest = { plus, write, keep, find, apply, there, held, townFor, lands, teach, plusOpen, school, spot, npcSpot }; void round; void cap;
