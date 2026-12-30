// Wayfarer: foes use what you use (Build 14.6).
// Casters no longer throw one spell for ever: each draws on the same spellbook you do, in its own element or school,
// up to the rank its level allows, and the stronger ones mend and ward themselves when hurt. Fighters take the same
// perks you can: past level 4 a fifth more harm with their weapon, past 8 a third more on heavy blows, past 12 armour
// that turns more, and past 6 the ones who know a little magic cast a skin spell on themselves once a fight.
// Summoned things on your side are left as they were.
import { G, S, X, rnd, pick } from './core.js';
import { SPELLS, EFFECTS } from './data.js';
import * as R from './rules.js';
import { V } from './vfx.js';

const P = () => G.player;
const tierFor = lv => lv < 5 ? 0 : lv < 9 ? 1 : lv < 14 ? 2 : lv < 20 ? 3 : 4;
const BOLTS = {}; for (const [id, s] of Object.entries(SPELLS)) { if (s.kind !== 'bolt' || !(s.tier <= 4) || id.startsWith('cs_') || !s.dmg) continue; (BOLTS[s.el] = BOLTS[s.el] || []).push(id); }
const kitOf = e => { if (e.kit) return e.kit; const d = e.def || {}, base = SPELLS[d.spell], lv = e.lvl || d.lvl || 1, t = tierFor(lv);
  if (!base || !(base.tier <= 4)) return (e.kit = { bolts: [], heal: null, ward: null });
  const el = base.el, sch = base.sch, undead = !!d.undead, bolts = (BOLTS[el] || []).filter(id => SPELLS[id].tier <= t && (!SPELLS[id].illegal || undead || sch === 'necro'));
  const heal = undead || sch === 'necro' ? null : lv >= 6 ? (lv >= 12 ? 'restoration' : 'mend') : null, ward = lv >= 8 ? (el === 'fire' ? 'emberward' : el === 'frost' ? 'frostrime' : el === 'storm' ? 'stormward' : undead ? 'bonearmour' : 'oakflesh') : null;
  return (e.kit = { bolts: bolts.length ? bolts : [d.spell], heal: SPELLS[heal] ? heal : null, ward: SPELLS[ward] ? ward : null }); };
function selfCast(e, id) { const sp = SPELLS[id]; if (!sp) return; for (const f of sp.fx || []) { if (f[0] === 'heal') e.hp = Math.min(e.hpMax, e.hp + f[1] * (.6 + (e.lvl || 1) * .03)); else if (EFFECTS[f[0]]) e.fx.push({ id: f[0], mag: f[1], t: f[2], a: 0 }); }
  V.heal(e.x, e.y, e.z, sp.col || [1, 1, .8]); X.sfx?.('heal'); }
// which spell, this time; and now and then a mend or a ward instead of a throw (which still goes out after it)
X.foeSpell = (e, tgt) => { if (e.team === 'summon') return null; const k = kitOf(e);
  // The Merrow Mother used to cast Mend forever through a worn blade.
  // A limited number of heals still rewards interrupting her attacks.
  if (k.heal && e.hp < e.hpMax * .4 && !(e.healT > G.time) &&
      (e.healsUsed || 0) < (e.def?.heals ?? Infinity)) {
    e.healT = G.time + 9; e.healsUsed = (e.healsUsed || 0) + 1;
    selfCast(e, k.heal);
  }
  if (k.ward && !e.warded) { e.warded = 1; selfCast(e, k.ward); }
  const l = k.bolts; if (!l.length) return null; return l.length > 1 && Math.random() < .6 ? l[l.length - 1 - ((Math.random() * Math.min(3, l.length)) | 0)] : pick(l); };
X.foeSpellK = (e, sp) => { const base = SPELLS[e.def?.spell]; if (!base?.dmg || !sp?.dmg || sp === base) return 1; return Math.max(.7, Math.min(1.8, sp.dmg / base.dmg)); };
// the perks a fighter has, by level
const human = e => e.model?.kind === 'human' || e.t === 'npc';
X.foeDmgK = (e, kind) => { if (e.team === 'summon') return 1; const lv = e.lvl || e.def?.lvl || 1; let k = 1; if (human(e)) { if (lv >= 4) k *= 1.2; if (lv >= 8 && kind === 'heavy') k *= 1.33; }
  if (human(e) && lv >= 6 && !e.skinned && e.ai?.tgt === P() && Math.random() < .5) { e.skinned = 1; selfCast(e, lv >= 14 ? 'ironflesh' : lv >= 10 ? 'stoneflesh' : 'oakflesh'); } return k; };
{ const was = X.elemHit; X.elemHit = (src, tgt, amt, el, o) => { amt = was ? was(src, tgt, amt, el, o) ?? amt : amt; if (tgt === P() || tgt.team === 'summon' || !(amt > 0)) return amt;
  const lv = tgt.lvl || tgt.def?.lvl || 1; if (el === 'phys' && human(tgt) && lv >= 12) amt *= .85; const ar = R.fxSum(tgt.fx || [], 'armor'); if (el === 'phys' && ar > 0) amt *= 1 - Math.min(.6, ar * .01); return amt; }; }
X.foeKit = e => kitOf(e);
