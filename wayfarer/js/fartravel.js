// Wayfarer: travel by direction (Build 8.8). Each way out of the four lands has its own way of getting about:
// ships to the north, dragons to the east, the hook to the south, horses to the west. Some zones "need" one of them.
//   Without it you can still walk in, the hard way: foes there hit half again as hard and take more killing.
//   Every far town has a travel post in the square (a harbour office, a dragon roost, a rope-walk or horse lines,
//   by direction). It sells whichever of the four you lack, and if you have the right one for that direction it
//   takes you on two or three lands at a go.
//   In far lands the glider now opens, the vine-hook bites anything tall that grows, and your horse comes to the
//   whistle. The hook shot (sold at rope-walks) throws the same hook sixty paces instead of forty.
import { G, S, X } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { put } from './props.js';
import { raise } from './farart.js';
import { MOBS } from './data.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
import * as F from './farscript.js';
import { HORSES } from './horses.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);
const FS = () => S.world.far || (S.world.far = { lands: {} });
const MN = () => FS().means || (FS().means = {});
const POST = { x: -10, z: -9 };
const VEC = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
// what each direction travels by
export const WAYS = {
  north: { need: 'ship', post: 'Harbour Office', who: 'the harbour clerk', verb: 'Sail on', by: 'by ship', fare: 14,
    say: 'To the north of here it is all water. People go by ship. If you go on foot then you have to wait for the tide, and it is not always out for long enough.',
    sell: ['Ship\'s papers', 'It will get you a berth on any ship that flies the grey pennant, for as long as you live.'],
    go: ['The clerk stamps something, and there is a boat for you. She is old, and she has been well looked after.', 'You are ill for the first day. After that you can stand up, and there is nothing but water all round you.'] },
  east: { need: 'dragon', post: 'Dragon Roost', who: 'the roost-keeper', verb: 'Fly on', by: 'by dragon', fare: 26,
    say: 'To the east you cannot trust the ground. People fly. There are dragons for it, and they charge by the weight, so you had better leave behind what you do not need.',
    sell: ['A roost token', 'It is a brass token. Every keeper of a roost in the east will take it. The dragon is only hired. She is nobody\'s.'],
    go: ['The dragon looks at your token, and then she looks at you, and then she puts down one wing.', 'It is very cold up there. Nobody had told you that it would be so quiet.'] },
  south: { need: 'hook', post: 'Rope-Walk', who: 'the rope-maker', verb: 'Swing on', by: 'by the high lines', fare: 0,
    say: 'To the south there are trees right up to the sky, and there is no floor. You go along the high lines, with a hook. You must not look down until you are used to it.',
    sell: ['A vine-hook', 'It is the same living vine that the wardens of the Thornwild carry. You have to water it.'],
    go: ['You go from post to post, for two days. At night you tie yourself on.', 'Something is looking up at you as you go over. It keeps pace with you for a while.'] },
  west: { need: 'horse', post: 'Horse Lines', who: 'the horse-dealer', verb: 'Ride on', by: 'on horseback', fare: 0,
    say: 'To the west it is all grass, and it goes on for ever. If you walk then you will be a long time about it. You ought to have a horse.',
    sell: ['A horse', 'It is a horse from the plains. It is a sound one. It will come to you if you whistle.'],
    go: ['You ride for three days. In the evenings the horse lies down, and you lie against it, out of the wind.', 'The grass does not end. On the second day you stop looking for the end of it.'] } };
const NEEDWAY = { ship: 'north', dragon: 'east', hook: 'south', horse: 'west' };
export const have = need => need === 'ship' ? !!(S.world.shipName || MN().ship) : need === 'horse' ? !!(S.world.horse || S.world.flags?.ownThursday || MN().horse) : need === 'hook' ? R.itemCount('x_vinehook') > 0 : need === 'dragon' ? !!MN().dragon : true;
export const hardWay = L => !!L?.need && !have(L.need);
const dirOfLand = L => VEC[L.dir] ? L.dir : (NEEDWAY[L.need] || 'north');
const price = (need, L) => Math.round(({ ship: 420, dragon: 700, hook: 160, horse: 450 }[need]) * (NEEDWAY[need] === dirOfLand(L) ? .6 : 1) + L.level * 4);
const shotPrice = L => 380 + L.level * 5;
function postMesh(c) { if (c.tpost) return; c.tpost = 1; const L = c.far, dir = dirOfLand(L), W = WAYS[dir], y = c.hgt(POST.x, POST.z); raise(c, () => { const g = new GB(); g.push(POST.x, y, POST.z);
  if (put(g, 'fl_post')) { if (dir === 'north') { put(g, 'sailboat', { p: [2.7, .16, 0], ry: Math.PI / 2, s: .62 }); put(g, 'fl_coil', { p: [-.9, 0, .5] }); } else if (dir === 'east') put(g, 'fl_crane', { p: [2.6, 0, 0] }); else if (dir === 'south') put(g, 'fl_vines', { p: [2.4, 0, 0] }); else { put(g, 's_hitch', { p: [2.4, 0, 0] }); put(g, 's_trough', { p: [2.4, 0, 1.2] }); } }
  else { g.cyl(.12, .16, 3.2, 6, { p: [0, 1.6, 0], col: [0x4a3420, 0x7a5a38] }); g.box(1.9, .6, .08, { p: [0, 2.9, .1], col: [0xe8dcc0, 0xfff4d8] }); g.box(1.5, .1, .1, { p: [0, 2.9, .16], col: 0x3a5a8a });
  if (dir === 'north') { g.box(2.6, .5, 1, { p: [2.2, .35, 0], col: [0x5a4028, 0x8a6a40] }); g.box(2.2, .12, .8, { p: [2.2, .62, 0], col: 0x3a2a1a }); g.cyl(.05, .05, 2.2, 5, { p: [2.2, 1.6, 0], col: 0x6a5030 }); g.box(.04, 1.2, .9, { p: [2.2, 1.9, .5], col: [0xd8d0c0, 0xf8f0e0] }); g.torus(.3, .07, 5, 10, { p: [-1, .3, .3], r: [Math.PI / 2, 0, 0], col: 0xc8b890 }); }
  else if (dir === 'east') { g.cyl(.22, .3, 4.4, 6, { p: [2.4, 2.2, 0], col: [0x5a5a64, 0x8a8a94] }); g.box(2.6, .18, .5, { p: [2.4, 4.4, 0], col: 0x4a4a54 }); g.sph(.5, 7, 6, { p: [1.1, .45, .8], s: [1, 1.25, 1], col: [0x8a3a2a, 0xd87a4a] }); g.sph(.42, 7, 6, { p: [1.9, .4, 1.3], s: [1, 1.25, 1], col: [0x2a6a5a, 0x5ab89a] }); g.cone(.2, .5, 5, { p: [3.5, 4.7, 0], col: 0xff9040, glow: 1.5 }); }
  else if (dir === 'south') { for (const sx of [1.4, 3.4]) { g.cyl(.14, .18, 4.6, 6, { p: [sx, 2.3, 0], col: [0x4a3420, 0x7a5a38] }); g.torus(.2, .05, 4, 10, { p: [sx, 4.3, .2], col: 0xd9a441 }); } g.box(2, .06, .06, { p: [2.4, 4.3, .2], col: 0x4a8a3a }); g.torus(.4, .12, 5, 12, { p: [-1, .2, .4], r: [Math.PI / 2, 0, 0], col: [0x3a7a2a, 0x6ab84a] }); g.torus(.32, .1, 5, 12, { p: [-1, .42, .4], r: [Math.PI / 2, 0, 0], col: [0x3a7a2a, 0x6ab84a] }); }
  else { for (const sx of [1.2, 3.6]) g.cyl(.1, .12, 1.3, 5, { p: [sx, .65, 0], col: 0x5a4028 }); g.box(2.8, .12, .12, { p: [2.4, 1.2, 0], col: [0x5a4028, 0x8a6a40] }); g.box(1.2, .5, .6, { p: [2.4, .25, 1.2], col: [0x6a5030, 0x9a7a50] }); g.box(1, .08, .44, { p: [2.4, .5, 1.2], col: 0xd8c060 }); } }
  g.pop(); return g.mesh(M.worldIn); }); c.col.add({ x: POST.x, z: POST.z, r: .3 });
  c.objs.push({ kind: 'touch', id: c.id + '_tpost', x: POST.x, y, z: POST.z + 1.1, r: 2.4, name: W.post, verb: 'Ask about travel', act: () => postCard(c) }); }
function onward(L) { const dir = dirOfLand(L), [dx, dy] = VEC[dir], out = []; for (const k of [2, 3]) { const T = F.landAt(L.seed, L.gx + dx * k, L.gy + dy * k, X.farSize?.() || S.worldSize || 'medium'); if (T.gx || T.gy) out.push({ k, T, fare: WAYS[dir].fare ? WAYS[dir].fare * k + T.level : 0 }); } return out; }
function postCard(c) { const L = c.far, dir = dirOfLand(L), W = WAYS[dir], mine = have(W.need); let b = `<p><b>${esc(cap(W.who))}:</b> ${esc(W.say)}</p>`;
  if (L.need) b += `<p class="dim">${esc(cap(L.zoneName || 'this country'))} is crossed with ${esc(F.NEED[L.need])}. ${have(L.need) ? 'You have that. Things here are as hard as they should be and no harder.' : 'You do not have that. You are doing it the hard way: everything here hits harder and takes more killing.'}</p>`;
  b += `<div class="rows" style="margin-top:8px">`;
  if (mine) for (const o of onward(L)) b += `<div class="row" data-a="go" data-id="${o.k}"><span class="n">${W.verb}: ${esc(cap(o.T.name))}<small>${o.k} lands ${dir}, ${W.by} · about level ${o.T.level}${o.T.need ? ' · needs ' + F.NEED[o.T.need] : ''} · ${o.fare ? o.fare + ' coin' : 'no charge'}</small></span></div>`;
  for (const need of ['ship', 'dragon', 'hook', 'horse']) { const w = WAYS[NEEDWAY[need]]; if (have(need)) b += `<div class="row" style="cursor:default;opacity:.6"><span class="n">${esc(w.sell[0])}<small>You have ${esc(F.NEED[need])}.</small></span></div>`; else b += `<div class="row" data-a="buy" data-id="${need}"><span class="n">Buy: ${esc(w.sell[0].toLowerCase())}<small>${price(need, L)} coin${NEEDWAY[need] === dir ? ', cheaper here' : ', dearer here than where they use them'}. ${esc(w.sell[1])}</small></span></div>`; }
  if (have('hook')) b += MN().shot ? `<div class="row" style="cursor:default;opacity:.6"><span class="n">Hook shot<small>Fitted. Sixty paces.</small></span></div>` : dir === 'south' ? `<div class="row" data-a="shot"><span class="n">Buy: a hook shot<small>${shotPrice(L)} coin. A sprung brass thrower for your vine-hook: sixty paces instead of forty. The vine does not like it. The vine was not asked.</small></span></div>` : '';
  b += `<div class="row" data-a="x"><span class="n">Go</span></div></div>`; const k = card({ title: esc(W.post), sub: esc(`${L.town} · ${dir} of the four lands`), cls: 'sm', body: b });
  bind(k, { x: () => close(),
    buy: d => { const need = d.id, cst = price(need, L); if (S.gold < cst) { X.toast?.(`That is ${cst} coin. You have ${S.gold}.`, 'warn'); return; } close(); S.gold -= cst; X.sfx?.('coin');
      if (need === 'hook') Q.give('x_vinehook'); else if (need === 'horse') { const mk = MOBS.horse_bay ? 'horse_bay' : Object.keys(HORSES)[0]; S.world.horse = { mk, name: ['Ledger', 'Madam', 'Biscuit', 'Tuesday', 'Regret'][(L.gx * 7 + L.gy * 3 + 50) % 5], x: 0, z: 20 }; S.world.flags.lastRide = 'mine'; MN().horse = 1; } else MN()[need] = 1;
      S.stats.farMeans = (S.stats.farMeans || 0) + 1; X.toast?.(need === 'horse' ? `${S.world.horse.name} is yours. Whistle, out of doors.` : need === 'ship' ? 'These are ship\'s papers. The north is open to you now.' : need === 'dragon' ? 'It is a roost token. The brass is warm.' : 'It is a vine-hook. It moves a little, in your hand.', 'quest'); R.journal(`In ${L.town} I bought ${F.NEED[need]}${need === 'ship' ? ', or the papers for one' : need === 'dragon' ? ', or the hire of one' : ''}.`); eased(c); R.save?.(); },
    shot: () => { const cst = shotPrice(L); if (S.gold < cst) { X.toast?.(`That is ${cst} coin. You have ${S.gold}.`, 'warn'); return; } close(); S.gold -= cst; MN().shot = 1; X.sfx?.('coin'); X.toast?.('The hook shot has been fitted. It will reach for sixty paces. Mind your fingers.', 'quest'); R.save?.(); },
    go: d => { const o = onward(L).find(o => o.k === +d.id); if (!o) return; if (S.gold < o.fare) { X.toast?.(`The fare is ${o.fare} coin. You have ${S.gold}.`, 'warn'); return; } if (G.threat || G.combatT > 0) { X.toast?.('You cannot do that while something is after you.', 'warn'); return; } close(); S.gold -= o.fare; S.clock += 1440 * o.k; S.stats.farRides = (S.stats.farRides || 0) + 1; X.toast?.(W.go[(L.gx + L.gy + o.k + 40) % W.go.length], 'quest'); X.farGo(o.T.gx, o.T.gy, dir); } }); open(k, { name: 'fartravel' }); }
// the hard way: foes in a land whose means you lack. Undone on the spot if you buy the means there.
function harden(c) { for (const e of G.ents) { if (e.t !== 'mob' || e.hardWay || e.dead || e.follower || e.team === 'summon' || e.ridden || e.farHorse || !e.ai || e.def?.ai === 'farm' || e.def?.ai === 'timid' || e.def?.mount) continue; e.hardWay = 1; e.dmgK = (e.dmgK || 1) * 1.5; if (e.hp === e.hpMax) e.hp = e.hpMax = Math.round(e.hpMax * 1.35); } }
function eased(c) { if (!c?.far || hardWay(c.far)) return; let n = 0; for (const e of G.ents) if (e.hardWay) { e.hardWay = 0; e.dmgK = (e.dmgK || 1.5) / 1.5; e.hpMax = Math.round(e.hpMax / 1.35); e.hp = Math.min(e.hp, e.hpMax); n++; } c.hardTold = 0; if (n) X.toast?.('The country gets easier now. You know how to walk in it.', 'quest'); }
{ const t0 = X.questTick; let tH = 0; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; if (!c?.far || !p) return; if (c.travelSeen !== c.entered) { c.travelSeen = c.entered; postMesh(c); c.hardTold = 0; c.farHorse = null; }
  if (!hardWay(c.far)) return; if (!c.hardTold) { c.hardTold = 1; const L = c.far; X.toast?.(`This is ${cap(L.zoneName || 'a new country')}. The people here cross it with ${F.NEED[L.need]}, and you are on foot. It will be hard going. They can help you with that in town, at the ${WAYS[dirOfLand(L)].post.toLowerCase()}.`, 'warn'); }
  tH -= dt; if (tH <= 0) { tH = .5; harden(c); } }; }
// your horse, in a far land
{ const w0 = X.whistle; X.whistle = () => { const c = G.cell, p = G.player, h = S.world?.horse; if (!c?.far || !p) return w0?.(); if (!h) { X.toast?.('You whistle, and nothing comes. You have not got a horse.', 'warn'); return true; } if (p.ride) return true; X.sfx?.('sing');
  const a = p.yaw + Math.PI, x = p.x + Math.sin(a) * 6, z = p.z + Math.cos(a) * 6; let e = c.farHorse; if (!e || e.dead || e.gone || !G.ents.includes(e)) { const mk = MOBS[h.mk] ? h.mk : 'horse_bay'; if (!MOBS[mk]) return true; e = c.farHorse = Gm.spawnMob(mk, x, z, {}); e.name = h.name; e.farHorse = 1; } else { e.x = x; e.z = z; }
  if (e.ai) { e.ai.tgt = null; e.ai.wx = p.x + Math.sin(p.yaw + 1.6) * 1.6; e.ai.wz = p.z + Math.cos(p.yaw + 1.6) * 1.6; e.ai.t = 14; } X.toast?.(`You whistle, and ${h.name} comes, looking about at everything.`); return true; }; }
// get down before going anywhere else
{ const g0 = X.farGo; if (g0) X.farGo = (gx, gy, from) => { if (G.player?.ride) Gm.getDown(true); if (G.player) G.player.glide = false; return g0(gx, gy, from); }; }
X.farTravelTest = { WAYS, have, hardWay, price, shotPrice, onward, postCard, postMesh, harden, eased, POST, dirOfLand };
