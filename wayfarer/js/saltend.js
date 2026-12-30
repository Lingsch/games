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
import { coastNpc, coastObject, coastPoint, followCoast } from './saltstory.js';
import { ghosts, spawnGhost, bringAllies, dropAllies, MOURNE } from './saltfleet.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const ADM = () => S.world.adm || (S.world.adm = { path: null, rep: 0 });
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const title = () => S.world.saltTitle;
// Prentice saw Stroud stay aboard. Keep her off the duty roster, including on older saves.
const flagshipLost = () => S.world?.adm?.final === 'villain' && st('salt13') === 100;
{ const where = X.whereOver; X.whereOver = (n, h) => n.id === 'admiral' && flagshipLost() ? { gone: true } : where?.(n, h); }

// Two other allies can get the siege under way without a warship.
// The fleet needs the real ship, including one moored away from home.
const aboard = () => G.player?.boat && G.cell?.boat?.key === 'ship';
function seaMark() {
  if (!flag('warship')) return coastNpc('wright');
  if (!aboard()) {
    const ship = G.cells.vale?.objs.find(o => o.boatKey === 'ship' && !o.gone);
    const pos = ship || (S.world.boatKey === 'ship' ? S.world.boat : S.world.boats?.ship);
    return pos ? { x: pos.x, z: pos.z } : spot('saltquay');
  }
  if (!battle) return MOURNE;
  let best, distance = Infinity;
  for (const g of ghosts) if (g.record && !g.sunk) {
    const d = Math.hypot(g.x - G.player.x, g.z - G.player.z);
    if (d < distance) { best = g; distance = d; }
  }
  return best ? { x: best.x, z: best.z } : MOURNE;
}
function seaGoal() {
  if (!flag('warship')) {
    if (st('salt8') !== 20) return 'Commission a warship from Master Wright at the Shipwrights’ Hall.';
    return dayOf() < S.world.shipDay ? `The warship will be ready on day ${S.world.shipDay}.` : 'Speak to Master Wright to name the warship.';
  }
  if (!aboard()) return `Board ${S.world.shipName || 'the warship'} and sail for Mourne.`;
  return battle ? 'Break the ghost fleet off Mourne.' : `Sail to the Isle of Mourne and break the ghost fleet. ${allies() >= 3 ? 'I shall not be on my own.' : 'There will not be many of us.'}`;
}
const keepDoor = () => coastObject('mournekeep', 'mourne');
const shore = () => G.player?.boat ? spot('mournelanding') : keepDoor();
function keepGoal(c) {
  if (c.id !== 'mournkeep') return null;
  const boss = G.ents.find(e => e.mk === 'gravelord' && !e.warLord && !e.dead && !e.gone);
  return boss ? coastPoint(boss, 'Defeat the Gravelord') :
    coastPoint(c.objs.find(o => o.id === 'throne' && !o.gone), 'Speak to the Gravelord');
}
QD.salt12 = { name: "The Admiral's Bargain", mark: s => s === 10 ? coastNpc('admiral') : null, stages: {
  10: 'There has been a message from Mourne. The Admiral wants to talk to me about it.',
  100: () => ({ ally: 'The Admiral tore up what the Gravelord had offered her. She is going to sail with me. She has not slept.', you: 'I have taken the command away from the Admiral. The fleet of Saltmarrow is mine now.', villain: 'The Admiral took what the Gravelord had offered her. Her ships will be sailing with the dead.' })[ADM().final] || '' } };
QD.salt13 = { name: 'The Sea Battle', mark: s => s === 10 ? seaMark() : null, stages: { 10: seaGoal, 100: 'The ghost fleet is broken.' } };
QD.salt14 = { name: 'The Landing', mark: s => s === 10 ? shore() : null, stages: { 10: 'There is a landing on the south side of Mourne, and the fortress is above it. The door of the keep needs a key, or else something very heavy.', 100: 'The keep of Mourne is open.' } };
QD.salt15 = { name: 'The Keep of Mourne', mark: s => s === 10 ? keepDoor() : null, stages: { 10: () => `${'Orvane, the Gravelord'} is inside.`, 100: 'The Gravelord is gone.' } };
QD.salt16 = { name: 'After the Tide', mark: s => s === 10 ? coastNpc(EPI()[0]) : null, stages: { 10: () => EPI()[0] === 'prentice' ? 'Report to Lieutenant Prentice in Saltmarrow.' : 'Report to Admiral Stroud in Saltmarrow.', 100: () => `It is over. ${title() ? 'In Saltmarrow they call me ' + title() + ' now.' : ''}` } };
QD.dark1 = { name: "The Gravelord's Offer", mark: s => s === 20 ? coastNpc('admiral') : [10, 30, 40].includes(s) ? shore() : null, stages: { 10: 'The Voice in the Water has offered me the crown of bone. I should have to go to Mourne, to the keep, and to him.', 20: 'He wants the Admiral\'s sword. He says that it would be better if her hand was still on it.', 30: 'I have the Admiral\'s sword. I should take it to Mourne.', 40: 'Defeat the Gravelord in the Keep of Mourne.', 100: () => S.world.darkEnd === 'heir' ? 'I knelt to him. The crown is mine, and so is the Necropolis of Salt.' : 'I struck him down. What he had is mine now. Saltmarrow is alive, and the people there are afraid of me.' } };

QD.salt12.localGoal = () => Q.speakTo('admiral');
QD.salt13.localGoal = () => !flag('warship') && Q.speakTo('wright');
QD.salt15.localGoal = keepGoal;
QD.salt16.localGoal = () => Q.speakTo(EPI()[0]);
QD.dark1.localGoal = c => st('dark1') === 20 ? Q.speakTo('admiral') : keepGoal(c);

// ---------- 12: the bargain ----------
X.saltAct3 = () => { set('salt12', 10); followCoast(); };
topic('admiral', 'You wanted to talk', () => st('salt12') === 10, ['There was a drowned man in my hall this morning. He was one of mine, I had known him. He opened his mouth, and it was Orvane who spoke. He says that he will spare Saltmarrow, every ship, and every person in it. I have only to open the north road, and let him go by. He would go south. He would go through your Vale.', 'I am thinking of taking it. I would like you to know that I have not said yes. I have forty thousand people here. I have never been to your Vale. I am told that it is very green.'], null,
  () => { const o = []; if (allies() >= 4 || R.sk('speech') >= 50) o.push({ t: allies() >= 4 ? `We have ${allies()} allies. We can win this. Tear it up.` : 'He has never kept a bargain. You know that he has not. Tear it up.', then: () => { ADM().final = 'ally'; set('salt12', 100); set('salt13', 10); followCoast(); return { lines: ['...', 'All right. All right! There. It is in the fire. We will sail together, then. And if we lose, I want you to be standing next to me, so that there will be one person who does not ask me why.'] }; } });
    if (ADM().path === 'defy' && flag('prenticeOurs')) o.push({ t: 'No. And you are relieved of your command.', then: () => { close(); duel(); return null; } });
    o.push({ t: 'I will not open the road. You must do what you like.', then: () => { ADM().final = 'villain'; setFlag('navyLost'); set('salt12', 100); set('salt13', 10); followCoast(); R.journal('The Admiral took the Gravelord\'s offer. When this is over somebody will have to ask her about it.'); return { lines: ['Then I will do it without you. I have to. You do see that I have to? Go, please. The next time that we see each other it will be across some water.'] }; } }); return o; });
function duel() { const a = G.ents.find(e => e.key === 'admiral'); if (!a) return; Gm.bark(a, 'By you? On whose authority? Prentice, arrest... Prentice?'); a.hostilePC = true; a.ai.tgt = G.player; a.duel = true; const pr = G.ents.find(e => e.key === 'prentice'); if (pr) Gm.bark(pr, 'No, ma\'am. I am sorry. I have thought about it, and no.'); }
on('npcdead', k => { if (k === 'admiral' && !S.world.darkEnd) { if (!has('w_stroud')) give('w_stroud'); if (st('salt12') === 10) { ADM().final = 'you'; set('salt12', 100); set('salt13', 10); followCoast(); } if (st('dark1') === 20) set('dark1', 30); } });
let duelWatch = 0;
function duelTick(dt) { const a = G.ents.find(e => e.key === 'admiral' && e.duel && !e.dead); if (!a) return; if (a.hp < a.hpMax * .2) { a.duel = false; a.hostilePC = false; a.ai.tgt = null; Gm.bark(a, 'That is enough. Stop. Take it, then. I have carried it for nine years. You have no idea what it weighs. Take all of it.'); ADM().final = 'you'; S.world.saltTitle = 'Admiral of the Salt'; give('w_stroud'); set('salt12', 100); set('salt13', 10); followCoast(); R.journal('I took the command away from the Admiral, with a sword in my hand. The marines stood there and watched. Not one of them moved.'); } }
// ---------- 13: the sea battle ----------
// Runtime meshes are disposable. Store only the opposing line, including
// already sunk ships, so reloading mid-fight cannot resurrect a whole fleet.
let battle = null;
on('enter', () => { battle = null; });
function battleTick(dt) {
  const p = G.player, b = S.world.boat;
  if (st('salt13') !== 10 || p.dead || !p.boat || G.cell?.boat?.key !== 'ship') return;
  const d = Math.hypot(b.x - MOURNE.x, b.z - MOURNE.z);
  if (!battle && d < 260) {
    const fresh = !S.world.seaBattle;
    if (fresh) {
      const ships = [], n = Math.max(3, 8 - allies());
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / Math.max(1, n - 1)) * Math.PI;
        ships.push({ x: MOURNE.x + Math.sin(a) * 150, z: MOURNE.z + 120 + Math.cos(a) * 40 });
      }
      if (ADM().final === 'villain') ships.push({ x: MOURNE.x + 30, z: MOURNE.z + 160, flagship: 1 });
      S.world.seaBattle = { t: 0, ships };
    }
    battle = S.world.seaBattle;
    bringAllies();
    for (const ship of battle.ships) {
      if (ship.hp <= 0) continue;
      const look = ship.flagship ? { name: "The Admiral's Flagship", flagship: 1, hp: 240, hull: 0x2a3a5a, sail: 0xe8e8e8, flag: 0x1a1a22 } : {};
      spawnGhost(ship.x, ship.z, { ...look, record: ship });
    }
    if (fresh) {
      X.toast?.('There are sails in the fog. They are black, and there are a great many of them.', 'warn');
      X.sfx?.('alarm');
    }
  }
  if (!battle) return;
  battle.t += dt;
  if (battle.t > 5 && !ghosts.some(g => g.record && !g.sunk)) {
    battle = null; delete S.world.seaBattle; dropAllies();
    set('salt13', 100); set('salt14', 10); followCoast();
    X.toast?.('The last of the ghost ships goes down. There is nothing now between you and Mourne.', 'quest');
    R.journal('We broke the ghost fleet, off Mourne.');
    R.save();
  }
}
// ---------- 14: the landing, and the keep door ----------
X.mourneKeep = () => {
  const s = spot('mourne'), back = { x: s.x, z: s.z - 22, yaw: 0 };
  if (X.darkMode()) return enterDungeon('mournkeep', back);
  if (st('salt14') !== 10 && st('salt15') !== 10) { X.toast?.('The door is so cold that it burns your hand. It will not open for anybody who is alive. Not yet.'); return true; }
  if (st('salt14') === 10) { if (!has('k_mourne') && !flag('allyCompany')) { X.toast?.('It is locked, and the lock is a skull, with its teeth together. Terrothy used to carry a key. Or you could find something heavy.', 'warn'); return true; }
    X.toast?.(has('k_mourne') ? 'You put the key for the sea gate into it, and turn it. The skull opens its mouth.' : 'The Iron Company bring up a ram. They count to three. At the third time the door comes down.', 'quest'); set('salt14', 100); set('salt15', 10); followCoast(); }
  return enterDungeon('mournkeep', back); };
{ const b0 = X.buildCell; X.buildCell = id => id !== 'mournkeep' ? b0?.(id) : dungeon('mournkeep', 'The Keep of Mourne', [
  '#############',
  '#....###....#',
  '#.O...G...O.#',
  '#...........#',
  '##.###.###.##',
  '#b....s....b#',
  '#.##.###.##.#',
  '#..s.....s..#',
  '#.##.#.#.##.#',
  '#....#E#....#',
  '#############'], 'dead', (() => { const s = spot('mourne'); return { x: s.x, z: s.z - 22, yaw: 0 }; })(), (c, ch, x, z, { gb }) => {
    if (ch === 'G') { if (!put(gb, 'mk_throne', { p: [x, 0, z - .7] })) { gb.box(3.4, 1, 2, { p: [x, .5, z - 1], col: [0x2a2a36, 0x5a5a6a] }); gb.box(2.4, 3.6, .5, { p: [x, 2.2, z - 1.8], col: [0x1a1a22, 0x3a3a46] }); for (let k = 0; k < 4; k++) gb.ico(.3, 0, { p: [x - 1.5 + k, 3.9, z - 1.8], col: 0x7affc8, glow: 1 }); } c.col.add({ x, z: z - 1, hw: 1.7, hd: 1, yaw: 0 }); c.fires.push({ x, y: 3, z: z - 1, c: [.5, 1, .8], day: 1 });
      if (st('dark1') === 100 || flag('gravelordDead')) return;
      if (X.darkMode() || st('dark1') === 20) c.objs.push({ kind: 'touch', id: 'throne', x, y: 0, z: z + 1.4, r: 2.6, name: 'Orvane, the Gravelord', verb: 'Speak', act: () => X.throne?.() }); else c.mobs.push({ mob: 'gravelord', x, z: z + 1 }); }
    // Keep the old spawn order and defeat keys. The outer passages
    // open onto one patrol at a time. Giants guard the treasury doors.
    // The throne has room on either side for Orvane to raise his dead.
    if (ch === 'b') c.mobs.push({ mob: 'bonegiant', x: Math.sign(x) * 16, z: -4 });
    if (ch === 's') {
      if (x === 0) c.mobs.push({ mob: 'siren', x: -20, z: -16 }, { mob: 'ghostcrew', x: 20, z: -16 });
      else {
        const side = Math.sign(x) * 20;
        c.mobs.push({ mob: 'siren', x: side, z: 15 }, { mob: 'ghostcrew', x: side, z });
      }
    }
    if (ch === 'O') PH.container('chest', 'chestGood', x, z, 0, { cell: c, y: 0, name: 'A Drowned Hoard', items: [['gold', 150], ['gem_pearl', 2], ['gem_star', 1]] }); }); }
// ---------- 15: the Gravelord ----------
on('kill', e => {
  if (e.mk !== 'gravelord' || e.warLord) return;
  // The story awards the crown immediately. The ordinary loot roll also
  // contains one, so remove that row and leave his other loot alone.
  if (e.loot) e.loot = e.loot.filter(([id]) => id !== 'x_bonecrown');
  if (flag('gravelordDead')) return;
  setFlag('gravelordDead');
  // Let his summoned skeletons disperse like timed summons. Keep the
  // permanent guards and any creatures raised by the player.
  for (const m of G.ents) if (m.owner === e && m.mk === 'skeleton' && m.team !== 'summon' && !m.dead) m.timer = 0;
  if (!has('x_bonecrown')) give('x_bonecrown');
  X.toast?.('The Gravelord comes to pieces, like wet paper. A long way out to sea every one of the drowned lies down.', 'quest');
  R.journal('I have put an end to Orvane, the Gravelord, in his own keep. He was very old. At the very end he looked surprised.');
  if (e.betrayed && st('dark1') === 40) {
    finishDark('betrayer', 'Lord of the Drowned');
    R.journal('I struck the Gravelord down from his own throne. I have what he had. Saltmarrow is alive. When I walk through it they close their shutters.');
    R.save();
  } else if (st('salt15') === 10) {
    set('salt15', 100); set('salt16', 10);
    if (st('dark1') === 20) {
      S.quests.dark1.st = 99;
      S.quests.dark1.fall = 'The Gravelord is dead. I never brought him the sword.';
      if (S.track === 'dark1') S.track = 'salt16';
    }
    followCoast();
  }
});
// ---------- 16: after the tide ----------
const EPI = () => { const f = ADM().final; return f === 'you' ? ['prentice', 'You did it, Admiral. I had a report all ready, for whichever way it went. I have torn it up. I would only like to say that Saltmarrow is still here, and it is yours, and I have put the kettle on.'] : f === 'villain' ? ['prentice', 'Her ships came back, and she was not in any of them. They say that she stayed on the flagship. She sent everybody else off, in the boats, one after another. She had them say their names. I was at the quay. I kept counting them.'] : ['admiral', 'It is over. I have never said that before. I went out on the balcony this morning, and said it, to see. There is a house by the harbour, if you would like to have it, and there is a title, if you do not mind that sort of thing. And you have my word. I have not given it to anybody since I was seventeen.']; };
for (const k of ['admiral', 'prentice']) topic(k, 'It is over', () => st('salt16') === 10 && EPI()[0] === k, () => [EPI()[1]], () => { set('salt16', 100); const f = ADM().final; S.world.saltTitle = S.world.saltTitle || (f === 'you' ? 'Admiral of the Salt' : 'the Salt-Warden'); pay(800); setFlag('ownSaltHouse'); S.world.unlocked.d_shome = 1; give('w_tidebreaker'); X.toast?.(`Title: ${S.world.saltTitle}`, 'skill'); R.journal(`Saltmarrow has given me a house by the harbour. They have given me a name as well. It is ${S.world.saltTitle}.`); if (f === 'villain' && !flag('stroudRecovered') && !has('w_stroud')) give('w_stroud'); });
// ---------- the dark path ----------
X.darkMode = () => [10, 30, 40].includes(st('dark1'));
// Striking the Gravelord spends the sword once. His defeat, not the
// challenge, settles the region. The throne room can be rebuilt on a retry.
function challenge() {
  if (G.cell?.id !== 'mournkeep' || G.player?.dead || flag('gravelordDead')) return;
  const betrayed = st('dark1') === 40;
  // A player who refused to bring the sword can still take the Keep
  // with the fleet. The cached audience room must then host a normal fight.
  if (!betrayed && !(st('dark1') === 20 && st('salt15') === 10)) return;
  const throne = G.cell.objs.find(o => o.id === 'throne');
  if (!throne) return;
  throne.gone = true;
  if (G.ents.some(e => e.mk === 'gravelord' && !e.warLord && !e.dead && !e.gone)) return;
  const m = Gm.spawnMob('gravelord', throne.x, throne.z - .4, {});
  if (betrayed) {
    m.hostilePC = true; m.ai.tgt = G.player; m.betrayed = true;
    Gm.bark(m, 'Ah. You are one of those. So was I.');
  }
}
function finishDark(end, title) {
  const throne = G.cell?.objs.find(o => o.id === 'throne');
  if (throne) throne.gone = true;
  S.world.darkEnd = end;
  S.world.saltTitle = title;
  set('dark1', 100);
  retireCampaign();
}
function retireCampaign() {
  if (st('dark1') !== 100 || !S.world.darkEnd) return;
  for (const id of ['salt11', 'salt12', 'salt13', 'salt14', 'salt15', 'salt16']) {
    const q = S.quests[id];
    if (q && q.st > 0 && q.st < 99) {
      q.st = 99;
      q.fall = 'I chose another ending on Mourne.';
      if (S.track === id) S.track = null;
    }
  }
  if (S.track === 'dark1') S.track = null;
}
on('enter', () => {
  // Old builds recorded the ending at the start of the fight. Recover
  // only the unfinished encounter, without granting another cutlass.
  if (S.world?.darkEnd === 'betrayer' && st('dark1') === 30 && !flag('gravelordDead')) {
    delete S.world.darkEnd;
    set('dark1', 40);
  }
  retireCampaign();
  checkSword();
  challenge();
});
// Waiting repopulates a chamber without entering it again.
on('time', challenge);
let voice = null;
function placeVoice() { const c = G.cells.vale; if (!c || voice) return; voice = { kind: 'touch', id: 'voice', x: SALT.x, y: 2.75, z: SALT.z - 99.5, r: 2.4, name: 'A Voice in the Water', verb: 'Listen', gone: true, act: () => offer() }; c.objs.push(voice); }
function voiceSync() { if (voice) voice.gone = !(night() && st('salt11') >= 50 && !st('dark1') && !flag('gravelordDead') && st('salt15') !== 10); }
function offer() { const k = card({ title: 'A Voice in the Water', cls: 'sm', body: '<p class="say">There is a voice in the water under the pier. It sounds like a bell that is being rung a long way down. "You kept my city from me. I was glad to see it done so well. Come to Mourne. If you kneel to me, then the drowned will kneel to you. Or come and try to take what I have. I would only like you to come."</p>', foot: '<button data-a="go">Go to him</button><button data-a="close">Walk away</button>' });
  bind(k, { go: () => { if (st('dark1') || flag('gravelordDead')) return; close(); set('dark1', 10); if (!S.track || /^salt\d+$/.test(S.track)) S.track = 'dark1'; R.journal('I answered the Voice in the Water.'); const s = spot('mournelanding'); Gm.enterCell('vale', { x: s.x, z: s.z, yaw: Math.PI }); X.toast?.('The water lifts you up. It is as cold as a coin. It puts you down on a black beach.', 'warn'); } }); open(k, { name: 'voice' }); }
X.throne = () => {
  if (st('dark1') === 10) { const k = card({ title: 'Orvane, the Gravelord', cls: 'sm', body: '<p class="say">"So you have come. They all say that they are not going to." His fingers move on the arm of the throne, and one can hear that they are bone. "Bring me the Admiral\'s sword. I do not mind how you come by it. After that we will talk about the crown."</p>', foot: '<button data-a="close">Leave</button>' }); bind(k, {}); open(k, { name: 'throne' }); set('dark1', 20); checkSword(); return true; }
  if (st('dark1') === 30 && has('w_stroud')) { const k = card({ title: 'Orvane, the Gravelord', cls: 'sm', body: '<p class="say">He takes the sword, and looks at it for some time, and lays it across his knees. Then he takes the crown off his own head and holds it out to you. "Kneel," he says. "It will be yours when I have finished with it. I do not expect to finish with it. But you may wear it, and say my name when they ask you whose it is."</p>', foot: '<button data-a="kneel">Kneel</button><button data-a="strike">Strike him</button>' });
    const room = G.cell;
    const surrenderSword = () => st('dark1') === 30 && G.cell === room && R.removeItem('w_stroud', 1);
    bind(k, { kneel: () => { if (!surrenderSword()) return; close(); finishDark('heir', 'Heir of Mourne'); setFlag('necropolis'); give('x_bonecrown'); X.toast?.('You kneel. The crown is cold. Across the water, in the city, the lamps are going out, one street after another. You had not thought that you would be able to see it from here.', 'warn'); R.journal('I knelt to the Gravelord. Saltmarrow is the Necropolis of Salt now. It will be mine, after him. He says that there is no hurry.'); necroSync(); R.save(); },
      strike: () => {
        if (!surrenderSword()) return;
        close();
        set('dark1', 40);
        challenge();
        R.save();
      } }); open(k, { name: 'throne' }); return true; }
  X.toast?.('He waits. He does not seem to mind how long it is.'); return true; };
// ---------- the Necropolis of Salt, and the thirty days ----------
X.leftForWest = () => { if (!S.world.fallOn && !S.world.westDay && !flag('gravelordDead')) S.world.westDay = dayOf(); };
const SALTFOLK = ['admiral', 'rose', 'tolland', 'prentice', 'brina', 'tamsin', 'gorm', 'oona', 'cobb', 'merrin', 'dunstan', 'peg', 'sn1', 'sn2', 'sn3', 'sn4', 'wright', 'rook', 'sable', 'tolly', 'ness', 'pruitt', 'hesk'];
{ const w0 = X.whereOver; X.whereOver = (n, h) => flag('necropolis') && SALTFOLK.includes(n.id) && !(S.followers || []).includes(n.id) ? { gone: true } : w0?.(n, h) ?? null; }
// The same outdoor cell is used by all three journeys. Keep one set of
// pillars per cell and switch both the meshes and their collision together.
function necroSync() {
  const c = G.cells.vale;
  if (!c || !S.world) return;
  const active = !!flag('necropolis');
  if (active && !c.necroPosts) {
    c.necroPosts = [];
    for (const [x, z] of [[-14, 0], [14, 0], [0, 14], [0, -20], [-26, -30], [26, -30]]) {
      const X0 = SALT.x + x, Z0 = SALT.z + z;
      const mesh = standing(c.group, X0, c.hgt(X0, Z0) - .05, Z0, Math.atan2(-x, -z), g => { g.cyl(.5, .7, 3, 6, { p: [0, 1.5, 0], col: [0x2a2a36, 0x4a4a56] }); g.ico(.5, 0, { p: [0, 3.4, 0], col: 0x7affc8, glow: 1 }); }, 'k_necro', null, 'coast');
      c.necroPosts.push({mesh, collider: c.col.add({ x: X0, z: Z0, r: .85 })});
    }
  }
  for (const {mesh, collider} of c.necroPosts || []) {
    mesh.visible = active;
    collider.off = !active;
  }
  if (active && c.spots.salt && !S.world.necroNoted) {
    const text = 'Saltmarrow is the Necropolis of Salt now.';
    if (!S.journal.some(j => j.t === text)) R.journal(text);
    S.world.necroNoted = 1;
  }
}
on('enter', necroSync);
let necroT = 0;
function necroTick(dt) { if ((necroT -= dt) > 0) return; necroT = 2; if (!S.world.fallOn && !flag('necropolis') && S.world.westDay && dayOf() - S.world.westDay > 30 && !flag('gravelordDead')) { setFlag('necropolis'); X.toast?.('There is news from the north. Saltmarrow has fallen. They call it the Necropolis of Salt now.', 'warn'); }
  necroSync(); const p = G.player; if (!flag('necropolis') || S.world.darkEnd === 'heir' || G.cell?.id !== 'vale' || Math.hypot(p.x - SALT.x, p.z - SALT.z) > 70) return;
  if (G.ents.filter(e => e.t === 'mob' && !e.dead && (e.mk === 'drowned' || e.mk === 'ghostcrew') && Math.hypot(e.x - SALT.x, e.z - SALT.z) < 70).length < 6) { const a = Math.random() * Math.PI * 2, q = Gm.safeSpot(SALT.x + Math.sin(a) * 30, SALT.z + Math.cos(a) * 30), m = Gm.spawnMob(Math.random() < .5 ? 'drowned' : 'ghostcrew', q.x, q.z, {}); m.hostilePC = true; } }
// The sword may already be yours after a duel. If the flagship went down, its survivors can return it.
function checkSword() {
  if (st('dark1') !== 20) return;
  if (flagshipLost() && !has('w_stroud') && !flag('stroudRecovered')) {
    give('w_stroud'); setFlag('stroudRecovered');
    R.journal('One of the crew of the flagship brought me Stroud’s cutlass. He said she gave it to him to cut a boat loose.');
  }
  if (has('w_stroud')) set('dark1', 30);
}
function tick(dt) { if (!S.world || !G.player) return; duelTick(dt); battleTick(dt); checkSword(); placeVoice(); voiceSync(); necroTick(dt); }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.endTest = { battle: () => battle, offer, necroSync };
