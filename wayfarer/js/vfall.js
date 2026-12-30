// Wayfarer: the Vale's fall (Build 11.4). Rod's plan, 10 December. Four quest lines run through the Vale: the Choir
// and the dead (out by the north pass), Gharro and the Folly (out under the Folly), Harron and the hum (out through
// the tower trap) and Dunmere and the river (out down the river). Finish one and, seven days later, without a word of
// warning, one of the other three goes bad and takes the Vale with it. Which one is random. If a second line is
// finished inside those seven days, the second decides the way out. The fall cannot be prevented. What it is like is
// made of choices: how far you got in the line that goes bad, and how the lines you did finish ended. It ends almost
// every Vale quest, scatters the Vale's people across the four lands (most the way that suits them, some not), kills
// some of them (nobody is kept safe), and sends you out. The Vale stays: a ruin full of things far above your level.
// New games only: a save from before this build never falls.
import { G, S, X, on, dayOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { NPCS, npcAlive } from './people.js';
import { isChild } from './kidtalk.js';      // somebody always got the children out
import { BUILDINGS } from './places.js';
import { landOf, flat } from './world.js';
import { townOf, rolesOf } from './lives.js';
import { SINCE, move } from './since.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
import { enterDungeon } from './seadungeons.js';
import { MOBS } from './data.js';
import { gradeOf, brokeN as lineBroke } from './lines.js';

import { DAYS as REGIONAL_DAYS, resolveRegionalDeadline } from './lands.js';

const { st, flag, setFlag, set, give, has, QD } = Q;
const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const VF = () => S.world.vfall || (S.world.vfall = { ends: [] });
const nm = k => NPCS[k]?.name || 'someone';
const spot = k => G.cells.vale?.spots?.[k];
const done = id => st(id) >= 99;
const EW = () => S.world.east || {};
const DIRS = ['north', 'west', 'south', 'east'];
export const DAYS = 7;
export const LAST = 37;      // Fallback when no completed line has started the seven-day clock.

// ---------- the four lines ----------
// ended: has the line been brought to an end. grade: how it ended, as 'well' | 'scarred' | 'fell'.
export const LINES = {
  choir: { name: 'The Choir and the dead', exit: 'north', ended: () => !!S.world.choir?.end,
    grade: () => { const e = S.world.choir?.end; return !e ? null : e.proper || e.kind === 'held' ? 'well' : e.kind; } },
  // Build 15.8: the other three lines end the way the Choir's does, made of what broke under them (lines.js)
  folly: { name: 'Gharro and the Folly', exit: 'west', ended: () => !!S.world.lines?.folly?.end, grade: () => gradeOf('folly') },
  harron: { name: 'Harron and the hum', exit: 'east', ended: () => !!S.world.lines?.harron?.end, grade: () => gradeOf('harron') },
  river: { name: 'Dunmere and the river', exit: 'south', ended: () => !!S.world.lines?.river?.end, grade: () => gradeOf('river') },
};
const KEYS = Object.keys(LINES);

// ---------- what shapes the fall ----------
// Each is [sev, sentence]. sev below zero means fewer dead and an easier ruin; above zero, more and worse.
// 1. how far you got in the line that goes bad
const PROGRESS = {
  choir: () => { const c = S.world.choir || {}, n = Object.keys(c.broke || {}).length, m = [];
    if (!st('graves')) m.push([1, 'Nobody had gone up to the graveyard to find out what the singing was. Nobody knew until it was in the street.']);
    if (n >= 8) m.push([1, 'Too much of what held the dead down had already given way.']); else if (st('graves') && n <= 2) m.push([-1, 'Most of what kept the dead down was still in place, and it held for the first hour.']);
    if (flag('lampsTaught')) {
      const keeper = flag('lampsTaught') === 'me' ? 'You knew the seven. ' : S.world.lampLesson?.taught ? 'Tam Reed knew the seven. ' : '';
      m.push([-1, `The Shrine Road lamps were lit. ${keeper}The people who ran north ran in the light.`]);
    }
    if (flag('cryptShut')) m.push([-1, 'The crypt under the graveyard had been closed. The Choir had to come up through the Ossuary alone, and that took them most of the night.']);
    if (flag('nedEnd') === 'left') m.push([1, 'The six that Ned Gravel had counted were still lying in the grass, and they were the first up.']);
    if (flag('bonesEnd') === 'gilded') m.push([1, 'Gharro had the Bonewright\'s die and had struck coin with it. Everyone who had been paid in bone woke up already answering.']);
    if (flag('anselOut') && npcAlive('ansel')) m.push([-1, 'Brother Ansel stood on the temple steps and sang the Choir\'s own closing hymn at them until the street was empty of the living.']);
    return m; },
  folly: () => { const m = [];
    if (!st('folly')) m.push([1, 'Nobody had listened to Osric Plumb about the hole under the hill.']);
    if (flag('follyEnd') === 'watch') m.push([-1, 'The Watch had a guard on the hill. She saw the tower lean before anyone else did and rang the alarm.']);
    else if (st('folly') >= 100) m.push([1, 'Gharro had kept building. The weight of his tower was the last thing the hill could carry.']);
    if (flag('cellarEnd') === 'watch') m.push([-1, 'The cellars under the Wrong Cat had been cleared and bricked up, and the ground under the inn held longest.']);
    if (flag('cellarEnd') === 'thorne') m.push([1, 'Gharro\'s people were in the cellars when the floors went, digging where Mags had never let anyone dig.']);
    if (flag('tallyJailed')) m.push([-1, 'With Tally in the cells, the guild dues had stopped going east, and whatever answered at the bottom had less to count with.']);
    if (flag('ledger') === 'sold') m.push([1, 'The dues had kept going east. Whatever was counting under the hill had been paid in full.']);
    if (st('west1') >= 20) m.push([-1, 'You had been down the War Shaft and come back. People remembered which way you had come out, and took it.']);
    if (flag('shoreEnd') === 'osric' && npcAlive('plumb')) m.push([-1, 'Osric Plumb knew which props carried the weight. He stood in the square and told people which streets to run down.']);
    if (flag('shoreEnd') === 'thorne') m.push([1, 'Gharro\'s men had been taking props out where the rent was late. The streets that went first were the poor ones.']);
    m.push(...breaks('folly')); return m; },
  harron: () => { const m = [];
    if (!npcAlive('corwin')) m.push([1, 'Harron Ashlar was dead, and nobody else knew there was a door under his floor.']);
    else if (EW().why === 'hum') m.push([1, 'The hum had had Harron for months. He did not hold the door. He opened it wider.']);
    else if (st('jam') >= 100 && st('notes') >= 100) m.push([-1, 'Harron Ashlar held his door from the inside for as long as a man can hold anything.']);
    if (!st('notes')) m.push([1, 'Harron\'s notes on stone were still in a raider\'s camp, and the working under the tower had nobody minding it.']);
    if (Object.keys(S.world.thread || {}).length >= 2) m.push([-1, 'Harron had seen enough of the long thread to know what was coming. He sent the Hollin carts down the west road the day before.']);
    if (flag('doorEnd') === 'edda' && npcAlive('edda')) m.push([-1, 'Edda Fenwick held the ward from the top of the stair for as long as she could, and that was most of the night.']);
    if (flag('doorEnd') === 'thorne') m.push([1, 'The people Gharro sold the ward-book to were at the tower that night. They were not there to hold anything shut.']);
    m.push(...breaks('harron')); return m; },
  river: () => { const m = [];
    if (!st('bell') && !st('proof')) m.push([1, 'Nobody had believed there was anything in the lake.']);
    if (flag('bellHung')) m.push([-1, 'The Dunmere bell rang from the Temple of the Four at the first of the water, and people climbed.']);
    if (flag('bellSold')) m.push([1, 'The Dunmere bell was in Saltmarrow, ringing for somebody else. Nobody in the Vale heard anything until the water was at the door.']);
    if (flag('watRest') && !flag('watKilled')) m.push([-1, 'At the mill the race ran backwards just before it came. Haskett got his household up the hill because of it.']);
    if (flag('watKilled')) m.push([1, 'Haskett\'s mill went first. Nobody had been listening to the race since Little Wat was put down.']);
    if (st('proof') >= 100) m.push([-1, 'Everybody had seen your picture of the eye in Dunmere. When the lake came up, nobody stood about asking what it was.']);
    if (flag('boatMine') && npcAlive('aldous')) m.push([-1, 'Aldous took the Patience back and forth across the flood eleven times.']);
    if (flag('floodEnd') === 'boat' && npcAlive('aldous') && !flag('boatMine')) m.push([-1, 'Aldous had the Patience tied at the low dock with a lantern in her bow. He took the low houses off their roofs one boatload at a time.']);
    if (flag('floodEnd') === 'thorne') m.push([1, 'Gharro\'s dyke held for an hour and then went all at once, and everything behind it went with it.']);
    if (['aldous', 'harrow', 'haskett', 'gubbins'].filter(k => flag('warned_' + k)).length >= 3) m.push([-1, 'The low houses knew the \'61 mark. They had their things on the top shelf and their boots by the door.']);
    m.push(...breaks('river')); return m; },
};
// what had given way under the line (lines.js), the same way the Choir's broken holds count
function breaks(k) { const n = lineBroke(k); return n >= 8 ? [[1, 'Too much under it had already given way before the night came.']] : n && n <= 2 && S.world.lines?.[k]?.start ? [[-1, 'Most of what held it together was still in place, and it held for the first hour.']] : []; }
// 2. how the lines you had already finished ended (they reach into this one)
const CROSS = {
  choir: g => g === 'well' ? [-1, 'The Choir\'s business had been finished properly. The dead of that night stayed dead.'] : g === 'fell' ? [1, 'What had gone wrong with the Choir had never been put right, and the dead of that night got up again.'] : null,
  folly: g => flag('cellarEnd') === 'thorne' || flag('ledger') === 'sold' ? [1, 'Gharro\'s men went through the houses before the people in them were out.']
    : g === 'well' ? [-1, 'The Watch had been tested once already that year, and knew how to clear a street.'] : null,
  harron: g => g === 'well' ? [-1, 'Harron came back through his door in time to stand in the square with his staff.'] : EW().why === 'hum' ? [1, 'The hum that had Harron reached for the rest of the town as well.'] : null,
  river: g => flag('bellHung') ? [-1, 'The Dunmere bell rang the alarm from the temple, as it rang for the flood of \'61.'] : null,
};

// ---------- what happens to the Vale ----------
export const FALLS = {
  choir: { title: 'The Ossuary opens', dungeon: 'The singing dead',
    text: 'It began a little after midnight, with singing under the north side of Halwick. The Ossuary opened from beneath. The Pale Choir came up through it, and the dead came up with them, out of the graveyard and out of every grave on every farm, and by morning they were in the houses.',
    mobs: ['risen', 'risenshield', 'skeleton', 'skelarcher'], risk: ['wick', 'ned', 'ansel', 'maren', 'wenlock'],
    omens: ['The dogs on the north side will not go past the graveyard wall any more. Not even for meat.', 'Somebody keeps leaving the lych-gate open. Every morning it is open, and every evening Wick shuts it again.'] },
  folly: { title: 'The hill opens', dungeon: 'The counting town',
    text: 'The Folly went first. It leaned, and then it went down into the hill as if the hill had opened its mouth, and the hill did not close again. The ground under Halwick followed it street by street, into old workings nobody alive had known were there. Something at the bottom started to count, loud enough to feel in the teeth.',
    mobs: ['rustwalker', 'listener', 'tallykeeper', 'rustwalker'], risk: ['thorne', 'plumb', 'bryn', 'mags', 'tally', 'edwin', 'odd'],
    omens: ['The well by the Wrong Cat has tasted of iron since the spring.', 'Osric Plumb says he can hear it at night now from the bottom of the town, not only up on the hill.'] },
  harron: { title: 'The door under the tower', dungeon: 'The ash Vale',
    text: 'The light in Harron\'s tower went white, and then the tower was gone and the crag was open. Heat came through it, and ash, and then the things that live in the Cinderlands. The fields burned first. By the second day the mill race ran with fire and the sky over the Vale was the colour of a bruise.',
    mobs: ['magmaling', 'ashhound', 'firespirit', 'firewisp'], risk: ['corwin'],
    omens: ['There is a patch on the east road where the frost will not settle.', 'Harron has had a light in his tower every night this week, and he has stopped coming down for his post.'] },
  river: { title: 'Dunmere comes up', dungeon: 'The drowned Vale',
    text: 'Dunmere rose in one night, without rain. The thing in the lake came up with it, and the water followed it into the Vale: over the mill, over the low fields, into Halwick to the eaves. In the days after, the Thornwild\'s green came up the river behind it and began to grow over everything the water had left standing.',
    mobs: ['drowned', 'drownedcap', 'drownedkeeper', 'drowned'], risk: ['aldous', 'harrow', 'haskett'],
    omens: ['Dunmere is a hand higher than it was, and there has been no rain to speak of.', 'Aldous has stopped putting his nets out on the north-west shore. He will not say why.'] },
};
const EXIT_LATE = {
  north: 'You went north, because it was the road out: through the North Gate and over the pass, and did not stop until the sea.',
  west: 'You went under, because the hill was the only place the fire was not: down the War Shaft by Gharro\'s Folly, with the town burning over your head.',
  south: 'You went south, the way the river goes: down past Dunmere on whatever would float, until the jungle closed over you.',
};
const EXIT = {
  north: 'You went north, the way the Choir line had taken you: through the North Gate and over the pass, and did not stop until the sea.',
  west: 'You went under, the way the Folly had shown you: down the War Shaft, with the town coming apart over your head.',
  east: 'You went east, the way Harron\'s floor had taken you once already: through the door under the tower, into the ash.',
  south: 'You went south, the way the river goes: down past Dunmere on whatever would float, until the jungle closed over you.',
};
const SEV_DEAD = [.06, .12, .2, .3, .42];
const SEV_WORD = ['The Vale is lost, but most of its people got out.', 'The Vale is lost. Many got out. Not all.', 'The Vale is lost, and a good many of its people with it.', 'The Vale is lost, and most of the people you knew there with it.', 'The Vale is lost. Almost nobody got out.'];

// moments for the people who lived through it
Object.assign(SINCE, {
  fall_choir: ['The night the Vale fell', ['I was in Halwick the night the Ossuary opened. I heard the singing under the floor before I heard anything else. I took nothing with me. I came to {land} because it was the road that had nobody dead on it.', 'The dead came into the houses. I saw people I had buried walk past my window. I do not talk about that night with anyone here, and I would rather not talk about it with you.']],
  fall_folly: ['The night the Vale fell', ['The street went down in front of me. Not a crack in it, the whole street, and the houses with it. I could hear something counting at the bottom. I walked until I reached {land}, and I still hear it some nights.', 'Gharro\'s tower went into the hill and then the hill took the town. I was on the right side of the road when it happened. That is the only reason I am here in {land} to tell you.']],
  fall_harron: ['The night the Vale fell', ['The light in Harron\'s tower went white and then there was fire in the fields. I ran with what I had on. The smell of it is still in my clothes, and I have washed them every day since I came to {land}.', 'Things came out of the crag that were made of fire. I saw one walk through a hedge and leave nothing behind it. I came to {land} with nothing, the same as everybody else.']],
  fall_river: ['The night the Vale fell', ['The lake came up without any rain. I woke with the water at the bed. I got out through the roof. I came to {land} on a door that floated, and I have not been near deep water since.', 'Dunmere came into the Vale in one night, and something came with it. I saw its back in the street, going past the houses. I came to {land} because it was the way the water was not going.']],
  fall_lost: ['How I came here', ['I never meant to come to {land}. In the dark I followed the wrong cart, and by the time I knew it we were too far to turn back. I have no people here, and no money to go anywhere else.']],
  fall_with: ['The night the Vale fell', ['I was with you when the Vale went. I keep thinking about who else I could have pulled out of it if I had been somewhere else that night. I know that is no use to either of us.', 'We got out of the Vale together. I have not thanked you for that. I am not sure yet that I am glad of it, and I did not want to thank you before I was.']],
});

// ---------- the clock ----------
const fallOn = () => !!S.world?.fallOn;
const pending = () => { const v = VF(); return v.due && !v.fall; };
const lastDay = () => (VF().start ?? 1) + LAST - 1; // Day one counts. A recorded due date still takes precedence.
const late = () => { const v = VF(); return !v.fall && !v.due && dayOf() >= lastDay() - DAYS; };      // the tower's last week, with nothing else under way
function checkEnds() { const v = VF();
  for (const k of KEYS) { if (v.ends.some(e => e.line === k) || !LINES[k].ended()) continue;
    if (v.fall) { v.ends.push({ line: k, day: dayOf(), after: 1 }); continue; }
    v.ends.push({ line: k, day: dayOf(), grade: LINES[k].grade() });
    if (!v.due) { v.due = dayOf() + DAYS; v.seed = hashS(String(S.seed || 1) + k + dayOf()); } } }
// the line that goes bad: one of the others, not yet ended, chosen once (and again only if it gets ended in time)
function doomed() { const v = VF(); if (!v.ends.length) return v.doom = 'harron';      // nothing finished: it is the tower
  const ended = new Set(v.ends.map(e => e.line)); let pool = KEYS.filter(k => !ended.has(k));
  if (!pool.length) pool = KEYS.filter(k => k !== v.ends[v.ends.length - 1].line);
  if (v.doom && pool.includes(v.doom)) return v.doom; v.doom = pool[(v.seed || 1) % pool.length]; return v.doom; }
// nothing finished when the tower went: out by whichever road you knew best, the pass north if none
const FAR = { choir: () => st('graves'), folly: () => Math.max(st('folly'), st('cellars'), st('ledger'), st('shore')), river: () => Math.max(st('bell'), st('race'), st('proof'), st('flood')) };
const exitLine = () => { const e = VF().ends.filter(x => !x.after); if (e.length) return e[e.length - 1].line;
  let b = 'choir', bv = 0; for (const k in FAR) { const n = FAR[k]() || 0; if (n > bv) { bv = n; b = k; } } return b; };

// ---------- who goes where ----------
const valeHome = n => { const w = n.work; if (w && w.x != null && w.cell === 'vale') return landOf(w.x, w.z); const b = n.home && BUILDINGS[n.home]; return b ? landOf(b.x, b.z) : 'vale'; };
export const valeFolk = () => Object.keys(NPCS).filter(k => { const n = NPCS[k]; return n && ['halwick', 'hollin'].includes(townOf(n)) && valeHome(n) === 'vale' && !n.hire && !n.when; });
function suits(n) { const r = rolesOf(n), t = `${n.name} ${n.title || ''}`;
  if (/\b(Fish|Net|Mill|Boat|Ferry|Miller|Baker|Bargee)/i.test(t)) return 'south';
  if (/\b(Smith|Mason|Miner|Digger|Quarr|Builder|Carter|Tinker)/i.test(t)) return 'west';
  if (r.includes('oath') || r.includes('trade') || /\b(Clerk|Banker|Registrar|Merchant)/i.test(t)) return 'north';
  if (r.includes('vow')) return 'south';
  if (/\b(Hermit|Wizard|Mage|Scholar|Alchemist)/i.test(t)) return 'east';
  return DIRS[hashS(n.id + 'suit') % 4]; }

// ---------- the fall itself ----------
function shape(line) { const v = VF(), mods = [];
  for (const [s, t] of PROGRESS[line]()) mods.push({ s, t, from: line });
  for (const e of v.ends) { if (e.after || e.line === line) continue; const c = CROSS[e.line](e.grade); if (c) mods.push({ s: c[0], t: c[1], from: e.line }); }
  const sev = Math.max(0, Math.min(4, 2 + mods.reduce((a, m) => a + m.s, 0))); return { mods, sev }; }

function scatter(line, sev, seed) { const F = FALLS[line], rate = SEV_DEAD[sev], out = { dead: [], moved: {}, lost: [] }, fol = new Set(S.followers || []);
  const saved = new Set(); if (line === 'choir' && flag('anselOut')) saved.add('ansel'); if (line === 'river' && flag('boatMine')) saved.add('aldous'); if (line === 'harron' && EW().why !== 'hum' && st('jam') >= 100) saved.add('corwin');
  for (const k of valeFolk()) { if (!npcAlive(k) || fol.has(k) || S.world.moved?.[k]) continue; const n = NPCS[k], h = hashS(k + seed);
    const risk = F.risk.includes(k) && !saved.has(k) ? 2.2 : 1;
    if (!isChild(n) && (h % 1000) / 1000 < Math.min(.9, rate * risk)) { const s = S.npc[k] = S.npc[k] || {}; s.dead = true; s.fellDay = dayOf(); out.dead.push(k); continue; }
    let to = suits(n); if ((h >>> 10) % 100 < 18) { to = DIRS[(DIRS.indexOf(to) + 1 + (h >>> 17) % 3) % 4]; out.lost.push(k); }
    if (move(k, to)) { const l = S.world.since?.[k]; if (l) { const i = l.findIndex(m => m.id === 'moved'); if (i >= 0) l.splice(i, 1); }
      X.sinceAdd?.(k, out.lost.includes(k) ? 'fall_lost' : 'fall_' + line); if (out.lost.includes(k)) X.sinceAdd?.(k, 'fall_' + line); out.moved[k] = to; } }
  // survivors hear of the dead: kin first, otherwise one neighbour
  const sur = k => { const p = nm(k).split(' '); return p.length > 1 ? p[p.length - 1] : ''; };
  for (const k in out.moved) { const kin = out.dead.find(d => sur(d) && sur(d) === sur(k)); if (kin) X.sinceAdd?.(k, 'kin', kin); else if (out.dead.length) X.sinceAdd?.(k, 'death', out.dead[hashS(k + 'heard') % out.dead.length]); }
  for (const k of fol) { X.sinceAdd?.(k, 'fall_with'); }
  return out; }

const KEEP = new Set(['salt1', 'west1', 'east1', 'south1', 'thread', 'first', 'boy', 'boars', 'charms', 'sap', 'queen', 'whisper']);
const VALEQ = ['shore', 'door', 'flood', 'graves', 'lamps', 'turnips', 'jam', 'notes', 'wolves', 'ledger', 'charm', 'loaf', 'boy', 'bones', 'post', 'folly', 'cellars', 'buns', 'pip', 'dare', 'redeye', 'ned', 'honey', 'rumours', 'snares', 'sap', 'queen', 'proof', 'portrait', 'stariron', 'marbles', 'bell', 'race', 'boars', 'charms', 'whisper', 'venom', 'giltcamp'];
function endQuests() { const n = { lost: 0 };
  for (const id of VALEQ) { if (KEEP.has(id) || !QD[id]) continue; const q = S.quests[id]; if (q && q.st >= 99) continue;
    if (q && q.st > 0) { q.st = 99; q.fall = 'The Vale fell before this was finished.'; n.lost++; } else S.quests[id] = { st: 99, fall: 'x', hide: 1 }; }
  return n.lost; }

function story({ line, mods, sev, dead }) { const F = FALLS[line];
  return [F.text, ...mods, SEV_WORD[sev], dead.length ? `Among the dead: ${dead.slice(0, 6).map(nm).join(', ')}${dead.length > 6 ? `, and ${dead.length - 6} more` : ''}.` : 'Nobody you knew by name was among the dead.'].join(' '); }

function fall() { const v = VF(), line = doomed(), ex = exitLine(), exit = LINES[ex].exit, f = shape(line), seed = String(v.seed || 1);
  const sc = scatter(line, f.sev, seed), lost = endQuests();
  v.fall = { day: dayOf(), line, exit, exitLine: ex, sev: f.sev, mods: f.mods.map(m => m.t), tags: f.mods.map(m => m.from + (m.s < 0 ? '-' : '+')), dead: sc.dead, moved: sc.moved, wrong: sc.lost, lostQuests: lost };
  v.regionalDue = v.fall.day + REGIONAL_DAYS;
  setFlag('valeFell', line);
  for (const e of G.ents.slice()) if (e.t === 'npc' && e.key && (sc.dead.includes(e.key) || sc.moved[e.key])) Gm.removeEnt(e);
  const inVale = X.playerLand?.() === 'vale', text = story(v.fall), ends = v.ends.some(e => !e.after), EX = ends ? EXIT : EXIT_LATE;
  v.fall.late = ends ? 0 : 1;
  if (inVale) v.fall.escapePending = true;
  R.journal(`${FALLS[line].title}. ${text}${inVale ? ' ' + EX[exit] : ''}`);
  showFall(v.fall);
  R.save();
  return v.fall; }

// Restore only the decision after loading or dismissing the panel. Deaths,
// refugee destinations, failed quests and the journal entry are already final.
function showFall(record) {
  const { line, exit, escapePending: inVale } = record, EX = record.late ? EXIT_LATE : EXIT, text = story(record);
  const k = card({ title: FALLS[line].title, cls: 'sm', noX: true, body: `<p class="say">${text}</p>${inVale ? `<p class="say">${EX[exit]}</p>` : `<p class="say">Word reaches you from the Vale. You were not there.</p>`}`, foot: `<button data-a="go">${inVale ? 'Go' : 'Go on'}</button>` });
  bind(k, { go: () => {
    if (G.menu !== 'vfall' || VF().fall !== record || (inVale && !record.escapePending)) return;
    close();
    if (inVale) {
      delete record.escapePending; // arrival autosaves must not offer the trip again
      leave(exit);
    }
  } });
  open(k, { name: 'vfall' }); X.sfx?.('quest');
}

// ---------- sending you out ----------
function leave(exit) { const p = G.player; if (!p) return;
  // enterCell saves the arrival immediately, including the objective.
  const entry = { north: 'salt2', west: 'west1', east: 'east2', south: 'south1' }[exit];
  if (st(entry) < 99) S.track = entry;
  else {
    // The player may have visited this region and returned to the Vale.
    // Keep their active branch or resume the next open regional quest.
    const prefix = exit === 'north' ? 'salt' : exit;
    const active = id => QD[id] && st(id) > 0 && st(id) < 99;
    const local = id => active(id) && id.startsWith(prefix) && /^\d+$/.test(id.slice(prefix.length)) && id !== 'east1' && id !== 'salt1';
    if (!local(S.track)) S.track = Object.keys(S.quests).find(local) || (active(S.track) || S.track === 'none' ? S.track : null);
  }
  if (exit === 'north') { setFlag('northOpen'); if (st('salt1') > 0 && st('salt1') < 100) set('salt1', 100); if (!st('salt2')) set('salt2', 10); const q = spot('saltquay') || { x: 6, z: -1050 };
    Gm.passTime?.(30, false, true); Gm.enterCell('vale', { x: q.x + 3, z: q.z + 8, yaw: Math.PI }); X.toast?.('Two days over the pass, and the sea below you.', 'quest'); }
  else if (exit === 'west') { setFlag('shaftOk'); if (!st('west1')) set('west1', 10); const h = spot('follyhatch'); if (h) enterDungeon('warshaft', { x: h.x, z: h.z, yaw: 0 }); }
  else if (exit === 'east') { if (st('east1') < 100) set('east1', 100); if (!st('east2')) set('east2', 10); const f = flat('ashcircle'); if (f) Gm.enterCell('vale', { x: f.x, z: f.z + 2, yaw: 0 }); X.toast?.('Light, a falling feeling, and then heat.', 'warn'); }
  else if (exit === 'south') { if (!S.look?.female && !has('c_veil')) give('c_veil'); X.riverDown?.(); }
}

// ---------- the ruined Vale (first pass: the full ruin is the next build) ----------
let spawnT = 0;
function ruin(dt) { const v = VF(); if (!v.fall || v.closed || G.cell?.id !== 'vale' || X.playerLand?.() !== 'vale' || G.menu) return; spawnT -= dt; if (spawnT > 0) return; spawnT = 3;
  const p = G.player; if (!p || p.dead) return; const F = FALLS[v.fall.line], mine = G.ents.filter(e => e.ruin && !e.ruinBoss && !e.dead && !e.gone);
  for (const e of mine) if (Math.hypot(e.x - p.x, e.z - p.z) > 120) Gm.removeEnt(e);
  const ease = X.sagaEase?.() || v.fall.line === 'you'; if (mine.length >= (ease ? 1 : S.world.vfall.bossDown ? 2 : 3) + Math.ceil(v.fall.sev / 2) * (S.world.vfall.bossDown ? 1 : 2)) return; const a = Math.random() * Math.PI * 2, r = 26 + Math.random() * 18, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
  if (landOf(x, z) !== 'vale' || X.ruinSafe?.(x, z) || X.ruinSafe?.(p.x, p.z)) return; const mk = F.mobs[Math.floor(Math.random() * F.mobs.length)], d = MOBS[mk]; if (!d) return;
  const L = ease ? (S.lvl || 1) + 2 : Math.max(30, (S.lvl || 1) + 14), kx = L / Math.max(1, d.lvl), e = Gm.spawnMob(mk, x, z, { r: 30 });
  e.ruin = 1; e.lvl = L; e.def = { ...d, dmg: Math.round((d.dmg || 8) * Math.min(6, 1 + kx * .35)), loot: [['gold', .8, 40]] }; e.hp = e.hpMax = Math.round(d.hp * Math.min(12, 1 + kx * .6)); e.name = d.n + ' of the ruin'; }

// ---------- Build 15.6: the main thread through the Vale (Rod: make the story propel you to a new area) ----------
// After the first night, the Vale's four troubles are named in one quest with a marker to the nearest one not yet
// taken up. It follows you through seeing one to its end (no clock is ever shown) and closes when the Vale falls.
const LEADQ = [['graves', () => spot('graveyard'), ['graves']], ['folly', () => flat('folly') || spot('folly'), ['folly', 'cellars', 'ledger', 'shore']],
  ['jam', () => spot('temple') || (BUILDINGS.temple && { x: BUILDINGS.temple.x, z: BUILDINGS.temple.z + 6 }), ['jam', 'notes', 'door', 'east1']], ['bell', () => spot('dock'), ['bell', 'race', 'proof', 'flood']]];
const anyLine = () => LEADQ.some(([, , ids]) => ids.some(id => st(id) > 0)) || !!S.world.choir?.end;
QD.vtrouble = { name: "The Vale's Troubles", mark: s => { if (s !== 10 && s !== 20) return null; const p = G.player; let b = null, bd = 1e9;
    for (const [, f, ids] of LEADQ) { if (ids.some(id => st(id) > 0)) continue; const m = f(); if (!m || !p) continue; const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd) { bd = d; b = m; } } return s === 10 ? b : null; },
  stages: { 10: 'Four things in the Vale need looking into. Wick hears singing at the old graves after dark. Gharro\'s builder will not come down from the tower on the hill. Sister Maren has a jar for the hermit in the tower, and people say the hermit\'s floor hums. Widow Harrow says there is a drowned chapel under Dunmere. Any of them could be the one that matters.',
    20: 'I have taken up one of the Vale\'s troubles. The others are still out there, and none of them is going to wait for me.',
    30: 'I saw one of the Vale\'s troubles through to its end. The Vale ought to be quieter for it. It is not.',
    100: () => { const f = VF().fall; return f?.line === 'you' ? 'There are no troubles left in the Vale. There is nobody left there to have them.' : f ? `The Vale is gone: ${FALLS[f.line].title.toLowerCase()}. I got out, and there is no going back to the Vale as it was.` : 'The Vale is gone.'; } } };
let tV = 0;
function thread(dt) { if ((tV -= dt) > 0 || !S.world) return; tV = 1.5; const v = VF(), s = st('vtrouble');
  if (v.fall) { if (s && s < 100) set('vtrouble', 100); return; }
  if (!s) { if (st('first') >= 100) { set('vtrouble', anyLine() ? 20 : 10); if (!S.track || S.track === 'first') S.track = 'vtrouble'; } return; }
  if (s === 10 && anyLine()) set('vtrouble', 20);
  if (s < 30 && v.ends?.length) set('vtrouble', 30); }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { thread(dt); } catch (e) {} }; }

// ---------- ticking ----------
function tick(dt) {
  if (!S.world || !fallOn()) return;
  const v = VF();
  if (v.fall) {
    if (v.fall.escapePending) {
      if (!G.menu && !G.player?.dead) showFall(v.fall);
      return;
    }
    // Old saves already record the day the player actually experienced the fall.
    v.regionalDue ??= v.fall.day + REGIONAL_DAYS;
    if (v.regionalWaveDay == null && dayOf() >= v.regionalDue) { resolveRegionalDeadline(v); R.save(); }
    return ruin(dt);
  }
  v.start ??= 1; // The starting calendar day is day one.
  checkEnds();
  const last = lastDay(); if (!v.due && dayOf() >= last) { v.due = last; v.seed = hashS(String(S.seed || 1) + 'tower' + last); }
  if (!v.due || dayOf() < v.due || G.menu || G.player?.dead) return;
  const land = X.playerLand?.(); if (land === 'vale' && G.cell?.id !== 'vale') return;      // in a Vale house or dungeon: it waits for you to come out
  fall(); }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); }; }
// the town's talk: a hint while it is coming, so faint it reads as weather; word of it everywhere afterwards
{ const r0 = X.rumor; X.rumor = () => { const v = S.world?.vfall;
  if (fallOn() && v && (pending() || late()) && X.playerLand?.() === 'vale' && Math.random() < .12) { const o = FALLS[pending() ? doomed() : 'harron'].omens; return o[hashS(String(dayOf())) % o.length]; }
  if (v?.fall && Math.random() < .3) return X.playerLand?.() === 'vale' ? null : `People are still coming in from the Vale, with what they could carry. ${FALLS[v.fall.line].title}, they say, and nobody wants to say more than that.`;
  return r0?.(); }; }

export const tools = { VF, suits, endQuests };      // the fifth one (quiet.js) uses them too
// for tests and the dev panel
X.vfall = { state: () => S.world.vfall || null, on: () => fallOn(), lines: () => KEYS.map(k => ({ k, ended: LINES[k].ended(), grade: LINES[k].grade() })),
  doomed: () => (VF().due ? doomed() : null), shape: k => shape(k), suits: k => suits(NPCS[k]), folk: () => valeFolk(), now: () => { if (!VF().due) return null; VF().due = dayOf(); tick(0); return VF().fall || null; } };
