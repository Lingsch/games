// Wayfarer: the World step (Build 15.3). Diseases, three curses, guild rank that needs skill as well as work, and
// what each faction teaches its own.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import { ITEMS, SPELLS, EFFECTS, SKILLS } from './data.js';
import * as R from './rules.js';
import { Q } from './quests.js';
import { V } from './vfx.js';

const P = () => G.player, night = () => { const h = hourOf(); return h < 6 || h >= 20; };
const I = (id, o) => { if (!ITEMS[id]) ITEMS[id] = { id, wt: 1, val: 1, ...o }; };
const { topic } = Q;

// ---------- diseases: caught from what bites and claws you, cured at the temple or with a potion ----------
export const DISEASES = {
  gravecough: { n: 'Grave Cough', d: 'A dry cough from the air of old tombs. Stamina a fifth lower.', fx: { fortSt: -20 } },
  ratfever: { n: 'Rat Fever', d: 'Hot, then cold. Health mends slowly and there is less of it.', fx: { fortHp: -12 }, hpr: .4 },
  bogrot: { n: 'Bog Rot', d: 'The skin goes soft and grey. Fifteen less mana and poison bites harder.', fx: { fortMp: -15, resPoison: -25 } },
  wolfshake: { n: 'Wolf Shakes', d: 'A trembling that will not stop. Blows land a little softer.', dmg: .9 },
  ashlung: { n: 'Ashlung', d: 'Breathing hurts. Sprinting tires you a third faster.', st: 1.33 },
};
const FROM = [[/rat/, 'ratfever', .08], [/drown|merrow/, 'bogrot', .06], [/skel|wraith|dead|ghoul|grave/, 'gravecough', .04], [/wolf|hound|jaguar/, 'wolfshake', .025], [/ash|ember|fire/, 'ashlung', .04]];
const DZ = () => S.disease || (S.disease = {});
X.catchDisease = (id, quiet) => { if (!DISEASES[id] || DZ()[id]) return false; if (Math.random() < R.fxP('resDisease') / 100) return false; DZ()[id] = dayOf(); if (!quiet) { X.toast?.(`You have caught ${DISEASES[id].n}.`, 'warn'); R.journal(`I have caught ${DISEASES[id].n}. ${DISEASES[id].d} The temple can cure it, or a Cure Disease potion.`); } return true; };
export const cureAll = () => { const n = Object.keys(DZ()).length; S.disease = {}; return n; };
X.cureAll = cureAll;
I('p_cure', { name: 'Cure Disease', type: 'potion', fx: [], wt: .5, val: 60, d: 'Bitter. It takes away any sickness you carry.' });
{ const was = X.useOther; X.useOther = (id, d) => { if (id === 'p_cure') { const n = cureAll(); R.removeItem(id, 1); X.sfx?.('drink'); X.toast?.(n ? 'The sickness leaves you.' : 'You were not sick. It was still bitter.'); return true; } return was ? was(id, d) : false; }; }
// ---------- curses ----------
// Undeath, from the Gravelord and those he has raised: strong at night, weak in the sun, and the living shy from you.
// The Varr beast curse, from the great beasts of the Weald at night: at night you are fast and strike hard; people
// who see it are afraid. Godling taint, from the godlings of the south: your magic burns hotter, your body thinner.
export const CURSES = {
  undeath: { n: 'Undeath', who: 'Sister Maren at the Temple of the Four', d: 'Orvane\'s touch. At night you strike harder and see in the dark; by day, out of doors, your wounds do not mend. Frost and poison hardly touch you. The living do not like to stand near you.' },
  beast: { n: 'The Beast Curse', who: 'Granny Wenlow', d: 'What the Varr were made from. At night you are a fifth faster and strike a quarter harder, and people are afraid of you. By day you are hungry for something you cannot name.' },
  taint: { n: 'Godling Taint', who: 'Harron Ashlar', d: 'Something of the south\'s small gods got into you. Spells strike a fifth harder and cost a tenth less, and there is a fifth less of you to hurt.' },
};
X.curse = () => S.curse?.k ? CURSES[S.curse.k] : null;
X.catchCurse = k => { if (!CURSES[k] || S.curse?.k) return false; S.curse = { k, day: dayOf() }; X.toast?.(`Something is wrong with you: ${CURSES[k].n}.`, 'warn'); R.journal(`${CURSES[k].d} ${CURSES[k].who} may know how to lift it.`); V.burst?.(P().x, P().y + 1, P().z, [.5, .3, .6], 20, 3); return true; };
const curse = k => S.curse?.k === k;
// catching things: when struck
{ const was = X.elemHit; X.elemHit = (src, tgt, amt, el, o) => { amt = was ? was(src, tgt, amt, el, o) ?? amt : amt; const p = P(); if (tgt !== p || !src || src === p || !(amt > 0) || src.team === 'summon') return amt;
  const id = String(src.mk || src.def?.id || src.def?.n || '').toLowerCase() + ' ' + String(src.def?.n || '').toLowerCase();
  for (const [re, dz, ch] of FROM) if (re.test(id) && Math.random() < ch) { X.catchDisease(dz); break; }
  if (/gravelord|orvane/.test(id) && Math.random() < .25) X.catchCurse('undeath'); else if (src.def?.undead && src.def?.named && Math.random() < .05) X.catchCurse('undeath');
  if (/godling/.test(id) && Math.random() < .08) X.catchCurse('taint');
  if (src.def?.beast && (src.def?.named || (src.lvl || 1) >= 8) && night() && Math.random() < .04) X.catchCurse('beast');
  return amt; }; }
// what they do
const sum = f => { let v = 0; for (const k of Object.keys(DZ())) v += f(DISEASES[k]) || 0; return v; };
{ const was = X.perkFx; X.perkFx = id => { let v = (was ? was(id) : 0) + sum(d => d.fx?.[id]);
  if (curse('undeath')) { if (id === 'resFrost' || id === 'resPoison') v += 50; if (id === 'nightEye' && night()) v += 1; }
  if (curse('taint') && id === 'fortHp') v -= Math.round((S.base?.hp || 100) * .2); return v + (X.facFx?.(id) || 0); }; }
{ const was = X.needK; X.needK = k => { let v = was ? was(k) : 1; if (k === 'hpr') { const h = sum(d => d.hpr ? 1 - d.hpr : 0); v *= Math.max(0, 1 - h); if (curse('undeath') && !night() && G.cell?.outdoor) v = 0; } return v; }; }
{ const was = X.treeDmg; X.treeDmg = (sk, pw) => { let k = was ? was(sk, pw) : 1; if (DZ().wolfshake) k *= .9; if (night() && curse('undeath')) k *= 1.2; if (night() && curse('beast')) k *= 1.25; return k * (X.facDmg?.(sk) ?? 1); }; }
{ const was = X.stK; X.stK = () => (was ? was() : 1) * (DZ().ashlung ? 1.33 : 1); }
{ const was = X.moveK; X.moveK = p => (was ? was(p) : 1) * (night() && curse('beast') ? 1.2 : 1); }
{ const was = X.costK; X.costK = sp => (was ? was(sp) : 1) * (curse('taint') ? .9 : 1); }
{ const was = X.spellMul; X.spellMul = sp => (was ? was(sp) : 1) * (curse('taint') ? 1.2 : 1); }
{ const was = X.dispK; X.dispK = n => (was ? was(n) : 0) - (curse('undeath') ? 15 : 0) - (curse('beast') && night() ? 10 : 0); }
// cures
topic('maren', 'Cure my sickness', () => Object.keys(DZ()).length > 0, () => { const l = Object.keys(DZ()).map(k => DISEASES[k].n); return [`${l.join(' and ')}. I can see it on you.`, 'Thirty coin for the Temple, and the Four take it away.']; }, null,
  () => [{ t: 'Pay 30', then: () => { if (S.gold < 30) return { lines: ['Thirty. The Temple does not haggle. Come back.'] }; S.gold -= 30; cureAll(); X.sfx?.('heal'); return { lines: ['There. Go carefully where you caught it.'] }; } }, { t: 'Not now.', then: () => null }]);
const lift = (who, k, cost, item, say, done) => topic(who, `Lift the ${CURSES[k].n.toLowerCase().replace(/^the /, '')}`, () => curse(k), () => [say, `${cost} coin${item ? ` and ${ITEMS[item]?.name || item}` : ''}.`], null,
  () => [{ t: `Pay ${cost}${item ? ` and give ${ITEMS[item]?.name}` : ''}`, then: () => { if (S.gold < cost || (item && !R.itemCount(item))) return { lines: ['Not with what you have on you.'] }; S.gold -= cost; if (item) R.removeItem(item, 1); R.journal(`${CURSES[k].n} is lifted.`); S.curse = null; const p = P(); p.hp = R.maxHp(); X.sfx?.('heal'); return { lines: [done] }; } }, { t: 'Not yet.', then: () => null }]);
lift('maren', 'undeath', 300, 'gem_pearl', 'Orvane\'s touch. It is in you, and it is cold. The Four can take it out, but it costs. A night at the altar, and something pure for the water: a pearl.', 'Done. You will sleep badly for a week. That is the last of it leaving.');
lift('granny', 'beast', 200, 'i_wolftooth', 'That is the old curse. The one they put into the Varr. I can draw it out with the right teeth, and you will not like the taste of what I give you after.', 'There. Spit. Again. Good. You are yourself.');
lift('corwin', 'taint', 250, 'gem_jade', 'Godling taint. I have seen it twice. Jade draws it, if you burn it hot enough. Bring jade, and coin for the fire.', 'It is out. The spells will feel weaker now. They are not; you are just yourself again.');
import { NPCS } from './people.js';
for (const k of ['maren', 'odda']) { const n = NPCS[k]; if (!n) continue; const s = n.sells = n.sells || []; if (!s.some(x => x[0] === 'p_cure')) s.push(['p_cure', k === 'maren' ? 4 : 1]); }
// the Skills panel shows what is wrong with you
{ const was = X.traitsHtml; X.traitsHtml = () => { let h = was?.() || ''; const dz = Object.keys(DZ()), c = X.curse();
  if (dz.length || c) h += `<p class="dim" style="margin:10px 0 4px">Sickness and curses</p>${dz.map(k => `<p style="margin:3px 0"><b class="red">${DISEASES[k].n}.</b> ${DISEASES[k].d}</p>`).join('')}${c ? `<p style="margin:3px 0"><b class="red">${c.n}.</b> ${c.d} <span class="dim">${c.who} may lift it.</span></p>` : ''}`; return h; }; }

// ---------- guild rank needs skill as well as jobs ----------
// Rank 2 needs 25 in one of the house's skills, rank 3 needs 40, rank 4 needs 60.
const MAGIC = ['blast', 'touch', 'shaping', 'druid', 'necro', 'lamp', 'illusion', 'binding', 'alter', 'conj', 'myst'];
export const HOUSE_SKILLS = { watch: ['blade', 'block', 'heavy', 'archery', 'spear'], temple: ['lamp', 'speech', 'alchemy'], lantern: ['lamp', 'binding', 'myst'], gilded: ['merc', 'speech', 'blade'], choir: ['necro', 'conj', 'illusion'],
  cellar: ['sneak', 'lock', 'pick'], quiet: ['sneak', 'blade', 'archery', 'alchemy'], circle: MAGIC, company: ['blade', 'axe', 'mace', 'spear', 'archery', 'hunt'] };
const NEED = [0, 0, 25, 40, 60];
const best = h => Math.max(0, ...(HOUSE_SKILLS[h] || []).map(k => R.sk(k) || 0));
X.rankCap = h => { if (!HOUSE_SKILLS[h]) return 9; const b = best(h); let r = 1; for (let i = 2; i <= 4; i++) if (b >= NEED[i]) r = i; return r; };
X.rankWhy = (h, r) => { const l = HOUSE_SKILLS[h]; if (!l) return ''; const nm = l.map(k => SKILLS[k]?.n || k); return `The work is there for the next rank. You are not, yet: ${NEED[r]} in ${nm.slice(0, -1).join(', ')}${nm.length > 1 ? ' or ' : ''}${nm[nm.length - 1]}.`; };

// ---------- each faction teaches its own: at the second rank a perk of the house, at the third its spell or move ----------
export const TEACH = {
  watch: [['Watch Drill', 'Blades and spears a tenth harder.', { dmg: { blade: .1, spear: .1 } }], ['Shield Line', 'Your shield turns a fifth more.', { ar: .07 }]],
  temple: [['Temple Rites', 'You resist disease by half.', { fx: ['resDisease', 50] }], ['The Litany', 'You learn Restoration and Purify.', { spells: ['restoration', 'purify'] }]],
  lantern: [['Lamp-keeper\'s Eye', 'You see in the dark.', { fx: ['nightEye', 1] }], ['Lantern Ward', 'You learn Guardian Ward and Sunlight.', { spells: ['guardward', 'sunlight'] }]],
  gilded: [['Hand\'s Prices', 'Better prices everywhere.', { price: .06 }], ['Gilded Tongue', 'People warm to you sooner.', { disp: 8 }]],
  choir: [['Choir Hymn', 'Shadow and frost bite you less.', { fx: ['resShadow', 25] }], ['The Mother\'s Gift', 'You learn Raise Wraith and Drain Vitality.', { spells: ['raisewraith', 'drainvital'] }]],
  cellar: [['Cellar Hands', 'Lockpicking and Pickpocket rise a quarter faster.', { xp: { lock: .25, pick: .25 } }], ['Shadow Walk', 'You learn Shadow Step and Silent Step.', { spells: ['shadowstep', 'silentstep'] }]],
  quiet: [['Quiet Blade', 'Daggers and swords a fifth harder.', { dmg: { blade: .2 } }], ['The Book\'s Poisons', 'Poison coats last twice as long.', { coat: 2 }]],
  circle: [['Circle Study', 'Every spell costs a tenth less.', { cost: .9 }], ['Harron\'s Notes', 'You learn Spell Absorption and Dispel.', { spells: ['absorb', 'dispel'] }]],
  company: [['Company Drill', 'Every weapon a tenth harder.', { dmgAll: .1 }], ['The Long March', 'A quarter more stamina.', { fx: ['fortSt', 25] }]],
};
const taught = () => { const o = []; for (const [h, l] of Object.entries(TEACH)) { const r = X.houseRank?.(h) || 0; if (r >= 2) o.push(l[0]); if (r >= 3) o.push(l[1]); } return o; };
X.taught = taught;
X.facFx = id => taught().reduce((v, [, , e]) => v + (e.fx?.[0] === id ? e.fx[1] : 0), 0);
X.facDmg = sk => taught().reduce((k, [, , e]) => k * (1 + (e.dmg?.[sk] || 0) + (e.dmgAll || 0)), 1);
{ const was = X.priceK; X.priceK = () => (was ? was() : 0) + taught().reduce((v, [, , e]) => v + (e.price || 0), 0); }
{ const was = X.xpK; X.xpK = k => (was ? was(k) : 1) * taught().reduce((m, [, , e]) => m * (1 + (e.xp?.[k] || 0)), 1); }
{ const was = X.costK; X.costK = sp => (was ? was(sp) : 1) * taught().reduce((m, [, , e]) => m * (e.cost || 1), 1); }
{ const was = X.treeAr; X.treeAr = () => (was ? was() : 1) + (S.eq?.shield ? taught().reduce((v, [, , e]) => v + (e.ar || 0), 0) : 0); }
{ const was = X.dispK; X.dispK = n => (was ? was(n) : 0) + taught().reduce((v, [, , e]) => v + (e.disp || 0), 0); }
{ const was = X.coat; if (was) X.coat = id => { was(id); if (S.coat && taught().some(([, , e]) => e.coat)) S.coat.n *= 2; }; }
// spells are taught once, when the rank is reached
{ let t = 0; const was = X.hud; X.hud = dt => { was?.(dt); if ((t -= dt || 0) > 0 || !S?.spells) return; t = 2; for (const [n, , e] of taught()) for (const id of e.spells || []) if (SPELLS[id] && !S.spells.includes(id)) { S.spells.push(id); X.toast?.(`${n}: you know ${SPELLS[id].n} now.`, 'skill'); } }; }
{ const was = X.traitsHtml; X.traitsHtml = () => { let h = was?.() || ''; const l = taught(); if (l.length) h += `<p class="dim" style="margin:10px 0 4px">Taught by your houses</p>${l.map(([n, d]) => `<p style="margin:3px 0"><b>${n}.</b> ${d}</p>`).join('')}`; return h; }; }
