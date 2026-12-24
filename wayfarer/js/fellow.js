// Wayfarer: inside the twelve societies (Build 17.9). A founding stone stands by the square of every far town, and with your coin somebody there will
// build something: a watch-fort, a trading house, a hospice... Until now all twelve were one and the same card behind a door. Now each has a room, and
// people in it, and does what its founder says that it does; it grows when you look after it; and when something has gone wrong with it, it is that
// kind of thing which goes wrong with such a place, and there is more than one way to put it right. The words are in fellowwords.js.
//   s.guild = {i, kind, founder, gives, trouble, day, seen, paid, called, fix} from farguild.js, and here: n visits, up 0 to 2, bad (day of the last
//   trouble), tr 1 when there is one, no {day}, taught, piece, ate, sent {id, until}, ord (a house of your own order), said.
import { G, S, X, on, dayOf, esc } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { ITEMS, SKILLS } from './data.js';
import * as F from './farscript.js';
import { card, bind, open, close } from './ui.js';
import { openShop } from './cityrooms.js';
import { variant } from './grades.js';
import { O, WHO, join } from './order.js';
import * as W from './fellowwords.js';
const { sin, cos, max, min, floor, round, random, hypot } = Math, cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
const KEYS = [['fort', /watch-fort/i], ['trade', /trading house/i], ['temple', /^temple/i], ['ranger', /rangers/i], ['hospice', /hospice/i], ['school', /school of war/i], ['smith', /smiths/i], ['beacon', /beacon/i], ['company', /free company/i], ['scribe', /scribes/i], ['herd', /shepherds/i], ['harbour', /harbour/i]], ORD = { guild: 'trade', faith: 'temple', school: 'scribe', gang: 'company' };
export const kindOf = gd => gd.ord ? ORD[gd.ord] : KEYS.find(([, re]) => re.test(gd.kind))?.[0] || 'fort';
const ROOM = { fort: 'guard', trade: 'store', temple: 'temple', ranger: 'bows', hospice: 'row', school: 'school', smith: 'smith', beacon: 'tall', company: 'guard', scribe: 'books', herd: 'stable', harbour: 'bank' };
const lands = () => S.world?.far?.lands || {}, LS = id => lands()[id];
const landAt = id => { const m = /^(?:far|fellow)_(\d+)_(\d+)$/.exec(id || ''); return m ? X.farLand?.(+m[1], +m[2]) || null : null; }, fill = (t, L, x = {}) => t.replace(/\{(\w+)\}/g, (m, k) => ({ G: L.god, T: L.town, ...x })[k] ?? m);
const people = gd => 2 + (gd.up || 0) * 2, wage = (L, gd) => { const k = kindOf(gd), n = min(30, dayOf() - gd.paid); return round(n * (4 + round(L.level / 3)) * (k === 'trade' ? 1.6 : k === 'harbour' ? 1.4 : 1) * (1 + (gd.up || 0) * .25)); };
const stay = gd => kindOf(gd) === 'temple' ? 60 : 30, late = gd => dayOf() - gd.seen > stay(gd), wrong = gd => late(gd) || !!gd.tr || !!gd.fix;

// ---------- the card ----------
function ask(title, sub, lines, rows, o = {}) { const acts = {}, k = card({ title: esc(title), sub: sub ? esc(sub) : '', cls: 'sm', noX: o.noX, body: `${lines.filter(Boolean).map(t => `<p class="say">${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px">${rows.filter(Boolean).map(([a, t, s, fn, off]) => { acts[a] = off ? () => {} : fn; return `<div class="row${off ? ' off' : ''}" data-a="${a}"><span class="n">${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></div>`; }).join('')}</div>` }); bind(k, acts); open(k, { name: 'farhall' }); X.sfx?.('ui'); return k; }
export function desk(L, say) { const id = L.id, s = LS(id), gd = s?.guild; if (!gd) return; const k = kindOf(gd), H = W.HALL[k], A = W.ASK, day = dayOf(), bad = wrong(gd), back = t => desk(L, t);
  if (bad) return ask(gd.founder, `${cap(gd.kind)}, ${L.town}`, say ? [say] : [fill(H.sort[0], L)], [...H.sort.slice(1).map((q, i) => way(L, gd, q, i)), ['x', A.leave, '', () => close()]]);
  if (day - (gd.seen || 0) >= 5) { gd.n = (gd.n || 0) + 1; const up = gd.n >= 8 ? 2 : gd.n >= 3 ? 1 : 0; if (up > (gd.up || 0)) { gd.up = up; gd.seen = day; X.sfx?.('quest'); X.toast?.(`${cap(gd.kind)} has grown.`, 'quest'); return back(H.grow[up - 1]); } }
  gd.seen = day; const owed = wage(L, gd), T1 = H.talk[(gd.said || 0) % H.talk.length];
  ask(gd.founder, `${cap(gd.kind)}, ${L.town}`, [say || fill(T1, L)], [
    ['pay', A.pay, `${owed} coin`, () => { if (!owed) return back(A.none); S.gold += owed; gd.paid = day; X.sfx?.('coin'); X.toast?.(`${owed} coin.`, 'loot'); back(`It is ${owed} coin. Would you count it?`); }],
    ...own(k, L, gd, back), ['call', A.call, `${levy(k, gd)} of them come with you, in this land, until it gets dark.`, () => call(L, gd, back)], k !== 'hospice' && ['rest', A.rest, 'It heals you. Eight hours go by.', () => { const p = G.player; p.hp = R.maxHp(); p.mp = R.maxMp(); p.st = R.maxSt(); Gm.passTime ? Gm.passTime(8, true) : S.clock += 480; R.save?.(); back(A.slept); }],
    ['talk', A.talk, '', () => { gd.said = (gd.said || 0) + 1; back(fill(H.talk[gd.said % H.talk.length], L)); }], ['x', A.leave, '', () => close()]]); }
const levy = (k, gd) => (k === 'fort' ? 4 : k === 'company' ? 5 : 3) + (gd.up === 2 ? 1 : 0);

// ---------- what each of them does, and no other ----------
const beyond = L => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y]) => X.farLand?.(L.gx + x, L.gy + y)).filter(N => N && (N.gx || N.gy) && N.id !== L.id && !(N.gx === N.n / 2 && N.gy === N.n / 2));
const WEAPON = ['blade', 'dagger', 'axe', 'blunt', 'spear', 'bow', 'block', 'unarmed'].filter(k => SKILLS[k]);
function own(k, L, gd, back) { const A = W.ASK[k], day = dayOf(), p = G.player; if (!A) return []; const heal = () => { p.hp = R.maxHp(); p.mp = R.maxMp(); p.st = R.maxSt(); p.fx = p.fx.filter(f => !/poison|weak|burn|bleed|curse|sick/.test(f.id)); };
  if (k === 'trade') { const Ns = beyond(L), N = Ns[floor(day / 7) % (Ns.length || 1)]; if (!N) return []; const role = ['goods', 'jewels', 'armour', 'alchemy', 'magic', 'tailor'][floor(day / 7 + hash(N.id)) % 6]; return [['shop', A[0], fill(A[1], L, { N: N.town }), () => { close(); openShop(N, 900, role, `The cart from ${N.town}`, () => desk(L)); }]]; }
  if (k === 'temple' || k === 'hospice') return [['heal', A[0], A[1], () => { heal(); if (k === 'temple') R.applyFx?.(p, ['regen', 2, 900]); else { R.applyFx?.(p, ['wellfed', 1, 600]); if (gd.love !== day) { gd.love = day; const s = LS(L.id); s.good = (s.good || 0) + 1; } } X.sfx?.('quest'); back(A[2]); }]];
  if (k === 'school') return [['teach', A[0], A[1], () => day - (gd.taught ?? -99) < 60 ? back(A[3]) : ask(gd.founder, 'What is it to be?', [], [...WEAPON.map(w => ['t_' + w, SKILLS[w].name || cap(w), `You have ${floor(R.sk(w))}.`, () => { const q = S.skills[w]; q.v = min(100, q.v + 5); gd.taught = day; X.sfx?.('level'); X.toast?.(`${SKILLS[w].name || cap(w)} ${floor(q.v)}.`, 'skill'); back(A[2]); }, S.skills[w].v >= 100]), ['b', 'Not today.', '', () => back()]])]];
  if (k === 'smith') { const P = W.ASK.piece; return [['mend', A[0], A[1], () => { S.wear = {}; X.sfx?.('anvil'); back(A[2]); }], ['piece', P[0], P[1], () => { if (day - (gd.piece ?? -99) < 28) return back(P[3]); const L1 = (X.farArms?.(L) || []).filter(i => ITEMS[i] && ['weapon', 'armor', 'shield'].includes(ITEMS[i].type)), i = L1[hash(L.id + day) % (L1.length || 1)] || 'w_sword_steel', g = (gd.up || 0) >= 2 ? 2 : 1; gd.piece = day; variant(i + '+' + g); const it = ITEMS[i + '+' + g] ? i + '+' + g : i; R.addItem(it, 1); X.toast?.(ITEMS[it].name, 'loot'); X.sfx?.('quest'); back(P[2]); }]]; }
  if (k === 'beacon') return [['news', A[0], A[1], () => { const N = X.realmNews?.(L, 4) || []; back(N.length ? N.join(' ') : A[2]); }]];
  if (k === 'ranger') return [['seen', A[0], A[1], () => { gd.eyes = 1; back(A[2]); }]];
  if (k === 'herd') return [['eat', A[0], A[1], () => { if (gd.ate === day) return back(A[3]); gd.ate = day; for (const [i, n] of [['f_bread', 2], ['f_cheese', 2], ['f_apple', 1]]) if (ITEMS[i]) R.addItem(i, n); X.sfx?.('pick'); back(A[2]); }]];
  if (k === 'scribe') { const n = 25 + L.level * 2; return [['read', A[0], fill(A[1], L, { n }), () => ask(gd.founder, 'About which land?', [], [...beyond(L).map((N, i) => ['n' + i, cap(N.name), N.town, () => { if (S.gold < n) return; S.gold -= n; X.sfx?.('coin'); const Q = F.questLine(N, ''); S.world.far.read = { ...(S.world.far.read || {}), [N.id]: day }; R.journal(`The scribes in ${L.town} have written it down for me. ${F.describe(N)} ${Q.twist}`); ask(cap(N.name), N.town, [A[2], F.describe(N), Q.twist], [['b', 'Thank you.', '', () => back()]]); }, S.gold < n]), ['b', 'Not today.', '', () => back()]], {}), S.gold < n]]; }
  if (k === 'company') { const at = gd.sent && gd.sent.until > day ? landAt(gd.sent.id) : null, n = 60 + L.level * 5; if (at) return [['sent', A[0], fill(A[3], L, { N: at.town, n: gd.sent.until }), () => back()]]; return [['send', A[0], `${n} coin. ${A[1]}`, () => ask(gd.founder, 'Where?', [], [...Object.keys(lands()).filter(i => i !== L.id && landAt(i) && lands()[i].ph !== undefined).map(i => [i, landAt(i)]).sort((a, b) => hypot(a[1].gx - L.gx, a[1].gy - L.gy) - hypot(b[1].gx - L.gx, b[1].gy - L.gy)).slice(0, 8).map(([i, N], j) => ['l' + j, N.town, cap(N.name), () => { S.gold -= n; gd.sent = { id: i, until: day + 20 }; X.sfx?.('quest'); back(A[2]); }]), ['b', 'Not today.', '', () => back()]]), S.gold < n]]; }
  if (k === 'harbour') return [['sail', A[0], A[1], () => ask(gd.founder, 'Where to?', [], [...Object.keys(lands()).filter(i => i !== L.id && landAt(i) && lands()[i].ph !== undefined && !X.cityHeld?.({ id: i, far: landAt(i) })).slice(0, 9).map((i, j) => { const N = landAt(i); return ['s' + j, N.town, cap(N.name), () => { close(); Gm.passTime?.(9, true); X.toast?.(A[2], 'quest'); X.farGo?.(N.gx, N.gy); }]; }), ['b', 'Not today.', '', () => back()]])]];
  return []; }

// ---------- some of them come along ----------
const LOOKS = { fort: ['giltshield', 'bandit'], company: ['bandit', 'giltshield', 'banditbow'], ranger: ['banditbow', 'banditbow', 'bandit'], herd: ['bandit', 'banditbow'] };
function call(L, gd, back) { const day = dayOf(); if (gd.called === day) return back(W.ASK.out); gd.called = day; close(); const n = levy(kindOf(gd), gd), mk = (LOOKS[kindOf(gd)] || ['giltshield', 'bandit', 'banditbow']), go = () => { const p = G.player; for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = Gm.safeSpot(p.x + sin(a) * 2.4, p.z + cos(a) * 2.4), e = Gm.spawnMob(mk[i % mk.length], q.x, q.z, { team: 'summon', resident: [L, 1900 + i, ''] }); e.team = 'summon'; e.follower = 1; e.name = `${L.town} Levy`; e.hostilePC = false; e.hp = e.hpMax = round(e.hpMax * (1 + L.level * .05)); e.dmgK = 1 + L.level * .03; e.owner = p; } X.toast?.(`${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][n]} of your people fall in behind you.`, 'quest'); X.sfx?.('quest'); }; if (G.cell.fellow) outside(L, go); else go(); }
function outside(L, then) { Gm.enterCell(L.id, G.cell.fellow?.at || {}); if (then) setTimeout(then, 500); }

// ---------- something has gone wrong ----------
const fine = (gd, t) => { gd.tr = 0; gd.fix = 0; gd.bad = dayOf(); gd.seen = dayOf(); gd.paid = max(gd.paid, dayOf() - 6); gd.no = null; X.sfx?.('quest'); X.toast?.(`${cap(gd.kind)}. ${W.LATE.ok}`, 'quest'); return t; };
function way(L, gd, q, i) { const day = dayOf(), id = 'w' + i, done = t => { const T = fine(gd, fill(t, L)); ask(gd.founder, `${cap(gd.kind)}, ${L.town}`, [T], [['x', 'Good.', '', () => close()]]); }, how = q[0];
  if (how === 'talk') { const tried = gd.no?.[i] === day; return [id, q[1], tried ? 'You have tried it today.' : '', () => { R.gain?.('speech', 6); if (random() * 100 < 30 + R.sk('speech') * .6) return done(q[2]); (gd.no = gd.no || {})[i] = day; ask(gd.founder, `${cap(gd.kind)}, ${L.town}`, [fill(q[3], L)], [['b', 'Then there has to be another way.', '', () => desk(L)]]); }, tried]; }
  if (how === 'coin') { const n = 60 + L.level * 6; return [id, q[1], `${n} coin`, () => { S.gold -= n; X.sfx?.('coin'); done(q[2]); }, S.gold < n]; }
  if (how === 'day') return [id, q[1], 'It takes a day and a night.', () => { Gm.passTime ? Gm.passTime(24, false) : S.clock += 1440; R.gain?.('lamp', 6); const s = LS(L.id); s.good = (s.good || 0) + 2; done(q[2]); }];
  if (how === 'fight') return [id, q[1], 'There are four of them.', () => { gd.fixT = q[2]; close(); const go = () => X.farGuildTest.brawl(G.cell); G.cell.fellow ? outside(L, go) : go(); }];
  const n = q[1], have = R.itemCount(how); return [id, q[2], `${ITEMS[how]?.name || how}: ${have} of ${n}`, () => { R.removeItem(how, n); done(q[3]); }, have < n]; }
X.fellowWon = (c, gd) => { const L = c.far, T = gd.fixT; delete gd.fixT; fine(gd); if (T) setTimeout(() => { if (!G.menu) ask(gd.founder, `${cap(gd.kind)}, ${L.town}`, [fill(T, L)], [['x', 'Good.', '', () => close()]]); }, 1400); };
// now and then there is something the matter though you have been there: not in the first month, and then every five or six weeks
function brew(L, gd) { if (gd.tr || gd.fix || late(gd)) return; const d = dayOf(), from = gd.bad ?? gd.day; if (d - from >= 34 + hash(L.id + from) % 16) gd.tr = 1; }

// ---------- the room ----------
const idOf = L => `fellow_${L.gx}_${L.gy}`;
export function enter(c) { const L = c.far, s = LS(c.id), gd = s?.guild; if (!gd) return; if (X.cityHeld?.(c)) return X.toast?.(W.NAILED, 'warn'); const at = X.farGuildTest.plotOf(c).at, yaw = X.farGuildTest.plotOf(c).yaw || 0; delete G.cells[idOf(L)]; spot = { x: at.x + sin(yaw) * .8, z: at.z + cos(yaw) * .8, yaw }; brew(L, gd); X.sfx?.('door'); Gm.enterCell(idOf(L), { back: { ...spot } }); }
X.fellowIn = enter; let spot = null;
{ const b0 = X.buildCell; X.buildCell = id => { if (!/^fellow_\d+_\d+$/.test(id)) return b0?.(id) || null; const L = landAt(id), gd = LS(L.id)?.guild; if (!gd || !X.cityRoom) return null; const k = kindOf(gd), at = !G.cell && S.pos?.out || spot || { x: 27, z: 12, yaw: 0 }, c = X.cityRoom(id, L, 900, { name: cap(gd.kind), role: ROOM[k], kind: ROOM[k], at }); c.name = cap(gd.kind); c.fellow = { L, at }; return c; }; }
{ const c0 = X.cityIn; X.cityIn = c => { if (!c.fellow) return c0?.(c); fillRoom(c); }; }
// what they have on goes by what they do there: whoever leads it, and the others
const TRADE = { fort: ['hunter', 'carpenter'], trade: ['trader', 'carter'], temple: ['priest', 'acolyte'], ranger: ['hunter', 'hunter'], hospice: ['midwife', 'apothecary'], school: ['scholar', 'student'], smith: ['armourer', 'smith'], beacon: ['scholar', 'mason'], company: ['hunter', 'messenger'], scribe: ['clerk', 'bookseller'], herd: ['shepherd', 'ostler'], harbour: ['trader', 'fisher'] };
function fillRoom(c) { const { L } = c.fellow, gd = LS(L.id)?.guild; if (!gd || G.ents.some(e => e.fellow)) return; const k = kindOf(gd), at = c.city.at, H = W.HALL[k], n = people(gd), day = dayOf(); c.objs = c.objs.filter(o => !o.ent && o.owner !== 'x'); for (const o of c.objs) if (o.owner === 'town') o.owner = null;
  const stand = (nm, s, i, act, title) => { if (!s) return; const q = Gm.safeSpot(s.x, s.z), e = Gm.spawnMob('traveller', s.x, s.z, { r: .4, resident: [L, 1900 + i * 7 + hash(gd.founder) % 90, ''], seed: hash(nm + L.id) % 9999, tune: l => X.folkTune?.(L, 1200 + i * 7 + hash(gd.founder) % 90, TRADE[k][i ? 1 : 0], l) }); if (!s.act) { e.x = q.x; e.z = q.z; } else { e.x = s.x; e.z = s.z; } e.name = nm; e.team = 'tame'; e.settler = 1; e.fellow = 1; e.yaw = s.yaw || 0; e.home = { x: e.x, z: e.z, r: .3 }; if (s.act) e.pose = { act: s.act }; else e.work = 'stand'; c.objs.push({ kind: 'touch', id: `${c.id}_p${i}`, x: e.x, y: e.y, z: e.z, r: i ? 1.7 : 2.4, name: nm, title, verb: 'Talk', ent: e, act }); return e; };
  stand(gd.founder, at.keeper || at.hearth || { x: 0, z: -1, yaw: 0 }, 0, () => desk(L), cap(gd.kind)); const S1 = [...(at.hands || []), ...(at.sit || []), { x: 1.6, z: 1.8, yaw: -2 }, { x: -1.8, z: 2.2, yaw: 2 }], N = L.folkNames || []; let j = 0; for (let i = 0; i < n && j < S1.length; i++, j++) { const own1 = gd.ord && O() ? WHO().filter(m => !m.k)[i]?.n : null, nm = own1 || N[(i + 2) % N.length]?.name || 'Somebody', T = H.folk[(i + floor(day / 6)) % H.folk.length]; stand(nm, S1[j], i + 1, () => X.say?.(nm, [fill(T, L)]), ''); } }

// ---------- what is felt outside ----------
{ const g0 = X.farGuildOk; X.farGuildOk = id => !!g0?.(id) && !LS(id)?.guild?.tr || !!X.fellowSent(id); }
X.fellowSent = id => Object.values(lands()).some(s => s.guild?.sent?.id === id && s.guild.sent.until > dayOf());
const has = (id, k) => { const gd = LS(id)?.guild; return !!gd && kindOf(gd) === k && !wrong(gd); };
X.fellowSees = id => has(id, 'ranger'); X.fellowRoads = id => has(id, 'herd');
// the fires, and the rangers: what has happened, on the day on which it happens
const near = (a, b) => { const n = S.world.realms?.n || 16, x = abs1(a % n - b % n), y = abs1(((a / n) | 0) - ((b / n) | 0)); return max(min(x, n - x), min(y, n - y)); }, abs1 = Math.abs;
on('realmDays', from => { const rw = S.world.realms; if (!rw || dayOf() - from > 3) return; const n = rw.n, ids = Object.keys(lands()).filter(i => has(i, 'beacon') || has(i, 'ranger')); if (!ids.length) return; const all = ids.some(i => has(i, 'beacon')), L = rw.log.filter(e => e[0] > from && /^(lost|won|take|free)$/.test(e[1])); let t = 0; for (const e of L) { const N = X.farLand?.(e[2] % n, (e[2] / n) | 0); if (!N || !(lands()[N.id] || all)) continue; const by = ids.find(i => has(i, 'ranger') && near((landAt(i).gx + landAt(i).gy * n), e[2]) <= 2); if (!all && !by) continue; if (t++ > 1) break; const who = X.realmNameOf?.(e[1] === 'lost' ? e[4] : e[3]) || 'somebody', T1 = e[1] === 'free' ? `${N.town} is free of what held it.` : `${N.town} has fallen to ${who}.`; setTimeout(() => X.toast?.(`${by && !all ? 'The rangers' : 'The beacons'}: ${T1}`, e[1] === 'lost' ? 'warn' : 'quest'), 2600 + t * 2500); } });

// ---------- a house of your own order ----------
X.fellowOffer = L => { const o = O(); if (!o || o.st !== 3) return null; const m = WHO().filter(q => !q.k && !q.on && !q.jail).sort((a, b) => b.able - a.able)[0]; if (!m) return null; const k = ORD[o.kind], x = { O: o.name, X: { trade: 'a trading house', temple: 'a temple', scribe: 'a house of scribes', company: 'a free company' }[k] }; return { kind: fill(W.HOUSE.t, L, x), pitch: fill(W.HOUSE.pitch, L, x), gives: cap(fill(W.HOUSE.gives, L, x)), trouble: fill(W.HALL[k].sort[0], L), founder: m.n, ord: o.kind }; };
on('time', () => { const o = S.world && O(); if (!o || o.st !== 3) return; const d = dayOf(); if ((o.houseDay ?? d) > d - 14) { o.houseDay ??= d; return; } o.houseDay = d; const n = Object.values(lands()).filter(s => s.guild?.ord && !wrong(s.guild)).length; if (n) { join(1); o.fame += n; } });
X.fellowHall = c => enter(c);
X.fellowTest = { kindOf, desk, enter, own, call, wrong, brew, wage, idOf, people, levy, beyond, KEYS, ORD, ROOM, has, lands, way, fillRoom };
