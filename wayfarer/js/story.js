// Wayfarer: the long story (Build 6.6). Once any of the four lands has fallen, or you have finished one and left it,
// the world stops waiting for you. From then on the story is made, every day, from set pieces and the state of the
// world, and it does not end:
//   the war of fallen lands: each fallen land's power grows; it raids towns (Halwick and Hollin included). Go and
//     drive the raiders off, or the town is hit; hit twice, it falls, and stays fallen until you retake it.
//   people asking for help: pleas pinned to every notice board and passed on by innkeepers: hunts, fetches, letters to
//     carry, people to rescue, named villains with a price on them.
//   factions at war over land: in every land the sides that survived fight for the places between towns. Pick a side.
//   your enemies hunting you: a bounty, murders, sides you crossed and the lands you let fall all send people after you.
//   and more: treasure rumours, travelling merchants with odd goods, festivals in towns that are doing well.
// Everything lives in S.world.saga; quests are made on the fly as QD['gq'+n] and rebuilt after a load.
import { G, S, X, on, dayOf, hourOf, pick, lapsed } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { ITEMS } from './data.js';
import { NPCS } from './people.js';
import { Q } from './quests.js';
import { DONE, fallen, playerLand, LANDNAME } from './lands.js';
import { BUILDINGS } from './places.js';
import { card, bind, open, close, placeName } from './ui.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
export const SG = () => S.world.saga || (S.world.saga = { power: {}, towns: {}, gen: [], n: 0, last: 0, control: {} });
export const spot = k => G.cells.vale?.spots[k] || (k === 'halwick' ? { x: 0, z: 2 } : null);
const near = (q, r) => { const p = G.player; return !!q && !!p && G.cell?.id === 'vale' && Math.hypot(p.x - q.x, p.z - q.z) < r; };
const rnd = n => Math.floor(Math.random() * n);
// ---------- the pieces ----------
export const TOWNS = { halwick: 'vale', hollin: 'vale', salt: 'north', gullsend: 'north', cragwick: 'north', ironwater: 'west', dustwell: 'west', hollow: 'west', redmesa: 'west', itzala: 'south', landing: 'south', moontemple: 'south', cragholm: 'east', lastember: 'east', deepforge: 'east' };
export const TOWNNAME = { halwick: 'Halwick', hollin: 'Little Hollin', salt: 'Saltmarrow', gullsend: 'Gullsend', cragwick: 'Cragwick', ironwater: 'Ironwater', dustwell: 'Dustwell', hollow: 'the Hollow', redmesa: 'the Red Mesa camp', itzala: 'Itzala', landing: 'the Landing', moontemple: 'the Moon Temple', cragholm: 'Cragholm', lastember: 'Last Ember', deepforge: 'Deepforge' };
const WILDS = { vale: ['stones', 'wolfden', 'hollowoak', 'bristle', 'raid', 'sallow', 'graveyard'], north: ['bramble', 'fortkell', 'gullisle', 'lighthouse', 'sealrock'], west: ['crater', 'deepcut', 'dustwell'], south: ['apes', 'sunshrine', 'stockade', 'throne'], east: ['hydrashore', 'deepforge', 'ashcircle'] };
export const ARMY = { north: [['drowned', 'ghostcrew', 'bonegiant'], 'the Gravelord\'s dead', 'Drowned Herald'], west: [['goldthug', 'listener', 'goldthug'], 'the gold-rush guns', 'Gold Baron\'s Enforcer'], south: [['godling', 'walkingtree', 'godling'], 'the godlings of the Thornwild', 'Green-Crowned Godling'], east: [['hydrahead', 'magmaling', 'ashhound'], 'the titan\'s brood', 'Head of the Many-Headed'] };
const BEASTS = { vale: ['wolf', 'boar', 'bear', 'spider'], north: ['crab', 'wolf', 'drowned', 'pirate'], west: ['coyote', 'scorpion', 'mesarider', 'listener'], south: ['jaguar', 'jungleape', 'walkingtree'], east: ['ashhound', 'magmaling', 'firewisp'] };
const SIDES = { north: [['navy', 'the Admiralty', 'Navy Marine', 'pirate'], ['pirates', 'the Free Captains', 'Free Captain', 'pirate']], west: [['combine', 'the Combine', 'Combine Gun', 'combineguard'], ['redmesa', 'the Red Mesa', 'Mesa Rider', 'mesarider'], ['hollow', 'the Hollowfolk', 'Hollow Scout', 'hollowscout']], south: [['sun', 'the Sun Temple', 'Thorn Sister', 'thornsister'], ['moon', 'the Moon Temple', 'Moon Guard', 'moonguard']], east: [['titan', 'the Titan\'s rock-folk', 'Rock Warrior', 'magmaling'], ['dwarves', 'Deepforge', 'Forge Guard', 'combineguard']] };
const holds = g => g.item === 'f_fish' ? R.fishCount() >= g.n : has(g.item, g.n);
const FETCH = [['i_sunwort', 5, 'sunwort'], ['i_wispash', 2, 'wraith ash'], ['m_wolfpelt', 3, 'wolf pelts'], ['g_iron', 4, 'iron ingots'], ['f_fish', 6, 'fish'], ['gem_pearl', 1, 'a pearl'], ['m_hide', 4, 'hides'], ['x_humore', 2, 'singing ore'], ['m_jagpelt', 2, 'jaguar pelts'], ['i_moonmoss', 4, 'moonmoss']];
const WHY = ['for my sister\'s wedding', 'to pay what we owe', 'because the healer asked', 'for the winter', 'before the raiders come back', 'for a promise I made', 'because nobody else will'];
const VILLAIN = ['Black Ondra', 'Rook-Eye Pell', 'the Widow Sarn', 'Two-Knives Halloway', 'Mad Cutter', 'the Ashen Man', 'Lord Nobody', 'Grim Elsa', 'the Salt Wolf', 'Gentle Tom'];
const tavern = n => !!n && (n.inn !== undefined || !!n.rumors || (n.sells || []).some(s => s[0] === 'f_ale'));
const lvl = () => S.lvl || 1;
export const payFor = k => Math.round((50 + lvl() * 12) * k);
const lands = () => Object.keys(DONE).filter(k => S.world.landsSeen?.[k] || fallen(k));
const homeOf = k => { const n = NPCS[k]; const w = n?.work || {}; return w.cell === 'vale' ? { x: w.x, z: w.z } : null; };
const townNPCs = town => { const s = spot(town); if (!s) return []; return Object.keys(NPCS).filter(k => { const n = NPCS[k]; if (!n || n.guard || n.look?.kind === 'ghost') return false; const h = homeOf(k) || (n.home && G.cells.vale?.spots[n.home]); const b = n.home && BUILDINGS[n.home]; const at = h || b; return at && Math.hypot(at.x - s.x, at.z - s.z) < 80; }); };
// ---------- starting the long story ----------
const started = () => !!flag('sagaOn');
function maybeStart() { if (started()) return; const cur = playerLand(); const anyFallen = Object.keys(DONE).some(fallen), leftDone = Object.keys(DONE).some(k => DONE[k]() && cur !== k);
  if (anyFallen || leftDone) { setFlag('sagaOn', dayOf()); SG().last = dayOf() - 1; X.toast?.('There are notices on the boards now, and the roads are getting dangerous. The lands that have fallen are beginning to move.', 'quest'); R.journal('Things are happening everywhere now, and they will not wait for me. I can ask at the inns, or look at the notice boards, or I can just keep to the roads and see who I meet.'); } }
// ---------- making quests ----------
export function addGen(g) { const s = SG(); g.id = 'gq' + (++s.n); g.day = dayOf(); s.gen.push(g); defQD(g); return g; }
function defQD(g) { QD[g.id] = { name: g.name, mark: x => x === 10 ? (g.at ? spot(g.at) : null) : x === 20 && g.giver ? homeOf(g.giver) : null, stages: { 10: g.text, 20: g.back || 'That is done. I should go back to whoever asked me.', 100: g.done || 'Done.' } }; }
function makePlea(land) {
  const towns = Object.keys(TOWNS).filter(t => TOWNS[t] === land && !SG().towns[t]?.fallen); const town = pick(towns); if (!town) return null; const giver = pick(townNPCs(town)); if (!giver) return null; const gn = NPCS[giver].name, tn = TOWNNAME[town], kind = pick(['hunt', 'fetch', 'letter', 'rescue', 'bounty', 'hunt', 'fetch']);
  if (kind === 'hunt') { const mk = pick(BEASTS[land]), at = pick(WILDS[land]), n = 3 + rnd(3); return { kind, land, town, giver, at, mobs: [[mk, n]], name: `${gn}'s Trouble`, text: `${gn} in ${tn} asks for help: ${n} ${(MOB(mk)).toLowerCase()} near ${place(at)}, ${pick(WHY)}.`, back: `I should go back to ${gn}, in ${tn}.`, done: `I helped ${gn}.`, reward: payFor(1) }; }
  if (kind === 'fetch') { const [item, n, nm] = pick(FETCH.filter(f => ITEMS[f[0]])); return { kind, land, town, giver, item, n, name: `${gn} Needs ${nm[0].toUpperCase() + nm.slice(1)}`, text: `${gn} in ${tn} needs ${n} ${nm}, ${pick(WHY)}.`, done: `I brought ${gn} ${nm}.`, reward: payFor(.9) }; }
  if (kind === 'letter') { const other = pick(Object.keys(TOWNS).filter(t => t !== town && !SG().towns[t]?.fallen && lands().concat('vale').includes(TOWNS[t]))); const to = other && pick(townNPCs(other)); if (!to) return null; return { kind, land, town, giver, to, name: `A Letter for ${NPCS[to].name}`, text: `${gn} in ${tn} wants a letter carried to ${NPCS[to].name} in ${TOWNNAME[other]}.`, back: `I should tell ${gn} that it has got there.`, done: `I carried ${gn}'s letter.`, reward: payFor(.7) }; }
  if (kind === 'rescue') { const at = pick(WILDS[land]), mk = pick(BEASTS[land]); return { kind, land, town, giver, at, mobs: [[mk, 3]], name: `${gn}'s ${pick(['Son', 'Daughter', 'Brother', 'Sister', 'Partner'])}`, text: `There is somebody whom ${gn} loves, and they are missing, near ${place(at)}. They may have been taken, or they may only be lost. ${gn} is in ${tn}.`, back: `I have found them, and they are safe. I should tell ${gn}.`, done: `I brought somebody home to ${gn}.`, reward: payFor(1.2) }; }
  const at = pick(WILDS[land]), v = pick(VILLAIN), mk = pick(BEASTS[land].filter(m => MOBDEF(m)?.person) .concat(['bandit'])); return { kind: 'bounty', land, town, giver, at, mobs: [[mk, 2], [mk, 1, v, 2.4]], name: `WANTED: ${v}`, text: `${v} has a price on their head. Seen near ${place(at)}. ${gn} in ${tn} pays.`, back: `${v} is dead. I should tell ${gn}.`, done: `I collected the price on ${v}.`, reward: payFor(1.6) };
}
let MOBS_ = null; import('./data.js').then(m => MOBS_ = m.MOBS);
const MOBDEF = k => MOBS_?.[k]; const MOB = k => { const n = MOBDEF(k)?.n || k; return /f$/.test(n) ? n.slice(0, -1) + 'ves' : /s$/.test(n) ? n + 'es' : n + 's'; };
const place = k => placeName(k);
function makeRaid(from) { const cand = Object.keys(TOWNS).filter(t => !SG().towns[t]?.fallen && (TOWNS[t] === from || TOWNS[t] === 'vale' || Math.random() < .35)); const town = pick(cand); if (!town) return null; const [mobs, who, boss] = ARMY[from];
  return { kind: 'raid', land: TOWNS[town], from, town, at: town, mobs: [[mobs[0], 3], [mobs[1], 2], [mobs[2], 1, boss, 2]], name: `${TOWNNAME[town]} Under Attack`, text: `${who[0].toUpperCase() + who.slice(1)} are marching on ${TOWNNAME[town]}. Three days, the scouts say. Be there.`, done: `${TOWNNAME[town]} held against ${who}.`, reward: payFor(1.8), until: dayOf() + 3 }; }
export function makeRetake(town) { const from = SG().towns[town].by; const [mobs, who, boss] = ARMY[from] || ARMY.north; return { kind: 'retake', land: TOWNS[town], from, town, at: town, mobs: [[mobs[0], 4], [mobs[2], 2], [mobs[1], 1, boss, 2.4]], name: `Retake ${TOWNNAME[town]}`, text: `${TOWNNAME[town]} has fallen to ${who}. The people are hiding up in the hills, and they can see the smoke from their own chimneys. Somebody has to drive the others out.`, done: `I took ${TOWNNAME[town]} back.`, reward: payFor(2.4) }; }
function makeSkirmish(land) { const sides = SIDES[land]; if (!sides) return null; const [a, b] = sides.length > 2 ? [sides[rnd(3)], null] : sides; const A = a, B = b || pick(sides.filter(s => s !== a)); const at = pick(WILDS[land]);
  return { kind: 'skirmish', land, at, sides: [A[0], B[0]], name: `War at ${place(at)}`, text: `${A[1][0].toUpperCase() + A[1].slice(1)} and ${B[1]} are fighting over ${place(at)}. Whoever holds it holds the road. Go there and take a side.`, done: `I decided who should have ${place(at)}.`, reward: payFor(1.4), A, B }; }
function makeTreasure(land) { const at = pick(WILDS[land]); return { kind: 'treasure', land, at, name: `A Rumour of ${pick(['Gold', 'Old Silver', 'a Captain\'s Chest', 'a War-Chest', 'a Hoard'])}`, text: `People say that there is something buried near ${place(at)}. They have been saying it for years, and nobody has ever gone to look.`, done: 'I went to look, and it was there.', reward: payFor(1.5) }; }
// ---------- the day ----------
function newDay() {
  const s = SG(), today = dayOf(); if (s.last >= today) return; s.last = today;
  s.gen = s.gen.filter(g => !(g.state === 100 && today - g.day > 10));
  for (const g of s.gen) if (g.kind === 'raid' && g.state !== 100 && today > g.until) { const t = s.towns[g.town] = s.towns[g.town] || {}; t.hits = (t.hits || 0) + 1; g.state = 100; QD[g.id].stages[100] = `They attacked ${TOWNNAME[g.town]}, and I was somewhere else.`; set(g.id, 100); X.toast?.(`They attacked ${TOWNNAME[g.town]} while you were away.`, 'warn');
    if (t.hits >= 2) { t.fallen = 1; t.by = g.from; R.journal(`${TOWNNAME[g.town]} has fallen to ${ARMY[g.from][1]}.`); addGen(makeRetake(g.town)); } }
  // the war of fallen lands
  for (const k of Object.keys(DONE).filter(fallen)) { s.power[k] = (s.power[k] || 0) + 1; if (Math.random() < .25 + Math.min(.4, s.power[k] * .02) && !s.gen.some(g => g.kind === 'raid' && g.from === k && g.state !== 100)) { const r = makeRaid(k); if (r) { addGen(r); set(r.id, 10); X.toast?.(r.text, 'warn'); } } }
  // pleas, skirmishes, treasure, merchants, festivals
  const L = lands().concat('vale'); const open_ = s.gen.filter(g => !g.taken && g.state !== 100).length;
  for (let i = 0; i < 3 - Math.min(3, open_); i++) { const p = makePlea(pick(L)); if (p) addGen(p); }
  if (Math.random() < .35) { const k = pick(L.filter(l => SIDES[l] && !fallen(l))); const sk = k && makeSkirmish(k); if (sk) addGen(sk); }
  if (Math.random() < .2) addGen(makeTreasure(pick(L)));
  if (Math.random() < .25) { const t = pick(Object.keys(TOWNS).filter(t => !s.towns[t]?.fallen)); s.merchant = { town: t, day: today }; }
  // enemies: the more you have made, the more often they come
  s.heat = (S.bounty > 0 ? 2 : 0) + Math.min(4, S.stats?.murders || 0) + Object.keys(DONE).filter(fallen).length + Object.values(S.world.westRep || {}).filter(v => v < -20).length;
}
// ---------- doing them ----------
function take(g) { if (g.taken) return; g.taken = 1; set(g.id, 10); if (g.kind === 'letter') give('x_sagaletter'); X.toast?.(`Taken: ${g.name}`, 'quest'); }
function finish(g, line) { g.state = 100; set(g.id, 100); if (g.reward) pay(g.reward); if (g.giver) disp(g.giver, 10); if (line) X.toast?.(line, 'quest'); R.journal(QD[g.id].stages[100]); S.stats.sagaDone = (S.stats.sagaDone || 0) + 1;
  if (g.kind === 'skirmish') SG().control[g.at] = g.won;
  if (g.kind === 'raid' || g.kind === 'retake') { const t = SG().towns[g.town] = SG().towns[g.town] || {}; t.fallen = 0; t.hits = 0; } }
export const ACT = new Map();
function genTick() {
  for (const g of SG().gen) { if (g.state === 100 || st(g.id) !== 10) continue; const at = g.at && spot(g.at);
    if (g.mobs && at) { let a = ACT.get(g.id); if (lapsed(a)) { for (const m of a) if (!m.dead && !m.gone) Gm.removeEnt(m); ACT.delete(g.id); a = null; } if (!a && near(at, g.kind === 'raid' || g.kind === 'retake' ? 60 : 34)) { a = []; for (const [mk, n, name, hpM] of g.mobs) for (let i = 0; i < n; i++) { const q = Gm.safeSpot(at.x + (i - n / 2) * 3 + rnd(3), at.z - 14 - (name ? 4 : 0)), m = Gm.spawnMob(mk, q.x, q.z, {}); if (name) m.name = name; const k = Math.max(1, 1 + (lvl() - (m.lvl || 1)) * .07) * (hpM || 1); m.hp = m.hpMax = Math.round(m.hpMax * k); m.hostilePC = true; m.ai.tgt = G.player; a.push(m); } ACT.set(g.id, a); X.toast?.(g.kind === 'raid' ? `They are here. ${g.name}!` : g.kind === 'rescue' ? 'You can hear voices. There is somebody tied to a tree.' : g.kind === 'bounty' ? `${g.mobs[g.mobs.length - 1][2]} turns round, and smiles at you.` : 'There they are.', 'warn'); X.sfx?.('alarm'); }
      else if (a && a.every(m => m.dead)) { ACT.delete(g.id); if (g.giver) { set(g.id, 20); X.toast?.(QD[g.id].stages[20], 'quest'); } else finish(g, QD[g.id].stages[100]); }
      else if (a && !near(at, 140)) { for (const m of a) if (!m.dead) Gm.removeEnt(m); ACT.delete(g.id); } }
    if (g.kind === 'skirmish' && at && near(at, 34) && !g.chosen) { g.chosen = 'ask'; X.sagaSide?.(g); } else if (g.kind === 'skirmish' && g.chosen === 'ask' && !g.won && at && !near(at, 60)) g.chosen = null;
    if (g.kind === 'treasure' && at && near(at, 10)) { S.gold += g.reward; give(pick(['gem_garnet', 'gem_pearl', 'gem_star', 'r_star', 'p_heal2'])); X.sfx?.('coin'); finish(g, `There is a loose stone, near ${place(g.at)}. Under it there are ${g.reward} coin, and something else.`); }
  }
  // hunters
  const s = SG(); if (s.heat && G.cell?.id === 'vale' && Math.random() < s.heat * .0008 && !Object.keys(TOWNS).some(t => near(spot(t), 60)) && !ACT.has('hunt') && !(G.player.ai?.tgt)) { const p = G.player, a = []; const n = 2 + Math.min(3, s.heat >> 1); for (let i = 0; i < n; i++) { const q = Gm.safeSpot(p.x + Math.sin(i * 2) * 18, p.z + Math.cos(i * 2) * 18), m = Gm.spawnMob(i ? 'bandit' : 'banditbow', q.x, q.z, {}); m.name = pick(['Bounty Hunter', 'Hired Blade', 'Somebody\'s Revenge']); const k = Math.max(1, 1 + (lvl() - 5) * .08); m.hp = m.hpMax = Math.round(m.hpMax * k); m.hostilePC = true; m.ai.tgt = p; a.push(m); } ACT.set('hunt', a); X.toast?.(pick(['Somebody has paid to have you killed, and they have come to do it.', 'There are footsteps behind you on the road. There are too many of them, and they are too quick.', 'You have made some enemies. Here they are.']), 'warn'); }
  { const a = ACT.get('hunt'); if (a && a.every(m => m.dead || m.gone)) { ACT.delete('hunt'); S.stats.huntersBeaten = (S.stats.huntersBeaten || 0) + 1; } }
}
// pick a side in a skirmish
X.sagaSide = g => { const k = card({ title: g.name, cls: 'sm', body: `<p class="say">Two warbands at ${place(g.at)}: ${g.A[1]} and ${g.B[1]}. Both see you. Both want you.</p>`, foot: `<button data-a="a">Fight for ${g.A[1]}</button><button data-a="b">Fight for ${g.B[1]}</button><button data-a="close">Walk away</button>` });
  const go = (me, foe) => { close(); g.won = me[0]; g.mobs = [[foe[3], 4], [foe[3], 1, `${foe[2]} Captain`, 2]]; for (let i = 0; i < 2; i++) { const p = G.player, a = Gm.spawnMob(me[3], p.x + (i ? 2 : -2), p.z + 3, { team: 'summon' }); a.name = me[2]; a.timer = 80; a.hostilePC = false; } };
  bind(k, { a: () => go(g.A, g.B), b: () => go(g.B, g.A) }); open(k, { name: 'skirmish' }); };
// ---------- boards and innkeepers ----------
{ const b0 = X.boardItems; X.boardItems = () => { const base = b0?.() || []; if (!started()) return base; const land = playerLand(); const list = SG().gen.filter(g => g.state !== 100 && (g.land === land || (land === 'vale' && g.kind === 'raid')) && g.kind !== 'treasure').slice(0, 8);
  return [...list.map(g => ({ title: g.name, text: g.text + (g.reward ? ` Pays ${g.reward}.` : ''), state: g.taken || st(g.id) ? (st(g.id) === 20 ? 'Done. Collect.' : 'Taken.') : 'You can tap it, to take it.', take: () => take(g) })), ...base]; }; }
for (const k in NPCS) {
  topic(k, 'Have you heard of any work?', () => started() && tavern(NPCS[k]) && SG().gen.some(g => !g.taken && g.state !== 100 && g.kind !== 'raid'), () => { const g = SG().gen.find(g => !g.taken && g.state !== 100 && g.kind !== 'raid'); return [g.kind === 'treasure' ? `They say that there is something buried near ${place(g.at)}. My uncle used to talk about it. He was always going to go and look.` : `${g.text} I would go myself, but there is nobody to leave the place with. I would be glad to know that somebody had gone.`]; }, () => { const g = SG().gen.find(g => !g.taken && g.state !== 100 && g.kind !== 'raid'); if (g) take(g); });
  topic(k, 'About what you asked', () => started() && SG().gen.some(g => g.giver === k && g.taken && g.state !== 100 && (st(g.id) === 20 || (g.kind === 'fetch' && holds(g)))), () => [pick(['You did it. I had not let myself think that you would. Thank you.', 'I had asked eleven people before you. I did not like to tell you that. Here.', 'Thank you. I am going to go home, and tell them. I do not know what I shall do first.'])],
    () => { const g = SG().gen.find(g => g.giver === k && g.taken && g.state !== 100 && (st(g.id) === 20 || (g.kind === 'fetch' && holds(g)))); if (g.kind === 'fetch') { if (g.item === 'f_fish') R.takeFish(g.n); else R.removeItem(g.item, g.n); } finish(g); });
  topic(k, 'A letter for you', () => started() && has('x_sagaletter') && SG().gen.some(g => g.kind === 'letter' && g.to === k && g.taken && st(g.id) === 10), () => [pick(['Is it for me? Who is it from? ...Oh. Oh, it is from them.', 'It is a letter. It has got my name on it. Nobody has ever written to me before. Thank you.', 'I am not going to read it now. I would like to be by myself when I do. Thank you for bringing it.'])], () => { const g = SG().gen.find(g => g.kind === 'letter' && g.to === k && st(g.id) === 10); R.removeItem('x_sagaletter', 1); set(g.id, 20); });
}
// fallen towns: the people are gone until it is retaken
{ const w0 = X.whereOver; X.whereOver = (n, h) => { const s = S.world?.saga; if (s) for (const [t, v] of Object.entries(s.towns)) if (v.fallen) { const at = homeOf(n.id); const sp_ = spot(t); if (at && sp_ && Math.hypot(at.x - sp_.x, at.z - sp_.z) < 80 && !(S.followers || []).includes(n.id)) return { gone: true }; } return w0?.(n, h) ?? null; }; }
// the merchant: rare things, one town, one day
{ const j0 = X.workList; X.workList = () => [...(j0?.() || []), ...(started() ? SG().gen.filter(g => g.taken && g.state !== 100).map(g => ({ name: g.name, text: QD[g.id].stages[st(g.id)] || g.text })) : [])]; }
// ---------- the travelling merchant: one town, one day, odd goods ----------
const WARES = [['gem_star', 320], ['r_star', 170], ['p_heal2', 45], ['x_humore', 90], ['j_ring_gold', 140], ['sb_elem', 260], ['a_mereboots', 300], ['x_spyglass', 120]];
for (const k in NPCS) topic(k, 'The travelling merchant', () => { const m = SG().merchant; const q = G.cell?.outdoor ? G.player : G.cell?.backTo, t = spot(m?.town || ''); return started() && m && m.day === dayOf() && tavern(NPCS[k]) && q && t && Math.hypot(q.x - t.x, q.z - t.z) < 90; }, ['There is a merchant who came in this morning, with a cart full of odd things. You had better be quick, she goes when it gets dark.'], null,
  () => { const m = SG().merchant; m.ware = m.ware || [0, 1, 2].map(i => WARES[(m.day * 7 + i * 3) % WARES.length]); return [...m.ware.filter(([id]) => ITEMS[id]).map(([id, c]) => ({ t: `${ITEMS[id].name} (${c})`, then: () => { if (S.gold < c) return { lines: ['You have not got enough for that. She is sorry, and she cannot do it for less.'] }; S.gold -= c; give(id); X.sfx?.('coin'); return { lines: ['I hope that you get some use out of it. I never found out where it had come from.'] }; } })), { t: 'Nothing today.', then: () => null }]; });
// ---------- the tick ----------
let tS = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!S.world || !G.player) return; if ((tS -= dt) > 0) return; tS = 1; maybeStart(); if (!started()) return; for (const g of SG().gen) if (!QD[g.id]) defQD(g); newDay(); genTick(); }; }
X.sagaTest = { SG, newDay: () => { SG().last = dayOf() - 1; newDay(); }, genTick, take, finish, makePlea, makeRaid, makeSkirmish, makeTreasure, addGen, ACT, maybeStart };
