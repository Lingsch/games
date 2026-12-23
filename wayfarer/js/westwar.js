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
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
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
const rep = (k, n) => { const r = S.world.westRep = S.world.westRep || { combine: 0, redmesa: 0, hollow: 0 }; r[k] += n; };
const say = (title, lines, foot) => { const k = card({ title, cls: 'sm', body: lines.map(l => `<p class="say">${l}</p>`).join(''), foot: foot || '<button data-a="close">Go on</button>' }); return k; };
// ---------- ambushes (as in tales.js) ----------
const AMB = [];
function ambush(q, stage, at, mobs, next, o = {}) { AMB.push({ q, stage, at, mobs, next, r: o.r || 32, night: o.night, say: o.say, done: o.done, ents: [] }); }
function ambTick() {
  for (const a of AMB) {
    if (st(a.q) !== a.stage) { a.ents = []; continue; } const at = typeof a.at === 'function' ? a.at() : a.at; if (!at) continue;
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
  10: 'Sheriff Vantry says riders from the Red Mesa have been taking water from the Dust Well at night, and the Combine\'s wagons go thirsty. He wants them stopped.',
  20: 'The Mesa riders at the Dust Well are dead. One of them was a boy of fifteen with a Combine water ticket in his pocket, unpaid.', 100: 'I told Sheriff Vantry about the Dust Well.' } };
topic('vantry', 'Any work for a stranger?', () => st('west4') === 100 && !st('west5'), ['Water. The Combine owns it, pipes it and sells it. Mesa riders have been drinking the Dust Well dry at night and not paying.', 'Go and sit by the well after dark. Make them pay. The Combine prefers coin, but it accepts other currencies.'], () => set('west5', 10));
ambush('west5', 10, () => spot('dustwell'), [['mesarider', 3], ['mesarider', 1, 'Jem Vossel', 1.6]], 20, { night: true, say: 'Riders with empty barrels, coming for the well. They see you and stop. Then they reach for their knives.' });
topic('vantry', 'The Dust Well', () => st('west5') === 20, ['Dead? Good. The Combine pays its debts.'], null, () => [
  { t: 'One was a boy with an unpaid water ticket.', then: () => { set('west5', 100); pay(150); rep('combine', 10); rep('redmesa', -10); R.journal('A boy died at the Dust Well over a water ticket. The Combine paid me 150.'); return { lines: ['Then he should have paid it. That is how tickets work.', 'Here. A hundred and fifty. You will find the Reach is simple, once you stop expecting it to be fair.'] }; } },
  { t: 'Here are their barrels. Done.', then: () => { set('west5', 100); pay(180); rep('combine', 15); rep('redmesa', -15); return { lines: ['Efficient. The Baron likes efficient. A hundred and eighty, and a good word upstairs.'] }; } }]);

QD.west6 = { name: 'The Wagon Job', mark: s => s === 10 ? { x: -950, z: -180 } : s === 20 ? spot('redmesa') : null, stages: {
  10: 'Ruby Carn wants the Combine\'s ore wagon. It runs from Deepcut to Ironwater along the Ore Road, with guards. She wants what is in it.',
  20: 'I took the Combine\'s ore wagon. The ore glows faintly and hums when you hold it.', 100: 'Ruby Carn has the Combine\'s ore.' } };
topic('ruby', 'Got any work?', () => flag('rubyMet') && !st('west6'), ['The Combine runs an ore wagon out of Deepcut every other day. Guards, a driver and a box of something they do not want anyone to see.', 'Stop it on the Ore Road, halfway down. Bring me the box. I will make it worth your while, and the Combine\'s very much not.'], () => set('west6', 10));
ambush('west6', 10, { x: -950, z: -180 }, [['combineguard', 3], ['combineguard', 1, 'Wagon Boss Harle', 1.6]], 20, { r: 36, say: 'The ore wagon creaks round the bend, and its guards see you before you see the wagon.', done: () => give('x_humore', 3) });
topic('ruby', 'The ore', () => st('west6') === 20 && has('x_humore', 3), ['This? This is what they are digging for? It sings. Listen. ...I do not like that.', 'Keep one. I am going to find out who in the Vale buys singing rocks. Here is your cut.'], () => { R.removeItem('x_humore', 2); set('west6', 100); pay(220); rep('redmesa', 15); rep('combine', -15); });

QD.west7 = { name: 'The Listeners', mark: s => s === 10 ? spot('crater') : s === 20 ? spot('hollow') : null, stages: {
  10: 'Mother Ash says people go missing from all three sides, and turn up at the crater at night, standing still and listening. The Hollowfolk call them Listeners. She wants to know who is calling them.',
  20: 'The Listeners at the crater attacked. One had a Combine signet ring: Baron Crane\'s mark.', 100: 'I told Mother Ash about the ring.' } };
topic('ash', 'What troubles the Hollow?', () => st('west4') === 100 && !st('west7'), ['People go missing. Combine miners, Mesa riders, our own. We find them at the crater, at night, standing still with their eyes open, listening.', 'Go to the crater after dark. Bring a weapon. Listeners do not like to be interrupted.'], () => set('west7', 10));
ambush('west7', 10, () => spot('crater'), [['listener', 4], ['listener', 1, 'A Listener in a Good Coat', 1.8]], 20, { night: true, r: 40, say: 'Figures standing in the crater, perfectly still. As one, they turn their heads toward you.', done: () => give('x_cranering') });
topic('ash', 'The Listeners', () => st('west7') === 20, ['A Combine signet. The Baron\'s own mark. So.', 'Crane has been listening. Twenty years in the Reach, and the hum got into him. Whatever he wants from Deepcut, it is not ore.'], () => { set('west7', 100); pay(140); rep('hollow', 15); R.journal('Baron Crane\'s signet was on a Listener at the crater. Mother Ash thinks the hum has had him for years.'); });

// ---------- Who owns the Reach ----------
QD.west8 = { name: 'Who Owns the Reach', mark: s => s === 10 ? spot('ironwater') : null, stages: {
  10: 'The Combine is going to blast Deepcut open, all the way down. Every side wants me with them when it happens: the Sheriff to guard the blast, Ruby Carn to steal the powder, Mother Ash to spoil it.',
  20: 'I have chosen a side for the night Deepcut opens.', 100: 'Deepcut is open, whatever anyone wanted.' } };
const act2 = () => ['west5', 'west6', 'west7'].filter(q => st(q) === 100).length >= 2;
topic('vantry', 'The blast at Deepcut', () => act2() && !st('west8'), ['Tomorrow night the Combine opens Deepcut. Powder, a lot of it, all the way to the bottom. The Baron wants what is down there and he is done waiting.', 'Stand with the Combine and you will be well paid. Stand anywhere else and you will be in my way.'], () => set('west8', 10));
topic('ruby', 'The blast at Deepcut', () => act2() && !st('west8'), ['They are going to blow the mine. Whatever sings in that ore, there is a lot more of it underneath.', 'The powder is in the shed behind Morrow\'s store. Steal it and there is no blast, and the Combine is a lot of money poorer. Come with me.'], () => set('west8', 10));
topic('ash', 'The blast at Deepcut', () => act2() && !st('west8'), ['They are going to wake it. Crane wants it awake.', 'If you are with us, ruin the powder. Wet it. It will look fine and it will not light. Nobody dies. Nobody wakes anything.'], () => set('west8', 10));
const SIDE = { combine: ['vantry', 'I will guard the blast.', 'Good. You will be paid in coin and in the Baron\'s gratitude. Only one of those spends.'], redmesa: ['ruby', 'I will steal the powder.', 'Ha! Tonight, then. Behind Morrow\'s. Do not get caught; I will not come for you.'], hollow: ['ash', 'I will spoil the powder.', 'Thank you, child. Wet powder never woke anyone.'] };
for (const [side, [k, t, reply]] of Object.entries(SIDE)) topic(k, 'I have chosen', () => st('west8') === 10 && !WS(), ['Well?'], null, () => [{ t, then: () => { S.world.westSide = side; rep(side, 25); set('west8', 20); for (const o of Object.keys(SIDE)) if (o !== side) rep(o, -10); setFlag('blastNight', dayOf() + 1); R.journal(`I chose ${side === 'combine' ? 'the Combine' : side === 'redmesa' ? 'the Red Mesa' : 'the Hollowfolk'} for the night Deepcut opens.`); return { lines: [reply] }; } }, { t: 'Not yet.', then: () => null }]);
// whatever you chose, the night comes and Deepcut opens: the Combine's charge, a stolen keg Ruby lights to spite them, or the Listeners digging from below
QD.west9 = { name: 'The Waking', mark: s => s === 10 ? spot('ironwater') : null, stages: {
  10: 'Deepcut opened anyway. Something came up out of it, and the Listeners are walking on Ironwater. Every side has to hold the town tonight, together or not at all.',
  20: 'Ironwater held. Baron Crane walked into Deepcut with the last of the Listeners. He went down, not out.', 100: 'The Reach knows about Crane now.' } };
let wake = null;
const WAVES = [['listener', 4], ['hollowshell', 2], ['listener', 3, 'crane']];
function wakeTick(dt) {
  if (st('west8') === 20 && dayOf() >= (flag('blastNight') || 1e9) && night()) { set('west8', 100); set('west9', 10); X.toast?.('A sound like the sky tearing. From the east, from Deepcut, a long hum rises and does not stop.', 'warn'); X.sfx?.('alarm'); R.journal(WS() === 'combine' ? 'The Combine blew Deepcut open. Something answered.' : WS() === 'redmesa' ? 'We took the powder. Someone lit it anyway, deep in the mine. Something answered.' : 'The powder was wet. The Listeners dug the rest of the way with their hands. Something answered.'); }
  const p = G.player; if (st('west9') !== 10 || !night() || !near(spot('ironwater'), 70)) return;
  if (!wake) { wake = { w: 0, ents: [], t: 0 }; X.toast?.('The hum, and under it, feet. Many feet. The Listeners are coming to Ironwater.', 'warn'); }
  wake.t -= dt; const live = wake.ents.filter(e => !e.dead && !e.gone);
  if (!live.length && wake.t <= 0) { if (wake.w >= WAVES.length) return endWake(); const [mk, n, boss] = WAVES[wake.w++], s = spot('ironwater'); wake.ents = [];
    const helpers = WS() === 'combine' ? [['combineguard', 'Combine Deputy']] : WS() === 'redmesa' ? [['mesarider', 'Mesa Rider']] : [['hollowscout', 'Hollow Scout']];
    for (const [mkA, nm] of helpers) for (let i = 0; i < 2; i++) { const q = Gm.safeSpot(p.x + (i ? 2 : -2), p.z + 3), a = Gm.spawnMob(mkA, q.x, q.z, { team: 'summon' }); a.name = nm; a.timer = 70; a.hostilePC = false; }
    for (let i = 0; i < n; i++) { const q = Gm.safeSpot(s.x - 30 + (i % 3) * 3, s.z - 40 + i * 2), m = Gm.spawnMob(mk, q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = p; wake.ents.push(m); }
    if (boss) { const q = Gm.safeSpot(s.x - 26, s.z - 44), C = Gm.spawnMob('cranelistener', q.x, q.z, {}); C.hostilePC = true; C.ai.tgt = p; wake.ents.push(C); wake.C = C; Gm.bark(C, 'You hear it too. Everyone does, at the end. Listen.'); }
    X.toast?.(`Wave ${wake.w} of ${WAVES.length}.`, 'warn'); wake.t = 4; }
  if (wake.C && !wake.C.dead && wake.C.hp < wake.C.hpMax * .3 && !wake.Cgone) { wake.Cgone = true; Gm.bark(wake.C, 'Not here. Down. It is waiting for me.'); Gm.removeEnt(wake.C); wake.ents = wake.ents.filter(e => e !== wake.C); }
}
function endWake() { wake = null; set('west9', 20); X.toast?.('Ironwater holds. The hum goes back down into the ground, and so, they say, did Crane.', 'quest'); X.sfx?.('quest'); }
for (const k of ['vantry', 'ruby', 'ash']) topic(k, 'Ironwater held', () => st('west9') === 20 && (k === { combine: 'vantry', redmesa: 'ruby', hollow: 'ash' }[WS()]), () => [k === 'vantry' ? 'Held. The Baron... the Baron walked into Deepcut with them. I watched. He did not look back.' : k === 'ruby' ? 'Crane. Crane was one of them. The man who owns the water walked down a hole with a crowd of sleepwalkers.' : 'Crane has gone down to it. He will try to wake it all the way.', 'Somebody has to go after him. I think you know who.'], () => { set('west9', 100); set('west10', 10); pay(300); rep(WS(), 10); });

// =====================================================================================================
// ACT 3: the thing that fell
// =====================================================================================================
QD.west10 = { name: 'Into Deepcut', mark: s => s === 10 ? spot('deepcut') : null, stages: { 10: 'Baron Crane has gone down Deepcut to whatever hums at the bottom. Someone has to follow him.', 100: 'I went down Deepcut, past where the Combine stopped digging and into something that was never dug.' } };
QD.west11 = { name: 'The Baron\'s Bargain', mark: () => null, stages: { 10: 'Baron Crane is waiting in the deep, with the last of the Listeners.', 100: 'I settled things with Baron Crane.' } };
QD.west12 = { name: 'The Counting Engine', mark: () => null, stages: { 10: 'At the bottom of Deepcut is the heart of the thing that fell: the Counting Engine. It is nearly done counting.', 20: 'The Counting Engine is broken open. Its heart is in front of me, still humming. What happens to it is up to me.', 100: 'The Counting Engine is settled, one way or another.' } };
QD.west13 = { name: 'Whoever Holds the Water', mark: () => null, stages: { 10: 'The Reach needs to hear what happened under Deepcut, from me.', 100: 'The Red Reach has a new shape.' } };
X.deepcutGate = () => { if (st('west10') < 10) return false; if (st('west10') === 10) { set('west10', 100); set('west11', 10); } return enterDungeon('deepcut', { x: spot('deepcut').x, z: spot('deepcut').z, yaw: 0 }); };
const DC = ['###############', '#.....#H#.....#', '#.l.#.#.#.#.l.#', '#...#.....#...#', '###.###C###.###', '#s..#.....#..s#', '#.#.#.....#.#.#', '#.#...###...#.#', '#l..#.....#..l#', '###.#..E..#.###', '###############'];
const B0 = X.buildCell;
X.buildCell = id => id === 'deepcut' ? dungeon('deepcut', 'Deepcut, Below the Digging', DC, 'hum', { x: spot('deepcut').x, z: spot('deepcut').z, yaw: 0 }, (c, ch, x, z, { gb }) => {
  if (ch === 'l') c.mobs.push({ mob: 'listener', x, z }, { mob: 'listener', x: x + 1.5, z: z + 1 });
  if (ch === 's') c.mobs.push({ mob: 'hollowshell', x, z });
  if (ch === 'C') { c.objs.push({ kind: 'touch', id: 'cranespot', x, y: 0, z, r: 3, name: 'Baron Crane', verb: 'Speak', act: () => X.craneTalk?.() }); gb.push(x, 0, z); for (let i = 0; i < 6; i++) gb.cone(.3, 1.6 + i % 3 * .6, 5, { p: [Math.cos(i) * 2, .8, Math.sin(i) * 2], col: [0x3a5a6a, 0x9ae8f0], glow: .6 }); gb.pop(); }
  if (ch === 'H') { gb.push(x, 0, z); gb.sph(1.4, 12, 9, { p: [0, 1.8, 0], col: [0x2a6a7a, 0x9affe8], glow: 1 }); for (let i = 0; i < 4; i++) gb.torus(2.2 + i * .4, .1, 4, 18, { p: [0, 1.8, 0], r: [i * .8, i * .5, 0], col: 0x6a7080 }); gb.pop(); c.col.add({ x, z, r: 2 }); c.fires.push({ x, y: 2, z, c: [.4, 1, .9] });
    c.objs.push({ kind: 'touch', id: 'enginecore', x, y: 0, z: z + 2.6, r: 2.6, name: 'The Heart of the Counting Engine', verb: 'Look', act: () => X.engineHeart?.() }); }
  if (ch === '.' && (Math.round(x * 3 + z * 7) % 13 === 0)) { gb.push(x, 0, z); for (let k = 0; k < 3; k++) gb.cone(.12, .7 + k * .3, 5, { p: [Math.sin(k * 2) * .3, .35, Math.cos(k * 2) * .3], col: [0x3a5a6a, 0x9ae8f0], glow: .4 }); gb.pop(); }
}) : B0?.(id) || null;
let engine = null;
X.craneTalk = () => { if (st('west11') !== 10) return true; const k = say('Baron Silas Crane', ['Crane stands among the metal coral, coat ruined, eyes full of slow blue light. "Twenty years," he says. "It counts. Every life in the Reach, every life in the Vale, every star. When it finishes, it calls home, and home comes."', '"I meant to own it. Now I just want to hear it finish. Stand with me. Hear it. Or stand in the way."'], '<button data-a="kill">Stand in the way</button><button data-a="free">Come up out of here, Crane.</button><button data-a="join">Let me hear it</button>');
  bind(k, { kill: () => { close(); const s = { x: G.player.x, z: G.player.z - 4 }, C = Gm.spawnMob('cranelistener', s.x, s.z, {}); C.hostilePC = true; C.ai.tgt = G.player; S.world.craneEnd = 'fought'; R.journal('I stood in Baron Crane\'s way. He fought like a man with nothing left but listening.'); },
    free: () => { close(); if (R.sk('speech') >= 55 || (S.world.westRep?.[WS()] || 0) >= 40) { S.world.craneEnd = 'saved'; set('west11', 100); set('west12', 10); X.toast?.('Something in Crane\'s eyes dims. "...Up," he says. "Yes. Up." He walks away toward the surface, an old man again.', 'quest'); } else X.toast?.('"Up? There is no up. Not any more." He does not move. You will have to try something else.', 'warn'); },
    join: () => { close(); S.world.craneEnd = 'joined'; setFlag('heardHum'); set('west11', 100); set('west12', 10); X.toast?.('You listen. The hum fills you, patient and enormous. Crane smiles, and steps aside.', 'warn'); } });
  open(k, { name: 'crane' }); return true; };
on('kill', e => {
  if (e.mk === 'cranelistener' && !e.warLord && st('west11') === 10) { S.world.craneEnd = S.world.craneEnd || 'fought'; set('west11', 100); set('west12', 10); give('x_cranering'); X.toast?.('Crane falls. The coral around him dims.', 'quest'); }
  if (e.mk === 'countingengine' && st('west12') === 10) { set('west12', 20); X.toast?.('The Counting Engine breaks open. Its heart is still humming.', 'quest'); }
});
X.engineHeart = () => {
  if (st('west12') === 10) { if (!engine || engine.dead) { const c = G.cell, q = { x: G.player.x, z: G.player.z - 6 }; engine = Gm.spawnMob('countingengine', q.x, q.z, {}); engine.hostilePC = true; engine.ai.tgt = G.player; Gm.bark(engine, 'COUNT. COUNT. COUNT.'); } return true; }
  if (st('west12') !== 20) return true;
  const dark = flag('heardHum');
  const k = say('The Heart of the Counting Engine', ['A sphere of slow blue light, held in rings of dark metal, ticking. You can feel it counting: the Reach, the Vale, the coast, the stars over them. It is almost done.'], `<button data-a="shut">Shut it down</button><button data-a="take">Take its power for the Reach</button>${dark ? '<button data-a="call">Let it finish counting</button>' : ''}`);
  bind(k, { shut: () => { close(); endHeart('shut'); }, take: () => { close(); endHeart('take'); }, call: () => { close(); endHeart('call'); } }); open(k, { name: 'heart' }); return true; };
function endHeart(how) { S.world.heartEnd = how; set('west12', 100); set('west13', 10); give('w_stariron'); X.sfx?.('quest');
  X.toast?.(how === 'shut' ? 'You pull the rings apart. The light goes out. For the first time in a hundred years, nothing under the Reach is counting.' : how === 'take' ? 'You turn the rings until the light steadies and the hum drops to a purr. Up above, every lamp in Ironwater flares at once.' : 'You let it finish. The count ends. Somewhere very far away, past the stars, something hears.', 'quest');
  R.journal(how === 'shut' ? 'I shut the Counting Engine down. The hum is gone.' : how === 'take' ? 'I tamed the Counting Engine. Its power runs the Reach now. It still counts, quietly.' : 'I let the Counting Engine finish. It called home. I do not know what answers, or when.'); }
// the epilogue: whoever you stood with tells the Reach what happened, and the Reach takes its new shape
const RULER = { combine: 'vantry', redmesa: 'ruby', hollow: 'ash' };
for (const [side, k] of Object.entries(RULER)) topic(k, 'It is finished', () => st('west13') === 10 && WS() === side, () => {
  const h = S.world.heartEnd;
  return side === 'combine' ? ['The Baron is gone and the Combine needs somebody. It is going to be me, with a badge that means something this time.', h === 'take' ? 'And power for the pumps. Water for everyone, at a price we can all pay. I will make sure of the price.' : 'We will dig for ore, not for whatever that was. Here: a marshal\'s star. The Reach has law now, and you are it.']
    : side === 'redmesa' ? ['The Combine is finished without Crane. The wagons are ours, the water is ours, and Ironwater pays us now. Funny how that works.', 'You are a Red Mesa captain now. Do not get respectable on me.']
    : ['The ground is quiet. Or quieter. The Hollowfolk can come out of the caves.', h === 'call' ? 'Except you let it call. We will be watching the sky now, child. Every night.' : 'You are Hollow-Friend now. That has never been said to anyone from the Vale.']; },
  () => { set('west13', 100); const t = { combine: 'Marshal of the Reach', redmesa: 'Captain of the Red Mesa', hollow: 'Hollow-Friend' }[side]; S.world.westTitle = t; pay(900); give(side === 'combine' ? 'x_marshalstar' : side === 'redmesa' ? 'x_redbandana' : 'x_hollowfeather'); setFlag('westDone'); X.toast?.(`Title: ${t}`, 'skill'); R.journal(`The Red Reach has a new shape, and a new name for me: ${t}.`); });

// ---------- the tick ----------
let tT = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!S.world || !G.player) return; wakeTick(dt); if ((tT -= dt) > 0) return; tT = 1; ambTick(); }; }
X.westWarTest = { AMB, ambTick: () => { tT = 0; ambTick(); }, wake: () => wake, WAVES, engine: () => engine };
