// Wayfarer: where every task points (Build 7.7). Quests name their own target with `mark`; this file fills in the
// stages that had none, in every land, so the objective line, the gold pillar and the map pin always have somewhere
// to point. 'n:key' is a person (wherever they are at this hour), 's:key' a named spot or building, and a list
// means "the nearest of these".
import { G, S, X, hourOf } from './core.js';
import { Q } from './quests.js';
import { NPCS, whereIs } from './people.js';
import { BUILDINGS } from './places.js';
const { QD } = Q;
export const spotOf = k => G.cells.vale?.spots[k] || (BUILDINGS[k] ? (BUILDINGS[k].door || { x: BUILDINGS[k].x, z: BUILDINGS[k].z }) : null);
// people who live underground are marked at the way down to them
const UNDER = { cellars: 'inn', catacombs: 'graveyard', mines: 'mines', oak: 'hollowoak', ossuary: 'ossuary', undercity: 'lifthead' };
export const npcSpot = k => { const n = NPCS[k]; if (!n || S.npc?.[k]?.dead) return null; try { const w = whereIs(n, hourOf()); if (w && !w.gone) { if (w.cell === 'vale' && w.x != null) return { x: w.x, z: w.z }; if (w.cell && w.cell.startsWith('in_')) { const s = spotOf(w.cell.slice(3)); if (s) return s; } if (w.cell && UNDER[w.cell]) { const s = spotOf(UNDER[w.cell]); if (s) return s; } } } catch (e) { /* fall through */ } return (n.work?.cell === 'vale' && n.work.x != null ? { x: n.work.x, z: n.work.z } : null) || spotOf(n.home) || (n.work?.cell && UNDER[n.work.cell] ? spotOf(UNDER[n.work.cell]) : null) || null; };
export function resolve(t) { if (!t) return null; if (Array.isArray(t)) { const p = G.player; let b = null, bd = 1e9; for (const k of t) { const m = resolve(k); if (!m) continue; const d = p ? Math.hypot(m.x - p.x, m.z - p.z) : 0; if (d < bd) { bd = d; b = m; } } return b; }
  if (typeof t === 'function') return resolve(t()); if (typeof t === 'object') return t; return t[0] === 'n' ? npcSpot(t.slice(2)) : spotOf(t.slice(2)); }
const MK = {
  // the Vale
  graves: { 30: ['n:wick', 'n:ilse', 'n:maren'] }, turnips: { 30: 'n:hartley' }, ledger: { 90: 'n:ilse' }, post: { 10: 's:hollowoak', 20: ['n:hetta', 'n:pell', 'n:granny', 'n:corwin', 'n:ilse'], 30: 'n:dapple' },
  folly: { 10: 's:folly', 20: 'n:thorne' }, cellars: { 10: 's:inn', 20: 's:inn', 30: 's:inn' }, pip: { 10: 's:farmS', 20: 'n:pip' }, dare: { 10: 's:stones', 20: 'n:pip' }, redeye: { 10: 's:tower', 20: 'n:harrow' },
  ned: { 10: 's:graveyard', 20: 'n:ned', 30: 's:stones', 40: 'n:ned' }, rumours: { 10: 's:raid', 20: 'n:harrow' }, snares: { 10: 's:varr', 20: 'n:tusk' }, sap: { 10: 's:hollowoak' }, queen: { 10: 's:hollowoak', 20: 'n:nettle' },
  proof: { 10: 's:dock' }, portrait: { 10: 'n:pip' }, race: { 20: 'n:wat' }, boars: { 10: 's:bristle' }, charms: { 10: 's:beastgraves' }, whisper: { 10: 's:hollowoak', 20: 'n:brin' }, venom: { 10: 's:varr' }, beasts: { 10: 'n:brin' },
  thread: { 20: 'n:corwin' }, east1: { 10: 's:tower' },
  guild_cellar: { 20: 'n:mags' }, guild_quiet: { 20: 'n:sable' }, guild_circle: { 20: 'n:corwin' }, guild_company: { 20: 'n:rook' }, guild_captains: { 20: 'n:redd' }, guild_wrights: { 20: 'n:wright' },
  // the Salt Coast
  salt11: { 50: 's:saltquay' }, salt15: { 10: 's:mourne' }, dark1: { 20: 'n:admiral', 30: 's:mourne' }, ss_oona: { 10: 's:saltquay' }, ss_gorm: { 10: 'n:gorm' }, ss_ness: { 10: 'n:ness' }, ss_pruitt: { 20: 'n:pruitt' }, ss_ottery: { 20: 'n:ottery' }, ss_harl: { 20: 'n:harl' },
  // the Red Reach
  west1: { 20: 's:follyhatch' }, west2: { 10: 's:follyhatch', 20: 's:follyhatch', 30: 's:follyhatch' }, west3: { 10: 's:lifthead' }, west8: { 20: 's:deepcut' }, west9: { 20: 's:deepcut' }, west11: { 10: 's:deepcut' }, west12: { 10: 's:deepcut', 20: 's:deepcut' }, west13: { 10: ['s:ironwater', 's:redmesa', 's:hollow'] },
  wl_dora: { 10: 'n:brann', 20: 'n:dora' }, wl_brann: { 10: 's:deepcut', 20: 'n:brann' }, wl_hix: { 20: 'n:hix' }, wl_ell: { 20: 's:lifthead' }, wl_pros: { 20: 'n:ruby' }, wl_jem: { 20: 'n:ruby' }, wl_pask: { 10: 'n:vantry', 20: 'n:pask' }, wl_ketta: { 10: 's:lifthead', 20: 'n:ketta' },
  // the Thornwild
  south4: { 20: ['s:sunshrine', 's:moontemple'] }, south7: { 20: 's:moontemple' }, south8: { 10: 'n:tahla' }, south10: { 10: 's:throne' }, south11: { 10: 's:throne', 20: 's:throne' }, south12: { 10: ['s:itzala', 's:moontemple'] }, ss_ama: { 10: 'n:aldous' }, ss_oro: { 10: 'n:oro' }, ss_zeli: { 10: 'n:zeli' },
  // the Cinderlands
  east2: { 20: 's:cragholm' }, east3: { 20: 'n:gorrum' }, east4: { 20: 'n:voss' }, east9: { 10: 's:titanseat' }, east11: { 10: 's:cragholm' }, es_thrain: { 10: 'n:thrain' }, es_hounds: { 10: 's:lastember', 20: 'n:voss' },
};
// companions' own tasks end with a word to the companion
for (const id in QD) if (id.startsWith('comp_') && !MK[id]) MK[id] = { 20: 'n:' + id.slice(5) };
for (const id in MK) { const d = QD[id]; if (!d) continue; const m0 = d.mark, t = MK[id]; d.mark = s => { let m = null; try { m = m0 ? m0(s) : null; } catch (e) { m = null; } return m || resolve(t[s]); }; }
X.markOf = (id, s) => { const d = QD[id]; if (!d || !d.mark) return null; try { return d.mark(s ?? Q.st(id)); } catch (e) { return null; } };
X.marksTest = { MK, resolve, npcSpot, spotOf };
