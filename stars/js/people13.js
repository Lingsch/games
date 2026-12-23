// Stars Beneath, Build 13: who you are. Eight peoples can be captains: humans, droids and six from further off. Each is a little better at
// one thing and a little worse at another; the rest of the sixteen crew ships, keep shops and shoot at you. Everybody you meet belongs to
// one of them too, and the same rule holds for them.
import { S, X } from './core.js';
import { CREW } from './ship1.js';
import * as Cb from './combat.js';
import * as Game from './game.js';
import * as UI from './ui.js';
import { CLASSES } from './data.js';
import { SET } from './settings.js';
import { LORE } from './story.js';
import * as Actors from '../look/actors.js';
import { PEOPLES } from '../look/people.js';
import { X as LX } from '../look/core.js';

// body: one of ../look/people.js; acct: read by combat.js the way account bonuses are
export const RACES = {
  human: { name: 'Human', body: 'human', perk: 'At home anywhere: 5% more experience', flaw: 'Thin skinned: 3% less health', acct: { hpP: -.03 }, xp: .05, txt: 'Humans have lived on forty worlds for so long that nobody is sure any more which came first. They go everywhere, and they put down roots wherever they are needed.' },
  droid: { name: 'Droid', body: 'clockwork', perk: 'Sealed: 30% less harm from poison and gas', flaw: 'Hard to patch: healing on you is 6% weaker', acct: { healIn: -.06, take: { poison: -.3, nature: -.15 } }, txt: 'Built people. Some were bought, some were freed, and some walked away from the work they were made for. Every one of them chose a name, and they keep it with care.' },
  thuun: { name: 'Thuun', body: 'trollkin', perk: 'Built like a loader: 6% more health', flaw: 'Hard to miss: 2% less chance to dodge', acct: { hpP: .06, dodge: -.02 }, txt: 'Four arms, thick hides and voices that carry across a landing field. The Thuun built the first docks in the lanes and still crew them, and a Thuun family will feed anyone who comes to its table.' },
  kirrin: { name: 'Kirrin', body: 'quetzal', perk: 'Light on the feet: 6% faster on foot', flaw: 'Hollow boned: 4% less health', acct: { spdP: .06, hpP: -.04 }, txt: 'Feathered people from the cliff cities of Kir. Their children learn to glide before they learn to read, and many of the best pilots in the lanes are theirs.' },
  ulmari: { name: 'Ulmari', body: 'axolotl', perk: 'Wounds close: 1% of your health back every 4 seconds', flaw: 'Skin that must stay wet: 8% more harm from fire', acct: { take: { fire: .08 } }, regen: .01, txt: 'River people, gilled and soft-spoken. Their bodies mend quickly, and for a thousand years they have served as healers on worlds that were not their own.' },
  vesperi: { name: 'Vesperi', body: 'moth', perk: 'Eyes for the dark: 3% more critical hits', flaw: 'Drawn to a live wire: 8% more harm from storm', acct: { crit: .03, take: { storm: .08 } }, txt: 'Winged people from a world that never turns its face to its sun. They see clearly where others see nothing, and they keep watch for whoever asks it of them.' },
  mycen: { name: 'Mycen', body: 'mushroom', perk: 'It spreads: harm you do over time is 10% stronger', flaw: 'Hates the cold: 8% more harm from frost', acct: { dotP: .10, take: { frost: .08, poison: -.10 } }, txt: 'The Mycen are planted, not born, and a whole town of them shares one long memory. They remember every friend that town has ever had.' },
  grael: { name: 'Grael', body: 'grael', perk: 'Stone hide: 10% more armour', flaw: 'In no hurry: 4% slower on foot', acct: { armorP: .10, spdP: -.04 }, txt: 'Stone-skinned and long-lived. The Grael say that they were here before the lamps were lit. Their eldest still keep a place at the fire for people who left and never came back.' },
};
export const RACE_KEYS = Object.keys(RACES), raceOf = e => e?.race || 'human';
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ h >>> 15) >>> 0; };
// ---------- what it does ----------
const add = (a, b) => { for (const k in b) if (k === 'take') { a.take = { ...a.take }; for (const s in b.take) a.take[s] = (a.take[s] || 0) + b.take[s]; } else a[k] = (a[k] || 0) + b[k]; };
X.acct = (prev => a => { prev?.(a); const r = RACES[S.ext?.race]; if (r) add(a, r.acct); })(X.acct);
X.xpMul.push(() => 1 + (RACES[S.ext?.race]?.xp || 0));
export function givePeople(e, race) { const R = RACES[race]; if (!R) return; e.race = race; e.acct = { ...(e.acct || {}) }; add(e.acct, R.acct); Cb.recalc(e); e.hp = e.maxHp; }
let beat = 0; X.tick.push(dt => { beat += dt; if (beat < 4) return; beat = 0; for (const e of S.ents) if (e.cls && !e.dead && RACES[e.race]?.regen && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * RACES[e.race].regen); });
// ---------- what they look like ----------
// v: which of the bodies; for humans also skin, hair, hair colour, beard
export const LOOKN = race => race === 'human' ? { skin: PEOPLES.human.skins.length, hs: 6, hair: PEOPLES.human.hairs.length, bd: 3 } : { v: PEOPLES[RACES[race].body].b.length, ...(PEOPLES[RACES[race].body].skins ? { skin: PEOPLES[RACES[race].body].skins.length } : {}) };
export const PARTS = { v: 'Look', skin: 'Skin', hs: 'Hair', hair: 'Hair colour', bd: 'Beard' };
export const randomLook = (race, n = Math.random() * 4e9) => { const o = {}, q = LOOKN(race); let h = n >>> 0; for (const k in q) { h = Math.imul(h ^ h >>> 13, 1540483477) >>> 0; o[k] = h % q[k]; } if (race === 'human' && o.bd && (h >> 7) % 3) o.bd = 0; return o; };
const cache = new Map(); function lookFor(race, k, bare) { const key = race + JSON.stringify(k) + (bare ? 'b' : ''); let L = cache.get(key); if (L) return L; const P = PEOPLES[RACES[race].body]; L = { people: RACES[race].body, v: k.v || 0 }; if (P.skins) L.skin = P.skins[(k.skin || 0) % P.skins.length]; if (race === 'human') { L.hs = k.hs ?? 1; L.bd = k.bd || 0; L.hair = P.hairs[(k.hair || 0) % P.hairs.length]; } if (bare) L.suit = { head: null }; Object.defineProperty(L, 'key', { value: key, enumerable: true }); cache.set(key, L); return L; }
// spacers: one in three is human, the rest are spread over the other seven, and the same name is always the same person
const DRAW = ['human', 'thuun', 'human', 'kirrin', 'droid', 'human', 'ulmari', 'vesperi', 'mycen', 'human', 'grael', 'kirrin', 'droid', 'thuun', 'human', 'vesperi'];
export const raceByName = n => DRAW[h32(n) % DRAW.length];
Actors.hooks.look = (e, kind) => { if (e.isHero) { const x = S.ext || {}; return x.race ? lookFor(x.race, x.look || {}, SET.helm === 'off') : null; } if (e.trial) return lookFor(e.trial.race, e.trial.look, true); if (e.race && !e.crewKey && (e.fake || e.inParty)) return lookFor(e.race, e.lookK ||= randomLook(e.race, h32(e.name || 'x') * 7)); return null; };
Actors.hooks.stale = (e, a) => { const x = e.isHero ? (S.ext?.lookN || 0) * 2 + (SET.helm === 'off' ? 1 : 0) : e.trial ? e.trial.n : 0; if ((a.lookN ?? x) !== x) return true; a.lookN = x; return false; };
const CREWR = { dessa: 'thuun', brick: 'thuun', tacit: 'droid', cael: 'vesperi', hekt: 'grael', juno: 'human', mira: 'human', kato: 'human', nyx: 'human', svale: 'human', wynn: 'human', oolo: null };
function fakes() { for (const f of S.fakes || []) if (!f.race && f.name) givePeople(f, raceByName(f.name)); for (const p of S.party || []) if (!p.isHero && !p.race) { const c = Object.entries(CREW).find(([, C]) => C.name === p.name), r = c ? (c[0] in CREWR ? CREWR[c[0]] : c[1].race || 'human') : raceByName(p.name || ''); if (c) p.crewKey = c[0]; if (r) givePeople(p, r); } }
X.zone.push(() => { const h = S.hero; if (h) { h.race = S.ext.race || 'human'; } fakes(); });
let ft = 0; X.tick.push(dt => { if ((ft += dt) > 2) { ft = 0; fakes(); } });
// ---------- talking, calling something up, going unseen ----------
Actors.hooks.talk = e => !!(S.talkTo && S.talkTo === e);
const CAST = { heal: 'Heart', buff: 'Crown', util: 'Seal', ult: 'Lift', attack: 'Gather' }, OWNC = { 'warlock.sbolt': 'Clasp', 'warlock.rain': 'Lift', 'warlock.drain': 'Siphon', 'elementalist.fire': 'Gather', 'elementalist.meteor': 'Lift', 'druid.starfall': 'Lift', 'druid.hurricane': 'Lift', 'lifebinder.tranq': 'Lift', 'illusionist.massmez': 'Mantle', 'illusionist.mez': 'Seal', 'bard.lullaby': 'Mantle' };
Actors.hooks.clip = (e, C) => { if (C.ab === undefined && !C.key) return null; const k = C.key || C.ab, A = CLASSES[e.cls]?.abilities[k]; return OWNC[e.cls + '.' + k] || (A ? CAST[A.kind] : null); };
// ---------- heroes from before ----------
const el = (h, p) => { const d = document.createElement('div'); d.innerHTML = h; p.appendChild(d.firstElementChild); return p.lastElementChild; };
export const card = (k, on) => { const R = RACES[k]; return `<button class="rc${on ? ' on' : ''}" data-race="${k}">${R.name}</button>`; };
export const about = k => { const R = RACES[k]; return `<p style="margin:8px 0 6px">${R.txt}</p><p class="rp"><b style="color:#9be36b">▲</b> ${R.perk}</p><p class="rp"><b style="color:#ff8a6a">▼</b> ${R.flaw}</p>`; };
export const knobs = (race, look) => { const N = LOOKN(race); return Object.keys(N).filter(k => N[k] > 1).map(k => `<div class="knob"><button data-turn="${k}" data-by="-1" aria-label="Previous ${PARTS[k].toLowerCase()}">‹</button><span>${PARTS[k]} <small>${(look[k] || 0) + 1}/${N[k]}</small></span><button data-turn="${k}" data-by="1" aria-label="Next ${PARTS[k].toLowerCase()}">›</button></div>`).join(''); };
export const turn = (race, look, k, by) => { const N = LOOKN(race)[k]; look[k] = (((look[k] || 0) + by) % N + N) % N; };
export function choose(done) { let race = S.ext.race || 'human', look = { ...(S.ext.look || randomLook(race)) }; const put = () => { S.ext.race = race; S.ext.look = { ...look }; S.ext.lookN = (S.ext.lookN || 0) + 1; if (S.hero) { S.hero.race = race; Game.refreshAcct(); } };
  put(); UI.openSheet(done ? 'Who are you?' : 'How you look', body => { body.innerHTML = `<div class="card" style="text-align:left">${done ? `<p class="dim" style="margin:0 0 6px">Eight peoples captain ships in these lanes. Each has one small gift and one small trouble.</p><div class="rcs">${RACE_KEYS.map(k => card(k, k === race)).join('')}</div>` : `<h3>${RACES[race].name}</h3>`}${about(race)}<div class="rks">${knobs(race, look)}</div></div>`;
    const ok = el(`<button class="pri" style="width:100%">${done ? 'That is me' : 'Done'}</button>`, body); ok.onclick = () => { S.ext.raceSet = 1; put(); Game.save(); UI.closeSheet(); };
    body.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.race) { race = b.dataset.race; look = randomLook(race); } else if (b.dataset.turn) turn(race, look, b.dataset.turn, +b.dataset.by); else return; put(); UI.refreshSheet(); }; }); }
X.zone.push(() => { if (S.ext.race || !S.running) return; S.ext.race = 'human'; S.ext.look = randomLook('human', h32(S.heroName || 'x')); if ((S.ext.jumps || S.hero?.lvl > 1 || Object.keys(S.quests || {}).length) && !S.ext.raceSet) setTimeout(() => { if (S.running && !S.scene) choose(true); }, 1800); });
X.races = { RACES, RACE_KEYS, randomLook, card, about, knobs, turn, choose };
LORE.peoples = LORE.peoples || { title: 'The Peoples of the Lanes', text: RACE_KEYS.map(k => `${RACES[k].name}. ${RACES[k].txt}`).join('\n\n') };
