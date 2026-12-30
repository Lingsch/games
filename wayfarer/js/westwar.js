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
import { G, S, X, on, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { PH } from './places.js';
import { flat } from './world.js';
import { westNpc, westPoint, westObject, westExit } from './west.js';
import { animate, buildHuman, disposeModel, makeLook } from './chars.js';
import { NPCS } from './people.js';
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
// ---------- ambushes ----------
// Each fight has a fixed roster. Keep only defeated positions in the save.
// Going indoors, waiting or changing slots can replace any of the actors.
const AMB = [];
export function ambush(q, stage, at, mobs, next, o = {}) {
  const roster = mobs.flatMap(([mk, n, name, hpM]) => Array.from({ length: n }, (_, i) =>
    ({ mk, name, hpM, dx: (i - (n - 1) / 2) * 4, dz: name ? -17 : -12 + i % 2 * 3 })));
  const fight = { q, stage, at, mobs, next, r: 32, ...o, roster, ents: [] };
  AMB.push(fight);
  return fight;
}
const present = e => e && !e.gone && !e.dead && !e.raised && G.ents.includes(e);
const dismiss = e => { if (present(e)) Gm.removeEnt(e); };
function clearAmb(a) {
  a.ents.forEach(dismiss);
  a.ents = []; a.state = null;
}
function enemyMark(fight, fallback) {
  if (G.cell?.id !== 'vale' || !G.player) return fallback;
  let at = fallback, best = Infinity;
  for (const e of fight?.ents || []) if (present(e)) {
    const d = Math.hypot(e.x - G.player.x, e.z - G.player.z);
    if (d < best) { best = d; at = { x: e.x, z: e.z }; }
  }
  return at;
}
export function ambMark(id) {
  const a = AMB.find(a => a.q === id), at = typeof a.at === 'function' ? a.at() : a.at;
  return enemyMark(a.state === S.quests[id] && a, at);
}
function spawnAttacker(mk, x, z, slot) {
  const at = Gm.safeSpot(x, z), e = Gm.spawnMob(mk, at.x, at.z, {});
  e.westSlot = slot; e.hostilePC = true; e.ai.tgt = G.player; e.ai.alertT = 12;
  return e;
}
function recordDefeat(fight, e) {
  if (e.dead && !e.gone && fight.ents.includes(e)) fight.state.down[e.westSlot] = true;
}
on('kill', e => {
  if (!e.dead || e.gone || e.westSlot == null) return;
  for (const a of AMB) if (a.state && a.state === S.quests?.[a.q]) recordDefeat(a, e);
  if (wake && wake.state === S.world?.westWake) recordDefeat(wake, e);
});
on('enter', () => { AMB.forEach(clearAmb); clearWake(); });
function ambTick() {
  for (const a of AMB) {
    const state = S.quests[a.q];
    if (a.state && (a.state !== state || st(a.q) !== a.stage)) clearAmb(a);
    if (st(a.q) !== a.stage || G.player.dead) continue;
    for (const e of a.ents) recordDefeat(a, e);
    if (state.down && a.roster.every((_, i) => state.down[i])) {
      clearAmb(a); delete state.down;
      set(a.q, a.next); a.done?.(); X.toast?.(`${QD[a.q].name}: done here.`, 'quest');
      R.save(); continue;
    }
    const at = typeof a.at === 'function' ? a.at() : a.at;
    const live = a.ents.filter(present);
    if (!near(at, a.r * (live.length ? 3 : 1)) || (!live.length && a.night && !night())) {
      if (a.state) clearAmb(a);
      continue;
    }
    a.state = state; state.down ||= []; a.ents = live;
    if (!live.length) { X.toast?.(a.say || 'Trouble.', 'warn'); X.sfx?.('alarm'); }
    a.roster.forEach(({ mk, name, hpM, dx, dz }, i) => {
      if (state.down[i] || live.some(e => e.westSlot === i)) return;
      const m = spawnAttacker(mk, at.x + dx, at.z + dz, i);
      if (name) m.name = name;
      if (hpM) { m.hp = m.hpMax = Math.round(m.hpMax * hpM); m.lvl += 2; }
      a.ents.push(m);
    });
  }
}

// =====================================================================================================
// ACT 2: the three sides
// =====================================================================================================
QD.west5 = { name: 'Water Rights', mark: s => s === 10 ? ambMark('west5') : s === 20 ? westNpc('vantry') : null, localGoal: () => st('west5') === 20 && Q.speakTo('vantry'), stages: {
  10: 'Stop the riders at the Dust Well from 8 pm to half past four in the morning. They have been coming from the Red Mesa to take the water. The Combine\'s wagons have to go without. Sheriff Vantry wants somebody to stop them.',
  20: 'Report to Sheriff Vantry in Ironwater. The riders at the Dust Well are dead. They had come with barrels. One of them had a water ticket in his pocket. It had not been paid.', 100: 'I told Sheriff Vantry about the Dust Well.' } };
topic('vantry', 'Any work for a stranger?', () => st('west4') === 100 && !st('west5'), ['There is the well. The Combine owns it. They have riders from the Mesa coming to it at night, and drinking it dry, and there is nothing left in the morning for the wagons. I have been told to see to it.', 'Go and sit there after dark. You could ask them to pay. If they will not pay, then you know what I am asking you to do, and I would sooner not say it. I have a hundred and fifty for whoever does.'], () => { if (!st('west5')) set('west5', 10); });
ambush('west5', 10, () => spot('dustwell'), [['mesarider', 3], ['mesarider', 1, 'Jem Vossel', 1.6]], 20, { night: true, say: 'There are riders coming, with empty barrels. They see you, and stop. Nobody says anything. Then they reach for their knives.' });
topic('vantry', 'The Dust Well', () => st('west5') === 20, ['All of them? All right. That is done, then. Did you have to... No. Do not tell me. Sit down. There is the money.'], null, () => [
  { t: 'One of them had a water ticket on him. He had not been able to pay it.', then: () => { if (st('west5') !== 20) return; set('west5', 100); pay(150); rep('combine', 10); rep('redmesa', -10); R.journal('A man died at the Dust Well, because of a water ticket. The Combine paid me a hundred and fifty for it.'); return { lines: ['Let me see it. ...That is my signature. I wrote that one out myself. He stood just there, and he asked me if he could have until the end of the month.', 'Here is your hundred and fifty. I would like you to take it away with you. I do not want to have it in the drawer.'] }; } },
  { t: 'It is done. I have brought back their barrels.', then: () => { if (st('west5') !== 20) return; set('west5', 100); pay(180); rep('combine', 15); rep('redmesa', -15); return { lines: ['That was quick. The Baron will be pleased. I am to give you a hundred and eighty, and to say that he has heard your name. I would not be too glad about that, if I were you.'] }; } }]);

QD.west6 = { name: 'The Wagon Job', mark: s => s === 10 ? ambMark('west6') : s === 20 ? westNpc('ruby') : null, localGoal: () => st('west6') === 20 && Q.speakTo('ruby'), stages: {
  10: 'Stop the ore wagon halfway between Ironwater and Deepcut. It goes along the Ore Road, from Deepcut to Ironwater, and there are guards with it. Ruby wants to know what is in the box.',
  20: () => has('x_humore', 2) ? 'Take two lumps of singing ore to Ruby Carn on the Red Mesa. If you hold one, it hums.' : 'Tell Ruby what was in the box, or bring her two lumps of singing ore for full pay.',
  100: () => flag('wagonLost') ? 'I told Ruby what was in the box.' : 'Ruby Carn has the ore that the Combine did not want anybody to see.' } };
topic('ruby', 'Got any work?', () => flag('rubyMet') && !st('west6'), ['There is a wagon that comes out of Deepcut, every second day. It has a driver, and it has guards, and it has a box on it, with a cloth over it. I have robbed that road for fourteen years, and I have never seen them put a cloth over anything.', 'Stop it on the Ore Road, about halfway. Bring me the box. I will pay you for it. If the driver is a man with a red beard, then please do not hurt him. He used to give me a ride into town.'], () => { if (!st('west6')) set('west6', 10); });
ambush('west6', 10, { x: -950, z: -180 }, [['combineguard', 3], ['combineguard', 1, 'Wagon Boss Harle', 1.6]], 20, { r: 36, say: 'The ore wagon comes creaking round the bend. The guards have seen you.', done: () => give('x_humore', 3) });
topic('ruby', 'The ore', () => st('west6') === 20 && has('x_humore', 2), ['This is it? They have got four hundred men down there for this? ...It is singing. Listen to it. Lark, take the children over to the other fire.', 'Two will do. I do not want them all in the one place. I am going to find out who has been buying it. This is your share. I am not going to sleep near that, and I do not think that you should.'], () => { if (st('west6') !== 20 || !R.removeItem('x_humore', 2)) return; set('west6', 100); pay(220); rep('redmesa', 15); rep('combine', -15); });

topic('ruby', 'I lost the ore. I can tell you what was in the box.', () => st('west6') === 20 && !has('x_humore', 2),
  ['Singing? You are sure of that? I can give you fifty for the news. I would have given you more for the box.'], () => {
    if (st('west6') !== 20 || has('x_humore', 2)) return;
    setFlag('wagonLost'); set('west6', 100); pay(50); rep('redmesa', 5); rep('combine', -15);
  });

QD.west7 = { name: 'The Listeners', mark: s => s === 10 ? ambMark('west7') : s === 20 ? westNpc('ash') : null, localGoal: () => st('west7') === 20 && Q.speakTo('ash'), stages: {
  10: 'Find the Listeners at the crater from 8 pm to half past four in the morning. People have been going missing. There are some from the Combine, and some from the Mesa, and some from the Hollow. At night they are found in the crater, standing quite still, and listening. The Hollowfolk call them Listeners. Mother Ash wants to know who is calling them there.',
  20: 'Tell Mother Ash about the signet at the Hollow. The Listeners at the crater came at me. One of them had on a good coat, and a signet ring. It is the mark of Baron Crane.', 100: 'I told Mother Ash about the ring.' } };
topic('ash', 'What troubles the Hollow?', () => st('west4') === 100 && !st('west7'), ['They go missing. There are miners from the Combine, and riders from the Mesa, and there are our own. We find them at the crater, when it is dark. They are standing up, and their eyes are open, and they are listening. I found my own sister\'s boy there. I said his name to him, and he said, "Hush."', 'Will you go there, after dark? See who it is that they are listening to. You had better take something to fight with. They are quite gentle, until you stand between them and the sound.'], () => { if (!st('west7')) set('west7', 10); });
ambush('west7', 10, () => spot('crater'), [['listener', 4], ['listener', 1, 'A Listener in a Good Coat', 1.8]], 20, { night: true, r: 40, say: 'There are people standing in the crater. They are quite still. Then all of them turn their heads at the same time, and look at you.', done: signet });
topic('ash', 'The Listeners', () => st('west7') === 20, ['That is the Combine\'s mark. That is the Baron\'s own. Give me your arm. I would like to sit down.', 'Then he has been hearing it as well. He has been here for twenty years, and his bed is right over the shaft. We always thought that he was only greedy. I used to curse him, every night. The poor man.'], () => { if (st('west7') !== 20) return; set('west7', 100); pay(140); rep('hollow', 15); R.journal('One of the Listeners at the crater was wearing Baron Crane\'s signet. Mother Ash thinks that he has been hearing the hum for years.'); });

// ---------- West reports ----------
// A dead leader cannot receive the news. Leave it for their people at
// Ironwater's own board. Keep the allegiance and the ordinary reward path.
const westLeader = () => SIDE[WS()]?.[0] || 'vantry';
const leaderAway = k => !!S.npc?.[k]?.dead || (!!flag('westRuin') && k !== 'vantry' && !S.followers?.includes(k));
const missingLeader = () => leaderAway(westLeader());
export const reportBoard = () => {
  const town = spot('ironwater');
  return town && G.cells.vale.objs?.find(o => o.kind === 'board' && Math.hypot(o.x - town.x, o.z - town.z) < 12);
};
const westReportAt = () => missingLeader() ? reportBoard() || spot('ironwater') : westNpc(westLeader()) || spot(ally()[0]);
const westReportGoal = () => !missingLeader() && Q.speakTo(westLeader());
const westReportText = () => missingLeader() ? 'Post a report on the Ironwater notice board' : 'Report to ' + ally()[1];
{
  const notices = X.boardItems;
  X.boardItems = () => {
    const rows = notices?.() || [];
    const q = st('west9') === 20 ? 'west9' : st('west13') === 10 ? 'west13' : null;
    if (!q || !missingLeader() || !near(reportBoard(), 5)) return rows;
    const world = S.world;
    return [{
      title: q === 'west9' ? 'Ironwater held' : 'It is finished',
      text: `${ally()[1]} is gone. Leave word here for the people who stood with you.`,
      state: 'Post your report.',
      take() {
        if (S.world !== world || !missingLeader() || !near(reportBoard(), 5)) return;
        if (q === 'west9' && st(q) === 20) finishWest9();
        if (q === 'west13' && st(q) === 10) finishWest13();
      }
    }, ...rows];
  };
}

// ---------- Who owns the Reach ----------
const WEST_JOBS = { vantry: 'west5', ruby: 'west6', ash: 'west7' };
X.westLeaders = () => Object.keys(WEST_JOBS).filter(k => !leaderAway(k));
const act2 = X.westBlastReady = () => {
  const done = Object.values(WEST_JOBS).filter(q => st(q) === 100).length, available = X.westLeaders();
  return done >= 2 || (available.length === 1 && st(WEST_JOBS[available[0]]) === 100);
};
// Show the open contracts before the player has to commit to a side.
function prospects() {
  const keys = X.westLeaders();
  return act2() ? keys : keys.filter(key => !st(WEST_JOBS[key]));
}
function leadText() {
  const keys = X.westLeaders(), jobs = Object.values(WEST_JOBS);
  if (!keys.length) return 'No faction leader remains in the Reach.';
  if (act2()) return 'Ask a leader about the blast at Deepcut. I can hear them out before I choose a side.';
  const n = jobs.filter(q => st(q) === 100).length;
  const todo = keys.filter(k => st(WEST_JOBS[k]) !== 100);
  const who = { vantry: 'Sheriff Vantry in Ironwater', ruby: 'Ruby Carn at the Red Mesa', ash: 'Mother Ash at the Hollow' };
  const first = keys.length === 1 ? 'Help ' + who[keys[0]] : n ? 'Finish a job for a second leader' : 'Do a job for each of two leaders';
  return first + '. ' + todo.map(k => who[k] + (st(WEST_JOBS[k]) ? ' has given me work.' : ' may have work for me.')).join(' ');
}
function nearestLeader(keys = X.westLeaders()) {
  const p = G.cell?.outdoor ? G.player : G.cell?.backTo;
  let at = null, best = Infinity;
  for (const key of keys) {
    const m = westNpc(key);
    if (!m) continue;
    const d = p ? Math.hypot(m.x - p.x, m.z - p.z) : 0;
    if (d < best) { at = m; best = d; }
  }
  return at;
}
QD.west8 = { name: 'Who Owns the Reach', mark: s => s === 5 ? nearestLeader(prospects()) : s === 10 ? nearestLeader() : s === 20 ? spot('ironwater') : null,
  localGoal: c => {
    if (st('west8') === 20) return westExit(c, blastText().split('.')[0]);
    const leads = st('west8') === 5 ? prospects() : X.westLeaders();
    return Q.speakTo(...leads) || westExit(c);
  }, stages: {
  5: leadText,
  10: () => 'Choose a side. ' + X.westLeaders().map(k => ({
    vantry: 'Sheriff Vantry wants me to guard the blast in Ironwater.',
    ruby: 'Ruby Carn wants to steal the powder for the Red Mesa.',
    ash: 'Mother Ash wants it spoiled for the Hollowfolk.'
  })[k]).join(' '),
  20: () => blastText(), 100: 'Deepcut is open. It did not matter what any of us had wanted.' } };
topic('vantry', 'The blast at Deepcut', () => act2() && st('west8') < 10 && !leaderAway('vantry'), ['It is tomorrow night. They are going to open Deepcut. They have put powder all the way down it, more than I have ever seen. The Baron says that he is tired of waiting. He has said it to me four times. I do not think that he remembers the other three.', 'If you stand with us, then you will be paid, and paid well. If you stand anywhere else then I shall have to stand in front of you. I hope that you will not make me do that.'], () => { if (st('west8') < 10) set('west8', 10); });
topic('ruby', 'The blast at Deepcut', () => act2() && st('west8') < 10 && !leaderAway('ruby'), ['They are going to blow the mine. We have had that stuff here for a week, and I have got two men who will not come away from the box. There must be a whole mountain of it under there.', 'The powder is in the shed behind Morrow\'s. If we take it, then there is no blast, and nobody will have to find out. Will you come with me? I am not asking any of the young ones.'], () => { if (st('west8') < 10) set('west8', 10); });
topic('ash', 'The blast at Deepcut', () => act2() && st('west8') < 10 && !leaderAway('ash'), ['They are going to wake it up. That is what he wants. He does not know why he wants it.', 'If you are with us, then go to the shed, and put water on the powder. It will look the same as before. They will light it, and nothing is going to happen, and they will all stand there and feel foolish. Nobody will be hurt. That is all that I have ever wanted out of anybody.'], () => { if (st('west8') < 10) set('west8', 10); });
const SIDE = { combine: ['vantry', 'I will guard the blast.', 'Good. I am glad. You will be paid for it, and the Baron will be grateful to you. I do not know what that is worth now. I used to know.'], redmesa: ['ruby', 'I will steal the powder.', 'I hoped that you would! Tomorrow night, then. Behind Morrow\'s, when the lamp goes out. If it goes wrong then you are to run, and you are not to look round for me.'], hollow: ['ash', 'I will spoil the powder.', 'Thank you, child. Take the big can. Nobody ever looks at somebody with a watering can.'] };
for (const [side, [k, t, reply]] of Object.entries(SIDE)) topic(k, 'I have chosen', () => st('west8') === 10 && !leaderAway(k), ['Well?'], null, () => [{ t, then: () => { if (st('west8') !== 10 || leaderAway(k)) return; S.world.westSide = side; rep(side, 25); set('west8', 20); for (const o of Object.keys(SIDE)) if (o !== side) rep(o, -10); setFlag('blastNight', dayOf() + 1); R.journal(`I am going to be with ${side === 'combine' ? 'the Combine' : side === 'redmesa' ? 'the Red Mesa' : 'the Hollowfolk'}, on the night that they open Deepcut.`); R.save(); return { lines: [reply] }; } }, { t: 'Not yet.', then: () => null }]);
// The Waking begins on the promised evening. After midnight belongs to
// the previous night's watch. If you miss it, a later watch still works.
const watchDay = () => dayOf() - (hourOf() < 4.5 ? 1 : 0);
const blastDay = () => flag('blastNight') ?? S.quests.west8?.day ?? dayOf();
function blastText() {
  const when = blastDay() > dayOf() ? 'tomorrow at eight in the evening'
    : night() && watchDay() >= blastDay() ? 'now' : 'at eight this evening';
  return `Be outside in Ironwater ${when}. ${SIDE[WS()]?.[1] || ''}`;
}
QD.west9 = { name: 'The Waking', mark: s => s === 10 ? enemyMark(wake?.state === S.world.westWake && wake, spot('ironwater')) : s === 20 ? westReportAt() : null,
  localGoal: () => st('west9') === 20 && westReportGoal(), stages: {
  10: () => {
    const i = S.world.westWake?.index || 0;
    const order = night() || wake ? 'Defend Ironwater' : 'Return to Ironwater at eight this evening';
    return `${order} against wave ${i + 1} of ${WAVES.length}. Deepcut is open. Every side will have to hold the town together. The watch runs from eight at night until half past four in the morning.`;
  },
  20: () => `${westReportText()}. Ironwater held. ${craneName()} went down into Deepcut with the last of the Listeners.`,
  100: 'They all know about Crane now, everywhere in the Reach.' } };
let wake = null;
const WAVES = [['listener', 4], ['hollowshell', 2], ['listener', 3, 'crane']];
const craneName = () => S.npc?.crane?.dead ? 'Crane’s Echo' : 'Baron Crane';
function clearCrane() {
  if (!wake?.C) return;
  for (const m of [...G.ents]) if (m.owner === wake.C) dismiss(m);
  dismiss(wake.C);
  wake.C = null;
}
function clearWake() {
  if (!wake) return;
  clearCrane();
  wake.ents.forEach(dismiss); wake.friends.forEach(dismiss);
  wake = null;
}
function startWatch(state) {
  const p = G.player;
  wake = { state, w: state.index + 1, ents: [], friends: [], t: 4 };
  const [mk, name] = WS() === 'redmesa' ? ['mesarider', 'Mesa Rider']
    : WS() === 'hollow' ? ['hollowscout', 'Hollow Scout'] : ['combineguard', 'Combine Deputy'];
  for (const dx of [-2, 2]) {
    const at = Gm.safeSpot(p.x + dx, p.z + 3), e = Gm.spawnMob(mk, at.x, at.z, { team: 'summon' });
    e.name = name; e.hostilePC = false; e.timer = 70; wake.friends.push(e);
  }
  X.toast?.(`Ironwater, wave ${wake.w} of ${WAVES.length}. Two of our people have come to help.`, 'warn');
}
function wakeTick(dt) {
  const world = S.world, town = spot('ironwater');
  if (wake && (wake.state !== world.westWake || st('west9') !== 10 || G.cell?.id !== 'vale')) clearWake();
  if (G.player.dead) return;
  if (st('west8') === 20 && night() && watchDay() >= blastDay()) {
    set('west8', 100);
    if (!st('west9')) set('west9', 10);
    X.toast?.('There is a noise as if the sky had been torn. It comes from Deepcut. Then there is a hum, and it goes up, and it does not stop.', 'warn');
    X.sfx?.('alarm');
    R.journal(WS() === 'combine' ? 'The Combine has blown Deepcut open. Something has answered.' : WS() === 'redmesa' ? 'We took the powder. Somebody lit some more, deep down in the mine. Something has answered.' : 'The powder was wet. The Listeners dug the rest of the way with their hands. Something has answered.');
    R.save();
  }
  if (st('west9') !== 10) return;
  if (wake) {
    wake.t -= dt;
    for (const e of wake.ents) recordDefeat(wake, e);
    const C = wake.C;
    if (C && present(C) && C.hp < C.hpMax * .3) {
      Gm.bark(C, 'No. Not here. It is down there. It has been keeping a place for me.');
      wake.state.down[C.westSlot] = true;
      clearCrane();
    } else if (C && !present(C)) clearCrane();
    // Waiting removes everybody, including the volunteers. Never count it as a win.
    if (!near(town, 90) || ![...wake.ents, ...wake.friends].some(e => !e.gone && G.ents.includes(e))) clearWake();
  }
  const state = world.westWake;
  if (state) {
    const [, n, boss] = WAVES[state.index];
    if (state.down.filter(Boolean).length === n + (boss ? 1 : 0)) {
      if (wake?.t > 0) return;
      clearWake();
      if (++state.index === WAVES.length) return endWake();
      state.down = [];
      R.save();
    }
  }
  if (!wake && (!night() || !near(town, 70))) return;
  const wave = world.westWake ||= { index: 0, down: [] };
  if (!wake) startWatch(wave);
  const [mk, count, boss] = WAVES[wave.index];
  wake.ents = wake.ents.filter(present);
  for (let i = 0; i < count; i++) {
    if (wave.down[i] || wake.ents.some(e => e.westSlot === i)) continue;
    const m = spawnAttacker(mk, town.x - 30 + (i % 3) * 4, town.z - 40 + i * 2, i);
    wake.ents.push(m);
  }
  if (boss && wave.down[count]) wake.Cgone = true;
  if (boss && !wake.C && !wake.Cgone) {
    const C = wake.C = spawnAttacker('cranelistener', town.x - 26, town.z - 44, count);
    // His three escorts already belong to the final wave. The timed
    // summon loop used to add more every time the fight ran long.
    C.def = { ...C.def, summons: null };
    if (S.npc?.crane?.dead) C.name = craneName();
    wake.ents.push(C);
    Gm.bark(C, 'Do you hear it, too? Oh, do listen. It has nearly finished.');
  }
}
function endWake() {
  delete S.world.westWake;
  set('west9', 20); X.sfx?.('quest');
  X.toast?.('Ironwater has held. The hum goes down again, into the ground.', 'quest');
  R.journal(`Ironwater held. ${craneName()} went back down into Deepcut.`);
  R.save();
}
function finishWest9() {
  if (st('west9') !== 20) return;
  set('west9', 100); if (!st('west10')) set('west10', 10);
  pay(300); rep(SIDE[WS()] ? WS() : 'combine', 10); R.save();
}
for (const k of ['vantry', 'ruby', 'ash']) topic(k, 'Ironwater held', () => st('west9') === 20 && k === westLeader() && !missingLeader(), () => [k === 'vantry' ? 'We held it. I had Dora on one side of me, and one of Ruby\'s boys on the other. ...The Baron went with them. I saw him go. He had taken his hat off, and he was carrying it. I called out to him. I have worked for him for sixteen years, and I called him by his first name.' : k === 'ruby' ? 'It was Crane. He was one of them. I have hated that man since I was nineteen years old. I had such plans for what I would say to him. And he went past me in his good coat, as if somebody was taking him to church.' : 'He has gone down to it. He will try to wake it, right up, and he will think that he is being kind.', 'Somebody has to go after him. I would do it, but I am old, and I do not trust myself. I have been hearing it all my life. You have only been hearing it for a week.'], () => { if (k === westLeader() && !missingLeader()) finishWest9(); });

// =====================================================================================================
// ACT 3: the thing that fell
// =====================================================================================================
QD.west10 = { name: 'Into Deepcut', localGoal: c => st('west10') === 10 && westExit(c, 'Leave for Deepcut'), mark: s => s === 10 ? deepGate() : null, stages: {
  10: () => `${craneName()} has gone down into Deepcut, to whatever it is that hums at the bottom. Somebody has to go after him.`,
  100: 'I went down into Deepcut. I went past the place where the Combine had stopped digging, and after that nobody had dug it at all.' } };
QD.west11 = { name: "The Baron's Bargain", mark: s => s === 10 ? deepGate() : null, localGoal: deepGoal, stages: {
  10: () => `${craneName()} is down there, in the deepest part, with the last of the Listeners.`, 100: 'It is over between Baron Crane and me.' } };
QD.west12 = { name: 'The Counting Engine', mark: s => s === 10 || s === 20 ? deepGate() : null, localGoal: deepGoal, stages: {
  10: 'At the bottom of Deepcut there is the heart of the thing that fell. It is called the Counting Engine, and it has almost finished counting.',
  20: 'The Counting Engine is broken open. Its heart is in front of me, and it is still humming. I shall have to decide what is to become of it.',
  100: 'I have decided what was to become of the Counting Engine.' } };
QD.west13 = { name: 'Whoever Holds the Water', mark: s => s === 10 ? westReportAt() : null,
  localGoal: c => st('west13') === 10 && (c?.id === 'deepcut' ? westExit(c, 'Leave Deepcut for the Reach') : westReportGoal()),
  stages: { 10: () => `${westReportText()}. Everybody in the Reach is waiting to hear what happened under Deepcut.`, 100: 'Things are different in the Red Reach now.' } };

const deepGate = () => westObject('deepcutgate', 'deepcut');
function deepGoal(c) {
  if (c?.id !== 'deepcut') return;
  const boss = deepBoss();
  if (boss) return westPoint(boss, boss.mk === 'cranelistener' ? 'Stand against Crane' : 'Break open the Counting Engine');
  if (st('west11') === 10) return westPoint(deepObject('cranespot'), 'Speak to ' + craneName());
  if (st('west12') === 10 || st('west12') === 20)
    return westPoint(deepObject('enginecore'), st('west12') === 20 ? 'Decide the fate of the Heart' : 'Examine the Heart of the Counting Engine');
}
// There is only one Baron. The office stays empty while he is below.
{ const where = X.whereOver; X.whereOver = (n, h) => n.id === 'crane' && S.quests && (st('west9') || st('west10')) && S.world.craneEnd !== 'saved'
  ? { gone: true } : where?.(n, h); }
X.deepcutGate = () => {
  if (st('west10') === 10) { set('west10', 100); if (!st('west11')) set('west11', 10); }
  if (st('west10') !== 100) return false;
  return enterDungeon('deepcut', { x: spot('deepcut').x, z: spot('deepcut').z, yaw: 0 });
};
// Open both shoulders of the Heart. The walls at the mouths of the
// side passages screen their guards, with supplies tucked behind them.
// The order of the ten guards is also the order of their saved defeat keys.
const DC = [
  '###############',
  '#.....#H#.....#',
  '#.l.#.....#.l.#',
  '#...#.....#...#',
  '###.#..C..#.###',
  '#s..#.....#..s#',
  '#.#.#.....#.#.#',
  '#.#...###...#.#',
  '#l..#.....#..l#',
  '##O.#..E..#.O##',
  '###############'];
const B0 = X.buildCell;
X.buildCell = id => id === 'deepcut' ? dungeon('deepcut', 'Deepcut, Below the Digging', DC, 'hum', { x: spot('deepcut').x, z: spot('deepcut').z, yaw: 0 }, (c, ch, x, z, { gb }) => {
  if (ch === 'l') c.mobs.push({ mob: 'listener', x, z }, { mob: 'listener', x: Math.sign(x) * 16, z: z < 0 ? -4 : 12 });
  if (ch === 'O') PH.container('sack', 'sack', x, z, 0, { cell: c, y: 0, id: x < 0 ? 'deepcut_kit' : 'deepcut_pack',
    name: x < 0 ? "A Miner's Kit" : "A Listener's Pack", items: x < 0 ? [['p_heal2', 1], ['arrow_iron', 12]] : [['p_mana', 2], ['p_stam', 1], ['x_humore', 1]] });
  if (ch === 's') c.mobs.push({ mob: 'hollowshell', x, z });
  if (ch === 'C') { c.objs.push({ kind: 'touch', id: 'cranespot', x, y: 0, z, r: 3, name: 'Baron Crane', verb: 'Speak', act: () => X.craneTalk?.() }); gb.push(x, 0, z); for (let i = 0; i < 6; i++) gb.cone(.3, 1.6 + i % 3 * .6, 5, { p: [Math.cos(i) * 2, .8, Math.sin(i) * 2], col: [0x3a5a6a, 0x9ae8f0], glow: .6 }); gb.pop(); }
  if (ch === 'H') { gb.push(x, 0, z); gb.sph(1.4, 12, 9, { p: [0, 1.8, 0], col: [0x2a6a7a, 0x9affe8], glow: 1 }); for (let i = 0; i < 4; i++) gb.torus(2.2 + i * .4, .1, 4, 18, { p: [0, 1.8, 0], r: [i * .8, i * .5, 0], col: 0x6a7080 }); gb.pop(); c.col.add({ x, z, r: 2 }); c.fires.push({ x, y: 2, z, c: [.4, 1, .9], day: 1 });
    c.objs.push({ kind: 'touch', id: 'enginecore', x, y: 0, z: z + 2.6, r: 2.6, name: 'The Heart of the Counting Engine', verb: 'Look', act: () => X.engineHeart?.() }); }
  if (ch === '.' && (Math.round(x * 3 + z * 7) % 13 === 0)) { gb.push(x, 0, z); for (let k = 0; k < 3; k++) gb.cone(.12, .7 + k * .3, 5, { p: [Math.sin(k * 2) * .3, .35, Math.cos(k * 2) * .3], col: [0x3a5a6a, 0x9ae8f0], glow: .4 }); gb.pop(); }
}) : B0?.(id) || null;

// Save the fight, never a reference to an actor. The record's identity also
// keeps a late kill from another save or the Foreman upstairs out of this one.
const deepObject = id => G.cell?.objs?.find(o => o.id === id);
const inDeepcut = () => G.cell?.id === 'deepcut' && G.player && !G.player.dead;
function deepBoss() {
  const b = S.world?.deepcutBattle;
  return b && G.ents.find(e => e.deepcutBattle === b && !e.gone && !e.dead && !e.remove);
}
// The man at the spires is part of the conversation. Keep him out of
// combat and out of the office until the player makes a choice.
const craneLook = () => ({ ...NPCS.crane.look, female: false, old: true, iris: '#7affc8',
  ...(S.npc.crane?.dead ? { kind: 'ghost' } : {}) });
let craneFigure = null;
function clearFigure() {
  if (!craneFigure) return;
  craneFigure.root.removeFromParent();
  disposeModel(craneFigure);
  craneFigure = null;
}
function deepPrompts() {
  const crane = deepObject('cranespot'), core = deepObject('enginecore');
  if (crane) {
    crane.gone = st('west11') !== 10 || !!S.world.deepcutBattle;
    crane.name = craneName();
    if (crane.gone) clearFigure();
    else if (!craneFigure) {
      craneFigure = buildHuman(makeLook('npc_crane', craneLook()));
      craneFigure.root.position.set(crane.x, 0, crane.z);
      G.cell.group.add(craneFigure.root);
      animate(craneFigure, 0, { speed: 0 });
    }
  }
  if (core) {
    core.gone = st('west12') === 100 || S.world.deepcutBattle?.mk === 'countingengine';
    core.verb = st('west12') === 20 ? 'Decide' : 'Look';
  }
}
function deepBattle() {
  if (!inDeepcut()) return;
  const b = S.world.deepcutBattle;
  if (!b) return;
  const crane = b.mk === 'cranelistener';
  if (st(crane ? 'west11' : 'west12') !== 10) { delete S.world.deepcutBattle; deepPrompts(); return; }
  let e = deepBoss();
  if (!e) {
    // Both positions face the player across clear floor. In particular,
    // never put the Engine behind the Heart or through its back wall.
    e = Gm.spawnMob(b.mk, G.player.x > 0 ? -5 : 5, crane ? -6 : -10,
      crane ? { tune: look => Object.assign(look, craneLook()) } : {});
    e.deepcutBattle = b;
    e.def = { ...e.def, reinforceAt: crane ? [.55] : [.7, .35] };
    if (crane) {
      e.delveStep = true;
      if (S.npc.crane?.dead) e.name = craneName();
    }
    if (b.hp > 0) e.hp = Math.min(e.hpMax, b.hp);
    e.ai.reinforced = b.calls || 0;
    e.hostilePC = true; e.ai.tgt = G.player; e.ai.alertT = 12;
    if (!crane) Gm.bark(e, 'COUNT. COUNT. COUNT.');
    deepPrompts();
  }
  b.hp = e.hp; b.calls = e.ai.reinforced;
}
on('enter', () => {
  if (craneFigure && craneFigure.root.parent !== G.cell?.group) clearFigure();
  if (!inDeepcut()) return;
  // Earlier saves marked Crane 'fought' as soon as he drew his staff.
  if (st('west11') === 10 && S.world.craneEnd === 'fought') {
    delete S.world.craneEnd;
    S.world.deepcutBattle ||= { mk: 'cranelistener' };
  }
  deepBattle(); deepPrompts();
});
function craneDone(end) {
  S.world.craneEnd = end;
  set('west11', 100); set('west12', 10);
  deepPrompts();
  if (!G.player.dead) R.save();
}
X.craneTalk = () => {
  if (!inDeepcut() || st('west11') !== 10 || S.world.deepcutBattle) return true;
  const world = S.world, echo = !!S.npc.crane?.dead;
  const ready = () => world === S.world && inDeepcut() && st('west11') === 10 && !world.deepcutBattle;
  const k = say(echo ? craneName() : 'Baron Silas Crane', [
    ...(echo ? ['You have seen him dead. The metal remembers him as he was.'] : []),
    'He is standing in the middle of it, among the metal. His coat is torn, and there is a blue light in his eyes, going slowly round. "It counts," he says. "It has counted everybody in the Reach. It has counted all of your people, and all of the stars. It has nearly done. And then it will call, and somebody will come and take us home."', '"I came here to buy it," he says. "Can you imagine that? I had a paper for it. I only want to hear the end now. Come and stand here with me, it is much clearer. Please do not stand there. I would have to move you."'], '<button data-a="kill">Stand in the way</button><button data-a="free">Come up out of here, Crane.</button><button data-a="join">Let me hear it</button>');
  bind(k, {
    kill: () => {
      if (!ready()) return;
      close(); world.deepcutBattle = { mk: 'cranelistener' }; deepBattle();
      R.journal("I stood in Baron Crane's way. He fought me very hard, and he kept on turning his head, so as not to miss anything.");
    },
    free: () => {
      if (!ready()) return;
      close();
      if (R.sk('speech') < 55 && (world.westRep?.[WS()] || 0) < 40) {
        X.toast?.('"Up?" he says. He thinks about it quite hard. "No. I am sorry. I cannot remember where that was." He does not move. You will have to try something else.', 'warn');
        return;
      }
      craneDone('saved');
      X.toast?.(echo ? '"I had a garden," he says. For a little while the light holds the shape of a man. Then it goes out.' : 'The light in his eyes goes dim. "Up?" he says. "Yes. There was an up. I had a garden." You turn him round by the shoulders. He goes away toward the ladder, one hand on the wall, like any other old man.', 'quest');
    },
    join: () => {
      if (!ready()) return;
      close(); setFlag('heardHum'); craneDone('joined');
      X.toast?.('You stand beside him, and you listen. It goes right through you. It is so patient. Crane smiles at you, and moves over, so that you will have more room.', 'warn');
    }
  });
  open(k, { name: 'crane' }); return true;
};
on('kill', e => {
  const b = S.world?.deepcutBattle;
  if (!b || G.cell?.id !== 'deepcut' || e.deepcutBattle !== b || e.mk !== b.mk || e.warLord || !G.ents.includes(e)) return;
  delete S.world.deepcutBattle;
  for (const m of G.ents) if (m.owner === e && m.team !== 'summon' && !m.dead) m.timer = 0;
  if (e.mk === 'cranelistener' && st('west11') === 10) {
    (S.npc.crane ||= {}).dead ||= dayOf();
    signet(); craneDone('fought');
    X.toast?.('Crane falls. The lights round him go out, one by one, as if somebody was going to bed.', 'quest');
  }
  if (e.mk === 'countingengine' && st('west12') === 10) {
    set('west12', 20); deepPrompts();
    X.toast?.('The Counting Engine breaks open. Its heart is still humming.', 'quest');
    if (!G.player.dead) R.save();
  }
});
X.engineHeart = () => {
  if (!inDeepcut() || S.world.deepcutBattle) return true;
  if (st('west11') === 10) { X.toast?.('Crane is standing among the blue lights. He has something to say to you.', 'quest'); return true; }
  if (st('west12') === 10) { S.world.deepcutBattle = { mk: 'countingengine' }; deepBattle(); return true; }
  if (st('west12') !== 20) return true;
  const world = S.world, dark = flag('heardHum');
  const k = say('The Heart of the Counting Engine', ['There is a ball of blue light, with rings of dark metal going round it, and it is ticking. You can feel it count. It counts the Reach, and the Vale, and the coast, and the stars over them. It has very nearly got to the end.'], `<button data-a="shut">Shut it down</button><button data-a="take">Take its power for the Reach</button>${dark ? '<button data-a="call">Let it finish counting</button>' : ''}`);
  const choose = how => {
    if (world !== S.world || !inDeepcut() || st('west12') !== 20 || (how === 'call' && (!dark || !flag('heardHum')))) return;
    close(); endHeart(how);
  };
  bind(k, { shut: () => choose('shut'), take: () => choose('take'), call: () => choose('call') });
  open(k, { name: 'heart' }); return true;
};
function endHeart(how) {
  S.world.heartEnd = how;
  set('west12', 100); set('west13', 10); deepPrompts();
  give('w_stariron'); X.sfx?.('quest');
  X.toast?.(how === 'shut' ? 'You pull the rings apart, and the light goes out. For a hundred years something has been counting, down here. It has stopped. You had not known how loud it was.' : how === 'take' ? 'You turn the rings, a little at a time, until the light is steady, and the hum has gone down to almost nothing. Up above you every lamp in Ironwater comes on at once.' : 'You let it finish. It gets to the end. There is a moment when there is no sound at all. And a very long way away, further than the stars, something lifts its head.', 'quest');
  R.journal(how === 'shut' ? 'I put a stop to the Counting Engine. I can still hear where the hum was.' : how === 'take' ? 'I have tamed the Counting Engine. It gives the Reach its light now, and it turns the pumps. It is still counting, very quietly.' : 'I let the Counting Engine finish. It has called home. I do not know who is going to answer, or how long it will take them.');
  R.save();
}
// the epilogue: whoever you stood with tells the Reach what happened, and the Reach takes its new shape
const RULER = { combine: 'vantry', redmesa: 'ruby', hollow: 'ash' };
for (const [side, k] of Object.entries(RULER)) topic(k, 'It is finished', () => st('west13') === 10 && WS() === side && !missingLeader(), () => {
  const h = S.world.heartEnd;
  return side === 'combine' ? ['The Baron has gone, and they have sent to ask who is in charge. I have written back and told them that it is me. I took the badge off, and I had a look at it, and I put it on again. It feels like a different one.', h === 'take' ? 'There is light for the whole town, and it is turning the pumps. There is going to be water for everybody. I will see to the price myself. I had thought of nothing. Do you think that I could make it nothing?' : 'We will dig for ore, and when we have got ore, we will stop. This was my father\'s. He was the last Marshal, before the Combine came. I would like you to wear it. I could not have.']
    : side === 'redmesa' ? ['There is no Combine, without him. It was all one man, and some paper. So the wagons are ours, and the water is, and I have got people coming up the hill to ask me what they owe. I stood there, and I thought, what do I say to them? I told them to bring a bucket.', 'You are one of my captains now. I do not give it to many people. You have to eat last, and you have to know what all of their names are.']
    : ['It is quiet, underneath. I took my sandals off, and I stood on it. The children came out this morning, and they are running about. I have not told them to stop. I cannot remember why I ever did.', h === 'call' ? 'But you let it call. I heard that. I do not know what I am to tell them. We will take it in turns to sit up at night, and look at the sky. You may come and take a turn, if you like. I will not ask you why you did it.' : 'You are Hollow-Friend. We have not had one before, not from the Vale. We had a word ready for it, all this time.']; },
  () => { if (WS() === side && !missingLeader()) finishWest13(); });
function finishWest13() {
  if (st('west13') !== 10 || flag('westDone')) return;
  const side = WS(), t = { combine: 'Marshal of the Reach', redmesa: 'Captain of the Red Mesa', hollow: 'Hollow-Friend' }[side];
  if (!t) return;
  set('west13', 100); S.world.westTitle = t; setFlag('westDone');
  pay(900); give(side === 'combine' ? 'x_marshalstar' : side === 'redmesa' ? 'x_redbandana' : 'x_hollowfeather');
  X.toast?.(`Title: ${t}`, 'skill');
  R.journal(`Things are different in the Red Reach now, and they have a name for me. It is ${t}. There is fresh work on the Ironwater notice board.`);
  R.save();
}

// ---------- the tick ----------
let tT = 0;
{ const t0 = X.questTick; X.questTick = dt => {
  t0?.(dt);
  if (!S.world || !G.player) return;
  wakeTick(dt);
  if (craneFigure) animate(craneFigure, dt, { speed: 0 });
  if (S.world.deepcutBattle) deepBattle();
  if ((tT -= dt) > 0) return;
  tT = 1; ambTick();
}; }
X.westWarTest = { AMB, ambTick: () => { tT = 0; ambTick(); }, wake: () => wake, WAVES, engine: () => S.world?.deepcutBattle?.mk === 'countingengine' ? deepBoss() : null };

// Keep only a deliberately tracked western story moving. Reconstruct from
// quest stages so earlier slots and the ore-wagon start use the same path.
const reachOrder = ['west13', 'west12', 'west11', 'west10', 'west9', 'west8',
  'west5', 'west6', 'west7', 'west4', 'west3', 'west2', 'west1'];
const underway = q => st(q) > 0 && st(q) < 99;
function followReach() {
  if (!S.world || !S.quests) return;
  if (st('west4') === 100 && !st('west8') && !st('west9') && !st('west10') && !st('west13')) set('west8', 5);
  if (!/^west\d+$/.test(S.track)) return;
  if (st('west8') === 5 && (S.track === 'west8' || st(S.track) === 100) && !act2()) {
    const key = X.westLeaders().find(k => underway(WEST_JOBS[k]));
    if (key) { S.track = WEST_JOBS[key]; return; }
  }
  if (st(S.track) === 100) S.track = reachOrder.find(underway) || null;
}
on('enter', followReach);
const reachTick = X.questTick;
X.questTick = dt => { reachTick?.(dt); followReach(); };
