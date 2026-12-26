// Wayfarer: the west, parts two and three (Build 6.0). The Red Reach's own story, west5 to west13.
//   Act 2, the three sides (levels 8 to 12): Water Rights (Sheriff Vantry), the Wagon Job (Ruby Carn), the Listeners
//   (Mother Ash); then Who Owns the Reach: the Combine means to blast Deepcut open, and you pick a side (guard the
//   blast, steal the powder for Ruby, or spoil it for the Hollowfolk). Whatever you pick, Deepcut opens anyway: the
//   Waking, three nights' worth of the hum's people in one night against Ironwater, led by Baron Crane, who has been
//   listening for twenty years.
//   Act 3, the thing that fell (levels 13 to 16): down Deepcut to Crane, then to the Heart of the fallen star and the
//   Counting Engine. At the end: shut it down (it sleeps), take its power for the Reach (it serves, for now), or let it
//   finish counting and call home (the dark way: something very far away hears).
//   The epilogue decides who runs the Reach, by the side you took and what you did at the Heart.
import { G, S, X, on, dayOf, hourOf, pick, lapsed } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { PH } from './places.js';
import { flat } from './world.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
import { dungeon, enterDungeon } from './seadungeons.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const near = (q, r) => { const p = G.player; return !!q && !!p && G.cell?.id === 'vale' && Math.hypot(p.x - q.x, p.z - q.z) < r; };
const WS = () => S.world.westSide;                     // 'combine', 'redmesa' or 'hollow'
const allies = { combine: ['ironwater', 'Sheriff Vantry'], redmesa: ['redmesa', 'Ruby Carn'], hollow: ['hollow', 'Mother Ash'] };
const ally = () => allies[WS()] || allies.combine;
const signet = () => { if (!has('x_cranering')) give('x_cranering'); };
const rep = (k, n) => { const r = S.world.westRep = S.world.westRep || { combine: 0, redmesa: 0, hollow: 0 }; r[k] += n; };
const say = (title, lines, foot) => { const k = card({ title, cls: 'sm', body: lines.map(l => `<p class="say">${l}</p>`).join(''), foot: foot || '<button data-a="close">Go on</button>' }); return k; };
// ---------- ambushes (as in tales.js) ----------
const AMB = [];
function ambush(q, stage, at, mobs, next, o = {}) { AMB.push({ q, stage, at, mobs, next, r: o.r || 32, night: o.night, say: o.say, done: o.done, ents: [] }); }
function ambTick() {
  for (const a of AMB) {
    if (st(a.q) !== a.stage) { a.ents = []; continue; } const at = typeof a.at === 'function' ? a.at() : a.at; if (!at) continue; if (lapsed(a.ents)) { for (const m of a.ents) if (!m.dead && !m.gone) Gm.removeEnt(m); a.ents = []; }
    if (!a.ents.length) { if (!near(at, a.r) || (a.night && !night())) continue;
      for (const [mk, n, name, hpM] of a.mobs) for (let i = 0; i < n; i++) { const q = Gm.safeSpot(at.x + (i - n / 2) * 3, at.z - 12 - (name ? 3 : 0)), m = Gm.spawnMob(mk, q.x, q.z, {}); if (name) m.name = name; if (hpM) { m.hp = m.hpMax = Math.round(m.hpMax * hpM); m.lvl += 2; } m.hostilePC = true; m.ai.tgt = G.player; a.ents.push(m); }
      X.toast?.(a.say || 'Trouble.', 'warn'); X.sfx?.('alarm'); continue; }
    if (a.ents.every(m => m.dead)) { a.ents = []; set(a.q, a.next); a.done?.(); X.toast?.(`${QD[a.q].name}: done here.`, 'quest'); continue; }
    if (!near(at, a.r * 3)) { for (const m of a.ents) if (!m.dead) Gm.removeEnt(m); a.ents = []; }
  }
}

// =====================================================================================================
// ACT 2: the three sides
// =====================================================================================================
QD.west5 = { name: 'Water Rights', mark: s => s === 10 ? spot('dustwell') : s === 20 ? spot('ironwater') : null, stages: {
  10: 'Riders from the Red Mesa have been coming to the Dust Well at night, and taking the water. The Combine\'s wagons have to go without. Sheriff Vantry wants somebody to stop them.',
  20: 'The riders at the Dust Well are dead. They had come with barrels. One of them had a water ticket in his pocket. It had not been paid.', 100: 'I told Sheriff Vantry about the Dust Well.' } };
topic('vantry', 'Any work for a stranger?', () => st('west4') === 100 && !st('west5'), ['There is the well. The Combine owns it. They have riders from the Mesa coming to it at night, and drinking it dry, and there is nothing left in the morning for the wagons. I have been told to see to it.', 'Go and sit there after dark. You could ask them to pay. If they will not pay, then you know what I am asking you to do, and I would sooner not say it. I have a hundred and fifty for whoever does.'], () => set('west5', 10));
ambush('west5', 10, () => spot('dustwell'), [['mesarider', 3], ['mesarider', 1, 'Jem Vossel', 1.6]], 20, { night: true, say: 'There are riders coming, with empty barrels. They see you, and stop. Nobody says anything. Then they reach for their knives.' });
topic('vantry', 'The Dust Well', () => st('west5') === 20, ['All of them? All right. That is done, then. Did you have to... No. Do not tell me. Sit down. There is the money.'], null, () => [
  { t: 'One of them had a water ticket on him. He had not been able to pay it.', then: () => { set('west5', 100); pay(150); rep('combine', 10); rep('redmesa', -10); R.journal('A man died at the Dust Well, because of a water ticket. The Combine paid me a hundred and fifty for it.'); return { lines: ['Let me see it. ...That is my signature. I wrote that one out myself. He stood just there, and he asked me if he could have until the end of the month.', 'Here is your hundred and fifty. I would like you to take it away with you. I do not want to have it in the drawer.'] }; } },
  { t: 'It is done. I have brought back their barrels.', then: () => { set('west5', 100); pay(180); rep('combine', 15); rep('redmesa', -15); return { lines: ['That was quick. The Baron will be pleased. I am to give you a hundred and eighty, and to say that he has heard your name. I would not be too glad about that, if I were you.'] }; } }]);

QD.west6 = { name: 'The Wagon Job', mark: s => s === 10 ? { x: -950, z: -180 } : s === 20 ? spot('redmesa') : null, stages: {
  10: 'Ruby Carn wants the Combine\'s ore wagon. It goes along the Ore Road, from Deepcut to Ironwater, and there are guards with it. She wants to know what is in the box.',
  20: 'I have the ore out of the Combine\'s wagon. It glows a little, and if you hold it, then it hums.', 100: 'Ruby Carn has the ore that the Combine did not want anybody to see.' } };
topic('ruby', 'Got any work?', () => flag('rubyMet') && !st('west6'), ['There is a wagon that comes out of Deepcut, every second day. It has a driver, and it has guards, and it has a box on it, with a cloth over it. I have robbed that road for fourteen years, and I have never seen them put a cloth over anything.', 'Stop it on the Ore Road, about halfway. Bring me the box. I will pay you for it. If the driver is a man with a red beard, then please do not hurt him. He used to give me a ride into town.'], () => set('west6', 10));
ambush('west6', 10, { x: -950, z: -180 }, [['combineguard', 3], ['combineguard', 1, 'Wagon Boss Harle', 1.6]], 20, { r: 36, say: 'The ore wagon comes creaking round the bend. The guards have seen you.', done: () => give('x_humore', 3) });
topic('ruby', 'The ore', () => st('west6') === 20 && has('x_humore', 3), ['This is it? They have got four hundred men down there for this? ...It is singing. Listen to it. Lark, take the children over to the other fire.', 'You keep one of them. I do not want them all in the one place. I am going to find out who has been buying it. This is your share. I am not going to sleep near that, and I do not think that you should.'], () => { R.removeItem('x_humore', 2); set('west6', 100); pay(220); rep('redmesa', 15); rep('combine', -15); });

QD.west7 = { name: 'The Listeners', mark: s => s === 10 ? spot('crater') : s === 20 ? spot('hollow') : null, stages: {
  10: 'People have been going missing. There are some from the Combine, and some from the Mesa, and some from the Hollow. At night they are found in the crater, standing quite still, and listening. The Hollowfolk call them Listeners. Mother Ash wants to know who is calling them there.',
  20: 'The Listeners at the crater came at me. One of them had on a good coat, and a signet ring. It is the mark of Baron Crane.', 100: 'I told Mother Ash about the ring.' } };
topic('ash', 'What troubles the Hollow?', () => st('west4') === 100 && !st('west7'), ['They go missing. There are miners from the Combine, and riders from the Mesa, and there are our own. We find them at the crater, when it is dark. They are standing up, and their eyes are open, and they are listening. I found my own sister\'s boy there. I said his name to him, and he said, "Hush."', 'Will you go there, after dark? See who it is that they are listening to. You had better take something to fight with. They are quite gentle, until you stand between them and the sound.'], () => set('west7', 10));
ambush('west7', 10, () => spot('crater'), [['listener', 4], ['listener', 1, 'A Listener in a Good Coat', 1.8]], 20, { night: true, r: 40, say: 'There are people standing in the crater. They are quite still. Then all of them turn their heads at the same time, and look at you.', done: signet });
topic('ash', 'The Listeners', () => st('west7') === 20, ['That is the Combine\'s mark. That is the Baron\'s own. Give me your arm. I would like to sit down.', 'Then he has been hearing it as well. He has been here for twenty years, and his bed is right over the shaft. We always thought that he was only greedy. I used to curse him, every night. The poor man.'], () => { set('west7', 100); pay(140); rep('hollow', 15); R.journal('One of the Listeners at the crater was wearing Baron Crane\'s signet. Mother Ash thinks that he has been hearing the hum for years.'); });

// ---------- Who owns the Reach ----------
QD.west8 = { name: 'Who Owns the Reach', mark: s => s === 10 || s === 20 ? spot('ironwater') : null, stages: {
  10: 'The Combine is going to blast Deepcut open, right down to the bottom. Every side has asked me to be with them when it happens. The Sheriff wants me to guard the blast, and Ruby Carn wants to steal the powder, and Mother Ash wants it spoiled.',
  20: () => `I have chosen my side. I should be in Ironwater ${dayOf() < flag('blastNight') ? 'tomorrow night' : 'tonight'}, when they open Deepcut.`, 100: 'Deepcut is open. It did not matter what any of us had wanted.' } };
const act2 = () => ['west5', 'west6', 'west7'].filter(q => st(q) === 100).length >= 2;
topic('vantry', 'The blast at Deepcut', () => act2() && !st('west8'), ['It is tomorrow night. They are going to open Deepcut. They have put powder all the way down it, more than I have ever seen. The Baron says that he is tired of waiting. He has said it to me four times. I do not think that he remembers the other three.', 'If you stand with us, then you will be paid, and paid well. If you stand anywhere else then I shall have to stand in front of you. I hope that you will not make me do that.'], () => set('west8', 10));
topic('ruby', 'The blast at Deepcut', () => act2() && !st('west8'), ['They are going to blow the mine. We have had that stuff here for a week, and I have got two men who will not come away from the box. There must be a whole mountain of it under there.', 'The powder is in the shed behind Morrow\'s. If we take it, then there is no blast, and nobody will have to find out. Will you come with me? I am not asking any of the young ones.'], () => set('west8', 10));
topic('ash', 'The blast at Deepcut', () => act2() && !st('west8'), ['They are going to wake it up. That is what he wants. He does not know why he wants it.', 'If you are with us, then go to the shed, and put water on the powder. It will look the same as before. They will light it, and nothing is going to happen, and they will all stand there and feel foolish. Nobody will be hurt. That is all that I have ever wanted out of anybody.'], () => set('west8', 10));
const SIDE = { combine: ['vantry', 'I will guard the blast.', 'Good. I am glad. You will be paid for it, and the Baron will be grateful to you. I do not know what that is worth now. I used to know.'], redmesa: ['ruby', 'I will steal the powder.', 'I hoped that you would! Tonight, then. Behind Morrow\'s, when the lamp goes out. If it goes wrong then you are to run, and you are not to look round for me.'], hollow: ['ash', 'I will spoil the powder.', 'Thank you, child. Take the big can. Nobody ever looks at somebody with a watering can.'] };
for (const [side, [k, t, reply]] of Object.entries(SIDE)) topic(k, 'I have chosen', () => st('west8') === 10 && !WS(), ['Well?'], null, () => [{ t, then: () => { S.world.westSide = side; rep(side, 25); set('west8', 20); for (const o of Object.keys(SIDE)) if (o !== side) rep(o, -10); setFlag('blastNight', dayOf() + 1); R.journal(`I am going to be with ${side === 'combine' ? 'the Combine' : side === 'redmesa' ? 'the Red Mesa' : 'the Hollowfolk'}, on the night that they open Deepcut.`); return { lines: [reply] }; } }, { t: 'Not yet.', then: () => null }]);
// whatever you chose, the night comes and Deepcut opens: the Combine's charge, a stolen keg Ruby lights to spite them, or the Listeners digging from below
QD.west9 = { name: 'The Waking', mark: s => s === 10 ? spot('ironwater') : s === 20 ? spot(ally()[0]) : null, stages: {
  10: 'Deepcut is open, after all. Something has come up out of it, and the Listeners are walking toward Ironwater. Every side will have to hold the town tonight, and they will have to do it together.',
  20: () => `Ironwater has held. Baron Crane went down into Deepcut with the last of the Listeners. Nobody was making him go. I had better tell ${ally()[1]}.`, 100: 'They all know about Crane now, everywhere in the Reach.' } };
let wake = null;
const WAVES = [['listener', 4], ['hollowshell', 2], ['listener', 3, 'crane']];
function wakeTick(dt) {
  if (st('west8') === 20 && dayOf() >= (flag('blastNight') || 1e9) && night()) { set('west8', 100); set('west9', 10); X.toast?.('There is a noise as if the sky had been torn. It comes from Deepcut, in the east. Then there is a hum, and it goes up, and it does not stop.', 'warn'); X.sfx?.('alarm'); R.journal(WS() === 'combine' ? 'The Combine has blown Deepcut open. Something has answered.' : WS() === 'redmesa' ? 'We took the powder. Somebody lit some more, deep down in the mine. Something has answered.' : 'The powder was wet. The Listeners dug the rest of the way with their hands. Something has answered.'); }
  if (st('west9') !== 10) { wake = null; return; }
  const p = G.player; if (!night() || !near(spot('ironwater'), 70)) return;
  // Going indoors or waiting removes living attackers. Replay that wave when the player returns.
  if (lapsed(wake?.ents)) wake = { w: wake.w - 1, ents: [], t: 0 };
  if (!wake) { wake = { w: 0, ents: [], t: 0 }; X.toast?.('You can hear the hum, and there is something else underneath it. It is feet. There are a great many of them. The Listeners are coming to Ironwater.', 'warn'); }
  wake.t -= dt; const live = wake.ents.filter(e => !e.dead && !e.gone);
  if (!live.length && wake.t <= 0) { if (wake.w >= WAVES.length) return endWake(); const [mk, n, boss] = WAVES[wake.w++], s = spot('ironwater'); wake.ents = [];
    const helpers = WS() === 'combine' ? [['combineguard', 'Combine Deputy']] : WS() === 'redmesa' ? [['mesarider', 'Mesa Rider']] : [['hollowscout', 'Hollow Scout']];
    for (const [mkA, nm] of helpers) for (let i = 0; i < 2; i++) { const q = Gm.safeSpot(p.x + (i ? 2 : -2), p.z + 3), a = Gm.spawnMob(mkA, q.x, q.z, { team: 'summon' }); a.name = nm; a.timer = 70; a.hostilePC = false; }
    for (let i = 0; i < n; i++) { const q = Gm.safeSpot(s.x - 30 + (i % 3) * 3, s.z - 40 + i * 2), m = Gm.spawnMob(mk, q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = p; wake.ents.push(m); }
    if (boss) { const q = Gm.safeSpot(s.x - 26, s.z - 44), C = Gm.spawnMob('cranelistener', q.x, q.z, {}); C.hostilePC = true; C.ai.tgt = p; wake.ents.push(C); wake.C = C; Gm.bark(C, 'Do you hear it, too? Oh, do listen. It has nearly finished.'); }
    X.toast?.(`That is ${wake.w} of ${WAVES.length}.`, 'warn'); wake.t = 4; }
  if (wake.C && !wake.C.dead && wake.C.hp < wake.C.hpMax * .3 && !wake.Cgone) { wake.Cgone = true; Gm.bark(wake.C, 'No. Not here. It is down there. It has been keeping a place for me.'); Gm.removeEnt(wake.C); wake.ents = wake.ents.filter(e => e !== wake.C); }
}
function endWake() { wake = null; set('west9', 20); X.toast?.('Ironwater has held. The hum goes down again, into the ground. They say that Baron Crane went with it.', 'quest'); X.sfx?.('quest'); }
for (const k of ['vantry', 'ruby', 'ash']) topic(k, 'Ironwater held', () => st('west9') === 20 && (k === { combine: 'vantry', redmesa: 'ruby', hollow: 'ash' }[WS()]), () => [k === 'vantry' ? 'We held it. I had Dora on one side of me, and one of Ruby\'s boys on the other. ...The Baron went with them. I saw him go. He had taken his hat off, and he was carrying it. I called out to him. I have worked for him for sixteen years, and I called him by his first name.' : k === 'ruby' ? 'It was Crane. He was one of them. I have hated that man since I was nineteen years old. I had such plans for what I would say to him. And he went past me in his good coat, as if somebody was taking him to church.' : 'He has gone down to it. He will try to wake it, right up, and he will think that he is being kind.', 'Somebody has to go after him. I would do it, but I am old, and I do not trust myself. I have been hearing it all my life. You have only been hearing it for a week.'], () => { set('west9', 100); set('west10', 10); pay(300); rep(WS(), 10); });

// =====================================================================================================
// ACT 3: the thing that fell
// =====================================================================================================
QD.west10 = { name: 'Into Deepcut', mark: s => s === 10 ? spot('deepcut') : null, stages: { 10: 'Baron Crane has gone down into Deepcut, to whatever it is that hums at the bottom. Somebody has to go after him.', 100: 'I went down into Deepcut. I went past the place where the Combine had stopped digging, and after that nobody had dug it at all.' } };
QD.west11 = { name: 'The Baron\'s Bargain', mark: () => null, stages: { 10: 'Baron Crane is down there, in the deepest part, with the last of the Listeners.', 100: 'It is over between Baron Crane and me.' } };
QD.west12 = { name: 'The Counting Engine', mark: () => null, stages: { 10: 'At the bottom of Deepcut there is the heart of the thing that fell. It is called the Counting Engine, and it has almost finished counting.', 20: 'The Counting Engine is broken open. Its heart is in front of me, and it is still humming. I shall have to decide what is to become of it.', 100: 'I have decided what was to become of the Counting Engine.' } };
QD.west13 = { name: 'Whoever Holds the Water', mark: s => s === 10 ? spot(ally()[0]) : null, stages: { 10: () => `Everybody in the Reach is waiting to hear what happened under Deepcut. I will tell ${ally()[1]} first.`, 100: 'Things are different in the Red Reach now.' } };
X.deepcutGate = () => { if (st('west10') < 10) return false; if (st('west10') === 10) { set('west10', 100); set('west11', 10); } return enterDungeon('deepcut', { x: spot('deepcut').x, z: spot('deepcut').z, yaw: 0 }); };
const DC = ['###############', '#.....#H#.....#', '#.l.#.#.#.#.l.#', '#...#.....#...#', '###.###C###.###', '#s..#.....#..s#', '#.#.#.....#.#.#', '#.#...###...#.#', '#l..#.....#..l#', '###.#..E..#.###', '###############'];
const B0 = X.buildCell;
X.buildCell = id => id === 'deepcut' ? dungeon('deepcut', 'Deepcut, Below the Digging', DC, 'hum', { x: spot('deepcut').x, z: spot('deepcut').z, yaw: 0 }, (c, ch, x, z, { gb }) => {
  if (ch === 'l') c.mobs.push({ mob: 'listener', x, z }, { mob: 'listener', x: x + 1.5, z: z + 1 });
  if (ch === 's') c.mobs.push({ mob: 'hollowshell', x, z });
  if (ch === 'C') { c.objs.push({ kind: 'touch', id: 'cranespot', x, y: 0, z, r: 3, name: 'Baron Crane', verb: 'Speak', act: () => X.craneTalk?.() }); gb.push(x, 0, z); for (let i = 0; i < 6; i++) gb.cone(.3, 1.6 + i % 3 * .6, 5, { p: [Math.cos(i) * 2, .8, Math.sin(i) * 2], col: [0x3a5a6a, 0x9ae8f0], glow: .6 }); gb.pop(); }
  if (ch === 'H') { gb.push(x, 0, z); gb.sph(1.4, 12, 9, { p: [0, 1.8, 0], col: [0x2a6a7a, 0x9affe8], glow: 1 }); for (let i = 0; i < 4; i++) gb.torus(2.2 + i * .4, .1, 4, 18, { p: [0, 1.8, 0], r: [i * .8, i * .5, 0], col: 0x6a7080 }); gb.pop(); c.col.add({ x, z, r: 2 }); c.fires.push({ x, y: 2, z, c: [.4, 1, .9], day: 1 });
    c.objs.push({ kind: 'touch', id: 'enginecore', x, y: 0, z: z + 2.6, r: 2.6, name: 'The Heart of the Counting Engine', verb: 'Look', act: () => X.engineHeart?.() }); }
  if (ch === '.' && (Math.round(x * 3 + z * 7) % 13 === 0)) { gb.push(x, 0, z); for (let k = 0; k < 3; k++) gb.cone(.12, .7 + k * .3, 5, { p: [Math.sin(k * 2) * .3, .35, Math.cos(k * 2) * .3], col: [0x3a5a6a, 0x9ae8f0], glow: .4 }); gb.pop(); }
}) : B0?.(id) || null;
let engine = null;
X.craneTalk = () => { if (st('west11') !== 10 || G.ents.some(e => e.mk === 'cranelistener' && !e.dead && !e.gone)) return true; const k = say('Baron Silas Crane', ['He is standing in the middle of it, among the metal. His coat is torn, and there is a blue light in his eyes, going slowly round. "It counts," he says. "It has counted everybody in the Reach. It has counted all of your people, and all of the stars. It has nearly done. And then it will call, and somebody will come and take us home."', '"I came here to buy it," he says. "Can you imagine that? I had a paper for it. I only want to hear the end now. Come and stand here with me, it is much clearer. Please do not stand there. I would have to move you."'], '<button data-a="kill">Stand in the way</button><button data-a="free">Come up out of here, Crane.</button><button data-a="join">Let me hear it</button>');
  bind(k, { kill: () => { close(); const s = { x: G.player.x, z: G.player.z - 4 }, C = Gm.spawnMob('cranelistener', s.x, s.z, {}); C.hostilePC = true; C.ai.tgt = G.player; S.world.craneEnd = 'fought'; R.journal('I stood in Baron Crane\'s way. He fought me very hard, and he kept on turning his head, so as not to miss anything.'); },
    free: () => { close(); if (R.sk('speech') >= 55 || (S.world.westRep?.[WS()] || 0) >= 40) { S.world.craneEnd = 'saved'; set('west11', 100); set('west12', 10); X.toast?.('The light in his eyes goes dim. "Up?" he says. "Yes. There was an up. I had a garden." You turn him round by the shoulders. He goes away toward the ladder, one hand on the wall, like any other old man.', 'quest'); } else X.toast?.('"Up?" he says. He thinks about it quite hard. "No. I am sorry. I cannot remember where that was." He does not move. You will have to try something else.', 'warn'); },
    join: () => { close(); S.world.craneEnd = 'joined'; setFlag('heardHum'); set('west11', 100); set('west12', 10); X.toast?.('You stand beside him, and you listen. It goes right through you. It is so patient. Crane smiles at you, and moves over, so that you will have more room.', 'warn'); } });
  open(k, { name: 'crane' }); return true; };
on('kill', e => {
  if (G.cell?.id !== 'deepcut') return;
  if (e.mk === 'cranelistener' && !e.warLord && st('west11') === 10) { S.world.craneEnd = S.world.craneEnd || 'fought'; set('west11', 100); set('west12', 10); signet(); X.toast?.('Crane falls. The lights round him go out, one by one, as if somebody was going to bed.', 'quest'); }
  if (e.mk === 'countingengine' && st('west12') === 10) { set('west12', 20); X.toast?.('The Counting Engine breaks open. Its heart is still humming.', 'quest'); }
});
X.engineHeart = () => {
  if (st('west12') === 10) { if (!engine || engine.dead || engine.gone) { const q = { x: G.player.x, z: G.player.z - 6 }; engine = Gm.spawnMob('countingengine', q.x, q.z, {}); engine.hostilePC = true; engine.ai.tgt = G.player; Gm.bark(engine, 'COUNT. COUNT. COUNT.'); } return true; }
  if (st('west12') !== 20) return true;
  const dark = flag('heardHum');
  const k = say('The Heart of the Counting Engine', ['There is a ball of blue light, with rings of dark metal going round it, and it is ticking. You can feel it count. It counts the Reach, and the Vale, and the coast, and the stars over them. It has very nearly got to the end.'], `<button data-a="shut">Shut it down</button><button data-a="take">Take its power for the Reach</button>${dark ? '<button data-a="call">Let it finish counting</button>' : ''}`);
  bind(k, { shut: () => { close(); endHeart('shut'); }, take: () => { close(); endHeart('take'); }, call: () => { close(); endHeart('call'); } }); open(k, { name: 'heart' }); return true; };
function endHeart(how) { S.world.heartEnd = how; set('west12', 100); set('west13', 10); give('w_stariron'); X.sfx?.('quest');
  X.toast?.(how === 'shut' ? 'You pull the rings apart, and the light goes out. For a hundred years something has been counting, down here. It has stopped. You had not known how loud it was.' : how === 'take' ? 'You turn the rings, a little at a time, until the light is steady, and the hum has gone down to almost nothing. Up above you every lamp in Ironwater comes on at once.' : 'You let it finish. It gets to the end. There is a moment when there is no sound at all. And a very long way away, further than the stars, something lifts its head.', 'quest');
  R.journal(how === 'shut' ? 'I put a stop to the Counting Engine. I can still hear where the hum was.' : how === 'take' ? 'I have tamed the Counting Engine. It gives the Reach its light now, and it turns the pumps. It is still counting, very quietly.' : 'I let the Counting Engine finish. It has called home. I do not know who is going to answer, or how long it will take them.'); }
// the epilogue: whoever you stood with tells the Reach what happened, and the Reach takes its new shape
const RULER = { combine: 'vantry', redmesa: 'ruby', hollow: 'ash' };
for (const [side, k] of Object.entries(RULER)) topic(k, 'It is finished', () => st('west13') === 10 && WS() === side, () => {
  const h = S.world.heartEnd;
  return side === 'combine' ? ['The Baron has gone, and they have sent to ask who is in charge. I have written back and told them that it is me. I took the badge off, and I had a look at it, and I put it on again. It feels like a different one.', h === 'take' ? 'There is light for the whole town, and it is turning the pumps. There is going to be water for everybody. I will see to the price myself. I had thought of nothing. Do you think that I could make it nothing?' : 'We will dig for ore, and when we have got ore, we will stop. This was my father\'s. He was the last Marshal, before the Combine came. I would like you to wear it. I could not have.']
    : side === 'redmesa' ? ['There is no Combine, without him. It was all one man, and some paper. So the wagons are ours, and the water is, and I have got people coming up the hill to ask me what they owe. I stood there, and I thought, what do I say to them? I told them to bring a bucket.', 'You are one of my captains now. I do not give it to many people. You have to eat last, and you have to know what all of their names are.']
    : ['It is quiet, underneath. I took my sandals off, and I stood on it. The children came out this morning, and they are running about. I have not told them to stop. I cannot remember why I ever did.', h === 'call' ? 'But you let it call. I heard that. I do not know what I am to tell them. We will take it in turns to sit up at night, and look at the sky. You may come and take a turn, if you like. I will not ask you why you did it.' : 'You are Hollow-Friend. We have not had one before, not from the Vale. We had a word ready for it, all this time.']; },
  () => { set('west13', 100); const t = { combine: 'Marshal of the Reach', redmesa: 'Captain of the Red Mesa', hollow: 'Hollow-Friend' }[side]; S.world.westTitle = t; pay(900); give(side === 'combine' ? 'x_marshalstar' : side === 'redmesa' ? 'x_redbandana' : 'x_hollowfeather'); setFlag('westDone'); X.toast?.(`Title: ${t}`, 'skill'); R.journal(`Things are different in the Red Reach now, and they have a name for me. It is ${t}.`); });

// ---------- the tick ----------
let tT = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!S.world || !G.player) return; wakeTick(dt); if ((tT -= dt) > 0) return; tT = 1; ambTick(); }; }
X.westWarTest = { AMB, ambTick: () => { tT = 0; ambTick(); }, wake: () => wake, WAVES, engine: () => engine };
