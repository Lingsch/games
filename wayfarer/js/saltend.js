// Wayfarer: the Saltmarrow story, Act 3, the dark path and the endings.
//   salt12 The Admiral's Bargain: Orvane offers to spare Saltmarrow if the north road is opened for his march south.
//          Talk her out of it (allies or Speech), take her command (if you defied her and Prentice stands with you),
//          or walk out, and she sails with the dead.
//   salt13 The Sea Battle: your warship and whoever you won over, against the ghost fleet off Mourne.
//   salt14 The Landing: the beach under the fortress, and the keep's door (Terrothy's key, or the Iron Company's ram).
//   salt15 The Keep of Mourne: the Gravelord.            salt16 After the Tide: what you are, and what Saltmarrow is.
// The dark path: on a night after the siege the Voice in the Water at the end of the middle pier offers you his
// crown. Go to Mourne, bring him the Admiral's sword, and at the throne choose: kneel (his heir: Saltmarrow becomes
// the Necropolis of Salt, and yours) or strike (his betrayer: his power, and a city that fears you).
// If you go west through the Folly and stay away thirty days, the Gravelord takes Saltmarrow without you.
import { G, S, X, on, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
import { dungeon, enterDungeon } from './seadungeons.js';
import { PH } from './places.js';
import { SALT } from './saltplaces.js';
import { put, standing } from './propart.js';
import { allies } from './saltwar.js';
import { ghosts, spawnGhost, bringAllies, dropAllies, MOURNE } from './saltfleet.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const ADM = () => S.world.adm || (S.world.adm = { path: null, rep: 0 });
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const title = () => S.world.saltTitle;

QD.salt12 = { name: "The Admiral's Bargain", mark: s => s === 10 ? { x: 0, z: -1030 } : null, stages: {
  10: 'The Admiral has had a message from Mourne. She wants to talk.',
  100: () => ({ ally: 'The Admiral tore up the Gravelord\'s terms. She sails with me, and she does not like it.', you: 'I took the Admiral\'s command. Saltmarrow\'s fleet is mine now.', villain: 'The Admiral took the Gravelord\'s terms. Her fleet sails with the dead.' })[ADM().final] || '' } };
QD.salt13 = { name: 'The Sea Battle', mark: s => s === 10 ? MOURNE : null, stages: { 10: () => `Take ${S.world.shipName || 'my ship'} out to the Isle of Mourne and break the ghost fleet. ${allies() >= 3 ? 'I will not be alone.' : 'I may be very nearly alone.'}`, 100: 'The ghost fleet is broken.' } };
QD.salt14 = { name: 'The Landing', mark: s => s === 10 ? spot('mournelanding') : null, stages: { 10: 'The landing on the south shore of Mourne, then up to the fortress. The keep door wants a key, or a very heavy door-knocker.', 100: 'The keep of Mourne is open.' } };
QD.salt15 = { name: 'The Keep of Mourne', mark: () => null, stages: { 10: () => `${'Orvane, the Gravelord'} is inside.`, 100: 'The Gravelord is ended.' } };
QD.salt16 = { name: 'After the Tide', mark: s => s === 10 ? { x: 0, z: -1030 } : null, stages: { 10: 'Saltmarrow will want to know.', 100: () => `It is over. ${title() ? 'They call me ' + title() + ' now.' : ''}` } };
QD.dark1 = { name: "The Gravelord's Offer", mark: s => s === 10 ? spot('mournelanding') : null, stages: { 10: 'The Voice in the Water offers me the bone crown. Mourne, then, and the keep, and him.', 20: 'He wants the Admiral\'s sword. With the Admiral\'s hand still on it, preferably.', 30: 'I have the Admiral\'s sword. Back to Mourne.', 100: () => S.world.darkEnd === 'heir' ? 'I knelt. The crown is mine, and so is the Necropolis of Salt.' : 'I struck. His power is mine now. Saltmarrow lives, and is afraid of me.' } };

// ---------- 12: the bargain ----------
X.saltAct3 = () => set('salt12', 10);
topic('admiral', 'You wanted to talk', () => st('salt12') === 10, ['A drowned man walked into my hall at dawn and spoke with Orvane\'s voice. His terms: Saltmarrow is spared. Every ship, every soul. In return we open the north road and let his march go south. Through your Vale.', 'I am inclined to take it. I am responsible for this city. Your Vale is not my city.'], null,
  () => { const o = []; if (allies() >= 4 || R.sk('speech') >= 50) o.push({ t: allies() >= 4 ? `We have ${allies()} allies. We can win. Tear it up.` : 'He breaks every bargain he makes. You know it. Tear it up.', then: () => { ADM().final = 'ally'; set('salt12', 100); set('salt13', 10); return { lines: ['...', 'Fine. Fine! Burn the terms. We sail together, and if we lose I will haunt you personally.'] }; } });
    if (ADM().path === 'defy' && flag('prenticeOurs')) o.push({ t: 'No. And you are relieved of command.', then: () => { close(); duel(); return null; } });
    o.push({ t: 'I will not open the road. Do what you like.', then: () => { ADM().final = 'villain'; setFlag('navyLost'); set('salt12', 100); set('salt13', 10); R.journal('The Admiral took the Gravelord\'s terms. When this is done, she answers for it.'); return { lines: ['Then I will do what I like. Get out of my Admiralty. Next time we meet, it will be across water.'] }; } }); return o; });
function duel() { const a = G.ents.find(e => e.key === 'admiral'); if (!a) return; Gm.bark(a, 'Relieved? By you? Prentice, arrest — Prentice?'); a.hostilePC = true; a.ai.tgt = G.player; a.duel = true; const pr = G.ents.find(e => e.key === 'prentice'); if (pr) Gm.bark(pr, 'No, ma\'am. Not this time.'); }
on('npcdead', k => { if (k === 'admiral') { if (!has('w_stroud')) give('w_stroud'); if (st('salt12') === 10) { ADM().final = 'you'; set('salt12', 100); set('salt13', 10); } if (st('dark1') === 20) set('dark1', 30); } });
let duelWatch = 0;
function duelTick(dt) { const a = G.ents.find(e => e.key === 'admiral' && e.duel && !e.dead); if (!a) return; if (a.hp < a.hpMax * .2) { a.duel = false; a.hostilePC = false; a.ai.tgt = null; Gm.bark(a, 'Enough. Enough. Take it, then. Take the whole sinking city.'); ADM().final = 'you'; S.world.saltTitle = 'Admiral of the Salt'; give('w_stroud'); set('salt12', 100); set('salt13', 10); R.journal('I took the Admiral\'s command, at sword\'s point. The marines did not lift a hand for her.'); } }
// ---------- 13: the sea battle ----------
let battle = null;
function battleTick(dt) {
  const p = G.player, b = S.world.boat; if (st('salt13') !== 10 || !p.boat || G.cell?.boat?.key !== 'ship') return; const d = Math.hypot(b.x - MOURNE.x, b.z - MOURNE.z);
  if (!battle && d < 260) { battle = { t: 0 }; bringAllies(); const n = Math.max(3, 8 - allies()); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / Math.max(1, n - 1)) * Math.PI, x = MOURNE.x + Math.sin(a) * 150, z = MOURNE.z + 120 + Math.cos(a) * 40; spawnGhost(x, z, { name: 'A Ghost Ship' }); }
    if (ADM().final === 'villain') spawnGhost(MOURNE.x + 30, MOURNE.z + 160, { name: "The Admiral's Flagship", flagship: 1, hp: 240, hull: 0x2a3a5a, sail: 0xe8e8e8, flag: 0x1a1a22 });
    X.toast?.('Sails in the fog. Black ones. Lots of them.', 'warn'); X.sfx?.('alarm'); }
  if (battle) { battle.t += dt; if (battle.t > 5 && !ghosts.some(g => !g.sunk)) { battle = null; dropAllies(); set('salt13', 100); set('salt14', 10); X.toast?.('The last ghost ship goes down. The way to Mourne is open.', 'quest'); R.journal('We broke the ghost fleet off Mourne.'); } }
}
// ---------- 14: the landing, and the keep door ----------
X.mourneKeep = () => {
  const s = spot('mourne'), back = { x: s.x, z: s.z - 22, yaw: 0 };
  if (st('dark1') === 10 || st('dark1') === 30) return enterDungeon('mournkeep', back);
  if (st('salt14') !== 10 && st('salt15') !== 10) { X.toast?.('The door is cold enough to burn. It does not open for the living. Not yet.'); return true; }
  if (st('salt14') === 10) { if (!has('k_mourne') && !flag('allyCompany')) { X.toast?.('Locked, and the lock is a skull with its mouth shut. Terrothy carried a key. Or you could find something heavy.', 'warn'); return true; }
    X.toast?.(has('k_mourne') ? 'The sea gate key turns. The skull opens its mouth.' : 'The Iron Company bring up a ram, and the door changes its mind.', 'quest'); set('salt14', 100); set('salt15', 10); }
  return enterDungeon('mournkeep', back); };
{ const b0 = X.buildCell; X.buildCell = id => id !== 'mournkeep' ? b0?.(id) : dungeon('mournkeep', 'The Keep of Mourne', [
  '#############',
  '#....###....#',
  '#.O..#G#..O.#',
  '#....#.#....#',
  '##.###.###.##',
  '#b....s....b#',
  '#.##.###.##.#',
  '#.#s.....s#.#',
  '#.##.#.#.##.#',
  '#....#E#....#',
  '#############'], 'dead', (() => { const s = spot('mourne'); return { x: s.x, z: s.z - 22, yaw: 0 }; })(), (c, ch, x, z, { gb }) => {
    if (ch === 'G') { if (!put(gb, 'mk_throne', { p: [x, 0, z - .7] })) { gb.box(3.4, 1, 2, { p: [x, .5, z - 1], col: [0x2a2a36, 0x5a5a6a] }); gb.box(2.4, 3.6, .5, { p: [x, 2.2, z - 1.8], col: [0x1a1a22, 0x3a3a46] }); for (let k = 0; k < 4; k++) gb.ico(.3, 0, { p: [x - 1.5 + k, 3.9, z - 1.8], col: 0x7affc8, glow: 1 }); } c.col.add({ x, z: z - 1, hw: 1.7, hd: 1, yaw: 0 }); c.fires.push({ x, y: 3, z: z - 1, c: [.5, 1, .8] });
      if (X.darkMode?.()) c.objs.push({ kind: 'touch', id: 'throne', x, y: 0, z: z + 1.4, r: 2.6, name: 'Orvane, the Gravelord', verb: 'Speak', act: () => X.throne?.() }); else c.mobs.push({ mob: 'gravelord', x, z: z + 1 }); }
    if (ch === 'b') c.mobs.push({ mob: 'bonegiant', x, z });
    if (ch === 's') c.mobs.push({ mob: 'siren', x, z }, { mob: 'ghostcrew', x: x + 1.4, z });
    if (ch === 'O') PH.container('chest', 'chestGood', x, z, 0, { cell: c, y: 0, name: 'A Drowned Hoard', items: [['gold', 150], ['gem_pearl', 2], ['gem_star', 1]] }); }); }
// ---------- 15: the Gravelord ----------
on('kill', e => { if (e.mk !== 'gravelord' || e.warLord) return; setFlag('gravelordDead'); if (st('salt15') === 10) { set('salt15', 100); set('salt16', 10); } X.toast?.('The Gravelord comes apart like wet paper. Somewhere out at sea, every drowned thing lies down at once.', 'quest'); R.journal('I ended Orvane, the Gravelord, in his own keep.'); if (!has('x_bonecrown')) give('x_bonecrown'); });
// ---------- 16: after the tide ----------
const EPI = () => { const f = ADM().final; return f === 'you' ? ['prentice', 'You did it. Admiral. I mean: you did it, Admiral. Saltmarrow is yours, and it is still here.'] : f === 'villain' ? ['prentice', 'The Admiral\'s ships came back without her. The marines say she went down with her flagship. The marines say it like they are glad.'] : ['admiral', 'It is over. I did not think I would say that. You have a house by the harbour if you want it, a title if you will wear it, and my word, which is worth more than either.']; };
for (const k of ['admiral', 'prentice']) topic(k, 'It is over', () => st('salt16') === 10 && EPI()[0] === k, () => [EPI()[1]], () => { set('salt16', 100); const f = ADM().final; S.world.saltTitle = S.world.saltTitle || (f === 'you' ? 'Admiral of the Salt' : 'the Salt-Warden'); pay(800); setFlag('ownSaltHouse'); S.world.unlocked.d_shome = 1; give('w_tidebreaker'); X.toast?.(`Title: ${S.world.saltTitle}`, 'skill'); R.journal(`Saltmarrow gave me a house by the harbour and a name: ${S.world.saltTitle}.`); if (f === 'villain' && !has('w_stroud')) give('w_stroud'); });
// ---------- the dark path ----------
X.darkMode = () => st('dark1') === 10 || st('dark1') === 30;
let voice = null;
function placeVoice() { const c = G.cells.vale; if (!c || voice) return; voice = { kind: 'touch', id: 'voice', x: SALT.x, y: 2.75, z: SALT.z - 99.5, r: 2.4, name: 'A Voice in the Water', verb: 'Listen', gone: true, act: () => offer() }; c.objs.push(voice); }
function voiceSync() { if (voice) voice.gone = !(night() && st('salt11') >= 50 && !st('dark1') && !flag('gravelordDead') && st('salt15') !== 10); }
function offer() { const k = card({ title: 'A Voice in the Water', cls: 'sm', body: '<p class="say">The water under the pier speaks with a voice like a bell rung underwater. "You held my city against me. Good. Come to Mourne. Kneel, and the drowned will kneel to you. Or come and try to take what I have. Either way: come."</p>', foot: '<button data-a="go">Go to him</button><button data-a="close">Walk away</button>' });
  bind(k, { go: () => { close(); set('dark1', 10); R.journal('I answered the Voice in the Water.'); const s = spot('mournelanding'); Gm.enterCell('vale', { x: s.x, z: s.z, yaw: Math.PI }); X.toast?.('The water lifts you, cold as a coin, and sets you down on a black beach.', 'warn'); } }); open(k, { name: 'voice' }); }
X.throne = () => {
  if (st('dark1') === 10) { const k = card({ title: 'Orvane, the Gravelord', cls: 'sm', body: '<p class="say">"You came. They always say they will not, and then they do." Bone fingers tap the arm of the throne. "Bring me the Admiral\'s sword. Her hand need not still be on it, but I would enjoy it if it were. Then the crown."</p>', foot: '<button data-a="close">Leave</button>' }); bind(k, {}); open(k, { name: 'throne' }); set('dark1', 20); return true; }
  if (st('dark1') === 30 && has('w_stroud')) { const k = card({ title: 'Orvane, the Gravelord', cls: 'sm', body: '<p class="say">He takes the sword, looks at it, and lays it across his knees. Then he lifts the bone crown from his own head and holds it out. "Kneel," he says, "and it is yours when I am done. Which will be never. But you will have it in my name."</p>', foot: '<button data-a="kneel">Kneel</button><button data-a="strike">Strike him</button>' });
    bind(k, { kneel: () => { close(); S.world.darkEnd = 'heir'; set('dark1', 100); setFlag('necropolis'); give('x_bonecrown'); S.world.saltTitle = 'Heir of Mourne'; X.toast?.('You kneel. The crown is cold. The city across the water goes dark, street by street.', 'warn'); R.journal('I knelt to the Gravelord. Saltmarrow is the Necropolis of Salt now, and I am its heir.'); necroSync(); },
      strike: () => { close(); S.world.darkEnd = 'betrayer'; R.removeItem('w_stroud', 1); const c = G.cell, t = c.objs.find(o => o.id === 'throne'); if (t) t.gone = true; const m = Gm.spawnMob('gravelord', t.x, t.z - 2.4, {}); m.hostilePC = true; m.ai.tgt = G.player; m.betrayed = true; Gm.bark(m, 'Ah. One of those.'); } }); open(k, { name: 'throne' }); return true; }
  X.toast?.('He waits. He is very good at waiting.'); return true; };
on('kill', e => { if (e.mk === 'gravelord' && e.betrayed && !e.warLord) { set('dark1', 100); S.world.saltTitle = 'Lord of the Drowned'; R.journal('I struck the Gravelord down from his own throne. His power is mine. Saltmarrow lives, and is afraid of me.'); } });
// ---------- the Necropolis of Salt, and the thirty days ----------
X.leftForWest = () => { if (!S.world.fallOn && !S.world.westDay && !flag('gravelordDead')) S.world.westDay = dayOf(); };
const SALTFOLK = ['admiral', 'rose', 'tolland', 'prentice', 'brina', 'tamsin', 'gorm', 'oona', 'cobb', 'merrin', 'dunstan', 'peg', 'sn1', 'sn2', 'sn3', 'sn4', 'wright', 'rook', 'sable', 'tolly', 'ness', 'pruitt', 'hesk'];
{ const w0 = X.whereOver; X.whereOver = (n, h) => flag('necropolis') && SALTFOLK.includes(n.id) && !(S.followers || []).includes(n.id) ? { gone: true } : w0?.(n, h) ?? null; }
let necro = null;
function necroSync() { const c = G.cells.vale; if (!c || !flag('necropolis') || necro) return; necro = true; c.spots.salt && R.journal('Saltmarrow is the Necropolis of Salt now.');
  for (const [x, z] of [[-14, 0], [14, 0], [0, 14], [0, -20], [-26, -30], [26, -30]]) { const X0 = SALT.x + x, Z0 = SALT.z + z; standing(c.group, X0, c.hgt(X0, Z0) - .05, Z0, Math.atan2(-x, -z), g => { g.cyl(.5, .7, 3, 6, { p: [0, 1.5, 0], col: [0x2a2a36, 0x4a4a56] }); g.ico(.5, 0, { p: [0, 3.4, 0], col: 0x7affc8, glow: 1 }); }, 'k_necro', null, 'coast'); c.col.add({ x: X0, z: Z0, r: .85 }); } }
let necroT = 0;
function necroTick(dt) { if ((necroT -= dt) > 0) return; necroT = 2; if (!S.world.fallOn && !flag('necropolis') && S.world.westDay && dayOf() - S.world.westDay > 30 && !flag('gravelordDead')) { setFlag('necropolis'); X.toast?.('Word comes from the north: Saltmarrow has fallen. They call it the Necropolis of Salt now.', 'warn'); }
  necroSync(); const p = G.player; if (!flag('necropolis') || S.world.darkEnd === 'heir' || G.cell?.id !== 'vale' || Math.hypot(p.x - SALT.x, p.z - SALT.z) > 70) return;
  if (G.ents.filter(e => e.t === 'mob' && !e.dead && (e.mk === 'drowned' || e.mk === 'ghostcrew') && Math.hypot(e.x - SALT.x, e.z - SALT.z) < 70).length < 6) { const a = Math.random() * Math.PI * 2, q = Gm.safeSpot(SALT.x + Math.sin(a) * 30, SALT.z + Math.cos(a) * 30), m = Gm.spawnMob(Math.random() < .5 ? 'drowned' : 'ghostcrew', q.x, q.z, {}); m.hostilePC = true; } }
function tick(dt) { if (!S.world || !G.player) return; duelTick(dt); battleTick(dt); placeVoice(); voiceSync(); necroTick(dt); }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.endTest = { battle: () => battle, offer, necroSync };
