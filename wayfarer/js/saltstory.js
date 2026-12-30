// Wayfarer: the Saltmarrow story, Act 1 and the Gullwatch Light. A letter from Rose, Dapple's sister, comes over the
// shut pass: the dead are walking out of the sea, and a man from the Vale is paying in bone coin. The man is Master
// Terrothy, the Watch's armory master, who took the Choir's bribe and left a gate unguarded. Warden Ilse opens the
// North Gate. In Saltmarrow: Rose; Brina at the Salt Cellar; Gullsend at night, where Terrothy walks into the sea with
// the dead and the village has to be held; the Admiral, who names the Gravelord; and the Gullwatch Light to relight.
// Each step is its own quest in the journal (salt1 to salt5); the rest of the story follows in saltwar.js.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { NPCS, npcAlive, whereIs } from './people.js';
import { BUILDINGS } from './places.js';
import { Q } from './quests.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
export const GRAVELORD = 'Orvane, the Gravelord';
const ADM = () => S.world.adm || (S.world.adm = { path: null, rep: 0 });

// Outside, follow a person's schedule to the actual entrance. Inside,
// the local objective follows the person instead of the map coordinates.
export function coastNpc(k) {
  if (!NPCS[k] || !npcAlive(k)) return null;
  const w = whereIs(NPCS[k], hourOf());
  if (!w || w.gone) return null;
  if (w.cell === 'vale') return { x: w.x, z: w.z };
  if (w.cell?.startsWith('in_')) return BUILDINGS[w.cell.slice(3)]?.door;
  return null;
}
export function coastObject(id, fallback) {
  const o = G.cells.vale?.objs.find(o => o.id === id && !o.gone);
  return o ? { x: o.x, z: o.z } : spot(fallback);
}
export const coastPoint = (o, text) => o && { x: o.x, z: o.z, text };
// Two allies suffice. Follow the Admiral's next order when it opens,
// leaving all optional contracts in the journal and explicit choices alone.
const coastOrder = ['salt16', 'salt15', 'salt14', 'salt13', 'salt12', 'salt11', 'salt10',
  'salt6', 'salt7', 'salt8', 'salt9', 'salt5', 'salt3', 'salt2'];
export function followCoast() {
  if (!/^salt\d+$/.test(S.track) || st(S.track) !== 100) return;
  S.track = coastOrder.find(k => st(k) > 0 && st(k) < 99) || null;
}
on('enter', followCoast);

QD.salt1 = { name: 'A Letter over the Pass', mark: s => s === 10 ? coastNpc('ilse') : null, stages: {
  10: 'Dapple gave me a letter from her sister Rose, in Saltmarrow, on the far side of the north pass. The dead are walking out of the sea there, and there is a man from the Vale who pays for things in bone coin. I should show it to Warden Ilse.',
  100: 'Warden Ilse has opened the North Gate. The man with the bone coin is Master Terrothy, who was the armory master. He took a bribe, and on the night that the Choir dug, he left a gate with nobody on it.' } };
QD.salt2 = { name: 'The Road North', mark: s => s === 10 ? coastNpc('rose') : null, stages: {
  10: () => S.plus?.start === 'north' ? 'I came in on a fishing boat, in the night. I ought to look for Rose Dapple, on the quay. She keeps the harbour book, and she writes down everybody who comes in from the sea.' : !st('salt1') && S.world.vfall?.fall?.exit === 'north' ? 'I have come over the pass, to the north. I should look for Rose Dapple, who keeps the harbour book, on the quay at Saltmarrow. She will know about the man from the Vale.' : "The North Gate’s open on Ilse’s orders. I’ll find Rose Dapple with the harbour book down on Saltmarrow quay. Let her describe the man before I mention Terrothy.", 100: 'I found Rose on the Saltmarrow quay.' } };
QD.salt3 = { name: 'The Man with Bone Coins', mark: s => s === 10 ? coastNpc('brina') : s === 20 || s === 30 ? spot('gullsend') : s === 40 ? coastNpc('admiral') : null, stages: {
  10: 'Rose says that a man from the Vale has been paying in bone coin, at the Salt Cellar. Brina keeps it. She may know more.',
  20: "Terrothy took the Salt Road west after asking Brina about the night tide. Once it’s dark I’ll try the beach at Gullsend.",
  30: 'Terrothy has walked into the sea with the dead. More of them are coming up the beach. I have to hold Gullsend.',
  40: "Gullsend held. Terrothy was still alive when he went into the sea. I saw him go. I need to report that to Admiral Stroud in Saltmarrow while I can still remember exactly what he said.",
  100: 'I told the Admiral about Terrothy.' } };
QD.salt4 = { name: 'The Admiral of Saltmarrow', mark: () => null, stages: { 100: () => `The Admiral has told me who it is: ${GRAVELORD}, a lich, on the Isle of Mourne, out beyond the fog. ${ADM().path === 'serve' ? 'I am working for the Admiralty now.' : 'I am working for myself. The Admiral has written that down.'}` } };
QD.salt5 = { name: 'The Gullwatch Light', mark: s => s === 10 ? coastObject('lightdoor', 'lighthouse') : s === 50 ? coastNpc('admiral') : null, stages: {
  10: "The light used to keep the fog off the western shore. I’ll find the great lamp inside the lighthouse on the headland west of Gullsend. The keeper drowned last spring.",
  50: 'The Gullwatch Light is burning again. I should tell the Admiral.', 100: 'The Gullwatch Light is burning, and the fog keeps away from the western shore.' } };

// ---------- 1: the letter ----------
QD.salt1.localGoal = () => Q.speakTo('ilse');
QD.salt2.localGoal = () => Q.speakTo('rose');
QD.salt3.localGoal = () => st('salt3') === 10 ? Q.speakTo('brina') : st('salt3') === 40 && Q.speakTo('admiral');
QD.salt5.localGoal = c => {
  if (st('salt5') === 50) return Q.speakTo('admiral');
  if (c.id !== 'lighthouse') return null;
  const keeper = G.ents.find(e => e.mk === 'drownedkeeper' && !e.dead && !e.gone);
  return keeper ? coastPoint(keeper, 'Defeat the drowned keeper') :
    coastPoint(c.objs.find(o => o.id === 'greatlamp'), 'Light the Great Lamp');
};

topic('dapple', 'A letter from Saltmarrow', () => !st('salt1') && ((S.lvl || 1) >= 5 || st('bones') === 100), ["Feel how thin that paper is at the corners. Careful with it. That’s been in and out of more than one bag getting here. I’d love to know who carried it the bad bit of the way.", "Rose, my sister. Four years since the last one. I’ve still got the pattern she wanted for a baby’s bonnet, for all the good it’ll do a child old enough to come and fetch it.", "Go ahead, open it. Mind the scrap inside. Rose needs a word with the Warden and I reckon you’re the best chance she’s got. Show Ilse that scrap too."],
  () => { give('x_roseletter'); set('salt1', 10); });
topic('ilse', 'A letter from Saltmarrow', () => st('salt1') === 10 && has('x_roseletter'), ["Did you read the bit on the scrap? Good. Tell me, did Dapple happen to get a look at the rider’s face? Oh, never mind. I know perfectly well who I’m hoping it was and he’s up there spending the money.", "Master Terrothy. I let him go home a week ago. Said his mother had taken a turn for the worse. God help me, I asked if she’d like a bit of the honey I’d been sent. Eleven years since I stood at that woman’s grave.", "I remembered on my way home. I turned round and went straight back and by then a boy was in his room taking the sheets off. He said the master had given him extra to leave it nice for the next man.", "He gave the Choir the whole night to dig. Every last soul on that gate had a perfectly good reason to be somewhere else. I checked the book against what they told me. He’d sent even the tea boy on an errand.", "I’ll have it opened. Take the road over the pass and find Rose on the quay at Saltmarrow. I’d like to have Terrothy back here alive. There are things I want to ask him in front of people who think very highly of him."],
  () => { set('salt1', 100); set('salt2', 10); followCoast(); setFlag('northOpen'); G.cells.vale?.sync?.(); R.journal('Warden Ilse has opened the North Gate.'); });
X.northGate = () => { if (flag('northOpen')) return X.toast?.('The North Gate is open. The road goes down on the other side of it, all the way to the sea.'); X.toast?.('It is shut, by the Warden\'s order. The bar across it is as thick as you are.'); return true; };
{ const w0 = X.whereOver; X.whereOver = (n, h) => { if (n.id === 'corvin' && st('salt1') >= 10) return { gone: true }; if (n.id === 'terrothy') return { gone: true }; return w0?.(n, h) ?? null; }; }
// ---------- 2: Rose ----------
const meetRose = () => {
  set('salt2', 100); set('salt3', 10); disp('rose', 10);
  // Follow Rose's lead to Brina without overriding a player-selected errand.
  if (S.track === 'salt2') S.track = 'salt3';
};
const byBoat = () => S.plus?.start === 'north';
{ const greet = X.greet; X.greet = k => greet?.(k) || (k === 'rose' && byBoat() ? NPCS.rose.greet[0] : null); }
topic('rose', 'I came in on a fishing boat. Did you get my name?', () => st('salt2') === 10 && byBoat(),
  ['I got a wet thumbprint. Give me your name again, will you? Oh, and if a man from the Vale offers you a bone coin for your trouble, send him back to Brina at the Salt Cellar. She’s had a week’s worth of them off him already.'], meetRose);
topic('rose', 'I came over the pass, from the Vale.', () => st('salt2') === 10 && !byBoat() && !st('salt1'),
  ['There was a man from the Vale, yes. He has been having his meals at the Salt Cellar. You had better ask Brina.'], meetRose);
topic('rose', 'Dapple sent me', () => st('salt2') === 10 && !byBoat() && !!st('salt1'), ["Oh, thank God. How did you leave everybody? Did you come straight through? I had a whole list of things I was going to ask if I ever got an answer. I think I’ve got it here under the blotter.", "He’s been eating at the Salt Cellar. Brina’ll know what he’s up to. She has to bring him a clean spoon every time he changes from his soup to his pudding and he likes to have a word with her while she’s there."],
  meetRose);
// ---------- 3: Terrothy ----------
topic('brina', 'A man from the Vale', () => st('salt3') === 10, ["Has she remembered where she put my spoon? Oh. Her gentleman. Grey in the beard, very particular about his food, paid for the whole week in advance. If you’re a friend of his you’re welcome to what’s left of his board.", "West yesterday. Took the Salt Road to Gullsend. He wanted to know when the tide turned there in the night and I told him. You’d best get down to that beach after dark if you’re hoping to catch him."],
  () => set('salt3', 20));
let scene = null, raiders = [];
function remainingRaiders(g) {
  raiders = [];
  for (let i = 0; i < 4; i++) {
    const dkey = 'gullsend_raid_' + i;
    if (S.world.dead[dkey]) continue;
    const angle = i * Math.PI / 2;
    const q = Gm.safeSpot(g.x + Math.sin(angle) * 14, g.z - 16 + Math.cos(angle) * 6);
    const m = G.ents.find(e => e.dkey === dkey && !e.dead) || Gm.spawnMob('drowned', q.x, q.z, { dkey });
    m.hostilePC = true;
    m.ai.tgt = G.player;
    raiders.push(m);
  }
}
function clearBeach() { scene = null; raiders = []; }
on('enter', clearBeach);
function beach() {
  const p = G.player, g = spot('gullsend'); if (scene && (scene.T?.gone && scene.step < 3 || raiders.some(e => e.gone && !e.dead))) clearBeach();
  if (!g || scene || p.dead || G.cell?.id !== 'vale' || Math.hypot(p.x - g.x, p.z - g.z) > 45) return;
  if (st('salt3') === 30) {
    scene = { step: 4, t: 0 };
    remainingRaiders(g);
    return;
  }
  if (st('salt3') !== 20 || !night()) return;
  const q = Gm.safeSpot(g.x - 6, g.z - 20), T = Gm.spawnMob('terrothyb', q.x, q.z, {}); T.name = 'Master Terrothy'; T.hostilePC = false; T.yaw = 0; scene = { T, t: 0, step: 0 };
}
function beachTick(dt) {
  if (!scene) return; const s = scene, T = s.T, p = G.player; s.t += dt;
  if (s.step === 0 && Math.hypot(p.x - T.x, p.z - T.z) < 24) { s.step = 1; s.t = 0; Gm.bark(T, 'It is you. Did the Warden send you? She was always kind to me. I would have liked it to be somebody whom I did not know.'); }
  if (s.step === 1 && s.t > 3.5) { s.step = 2; s.t = 0; Gm.bark(T, 'You could come with me. It is quite easy. You only have to go on walking. ...No. No, I did not think that you would. Go back up the beach, then. Go quickly, the tide is turning.'); }
  if (s.step === 2 && s.t > 3.5) { s.step = 3; s.t = 0; if (T.ai) { T.ai.wx = T.x; T.ai.wz = T.z - 30; T.ai.t = 20; } T.home = { x: T.x, z: T.z - 30, r: 1 };
    remainingRaiders(spot('gullsend'));
    set('salt3', 30); X.sfx?.('alarm'); }
  if (s.step === 3 && s.t > 6) { if (!T.dead && !T.gone) Gm.removeEnt(T); s.step = 4; X.toast?.('Terrothy walks into the black water. It comes up to his chest, and then it closes over him.'); }
  if (s.step >= 3 && st('salt3') === 30 && [0, 1, 2, 3].every(i => S.world.dead['gullsend_raid_' + i])) { set('salt3', 40); raiders = []; S.stats.gullsend = 1; R.journal('We held Gullsend, all through the night. Terrothy walked into the sea with the dead. He was still alive when he did it.'); }
}
topic('tolly', 'The beach is clear', () => [40, 100].includes(st('salt3')) && !flag('tollyPaid'), ["I was carrying two up the road and the littler one kept yelling in my ear you’d done it. I told her off for telling tales. Now I’ve got to go and find her again.", "You take what’s in the tin. Sixty last I looked. We all used to put something in when we’d done well out there. Getting on for a while since I heard anything drop in. Have some of yesterday’s smoked eel too."], () => { setFlag('tollyPaid'); pay(60); give('f_smokedeel', 2); disp('tolly', 20); });
// ---------- 4: the Admiral ----------
topic('admiral', 'A man from the Vale walked into the sea', () => st('salt3') === 40, ["Which beach? Gullsend. I’ve had reports from there of men wading in after their wives and their children. By the time the neighbours get hold of them they’re out of their heads. Was yours calling to anyone?", "The Gravelord. Summoner by trade. Lost the old wars and died before anybody could get round to taking his island off him. He’s still out there on Mourne, beyond the fog, doing very well out of every ship we lose.", "The keeper drowned back in the spring. I’ve a man here who used to take his relief out. He’ll go tomorrow provided I give him my written assurance the keeper won’t be there to let him in.", "Out past Gullsend to the west. That’s Gullwatch on the point. I need somebody to light the great lamp. Are you offering to undertake that one errand or can I expect you here for orders afterwards?", "Well, for one thing, if I send you in my name you’ll get through doors you’ve been knocking on all week. For another I’ll expect to be able to find you. I’ve spent the morning looking for my own doorman."], null,
  () => [{ t: 'I will serve the Admiralty.', then: () => { ADM().path = 'serve'; ADM().rep += 10; give('x_admtoken'); set('salt3', 100); set('salt4', 100); set('salt5', flag('lightLit') ? 50 : 10); followCoast(); return { lines: ["There’s your token. Let the marines see it when you come back. I want the Gullwatch Light burning again and I want the report from you in person."] }; } },
    { t: 'I work for myself. But I will light it.', then: () => { ADM().path = 'free'; set('salt3', 100); set('salt4', 100); set('salt5', flag('lightLit') ? 50 : 10); followCoast(); return { lines: ["I shall remember to thank you for volunteering. We can discuss anything further once you’ve lit the lamp. The Admiralty will pay you for that much in any case."] }; } },
    { t: 'I need time.', then: () => ({ lines: ["Think it over. Come in even if I’m at dinner. They keep carrying my plate off every time somebody comes to the door and I’m getting desperate enough to eat in company."] }) }]);
// ---------- 5: the Gullwatch Light ----------
X.lightDoor = () => { const s = spot('lighthouse'); Gm.enterCell('lighthouse', { back: { x: s.x, z: s.z - 4, yaw: Math.PI } }); return true; };
X.greatLamp = () => { if (flag('lightLit')) { X.toast?.('The lamp is burning. It will burn until the morning, and it will do it again tomorrow.'); return true; }
  if (G.ents.some(e => e.mk === 'drownedkeeper' && !e.dead)) { X.toast?.('There is something between you and the lamp. It is wet.', 'warn'); return true; }
  setFlag('lightLit'); G.cells.vale?.sync?.(); X.sfx?.('cast'); X.toast?.('The wick catches. The light goes swinging out, over the sea, and all along the western shore the fog draws back.'); R.journal('I lit the Gullwatch Light again.'); if (st('salt5') === 10) set('salt5', 50); return true; };
topic('admiral', 'The Gullwatch Light burns', () => st('salt5') === 50 || (st('salt5') === 10 && flag('lightLit')), ["Yes. Come over this side and you’ll see why I’ve spent the morning moving furniture. From here I can see the light go round and still get a little work done. You’ve earned two hundred coin.", "I’ve one fleet and about half a city left to put aboard it. I want you to sound out Blackwater and the sea-folk at Shellhome. We’ll need the shipwrights. See what it’d cost to get that company of sellswords to come in with us too."],
  () => { pay(200); ADM().rep += 10; set('salt5', 100); X.saltAct2?.(); });
// the fog: while the light is dark, the night on the western shore raises more of the drowned (a tick on the spawn table)
function tick(dt) { if (!S.world || !G.player) return; beach(); beachTick(dt); }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.saltTest = { ADM, scene: () => scene, raiders: () => raiders };

topic("rose", "Did he take anything?", () => st('salt2') === 100, ["I know what I had in the drawer to a penny. It’s all there. As for the book, well, if you’d like to sit where he sat you could read the names of every boat due in this week upside down from there."]);
topic("brina", "Why ask you about tides?", () => st('salt3') === 20, ["I grew up out there. He was listening when I told a girl how late she could leave it to get round the point without wetting her skirts. Soon as she was out the door he wanted to know what time she could get back by moonlight."]);
topic("admiral", "My orders?", () => st('salt5') === 100 && ADM().path === 'serve', ["Get a price from each of them in private. I can meet one outrageous demand. Once they’ve had a chance to compare notes I’ll have four."]);
topic("admiral", "What about my terms?", () => st('salt5') === 100 && ADM().path === 'free', ["I gave you my word. Go if you want to. Could I prevail on you to stay while I go over what’ll happen to the next boatload of people from your part of the world if we lose this harbour?"]);
