// Wayfarer: the war of fallen lands (Build 6.6). A fallen land does not sit still.
//   the Black Fleet: once Saltmarrow is the Necropolis, the Gravelord's raids on the coast come by sea. Ghost ships
//     stand off the town while the dead come ashore; sink them from your warship and the town pays extra. Once the
//     fleet is strong enough, the Black Crown, his flagship, leads it.
//   the Many-Headed Titan: once the Cinderlands fall, the titan walks. He picks the nearest town that is not already
//     his and walks there, about 150 m a day. If he gets there, the town falls at once. Meet him on the road and
//     fight him: kill him and the east loses all its power. Twelve days later the heads have grown back, and so has
//     he, bigger. This does not end; it only gets worse, or gets put off.
//   held towns: a town that falls to a land is held by that land's army, camped round it, until you take it back.
//   and the fallen lands fight each other: the titan walks into towns held by the dead or the godlings and takes
//     them for himself.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { SPAWNS } from './people.js';
import { Q } from './quests.js';
import { fallen } from './lands.js';
import { SG, addGen, ARMY, TOWNS, TOWNNAME, makeRetake, spot, ACT, payFor } from './story.js';
import { ghosts, spawnGhost } from './saltfleet.js';

const { set, st, QD } = Q;
// ---------- held towns ----------
function heldSpawns() {
  const T = SG().towns;
  for (const t in TOWNS) { const v = T[t], id = 'ft_' + t, i = SPAWNS.findIndex(s => s.id === id), s = spot(t);
    if (v?.fallen && s && i < 0) SPAWNS.push({ id, mob: (ARMY[v.by] || ARMY.north)[0][v.by === 'east' ? 2 : 0], x: s.x, z: s.z, n: 4, r: 18, resp: 1 });
    else if (!v?.fallen && i >= 0) SPAWNS.splice(i, 1); }
}
// ---------- the Black Fleet ----------
const FLEET = new Map();
function seaNear(s) { const h = G.cells.vale?.hgt; if (!h) return null; for (let r = 50; r <= 150; r += 20) for (let a = 0; a < 16; a++) { const x = s.x + Math.sin(a / 16 * 6.283) * r, z = s.z + Math.cos(a / 16 * 6.283) * r; if (h(x, z) < -3 && h(x + 8, z) < -2 && h(x, z + 8) < -2) return { x, z }; } return null; }
function fleetTick() {
  for (const g of SG().gen) { if (g.kind !== 'raid' || g.from !== 'north') continue; const f = FLEET.get(g.id);
    if (!f && g.state !== 100 && ACT.has(g.id)) { const s = spot(g.town), sea = s && seaNear(s); if (!sea) { FLEET.set(g.id, []); continue; } const big = (SG().power.north || 0) >= 15, list = [];
      for (let i = 0; i < 2 + (big ? 1 : 0); i++) list.push(spawnGhost(sea.x + i * 14 - 10, sea.z + (i % 2) * 12, i === 2 ? { name: 'The Black Crown', flagship: 1, hp: 260, len: 20, hull: 0x101014, sail: 0x1a1a22 } : { name: 'A Ship of the Black Fleet', hp: 100 }));
      FLEET.set(g.id, list); X.toast?.(big ? 'There are black sails, off the coast. The Black Crown has come with them.' : 'There are black sails, off the coast. The dead are coming up the beach.', 'warn'); }
    else if (f && (g.state === 100 || !ACT.has(g.id))) { const sunk = f.filter(x => x.sunk).length; for (const x of f) if (!x.sunk) { G.cells.vale?.group.remove(x.m); const i = ghosts.indexOf(x); if (i >= 0) ghosts.splice(i, 1); } FLEET.delete(g.id);
      if (g.state === 100 && sunk) { S.gold += sunk * 80; X.toast?.(`${TOWNNAME[g.town]} pays ${sunk * 80} more for the ships you sank.`, 'quest'); S.stats.fleetSunk = (S.stats.fleetSunk || 0) + sunk; } } }
}
// ---------- the Many-Headed Titan ----------
let titan = null;
function titanQuest(T) { const g = addGen({ kind: 'titan', land: 'east', name: T.gen ? `The Titan Walks Again (${T.gen + 1})` : 'The Titan Walks', text: 'The Many-Headed Titan has left the Cinderlands. He walks from one town to the next, and wherever he stops, the town is his. Somebody has to meet him on the road.', done: 'I cut down the Many-Headed Titan. His heads will grow again. They have done it every time.', reward: payFor(4 + T.gen) }); g.taken = 1; set(g.id, 10); T.q = g.id; markTitan(T); }
function markTitan(T) { const q = QD[T.q]; if (q) q.mark = s => s === 10 ? { x: T.x, z: T.z } : null; }
function pickTarget(T) { const H = SG().towns; let best = null, bd = 1e9; for (const t in TOWNS) { if (TOWNS[t] === 'east' || (H[t]?.fallen && H[t].by === 'east')) continue; const s = spot(t); if (!s) continue; const d = Math.hypot(s.x - T.x, s.z - T.z); if (d < bd) { bd = d; best = t; } } return best; }
function titanTick() {
  if (!fallen('east')) return; const s0 = SG(), home = spot('titanseat') || { x: -1440, z: -760 };
  let T = s0.titan; if (!T) { T = s0.titan = { x: home.x, z: home.z, gen: 0, hp: 1, last: S.clock, to: null, dead: 0 }; titanQuest(T); X.toast?.('A long way off, to the south-west, something very big has begun to walk.', 'warn'); }
  if (T.dead) { if (dayOf() - T.dead >= 12) { T.dead = 0; T.gen++; T.hp = 1; T.x = home.x; T.z = home.z; T.to = null; T.last = S.clock; titanQuest(T); X.toast?.('The ground is shaking again. His heads have grown back, and he is walking.', 'warn'); R.journal('The Many-Headed Titan has come back, and he is bigger than he was. If I kill him then it only gives us some time.'); } return; }
  markTitan(T);
  const dm = S.clock - (T.last ?? S.clock); T.last = S.clock;
  const H = s0.towns; if (!T.to || (H[T.to]?.fallen && H[T.to].by === 'east')) T.to = pickTarget(T);
  const p = G.player, out = G.cell?.id === 'vale';
  if (titan && (titan.dead || titan.gone)) { if (titan.dead) { T.dead = dayOf(); T.kills = (T.kills || 0) + 1; s0.power.east = 0; const g = s0.gen.find(g => g.id === T.q); if (g && g.state !== 100) { g.state = 100; set(g.id, 100); S.gold += g.reward; } X.toast?.('The Many-Headed Titan falls, all of him, all at once. The ground stops shaking.', 'quest'); R.journal(QD[T.q]?.stages[100] || 'I killed the titan.'); X.sfx?.('quest'); }
    titan = null; return; }
  if (titan) { T.x = titan.x; T.z = titan.z; T.hp = titan.hp / titan.hpMax; if (!out || Math.hypot(p.x - titan.x, p.z - titan.z) > 170) { Gm.removeEnt(titan); titan = null; } return; }
  if (T.to && dm > 0) { const tg = spot(T.to), d = Math.hypot(tg.x - T.x, tg.z - T.z), step = Math.min(d, dm / 1440 * 150); if (d > .1) { T.x += (tg.x - T.x) / d * step; T.z += (tg.z - T.z) / d * step; }
    if (Math.hypot(tg.x - T.x, tg.z - T.z) < 12) { const t = H[T.to] = H[T.to] || {}; const was = t.fallen ? t.by : null; t.fallen = 1; t.by = 'east'; t.hits = 2;
      X.toast?.(`The Many-Headed Titan walked into ${TOWNNAME[T.to]}${was ? `, and threw ${ARMY[was][1]} out of it` : ''}. It is his now.`, 'warn'); R.journal(`${TOWNNAME[T.to]} has fallen to the Many-Headed Titan.`);
      const rt = s0.gen.find(g => g.kind === 'retake' && g.town === T.to && g.state !== 100); if (rt) { rt.from = 'east'; rt.mobs = makeRetake(T.to).mobs; } else addGen(makeRetake(T.to)); T.to = null; } }
  if (out && Math.hypot(p.x - T.x, p.z - T.z) < 90) { const q = Gm.safeSpot(T.x, T.z), m = Gm.spawnMob('manytitan', q.x, q.z, {}); const k = (1 + .3 * T.gen) * Math.max(1, 1 + ((S.lvl || 1) - (m.lvl || 20)) * .07); m.hpMax = Math.round(m.hpMax * k); m.hp = Math.max(1, Math.round(m.hpMax * T.hp)); m.dmg = Math.round((m.dmg || 30) * (1 + .1 * T.gen)); m.hostilePC = true; m.ai.tgt = p; titan = m;
    X.toast?.(T.gen ? 'It is the Many-Headed Titan. There are more heads than there were last time.' : 'It is the Many-Headed Titan. That is all of him.', 'warn'); X.sfx?.('alarm'); }
  else if (out && Math.hypot(p.x - T.x, p.z - T.z) < 300 && Math.random() < .02) X.toast?.('The ground is shaking. There is something big near you.', 'warn');
}
// ---------- the tick ----------
let tF = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!S.world?.flags?.sagaOn || !G.player) return; if ((tF -= dt) > 0) return; tF = 1; heldSpawns(); fleetTick(); titanTick(); }; }
X.fallenTest = { FLEET, fleetTick, titanTick, heldSpawns, seaNear, titan: () => titan };
