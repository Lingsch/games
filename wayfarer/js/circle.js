// Wayfarer: the Quiet Circle (Build 13.7), a secret society of necromancers, and what the Sallow bring to the art.
// The Circle is not the Pale Choir. The Choir digs up the dead for the Mother; the Circle keeps the old art alive and
// tells nobody. Brother Ansel knows them, and will speak for you if you have the art in you (Necromancy 15) or were
// made by it (the Sallow). Rank needs both skill and jobs done: five ranks, each teaching its own spells and a perk.
// The elements meet here too: oil, water, mud and steam (see the notes in elements.js for fire, frost and storm).
import { G, S, X, dist, isNight, dayOf } from './core.js';
import { SPELLS, ITEMS, EFFECTS } from './data.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { Q } from './quests.js';

const P = () => G.player;
const has = (e, id) => !!e?.fx?.some(f => f.id === id);
const drop = (e, id) => { if (e?.fx) e.fx = e.fx.filter(f => f.id !== id); };
// ---------- the elements meet ----------
const elemWas = X.elemHit;
X.elemHit = (src, tgt, amt, el, o) => {
  amt = elemWas ? elemWas(src, tgt, amt, el, o) ?? amt : amt; if (o.dot) return amt; const p = P();
  if (el === 'fire' && has(tgt, 'oiled')) { amt *= 2; drop(tgt, 'oiled'); R.applyFx(tgt, ['burn', 8, 8]); V.burst(tgt.x, tgt.y + 1, tgt.z, [1, .5, .1], 20, 4); if (src === p) X.toast?.('The oil catches.', 'skill', 'oil'); }
  else if (el === 'storm' && has(tgt, 'oiled')) { drop(tgt, 'oiled'); R.applyFx(tgt, ['burn', 6, 6]); V.burst(tgt.x, tgt.y + 1, tgt.z, [1, .6, .2], 14, 3); if (src === p) X.toast?.('A spark, and the oil catches.', 'skill', 'oil'); }
  if (el === 'water') { if (has(tgt, 'burn')) { drop(tgt, 'burn'); steam(tgt, src); } }
  if (el === 'frost' && has(tgt, 'burn')) { drop(tgt, 'burn'); steam(tgt, src); }
  if (el === 'fire' && (has(tgt, 'wet') || tgt.frozenT > 0 || tgt.chill > 0)) { drop(tgt, 'wet'); steam(tgt, src); }
  if (el === 'phys' && o.magic && has(tgt, 'wet') && !has(tgt, 'mud')) { R.applyFx(tgt, ['mud', 1, 8]); R.applyFx(tgt, ['slow', 45, 8]); if (src === p) X.toast?.('Mud, to the knees.', '', 'mud'); }
  return amt;
};
function steam(t, src) { V.burst(t.x, t.y + 1.3, t.z, [.92, .92, .96], 18, 3.5); for (const e of G.ents) if (!e.dead && e !== src && dist(e, t) < 3.5) { if (e === P()) continue; const c = e.fx.find(f => f.id === 'blind'); if (c) c.t = Math.max(c.t, 3); else e.fx.push({ id: 'blind', mag: 1, t: 3, a: 0 }); } if (src === P()) X.toast?.('Steam.', '', 'steam'); }
// ---------- the Sallow and the art ----------
const sallow = () => S.people === 'sallow';
const costWas = X.costK; X.costK = sp => (costWas ? costWas(sp) : 1) * (sallow() && (sp.sch === 'necro' || (sp.sch === 'conj' && sp.illegal)) ? .8 : 1);
const modWas = X.modSpell; X.modSpell = (sp0, o) => { let sp = modWas ? modWas(sp0, o) : sp0; if (sallow() && (sp.sch === 'necro' || (sp.sch === 'conj' && sp.illegal))) { sp = { ...sp }; if (sp.dmg) sp.dmg *= 1.2; if (sp.dur) sp.dur *= 1.5; } if (S.circle?.rank >= 2 && (sp.sch === 'necro' || (sp.sch === 'conj' && sp.illegal)) && sp.dur) sp = { ...sp, dur: sp.dur * 1.25 }; return sp; };
const pfxWas = X.perkFx; X.perkFx = id => (pfxWas ? pfxWas(id) : 0) + (id === 'resShadow' && sallow() ? 25 : 0) + (id === 'resShadow' && S.circle?.rank >= 3 ? 15 : 0);
// ---------- the Quiet Circle ----------
const RANKS = ['Initiate', 'Gravewright', 'Bonecaller', 'Deathspeaker', 'Master of the Circle'], NEED = [15, 30, 50, 70, 90], JOBS = [0, 2, 4, 6, 8];
const TEACH = [['gravechill', 'rot', 'corpsesense', 'bonearmour'], ['wither', 'lifetap', 'raisedrowned', 'raisebow'], ['drainvital', 'blackbolt', 'raisewraith', 'commanddead'], ['deathmark', 'necrowave', 'raisegiant', 'graveembrace'], ['soulharvest', 'lichskin', 'raisehost']];
const WORK = [
  { k: 'meal', give: 'Bring the Circle three handfuls of bone meal. Graves and urns have it.', ok: () => R.itemCount('i_bonemeal') >= 3, take: () => R.removeItem('i_bonemeal', 3) },
  { k: 'raise', give: 'Raise one of the dead after dark, anywhere, and let it walk a while. We want to know you can.', ok: () => (S.circle.raised || 0) > (S.circle.raised0 || 0) },
  { k: 'coin', give: 'Bring three bone coins from the old graves. The Circle pays its debts in them.', ok: () => R.itemCount('bonecoin') >= 3, take: () => R.removeItem('bonecoin', 3) },
  { k: 'read', give: 'Read one of the forbidden scrolls aloud. The words have to be said by someone, or they are lost.', ok: () => (S.circle.read || 0) > (S.circle.read0 || 0) },
  { k: 'ash', give: 'Bring wraith ash. A wraith leaves it when it is put down.', ok: () => R.itemCount('i_wispash') >= 1, take: () => R.removeItem('i_wispash', 1) },
];
const CI = () => S.circle;
const canJoin = () => !CI() && (R.sk('necro') >= 15 || sallow());
function teach(r) { for (const id of TEACH[r]) { if (!ITEMS['st_' + id]) continue; R.addItem('st_' + id, 1); } S.perkBonus = (S.perkBonus || 0) + 1; X.toast?.(`The Circle: ${RANKS[r]}. Tomes and one more perk point.`, 'quest'); }
function rankUp() { const c = CI(); let up = false; while (c.rank < 4 && c.jobs >= JOBS[c.rank + 1] && R.sk('necro') >= NEED[c.rank + 1]) { c.rank++; teach(c.rank); up = true; } return up; }
const { topic } = Q;
topic('ansel', 'The old art', () => canJoin(), () => sallow()
  ? ['You were made by it. I can see it in how you hold still. There are people who keep the art without the Mother, and without the Choir. They call themselves the Quiet Circle.', 'They would have you. Say the word and I will tell them your name. Nobody else can know.']
  : ['You have been raising the dead. Do not tell me otherwise; it stays on the hands. There are people who keep the art without the Mother, and without the Choir. The Quiet Circle.', 'They do not dig anyone up for a goddess. They keep the old learning from dying with the last of them. Say the word and I will tell them your name.'],
  () => { S.circle = { rank: 0, jobs: 0, job: null, raised: 0, read: 0 }; teach(0); R.journal('Brother Ansel gave my name to the Quiet Circle. They keep the old art in secret. Nobody can know I am one of them.'); });
topic('ansel', 'Work for the Circle', () => !!CI() && !CI().job, () => { const c = CI(), w = WORK[(c.jobs + dayOf()) % WORK.length]; c.job = w.k; c.raised0 = c.raised || 0; c.read0 = c.read || 0; return [w.give, `You are ${RANKS[c.rank]}. ${c.rank < 4 ? `${RANKS[c.rank + 1]} needs ${JOBS[c.rank + 1]} jobs done and Necromancy ${NEED[c.rank + 1]}.` : 'There is nothing above you.'}`]; });
topic('ansel', 'The Circle\'s work is done', () => !!CI()?.job && WORK.find(w => w.k === CI().job)?.ok(), () => { const c = CI(), w = WORK.find(x => x.k === c.job); w.take?.(); c.job = null; c.jobs++; const up = rankUp(); return [up ? `They have heard. You are ${RANKS[c.rank]} now. There are books for you; read them where nobody can see.` : 'Good. They will hear of it.', `${c.jobs} ${c.jobs === 1 ? 'job' : 'jobs'} done for the Circle.`]; });
topic('ansel', 'Where I stand in the Circle', () => !!CI(), () => { const c = CI(); return [`${RANKS[c.rank]}. ${c.jobs} ${c.jobs === 1 ? 'job' : 'jobs'} done.`, c.rank < 4 ? `For ${RANKS[c.rank + 1]}: ${JOBS[c.rank + 1]} jobs and Necromancy ${NEED[c.rank + 1]}. You have ${R.sk('necro')}.` : 'There is no rank above yours.']; });
// counting what the jobs need
const sumWas = X.onSummon; X.onSummon = (e, sp) => { sumWas?.(e, sp); if (CI() && sp.illegal && isNight()) CI().raised = (CI().raised || 0) + 1; };
const useWas = X.useOther; X.useOther = (id, d) => { if (CI() && d.type === 'scroll' && d.illegal) CI().read = (CI().read || 0) + 1; return useWas ? useWas(id, d) : false; };
X.circleRank = () => CI() ? RANKS[CI().rank] : null;
