// Wayfarer: the Character step (Build 14.0 onward). Eight attributes (Speed joins the seven), levelling that happens
// the moment you have learned enough, and three picks at each level, five points each (rules.js, screens.js).
import { G, S, X } from './core.js';
import { isOpen } from './ui.js';

// ---------- rising at once: the level card opens as soon as nothing else is going on ----------
let wait = 0;
const hudWas = X.hud;
X.hud = dt => { hudWas?.(dt); const p = G.player; if (!p || !S.lvlReady || p.dead || G.titleCam) return;
  if (isOpen() || G.combatT > 0 || G.talk || G.cut) { wait = .6; return; } wait -= dt || 0; if (wait <= 0) { wait = 1; X.levelUI?.(); } };

// ---------- Build 14.2: a perk and a weakness for your people, your upbringing and your calling ----------
// Effects use the same words as the perk trees: xp {skill: k} (rises faster or slower), cost {school: k} (mana),
// dmg {skill: k}, price, hp / mp / st, carry, speed, fx [effect, amount].
import * as R from './rules.js';
import { SKILLS, SKILL_KEYS, PEOPLES, CALLINGS } from './data.js';
const T = (n, d, e) => ({ n, d, e });
export const TRAITS = {
  people: {
    human: [T('Quick to Learn', 'Every skill rises a tenth faster.', { xpAll: .1 }), T('No Hide to Speak Of', 'Poison works on you a tenth more.', { fx: ['resPoison', -10] })],
    varr: [T('Hunter\'s Legs', 'You move a tenth faster.', { speed: .1 }), T('The Leash Remembered', 'Druidry costs a fifth more mana.', { cost: { druid: 1.2 } })],
    grael: [T('Kiln Heart', 'You resist fire by a quarter.', { fx: ['resFire', 25] }), T('Stone Weight', 'Athletics and Acrobatics rise a fifth slower.', { xp: { athletics: -.2, acrobatics: -.2 } })],
    sallow: [T('Cold Blood', 'You resist frost and poison by a fifth.', { fx: ['resFrost', 20], fx2: ['resPoison', 20] }), T('Thin Blood', 'Ten less health.', { hp: -10 })],
  },
  life: {
    '1a': [T('Fire-wary', 'You resist fire by a fifth.', { fx: ['resFire', 20] }), T('Smoke in the Lungs', 'Ten less stamina.', { st: -10 })],
    '1b': [T('Water Child', 'Athletics rises a quarter faster.', { xp: { athletics: .25 } }), T('Never at a Forge', 'Smithing rises a fifth slower.', { xp: { smith: -.2 } })],
    '1c': [T('Temple Taught', 'Lamplight costs a sixth less mana.', { cost: { lamp: .85 } }), T('Honest Hands', 'Lockpicking and Pickpocket rise a fifth slower.', { xp: { lock: -.2, pick: -.2 } })],
    '1d': [T('Used to Carrying', 'Carry twenty more.', { carry: 20 }), T('No Time for Books', 'Ten less mana.', { mp: -10 })],
    '1e': [T('Grandmother\'s Garden', 'Alchemy and Foraging rise a fifth faster.', { xp: { alchemy: .2, forage: .2 } }), T('Never Wore Iron', 'Heavy Armor rises a fifth slower.', { xp: { heavy: -.2 } })],
    '1f': [T('Good Manners', 'Better prices with anyone.', { price: .05 }), T('Soft Hands', 'Ten less stamina.', { st: -10 })],
    '1g': [T('Herder', 'Spear rises a fifth faster.', { xp: { spear: .2 } }), T('Few Words', 'Speech rises a fifth slower.', { xp: { speech: -.2 } })],
    '1h': [T('Barracks Child', 'Block and Heavy Armor rise a fifth faster.', { xp: { block: .2, heavy: .2 } }), T('Loud', 'Sneak rises a fifth slower.', { xp: { sneak: -.2 } })],
  },
  calling: {
    sellsword: [T('Paid to Win', 'Swords and knives hit a tenth harder.', { dmg: { blade: .1 } }), T('No Head for Spells', 'Every spell costs a tenth more mana.', { costAll: 1.1 })],
    longwatch: [T('Steady Hands', 'Arrows hit a tenth harder.', { dmg: { archery: .1 } }), T('Light on the Feet', 'Heavy Armor rises a fifth slower.', { xp: { heavy: -.2 } })],
    lantern: [T('Bearer of the Light', 'Lamplight costs a sixth less mana.', { cost: { lamp: .85 } }), T('Seen from Afar', 'Sneak rises a fifth slower.', { xp: { sneak: -.2 } })],
    elementalist: [T('Deep Well', 'Twenty more mana.', { mp: 20 }), T('Bookish', 'Ten less health.', { hp: -10 })],
    druid: [T('Hedge-wise', 'Druidry costs a sixth less mana.', { cost: { druid: .85 } }), T('Hates the Forge', 'Smithing rises a fifth slower.', { xp: { smith: -.2 } })],
    knifeshade: [T('Unseen', 'Sneak rises a quarter faster.', { xp: { sneak: .25 } }), T('Slight', 'Ten less health.', { hp: -10 })],
    gravesinger: [T('Grave Voice', 'Necromancy costs a sixth less mana.', { cost: { necro: .85 } }), T('Shunned by the Light', 'Lamplight costs a quarter more mana.', { cost: { lamp: 1.25 } })],
    journeyman: [T('Many Trades', 'Smithing, Leatherwork and Cooking rise a sixth faster.', { xp: { smith: .15, leather: .15, cooking: .15 } }), T('No Soldier', 'Blades, axes and spears hit a tenth softer.', { dmg: { blade: -.1, axe: -.1, spear: -.1 } })],
  },
};
// your own calling, Daggerfall style: strengths are paid for with weaknesses
export const STRENGTHS = [['st_learn', 'Fast learner', 'Every skill rises a fifth faster.', 3, { xpAll: .2 }], ['st_tough', 'Tough', 'Twenty more health.', 2, { hp: 20 }], ['st_mana', 'Gifted', 'Twenty-five more mana.', 2, { mp: 25 }],
  ['st_wind', 'Tireless', 'Twenty-five more stamina.', 1, { st: 25 }], ['st_perk', 'Early training', 'Two more perk points to start.', 2, { perks: 2 }], ['st_quick', 'Fleet', 'You move a tenth faster.', 2, { speed: .1 }],
  ['st_cheap', 'Thrifty caster', 'Every spell costs a tenth less mana.', 3, { costAll: .9 }], ['st_trade', 'Trader', 'Better prices with anyone.', 1, { price: .06 }], ['st_res', 'Hardy', 'You resist poison by a third.', 1, { fx: ['resPoison', 33] }]];
export const WEAKNESSES = [['wk_slow', 'Slow learner', 'Every skill rises a tenth slower.', 3, { xpAll: -.1 }], ['wk_frail', 'Frail', 'Fifteen less health.', 2, { hp: -15 }], ['wk_dull', 'Dull to magic', 'Every spell costs a fifth more mana.', 2, { costAll: 1.2 }],
  ['wk_short', 'Short of breath', 'Twenty less stamina.', 1, { st: -20 }], ['wk_heavy', 'Heavy-footed', 'You move a tenth slower.', 2, { speed: -.1 }], ['wk_poor', 'Bad with money', 'Worse prices with anyone.', 1, { price: -.06 }],
  ['wk_fire', 'Burns easily', 'Fire harms you a quarter more.', 1, { fx: ['resFire', -25] }], ['wk_weak', 'Weak arm', 'Every weapon hits a tenth softer.', 2, { dmgAll: -.1 }]];
const SW = Object.fromEntries([...STRENGTHS, ...WEAKNESSES].map(([id, n, d, c, e]) => [id, T(n, d, e)]));
export function traits() { const o = []; const pe = TRAITS.people[S.people], li = TRAITS.life[S.myLife?.ids?.[0]], ca = TRAITS.calling[S.calling];
  if (pe) o.push(['Your people', ...pe]); if (li) o.push(['How you grew up', ...li]); if (ca) o.push(['Your calling', ...ca]);
  if (S.calling === 'custom' && S.cclass) o.push(['Your own way', ...(S.cclass.str || []).map(id => SW[id]), ...(S.cclass.weak || []).map(id => SW[id])]); return o; }
const effs = () => { const o = []; for (const [, ...l] of traits()) for (const t of l) if (t) o.push(t.e); return o; };
const sum = f => effs().reduce((s, e) => s + (f(e) || 0), 0);
{ const was = X.xpK; X.xpK = k => (was ? was(k) : 1) * Math.max(.2, 1 + sum(e => (e.xpAll || 0) + (e.xp?.[k] || 0))); }
{ const was = X.costK; X.costK = sp => (was ? was(sp) : 1) * effs().reduce((m, e) => m * (e.costAll || 1) * (e.cost?.[sp.sch] || 1), 1); }
{ const was = X.treeDmg; X.treeDmg = (sk, pw) => (was ? was(sk, pw) : 1) * Math.max(.2, 1 + sum(e => (e.dmgAll || 0) + (e.dmg?.[sk] || 0))); }
{ const was = X.priceK; X.priceK = () => (was ? was() : 0) + sum(e => e.price); }
{ const was = X.moveK; X.moveK = p => (was ? was(p) : 1) * Math.max(.5, 1 + sum(e => e.speed)); }
{ const was = X.perkFx; X.perkFx = id => (was ? was(id) : 0) + sum(e => (e.fx?.[0] === id ? e.fx[1] : 0) + (e.fx2?.[0] === id ? e.fx2[1] : 0) + (id === 'fortHp' ? e.hp : id === 'fortMp' ? e.mp : id === 'fortSt' ? e.st : id === 'feather' ? e.carry : 0)); }
X.traits = traits;
X.traitsHtml = () => { const l = traits(); if (!l.length) return ''; return `<p class="dim" style="margin:10px 0 4px">Strengths and weaknesses</p>` + l.map(([h, ...ts]) => `<p style="margin:3px 0"><span class="dim">${h}:</span> ${ts.filter(Boolean).map(t => `<b>${t.n}</b> (${t.d.replace(/\.$/, '')})`).join(' · ')}</p>`).join(''); };

// ---------- your own calling, on the creation page ----------
const ATK = () => R.ATTRS.map(a => a[0]);
export const ccPoints = cr => { const c = cr.cc || {}; return (c.weak || []).reduce((s, id) => s + (WEAKNESSES.find(w => w[0] === id)?.[3] || 0), 0) - (c.str || []).reduce((s, id) => s + (STRENGTHS.find(w => w[0] === id)?.[3] || 0), 0); };
X.customClassOk = cr => { const c = cr.cc || {}; return (cr.maj || []).length === 5 && (c.min || []).length === 5 && (c.fav || []).length === 2 && ccPoints(cr) >= 0; };
X.customClassHtml = cr => { const c = cr.cc || (cr.cc = { min: [], str: [], weak: [], fav: [] }), pts = ccPoints(cr), chip = (on, a, id, t, off) => `<button class="${on ? 'on' : ''}" data-a="cc" data-k="${a}" data-id="${id}" ${off ? 'disabled' : ''}>${t}</button>`;
  return `<p class="dim" style="margin-top:10px">Five minor skills (${c.min.length} of 5). They start at 15.</p><div class="chips">${SKILL_KEYS.filter(k => !cr.maj.includes(k)).map(k => chip(c.min.includes(k), 'min', k, SKILLS[k].n)).join('')}</div>
    <p class="dim" style="margin-top:10px">Two favoured attributes (${c.fav.length} of 2). Each starts ten higher.</p><div class="chips">${R.ATTRS.map(([k, n]) => chip(c.fav.includes(k), 'fav', k, n)).join('')}</div>
    <p class="dim" style="margin-top:10px">Strengths. Each costs points; weaknesses pay for them. <b style="color:${pts < 0 ? '#e06050' : 'inherit'}">${pts} ${pts === 1 || pts === -1 ? 'point' : 'points'} left</b></p><div class="chips">${STRENGTHS.map(([id, n, d, cost]) => chip(c.str.includes(id), 'str', id, `${n} (${cost})`)).join('')}</div>
    <div class="chips" style="margin-top:6px">${WEAKNESSES.map(([id, n, d, cost]) => chip(c.weak.includes(id), 'weak', id, `${n} (+${cost})`)).join('')}</div>
    <p class="dim" style="margin-top:6px">${[...c.str, ...c.weak].map(id => `${SW[id].n}: ${SW[id].d}`).join(' ') || 'Tap a strength or weakness to see what it does.'}</p>`; };
X.customClassSet = (cr, d) => { const c = cr.cc || (cr.cc = { min: [], str: [], weak: [], fav: [] }), l = c[d.k], cap = { min: 5, fav: 2, str: 9, weak: 8 }[d.k]; if (!l) return; const i = l.indexOf(d.id); if (i >= 0) l.splice(i, 1); else if (l.length < cap) l.push(d.id); };
{ const was = X.newWorldApply; X.newWorldApply = cr => { const r = was?.(cr);
  if (cr.calling === 'custom' && cr.cc) { const c = cr.cc; S.cclass = { min: c.min.slice(), str: c.str.slice(), weak: c.weak.slice(), fav: c.fav.slice() }; S.minors = c.min.slice();
    for (const k of c.min) if (S.skills[k]) S.skills[k].v += 10; for (const k of c.fav) if (S.attr[k] != null) S.attr[k] += 10;
    S.perkBonus = (S.perkBonus || 0) + c.str.reduce((s, id) => s + (STRENGTHS.find(x => x[0] === id)?.[4].perks || 0), 0); }
  const p = G.player; if (p) { p.hp = R.maxHp(); p.mp = R.maxMp(); p.st = R.maxSt(); } return r; }; }
// minor skills count a whole point toward the next level, as majors do (Daggerfall); ordinary skills half
{ const was = X.xpK; X.xpK = k => (was ? was(k) : 1) * (S.minors?.includes(k) ? 1.25 : 1); }

// ---------- Legendary: a skill at 100 can be set back to 15, its perks given back, and raised again ----------
X.makeLegend = k => { const s = S.skills[k]; if (!s || s.v < 100) return false; const tree = X.perkTrees?.[k] || []; const back = tree.filter(q => S.perks?.includes(q.id)).map(q => q.id);
  S.perks = (S.perks || []).filter(id => !back.includes(id)); s.v = 15; s.xp = 0; (S.legend || (S.legend = {}))[k] = (S.legend[k] || 0) + 1;
  X.toast?.(`${SKILLS[k].n} is Legendary${S.legend[k] > 1 ? ` (${S.legend[k]})` : ''}. ${back.length} ${back.length === 1 ? 'perk' : 'perks'} given back.`, 'perk'); X.sfx?.('level'); R.save(); return true; };
{ const was = X.perkHtml; X.perkHtml = k => { const h = was?.(k); if (h == null) return h; const s = S.skills[k], lg = S.legend?.[k];
  return (lg ? `<p class="gold" style="margin:4px 0">Legendary${lg > 1 ? ' ×' + lg : ''}</p>` : '') + (s.v >= 100 ? `<p style="margin:4px 0">At 100. <button data-a="legend" data-id="${k}" style="font-size:12px;padding:2px 10px;min-height:0">Make Legendary</button> <span class="dim">Back to 15, every perk in this tree given back to spend again, and it counts toward levels again.</span></p>` : '') + h; }; }
const tline = l => l ? `<p style="margin-top:4px"><b>${l[0].n}:</b> ${l[0].d} <b style="color:#c0604a">${l[1].n}:</b> ${l[1].d}</p>` : '';
X.peopleTraits = k => tline(TRAITS.people[k]);
X.callingTraits = k => `<p class="dim" style="margin-top:8px">${CALLINGS[k]?.n || ''}</p>${tline(TRAITS.calling[k])}`;
{ const was = X.newWorldHtml; X.newWorldHtml = cr => { const h = was?.(cr) || ''; const id = cr.my1 ? ['1a', '1b', '1c', '1d', '1e', '1f', '1g', '1h'][cr.my1 - 1] : null; return h + (id && TRAITS.life[id] ? `<p class="dim" style="margin-top:8px">What your upbringing gives you</p>${tline(TRAITS.life[id])}` : ''); }; }
