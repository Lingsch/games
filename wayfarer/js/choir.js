// Wayfarer: the Choir line, and the twenty-five things that hold it together (Build 10.1). Rod: no binary
// choice should decide your fate, so a quest line is not won or lost at one fork. Under the six quests of the
// Choir and the dead there are twenty-five things that can break. Each has someone or something keeping it,
// and each breaks for its own reason: something you did, someone you handed a thing to, someone whose own life
// made them the weak place, someone who was not there, or time. The people come from the lives system, so the
// culprits are different in every world. Nothing here is shown to the player. What they get is what the town
// gets: lamps out, the dead on the road at night, a guard not at his post, and talk that does not quite say.
// When the line ends, how it ends is made of what broke.
import { G, S, X, on, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { NPCS, npcAlive } from './people.js';
import { MOBS } from './data.js';
import { Q } from './quests.js';
const { st, flag } = Q;

const CS = () => S.world.choir || (S.world.choir = { start: 0, day: 0, broke: {}, rep: {}, seen: {} });
const since = () => CS().start ? dayOf() - CS().start : -1, after = n => since() >= n;
const jailed = k => (S.npc[k]?.jail || 0) > dayOf(), gone = k => !npcAlive(k) || jailed(k);
// An older choice without a recorded walk is still only a promise.
const lampPupil = () => flag('lampsTaught') === 'me' ? 'me'
  : flag('lampsTaught') === 'tam' && S.world.lampLesson?.taught ? 'tam' : null;
const name = k => NPCS[k]?.name || 'someone';
const life = k => X.lifeOf?.(k, false, true) || { ids: [], stand: [] };      // their whole life, including what you have not asked about
const hasM = (k, ids) => ids.find(id => life(k).ids.includes(id));
const heard = (k, id) => !!(S.world.lifeKnown?.[k]?.[id] || (S.npc[k]?.life?.rev?.[id] || 0) >= 2);
const HAL = () => Object.keys(NPCS).filter(k => X.lifeTest?.townOf(NPCS[k]) === 'halwick' && !gone(k) && !life(k).none);
const WATCH = ['ilse', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'corvin'], SHOPS = ['odda', 'fenna', 'hobb', 'mabel', 'pike', 'hetta', 'bram', 'nan', 'tobin'];
const GRIEF = ['5d', '6a', '6l', '2g', '5j', '5k'];
// someone among these, still about and not reported, whose life holds one of these moments
const weak = (keys, ids) => { for (const k of keys) { if (gone(k) || CS().rep[k]) continue; const id = hasM(k, ids); if (id) return { k, id }; } return null; };
const mark = (key, fn) => { const c = CS(); if (!c.seen[key] && fn()) c.seen[key] = dayOf(); return c.seen[key] ? dayOf() - c.seen[key] : -1; };

// id, what it is, the part of the line it belongs to, and a check that returns null while it holds or { who, how } once it has broken.
// `sign` is what the town says afterwards. It is never to name the thing.
export const HOLDS = [
  // ---- the graveyard ----
  { id: 'hymn', name: 'The hymn that closes the crypt', part: 'graves', sign: 'Somebody was humming up at the old graves last night. Only the first half of a tune, over and over.',
    check: () => { if (flag('cryptShut')) return null; if (!npcAlive('ansel') && !flag('hymnKnown')) return { who: 'ansel', how: 'Brother Ansel is dead. He was the only one who knew the hymn that closes the crypt.' };
      if (flag('anselBro') === 'lie' && mark('anselLie', () => true) >= 7) return { who: 'ansel', lie: 1, how: 'You told Brother Ansel his brother was not in the crypt. He went looking, found the grave empty, and understood what you had told him. He went back to the Choir and took the closing hymn with him.' }; return null; } },
  { id: 'digger', name: 'The gravedigger', part: 'graves', sign: 'There is fresh earth up at the graveyard and nobody has been paid to turn it.',
    check: () => gone('wick') ? { who: 'wick', how: 'Wick Tallow is gone. Nobody reburies what the Choir dug up, and it does not stay down by itself.' } : null },
  { id: 'six', name: 'The six that walk', part: 'graves', sign: 'Ned Gravel has started counting the graves in the morning. He counts them twice.',
    check: () => !npcAlive('ned') ? { who: 'ned', how: 'Ned Gravel is dead. Nobody else kept count of which graves were empty.' } : after(8) && st('ned') < 20 ? { how: 'The six that Ned Gravel wanted put down were left walking. They have been joined by others.' }
      : st('ned') >= 20 && flag('nedEnd') !== 'rebury' && flag('nedEnd') !== 'burn' && mark('nedDown', () => true) >= (flag('nedEnd') === 'left' ? 5 : 8) ? { how: 'The six were put down and then left lying where they fell. Nothing was done to keep them there, and they were up again within the week.' } : null },
  { id: 'crypt', name: 'The crypt under the graveyard', part: 'graves', sign: 'People on the north side say they sleep badly. They cannot say why. A sound, some of them think.',
    check: () => { if (after(10) && st('graves') < 50) return { how: 'The Deacon was left to sing. Every night he sang, more came up.' }; if (st('graves') < 50) return null; const shut = flag('cryptShut');
      if (!shut) return mark('deacon', () => true) >= 9 ? { how: 'The Deacon was killed and the crypt under him was left standing open. Nobody closed it, and what he had called went on coming up without him.' } : null;
      if (shut === 'maren') { if (gone('maren')) return { who: 'maren', how: 'Sister Maren closed the crypt with a rite, and the rite lasted as long as she was there to mean it. She is gone.' }; const id = hasM('maren', ['5h', '5n']); if (id && !heard('maren', id) && mark('cryptM', () => true) >= 6) return { who: 'maren', how: 'Sister Maren said the rite of closing over the crypt. She no longer believes what she says, and nobody had asked her. The rite did not hold.' }; } return null; } },
  { id: 'map', name: 'The Choir\'s map', part: 'graves', sign: 'Somebody has been walking the fields with a paper in their hand, stopping at places where there is nothing to stop for.',
    check: () => { const e = flag('gravesEnd'); if (e === 'gilded') return { who: 'thorne', how: 'You sold the Choir\'s map to Aurelian Gharro. It marks every old grave in the Vale, and he has buyers.' };
      if (e === 'temple') { const id = hasM('maren', GRIEF); if (id && after(6) && !heard('maren', id)) return { who: 'maren', how: 'You gave the Choir\'s map to Sister Maren. She did not burn it. She has someone under one of the graves it marks, and she went to look.' }; if (gone('maren')) return { who: 'maren', how: 'Sister Maren had the Choir\'s map, and she is gone. Nobody knows where she kept it.' }; }
      if (e === 'wick') { if (gone('wick')) return { who: 'wick', how: 'Wick Tallow had the Choir\'s map to bury with the next coffin. He is gone, and the map was not in the ground yet.' }; const id = hasM('wick', ['6f']); if (id && !heard('wick', id) && mark('mapW', () => true) >= 5) return { who: 'wick', how: 'You gave the Choir\'s map to Wick Tallow to bury. He owes money to people who do not wait for it. He sold the map to them instead.' }; }
      if (e === 'watch' && gone('ilse')) return { who: 'ilse', how: 'The Warden had the Choir\'s map, and she is gone. It was in her desk. The desk has been emptied.' }; return null; } },
  { id: 'ground', name: 'The rites over the graves', part: 'graves', sign: 'The candles in the temple were lit late on feast day. Only by an hour.',
    check: () => { if (gone('maren')) return { who: 'maren', how: 'Sister Maren is gone. Nobody has said the rites over the old graves since.' }; const id = hasM('maren', ['5h', '5n']); return id && after(9) && !heard('maren', id) ? { who: 'maren', how: 'The rites over the old graves are said by someone who no longer means them. Nobody asked her, so nobody knew.' } : null; } },
  // ---- the Ossuary ----
  { id: 'seal', name: 'The Ossuary seal', part: 'ossuary', sign: 'The Watch is counting who was where on a certain night. They will not say which night.',
    check: () => mark('oss', () => flag('ossOpened')) >= 6 && !flag('bonesEnd') ? { how: 'The seal on the Ossuary was broken and nothing was put in its place. Six nights is a long time for a door like that to stand open.' } : null },
  { id: 'die', name: 'The die that strikes the coin', part: 'ossuary', sign: 'A child found a new coin in the road this morning. It is the wrong colour. Her mother took it off her and will not say where it went.',
    check: () => { const e = flag('bonesEnd'); if (e === 'gilded') return { who: 'thorne', how: 'You sold the die to Aurelian Gharro. It strikes the dead into coin. He did not buy it to keep it idle.' };
      if (e === 'temple') { const id = hasM('maren', GRIEF); if (id && mark('dieT', () => true) >= 4) return { who: 'maren', how: 'You gave the die to Sister Maren to bury. She is missing someone. She struck one coin first, to see.' }; }
      if (e === 'watch') { const id = hasM('ilse', ['6f', '6h', '6g', '6i']); if (id && mark('dieW', () => true) >= 4) return { who: 'ilse', how: 'You gave the die to the Warden to break. She did not break it. She has a need you did not know about.' }; }
      if (e === 'kept' && !CS().north) { if (!R.itemCount('x_die')) return { how: 'You said you would carry the die north yourself. It is no longer in your pack, and you cannot say for certain where it went.' }; if (mark('dieK', () => true) >= 12) return { how: 'You kept the die to carry north, and did not go. Twelve nights is a long time to carry a thing like that. A coin was struck with it, once, and nobody will say by whom.' }; } return null; } },
  { id: 'tithe', name: 'The tithe', part: 'ossuary', sign: 'A cart went north on the Kingsroad after dark, well laden, with its wheels wrapped in sacking.',
    check: () => after(flag('gravesEnd') === 'burned' ? 14 : 18) && st('bones') < 100 ? { how: 'The tithe was paid in full before anyone stopped it. The Gravelord has what he was owed from the Vale.' + (flag('gravesEnd') === 'burned' ? ' The map was burned before anyone in the Vale had read where the bones were going.' : '') } : null },
  { id: 'coin', name: 'Bone coin in the tills', part: 'ossuary', sign: 'Old Mott has been biting coins at the counter. He has not done that in thirty years.',
    check: () => { const w = after(7) && weak(SHOPS, ['6f', '6h']); return w ? { who: w.k, how: `${name(w.k)} has been passing bone coin across the counter, to cover a private need. It is in half the purses in Halwick now.` } : null; } },
  { id: 'mine', name: 'The breach in the old workings', part: 'ossuary', sign: 'The well water tasted of chalk this week. It has cleared, mostly.',
    check: () => after(12) && !S.world.delved?.mines ? { how: 'The old workings broke through into worked bone, and nobody went down to see how far it ran. It ran under the town.' } : null },
  { id: 'key', name: 'The Ossuary key', part: 'ossuary', sign: 'The chandler sold a quantity of wax to somebody who does not make candles.',
    check: () => { const w = after(8) && weak(WATCH, ['6g']); return w ? { who: w.k, how: `${name(w.k)} sold a wax print of the Ossuary key to people outside the walls.` } : null; } },
  // ---- the Lantern road ----
  { id: 'lamps', name: 'The Shrine Road lamps', part: 'lamps', sign: 'The carter from Little Hollin came in at noon. He used to come in at dawn.',
    check: () => after(5) && st('lamps') < 20 ? { how: 'The Shrine Road stayed dark. Nobody relit the lamps, and the dead do not walk a lit road.' } : null },
  { id: 'oil', name: 'The lamp oil', part: 'lamps', sign: 'The lamps on the square burn a little low. It is likely the wicks.',
    check: () => { const w = after(9) && weak(['odda', 'hobb', 'wenlock', 'fenna'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} has been giving short measure on the lamp oil for months. The lamps that matter burn out before dawn.` } : null; } },
  { id: 'bearer', name: 'The last lantern-bearer', part: 'lamps', sign: 'Somebody has moved a lamp post on the Kingsroad. Only by a few paces. It looks tidier.',
    check: () => { if (npcAlive('wenlock')) return null; const t = lampPupil(); if (!t) return { who: 'wenlock', how: 'Old Wenlock died without anyone learning which lamps matter and which are only lamps.' }; if (t === 'tam' && gone('tam')) return { who: 'tam', how: 'Old Wenlock taught the seven lamps to Tam of Little Hollin before he died. Tam is gone too, and nobody else was told.' }; return null; } },
  { id: 'walker', name: 'The woman with the lantern', part: 'lamps', sign: 'In Little Hollin they have started leaving a place laid at table for someone. Nobody will say whose idea it was.',
    check: () => after(11) && st('lamps') < 100 ? { how: 'A woman walks the Shrine Road at night with a lantern, looking for someone. Nobody asked her who. She is still looking, and she snuffs every lamp she passes.' } : null },
  { id: 'post', name: 'The Warden\'s letter', part: 'lamps', sign: 'Dapple has been seen looking up into trees.',
    check: () => after(16) && st('post') < 30 ? { who: 'dapple', how: 'The autumn post sat in a hollow tree. One of the letters was for the Warden. It was a warning, and she never read it.' } : null },
  // ---- the Watch and its gates ----
  { id: 'north', name: 'The North Gate', part: 'watch', sign: 'The armory inventory came out one short. It was put down to a miscount.',
    check: () => after(15) && st('salt1') < 100 && npcAlive('corvin') ? { who: 'corvin', how: 'Master Terrothy was never found out. He left a second gate unguarded, on a night he was paid for.' } : null },
  { id: 'night', name: 'The night gate', part: 'watch', sign: 'The dogs on the west side barked at the gate at two in the morning. Nothing was there when the lamp was brought.',
    check: () => { const w = after(6) && weak(['g1', 'g2', 'g3', 'g4', 'g5', 'g6'], ['6i']); return w ? { who: w.k, how: `${name(w.k)} opens the gate at night, for coin. Not everything that came through it was alive.` } : null; } },
  { id: 'pay', name: 'The Watch\'s pay chest', part: 'watch', sign: 'Two of the Watch were seen mending their own boots.',
    check: () => { const w = after(10) && weak(WATCH, ['6h']); return w ? { who: w.k, how: `${name(w.k)} has been taking from the Watch's pay chest. Three guards went unpaid, and went home to their farms.` } : null; } },
  { id: 'warden', name: 'The Warden', part: 'watch', sign: 'The Watch-house lamp was out by ten. It has never been out by ten.',
    check: () => gone('ilse') ? { who: 'ilse', how: 'The Warden is gone. There is nobody left with the standing to shut all four gates at once.' } : R.dispOf(NPCS.ilse) < 20 ? { who: 'ilse', how: 'The Warden no longer acts on your word. When you came to her at the end, she had you shown out.' } : null },
  { id: 'company', name: 'The Iron Company', part: 'watch', sign: 'The table by the fire at the Wrong Cat has been empty three nights running.',
    check: () => gone('rook') ? { who: 'rook', how: 'Captain Rook is gone, and the Iron Company with him. They were the only trained swords in the Vale that were not on a gate.' } : null },
  { id: 'informer', name: 'Who watches the graveyard', part: 'watch', sign: 'A stranger bought a round at the Cat and asked nothing at all. Everyone remarked on how pleasant that was.',
    check: () => { const w = after(9) && weak(HAL().filter(k => !WATCH.includes(k)), ['6g']); return w ? { who: w.k, how: `${name(w.k)} has been telling people outside the walls which nights the graveyard goes unwatched. It was only talk, they thought.` } : null; } },
  // ---- the town's own will ----
  { id: 'grief', name: 'The Choir\'s offer', part: 'town', sign: 'Someone has been leaving the house at night and coming home with mud on their shoes. Their family has decided not to notice.',
    check: () => { if (!after(12)) return null; for (const k of HAL()) { if (WATCH.includes(k) || k === 'maren' || k === 'ansel') continue; const id = hasM(k, GRIEF); if (id && !heard(k, id)) return { who: k, how: `${name(k)} went to the Choir. They were promised someone back. Nobody here had ever asked them who it was they had lost.` }; } return null; } },
  { id: 'witness', name: 'The one who knew', part: 'town', sign: 'Somebody started to tell the baker something on Tuesday, and then bought a loaf.',
    check: () => { if (!after(10)) return null; const bad = Object.values(CS().broke).map(b => b.who).filter(Boolean); for (const k of HAL()) { const L = life(k); if (L.ids.includes('5m') && L.who && bad.includes(L.who.key) && !heard(k, '5m')) return { who: k, how: `${name(k)} knew about ${name(L.who.key)}, and said nothing, and nobody asked them.` }; } return null; } },
];
const HOLD = Object.fromEntries(HOLDS.map(h => [h.id, h]));
const brokeN = part => Object.keys(CS().broke).filter(id => !part || HOLD[id]?.part === part).length;
// once a day, quietly
function run() { const c = CS(); if (!c.start) { if (st('graves') > 0) c.start = dayOf(); else return; } for (const h of HOLDS) { if (c.broke[h.id]) continue; let r = null; try { r = h.check(); } catch (e) { r = null; } if (r) c.broke[h.id] = { day: dayOf(), who: r.who || null, how: r.how, lie: r.lie || 0 }; }
}
function finishDie(c) {
  if (st('bones') === 100 && !c.end) { if (flag('bonesEnd') === 'kept' && !c.broke.die) { if (st('salt2') >= 100 || /^salt/.test(G.cell?.id || '')) { c.north = dayOf(); finish(); } } else finish(); } }
// The handful of proper ways for it to end. Each needs particular things done and particular people still in place;
// miss one and the line ends as held, scarred or fell, with whatever broke. No more than three holds may have gone.
const PROPER = {
  north: { ok: c => !!c.north && R.itemCount('x_die') > 0, text: 'I carried the die over the pass myself. It was not broken by someone I had to trust and it was not buried under a floor I cannot watch. It is going to the one who is owed, in my own hands, and the Vale behind me is quiet.', sign: 'The North Gate stands open by day now. People stop and look up the road, and then go on with what they were doing.' },
  turned: { ok: () => !!flag('anselLeads') && npcAlive('ansel') && flag('anselBro') === 'truth', text: 'Brother Ansel took off the grey and went to the others who wear it. Most of them joined for one grave, as he did. He told them what was in the crypt and who is paid for it. What is left of the Pale Choir in the Vale has stopped digging, and it stopped because one of its own asked it to.', sign: 'There are grey robes hung on the graveyard fence, a dozen or more. Nobody has come back for them.' },
  sealed: { ok: c => (flag('bonesEnd') === 'broken' || flag('bonesEnd') === 'watch') && !c.broke.die && !!flag('cryptShut') && !c.broke.crypt && st('lamps') === 100 && (lampPupil() === 'me' || (lampPupil() === 'tam' && !gone('tam'))) && !c.broke.night && !gone('wick'), text: 'The die is broken. The crypt is closed with the hymn that was made to close it. The Shrine Road is lit from the west gate to the Hollin bridge, and Old Wenlock is no longer the only one who knows which lamps matter. Every door the Choir opened in the Vale is shut, and there is someone to keep each of them shut.', sign: 'The carter from Little Hollin has gone back to setting out before dawn.' },
  rest: { ok: c => flag('bonesEnd') === 'temple' && !c.broke.die && !c.broke.ground && flag('nedEnd') === 'rebury' && st('ned') === 100 && !c.broke.pay && !c.broke.oil && !gone('maren') && !gone('ned'), text: 'The die is under the temple floor, put there by someone who still means the words she says over it. Ned Gravel\'s six are back in their own graves with their own names. The dead of the Vale were not beaten. They were laid to rest, which is what they were owed in the first place.', sign: 'There were fresh flowers on six of the old graves this morning, and Ned Gravel says he did not put them there.' },
};
// how the line ended: made of what broke
function finish() { const c = CS(), ids = Object.keys(c.broke), n = ids.length, e = flag('bonesEnd'); const kind = n <= 2 ? 'held' : n <= 7 ? 'scarred' : 'fell';
  const proper = n <= 3 ? Object.keys(PROPER).find(k => PROPER[k].ok(c)) : null;
  const head = proper ? PROPER[proper].text + (n ? ' It was not clean. These things went wrong on the way:' : '')
    : kind === 'held' ? (e === 'watch' ? 'The die is broken and the Ossuary is shut. As far as I can tell, it held.' : e === 'temple' ? 'The die is under the temple floor and the dead of the Vale are lying still. As far as I can tell, it held.' : e === 'broken' ? 'The die is in four pieces at the bottom of the river. As far as I can tell, it held.' : 'It is finished, and less went wrong than might have.')
    : kind === 'scarred' ? 'It is finished. Not cleanly. These are the things I know went wrong:' : 'I ended it, and it did not matter. Too much had already given way:';
  c.end = { day: dayOf(), kind, n, ids, proper: proper || null }; R.journal([head, ...ids.slice(0, 8).map(id => c.broke[id].how)].join(' ')); }
// ---------- what the town sees ----------
// talk that does not quite say
{ const r0 = X.rumor; X.rumor = () => { const pe = CS().end?.proper; if (pe && Math.random() < .25) return PROPER[pe].sign; const ids = Object.keys(CS().broke); if (ids.length && Math.random() < Math.min(.6, .2 + ids.length * .04)) return HOLD[ids[(Math.random() * ids.length) | 0]].sign; return r0?.(); }; }
// guards who went home; the Company's empty table
{ const w0 = X.whereOver; X.whereOver = (n, h) => { const b = S.world.choir?.broke; if (b) { if (b.pay && (n.id === 'g5' || n.id === 'g6')) return { gone: true }; if (n.id === 'ansel' && (b.hymn?.lie || (S.world.flags?.anselLeads && !S.world.choir?.end))) return { gone: true }; } return w0?.(n, h) ?? null; }; }
const night = () => { const h = hourOf(); return h >= 21 || h < 4.5; };
let lampDay = 0, deadT = 0;
function tick(dt) {
  if (!G.player || !S.world) return;
  const c = CS();
  if (S.world.vfall?.fall) {
    // A die already carried north can still reach its destination. The
    // automatic closure of the graveyard quest must not start the Choir.
    if (c.start) finishDie(c);
    return;
  }
  if (c.day !== dayOf() || (!c.start && st('graves') > 0)) { c.day = dayOf(); run(); }
  if (!c.start) return;
  finishDie(c);
  const cell = G.cell;
  if (!cell?.outdoor || cell.id !== 'vale') return;
  // lamps that go out, more of them the more of the Lantern road has given way
  const lb = brokeN('lamps'); if (lb && night() && lampDay !== dayOf()) { lampDay = dayOf(); const ls = cell.lamps || []; ls.forEach((q, i) => { if (((i * 7 + dayOf() * 3) % 10) < lb * 2) S.world.lampsOut[q.id] = 1; }); }
  // the dead on the road at night
  const n = brokeN(); deadT -= dt; if (n >= 3 && !c.end?.proper && night() && deadT <= 0 && !G.menu && MOBS.risen) { deadT = 45; const p = G.player, mine = G.ents.filter(e => e.choirDead && !e.dead).length; if (mine < Math.min(6, 1 + Math.floor(n / 3))) { const a = Math.random() * 6.283, x = p.x + Math.sin(a) * 22, z = p.z + Math.cos(a) * 22, e = Gm.spawnMob(n >= 10 && MOBS.skeleton && Math.random() < .4 ? 'skeleton' : 'risen', x, z, {}); e.choirDead = 1; e.hostilePC = true; e.hpMax = Math.round(e.hpMax * (1 + n * .06)); e.hp = e.hpMax; } } }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); }; }
// ---------- telling the Warden ----------
// what you have learned about someone can be taken to the Warden. She acts on it, if she still trusts you, and it stays done.
const TELL = { '6i': 'takes coin to open the gate at night', '6h': 'has a hand in money that is not theirs', '6g': 'sells word to people outside the walls', '5n': 'let a man die' };
// Or you can take it to the person. Once they have told you themselves, you can ask them to stop, or pay what they owe.
const STOP = ['6i', '6h', '6g', '6f'];
const face = e => { const c = CS(), k = e.key; if (c.rep[k] || !NPCS[k]) return []; const id = STOP.find(q => (S.npc[k]?.life?.rev?.[q] || 0) >= 2 && life(k).ids.includes(q)); if (!id) return []; const out = [{ t: 'This has to stop', say: 'x:stop:' + k + ':' + id }]; if (id === '6f') out.push({ t: 'I will pay what you owe (150)', say: 'x:pay:' + k + ':' + id }); return out; };
function faceSay(e, s) { const m = /^x:(stop|pay):([a-z0-9_]+):(\w+)$/.exec(s); if (!m || m[2] !== e.key) return null; const c = CS(), k = e.key, n = e.npc, bump = d => { const q = S.npc[k] = S.npc[k] || {}; q.disp = (q.disp || 0) + d; };
  if (m[1] === 'pay') { if (S.gold < 150) return { lines: ['You have not got it. Do not offer what you have not got.'] }; S.gold -= 150; c.rep[k] = dayOf(); bump(15); X.sinceAdd?.(k, 'paid'); X.sfx?.('coin'); return { lines: ['I cannot take that.', 'I am going to take it. I want you to know that I know what it is.', 'They will not have any hold on me after tonight. Nobody will have to find out what I might have done.'] }; }
  if ((c.tried?.[k] || 0) > dayOf() - 5) return { lines: ['You have said your piece. I heard it.'] };
  if (Math.random() * 100 < 25 + R.sk('speech') * .6 + (R.dispOf(n) - 50) * .8) { c.rep[k] = dayOf(); bump(3); X.sinceAdd?.(k, 'stopped'); R.gain?.('speech', 4); return { lines: ['I know. I have known for a long time.', 'I think I was waiting for somebody to say it to my face. All right. It stops.'] }; }
  (c.tried = c.tried || {})[k] = dayOf(); bump(-10); return { lines: ['You do not know what you are asking. You do not know what it costs to stop.', 'I told you that in confidence. I will not make that mistake again.'] }; }
X.lifeExtraChips = e => { if (e.key !== 'ilse' || gone('ilse')) return face(e); const out = []; for (const k in S.world.lifeKnown || {}) { if (k === 'ilse' || !NPCS[k] || gone(k) || CS().rep[k]) continue; const ids = Object.keys(TELL).filter(id => heard(k, id) && life(k).ids.includes(id)); if (ids.length) out.push({ t: `About ${NPCS[k].name}`, say: 'x:tell:' + k + ':' + ids[0] }); } for (const k in S.npc) { if (out.length >= 3) break; if (k === 'ilse' || !NPCS[k] || gone(k) || CS().rep[k] || out.some(o => o.say.includes(':' + k + ':'))) continue; const id = Object.keys(TELL).find(q => (S.npc[k].life?.rev?.[q] || 0) >= 2 && life(k).ids.includes(q)); if (id) out.push({ t: `About ${NPCS[k].name}`, say: 'x:tell:' + k + ':' + id }); } return [...face(e), ...out].slice(0, 4); };
X.lifeExtraSay = (e, s) => { if (/^x:(stop|pay):/.test(s)) return faceSay(e, s); const m = /^x:tell:([a-z0-9_]+):(\w+)$/.exec(s); if (!m || e.key !== 'ilse') return null; const [, k, id] = m, n = NPCS[k]; if (!n) return null; if (R.dispOf(NPCS.ilse) < 35) return { lines: ['I have no reason to take your word over theirs. Bring me something I can hold.'] };
  CS().rep[k] = dayOf(); (S.npc[k] = S.npc[k] || {}).jail = dayOf() + 30; (S.npc[k].life = S.npc[k].life || { dug: 0, rev: {}, asked: {}, said: [] }).told = dayOf(); X.sinceAdd?.(k, 'jailed'); X.sinceTown?.(X.lifeTest?.townOf(n) || 'halwick', 'neighbourJailed', k); S.npc[k].disp = Math.min(S.npc[k].disp || 0, -25); S.npc.ilse = S.npc.ilse || {}; S.npc.ilse.disp = (S.npc.ilse.disp || 0) + 4;
  return { lines: [`${n.name} ${TELL[id]}. You are sure.`, 'Then it is done. A month in the cell, and we will see what is left of them after.', 'You understand that they will know who told me. So will their family.'] }; };
X.choirTest = { HOLDS, HOLD, CS, run, finish, brokeN, tick, life, PROPER };
