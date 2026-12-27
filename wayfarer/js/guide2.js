// Wayfarer: a mark for every task (Build 10.3, from Rod's playtest: "I can't find Ada").
//   work: the standing work the five houses hand out (carry this to her, collect from him, light the lamps) had no
//     place on the compass line at all. Now each job is a task like any other: the line follows the person it is
//     for, wherever they are at this hour, and turns back to whoever pays once it is done.
//   told the way: whoever hands you a parcel or a debt says where the person is to be found.
//   every quest: a quest with no spot of its own points at the nearest person who has something to say about it.
import { G, S, X, hourOf } from './core.js';
import { Q } from './quests.js';
import { NPCS, SPAWNS, whereIs, npcAlive } from './people.js';
import { BUILDINGS } from './places.js';
import { MAPN } from './ui.js';

const inVale = () => { const c = G.cell; return !!c && !c.far && (c.id === 'vale' || !c.outdoor); };
const spot = k => BUILDINGS[k]?.door || G.cells.vale?.spots?.[k] || (BUILDINGS[k] ? { x: BUILDINGS[k].x, z: BUILDINGS[k].z } : null);
// where someone is at this hour, as a spot the compass can point at
function posOf(k) { const n = NPCS[k]; if (!n || !npcAlive(k)) return null;
  try { const w = whereIs(n, hourOf()); if (w && !w.gone) { if (G.cell?.outdoor && w.cell === G.cell.id && w.x != null) return { x: w.x, z: w.z }; if (!inVale()) return null; if (w.cell === 'vale' && w.x != null) return { x: w.x, z: w.z }; if (w.cell?.startsWith('in_')) return spot(w.cell.slice(3)); return null; } } catch (e) { /* fall through */ }
  if (!inVale()) return null; return n.work?.cell === 'vale' && n.work.x != null ? { x: n.work.x, z: n.work.z } : spot(n.home); }
const near = (list, p) => { let b = null, bd = 1e9; for (const m of list) { if (!m) continue; const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd) { bd = d; b = m; } } return b; };

// ---------- quests with no spot of their own ----------
let BY = null;
function index() { BY = {}; for (const t of Q.T) { if (!NPCS[t.npc] || typeof t.when !== 'function') continue; const src = String(t.when), re = /\bst\('([A-Za-z0-9_]+)'\)/g; let m; while ((m = re.exec(src))) (BY[m[1]] = BY[m[1]] || []).push(t); } return BY; }
// the quests that send you after a beast, a camp or a tree: the nearest of what you are hunting, or the place it is said to be
const packs = mk => [...(G.cell?.id === 'vale' ? (G.ents || []).filter(e => !e.dead && !e.gone && mk.includes(e.mk)) : []), ...SPAWNS.filter(q => mk.includes(q.mob) && q.x != null && (!q.cell || q.cell === 'vale'))];      // the living ones in sight, and where their kind is known to gather
const mob = (...mk) => () => inVale() ? near(packs(mk), G.player) : null;
const mobBy = (k, ...mk) => () => { const c = spot(k); return c && inVale() ? near(packs(mk), c) : null; };
const sp = k => () => inVale() ? spot(k) : null, who = k => () => posOf(k);
const HUNT = { buns: { 10: [sp('raid')] }, rumours: { 10: [mob('bandit', 'banditbow'), sp('raid')] }, pip: { 10: [mob('grimtooth')], 20: [who('pip')] }, portrait: { 10: [who('pip')] }, honey: { 10: [mob('stinger')] }, venom: { 10: [mobBy('varr', 'stinger')] },
  sap: { 10: [mob('sapling'), sp('hollowoak')] }, queen: { 10: [sp('hollowoak')] }, whisper: { 10: [sp('hollowoak')] }, post: { 10: [sp('hollowoak')] }, proof: { 10: [sp('islet')] }, boars: { 10: [mob('boar')] }, snares: { 10: [mob('poacher', 'poacherbow')] },
  charms: { 10: [mob('skeleton', 'skelarcher'), sp('mines')] }, dare: { 10: [sp('graveyard')] }, redeye: { 10: [mob('redeye'), sp('tower')] }, ned: { 10: [mob('risen', 'skeleton'), sp('graveyard')], 30: [mob('oldtom'), sp('graveyard')] }, folly: { 10: [sp('folly')] } };
function hunt(id) { const fs = HUNT[id]?.[S.quests[id]?.st]; if (!fs) return null; for (const f of fs) { let m = null; try { m = f(); } catch (e) { /* next */ } if (m && m.x != null) return { x: m.x, z: m.z }; } return null; }
X.autoMark = id => { const p = G.player; if (!p || !Q.T) return null; { const h = hunt(id); if (h) return h; } const ts = (BY && BY.n === Q.T.length ? BY : (index(), BY.n = Q.T.length, BY))[id]; if (!ts) return null; const seen = new Set(), at = [];
  for (const t of ts) { if (seen.has(t.npc)) continue; let ok = false; try { ok = !!t.when(); } catch (e) { /* not now */ } if (!ok) continue; seen.add(t.npc); at.push(posOf(t.npc)); } return near(at, p); };

// ---------- the houses' work ----------
function jobMark(w) { const j = w.j, p = G.player; if (w.done) return posOf(w.boss);
  if (j.t === 'carry') return posOf(j.to); if (j.t === 'collect') return posOf(j.from);
  if (j.t === 'lamps' && inVale()) return near((G.cells.vale?.lamps || []).filter(l => j.ids.includes(l.id) && S.world.lampsOut?.[l.id]), p);
  if (j.t === 'dig' && inVale()) return spot('graveyard');
  if (j.t === 'kill' && j.mobs && G.cell?.outdoor) return near((G.ents || []).filter(e => !e.dead && !e.gone && j.mobs.includes(e.mk)), p);
  return null; }
X.jobTasks = () => (X.workActive?.() || []).map(w => {
  const who = w.done ? w.boss : w.j.t === 'carry' ? w.j.to : w.j.t === 'collect' ? w.j.from : null;
  return { id: 'job_' + w.h, name: `Work for ${w.n}`,
    text: w.done ? `Done. ${NPCS[w.boss]?.name || 'They'} will pay for it` : w.j.log,
    mark: jobMark(w), localGoal: () => who && Q.speakTo(who) };
});

// ---------- being told where someone is ----------
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function dirWords(from, to) { const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz); if (d < 14) return 'That is close by, a few steps from this door.';
  const i = ((Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) % 8) + 8) % 8, far = d < 60 ? 'a short walk' : d < 180 ? `about ${Math.round(d / 10) * 10} paces` : d < 500 ? `a good way, ${Math.round(d / 50) * 50} paces or so` : 'most of a day on foot';
  return `That is ${DIRS[i]} of here, ${far}. Keep to the road where there is one.`; }
function locality(at) { const sp = G.cells.vale?.spots || {}; let b = null, bd = 80; for (const k in MAPN) { const s = k === 'halwick' ? { x: 0, z: 0 } : sp[k]; if (!s) continue; const d = Math.hypot(s.x - at.x, s.z - at.z); if (d < bd) { bd = d; b = k; } } return b; }
X.whereLine = k => { const n = NPCS[k], p = G.player; if (!n || !p) return null; const hb = BUILDINGS[n.home], home = hb ? { x: hb.x, z: hb.z } : null, work = n.work?.cell === 'vale' && n.work.x != null ? { x: n.work.x, z: n.work.z } : null, at = work || home; if (!at) return null;
  const loc = locality(at), ln = loc ? (loc === 'halwick' || loc === 'hollin' ? 'in ' : 'near ') + MAPN[loc].replace(/^The /, 'the ').replace(/^A /, 'a ') : '', b = G.cell?.outdoor ? null : BUILDINGS[(G.cell?.id || '').replace(/^in_/, '')], from = b ? { x: b.x, z: b.z } : { x: p.x, z: p.z };
  const days = work ? `By day you will find ${n.name} ${ln || 'out at work'}.` : `${n.name} lives ${ln || 'not far off'}.`, house = hb?.name ? ` The house is ${hb.name}, after dark.` : '';
  return `${days} ${dirWords(from, at)}${work && house ? house : ''}`; };
X.guide2Test = { posOf, jobMark, dirWords, locality };
