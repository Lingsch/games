// Wayfarer: the Saltmarrow story, Act 1 and the Gullwatch Light. A letter from Rose, Dapple's sister, comes over the
// shut pass: the dead are walking out of the sea, and a man from the Vale is paying in bone coin. The man is Master
// Terrothy, the Watch's armory master, who took the Choir's bribe and left a gate unguarded. Warden Ilse opens the
// North Gate. In Saltmarrow: Rose; Brina at the Salt Cellar; Gullsend at night, where Terrothy walks into the sea with
// the dead and the village has to be held; the Admiral, who names the Gravelord; and the Gullwatch Light to relight.
// Each step is its own quest in the journal (salt1 to salt5); the rest of the story follows in saltwar.js.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
export const GRAVELORD = 'Orvane, the Gravelord';
const ADM = () => S.world.adm || (S.world.adm = { path: null, rep: 0 });

QD.salt1 = { name: 'A Letter over the Pass', mark: s => s === 10 ? { x: 13, z: -20 } : null, stages: {
  10: "Dapple gave me a letter from his sister Rose, in Saltmarrow, beyond the north pass. The dead are walking out of the sea there, and a man from the Vale pays in bone coin. Warden Ilse should see it.",
  100: 'Warden Ilse opened the North Gate. The man paying in bone coin is Master Terrothy, the armory master, who took a bribe and left a gate unguarded the night the Choir dug.' } };
QD.salt2 = { name: 'The Road North', mark: s => s === 10 ? spot('saltquay') : null, stages: {
  10: 'Through the North Gate, over the pass and down to the sea. Rose keeps the harbour book on the quay at Saltmarrow.', 100: 'I found Rose on the Saltmarrow quay.' } };
QD.salt3 = { name: 'The Man with Bone Coins', mark: s => s === 10 ? { x: -30, z: -1006 } : s === 20 || s === 30 ? spot('gullsend') : s === 40 ? { x: 0, z: -1030 } : null, stages: {
  10: 'Rose says a man from the Vale has been paying in bone coin at the Salt Cellar. Brina, who keeps it, will know more.',
  20: 'Brina says the man went west along the Salt Road to Gullsend, asking about the night tides. Gullsend, then, after dark.',
  30: 'Terrothy walked into the sea with the dead. The dead are coming up the beach at Gullsend. Hold the village.',
  40: 'Gullsend held. Terrothy is gone, into the sea, alive. The Admiral of Saltmarrow should hear about this.',
  100: 'I told the Admiral about Terrothy.' } };
QD.salt4 = { name: 'The Admiral of Saltmarrow', mark: () => null, stages: { 100: () => `The Admiral named the enemy: ${GRAVELORD}, a lich on the Isle of Mourne, out past the fog. ${ADM().path === 'serve' ? 'I serve the Admiralty now, for what that is worth.' : 'I work for myself. The Admiral has noted it.'}` } };
QD.salt5 = { name: 'The Gullwatch Light', mark: s => s === 10 ? spot('lighthouse') : s === 50 ? { x: 0, z: -1030 } : null, stages: {
  10: 'The Gullwatch Light, on the headland west of Gullsend, has been dark since its keeper drowned. Where it shines the cursed fog cannot come ashore. Relight it.',
  50: 'The Gullwatch Light burns again. The Admiral will want to know.', 100: 'The Gullwatch Light burns, and the fog stays off the western shore.' } };

// ---------- 1: the letter ----------
topic('dapple', 'A letter from Saltmarrow', () => !st('salt1') && ((S.lvl || 1) >= 5 || st('bones') === 100), ['Post. Over the pass. Nobody has had post over the pass in four years. The rider who brought it would not say how he got through.', 'It is from my sister. Rose. She says it is for whoever in the Vale is good at trouble. I am fairly sure that is you.'],
  () => { give('x_roseletter'); set('salt1', 10); });
topic('ilse', 'A letter from Saltmarrow', () => st('salt1') === 10 && has('x_roseletter'), ['Bone coin. In Saltmarrow. Paid by a man from the Vale who knows his way around a lock.', 'Terrothy. My armory master asked for leave a week ago to visit his sick mother. His mother has been dead eleven years. I went to the funeral.', 'He sold the Choir a night. The seal was cheap because he set the price. And now he has run north, to whoever pays in bone.', 'I am opening the North Gate. For you. Go to Saltmarrow, find Rose, and find him. Bring him back if you can. If you cannot, I do not want to know how.'],
  () => { set('salt1', 100); set('salt2', 10); setFlag('northOpen'); G.cells.vale?.sync?.(); R.journal('Warden Ilse has opened the North Gate.'); });
X.northGate = () => { if (flag('northOpen')) return X.toast?.('The North Gate stands open. Beyond it, the road goes down to the sea.'); X.toast?.('Shut, by order of the Warden. The bar across it is as thick as you are.'); return true; };
{ const w0 = X.whereOver; X.whereOver = (n, h) => { if (n.id === 'corvin' && st('salt1') >= 10) return { gone: true }; if (n.id === 'terrothy') return { gone: true }; return w0?.(n, h) ?? null; }; }
// ---------- 2: Rose ----------
topic('rose', 'Your brother sent me', () => st('salt2') === 10, ["You came. You actually came. He always says people from the Vale never go anywhere.", 'Every night the fog comes in, and every morning there are footprints coming up out of the sea and none going back. Boats go out and come back with nobody on them.', 'And there is a man. From the Vale, by his voice. He drinks at the Salt Cellar and pays in bone coin. Brina keeps the Cellar; ask her.'],
  () => { set('salt2', 100); set('salt3', 10); disp('rose', 10); });
// ---------- 3: Terrothy ----------
topic('brina', 'A man from the Vale', () => st('salt3') === 10, ['Grey beard, sword like he knew how to use it, coins like teeth. Bone coin. I took it; coin is coin.', 'He left yesterday, west on the Salt Road. Asked me when the tide turns at night at Gullsend. I told him. I wish I had not.'],
  () => set('salt3', 20));
let scene = null, raiders = [];
function beach() {
  const p = G.player, g = spot('gullsend'); if (!g || st('salt3') !== 20 || !night() || G.cell?.id !== 'vale' || Math.hypot(p.x - g.x, p.z - g.z) > 45 || scene) return;
  const q = Gm.safeSpot(g.x - 6, g.z - 20), T = Gm.spawnMob('terrothyb', q.x, q.z, {}); T.name = 'Master Terrothy'; T.hostilePC = false; T.yaw = 0; scene = { T, t: 0, step: 0 };
}
function beachTick(dt) {
  if (!scene) return; const s = scene, T = s.T, p = G.player; s.t += dt;
  if (s.step === 0 && Math.hypot(p.x - T.x, p.z - T.z) < 24) { s.step = 1; s.t = 0; Gm.bark(T, 'You? The Warden sent you? She always did send the wrong ones.'); }
  if (s.step === 1 && s.t > 3.5) { s.step = 2; s.t = 0; Gm.bark(T, 'Come with me, if you like. He pays in more than bone. No? Then mind the tide.'); }
  if (s.step === 2 && s.t > 3.5) { s.step = 3; s.t = 0; if (T.ai) { T.ai.wx = T.x; T.ai.wz = T.z - 30; T.ai.t = 20; } T.home = { x: T.x, z: T.z - 30, r: 1 };
    const g = spot('gullsend'); raiders = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, q = Gm.safeSpot(g.x + Math.sin(a) * 14, g.z - 16 + Math.cos(a) * 6), m = Gm.spawnMob(i === 5 ? 'drownedcap' : 'drowned', q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = p; raiders.push(m); }
    set('salt3', 30); X.sfx?.('alarm'); }
  if (s.step === 3 && s.t > 6) { if (!T.dead) Gm.removeEnt(T); s.step = 4; X.toast?.('Terrothy walks into the black water and does not come up.'); }
  if (s.step >= 3 && st('salt3') === 30 && raiders.length && raiders.every(m => m.dead)) { set('salt3', 40); raiders = []; S.stats.gullsend = 1; R.journal('Gullsend held through the night. Terrothy went into the sea with the dead, alive.'); }
}
topic('tolly', 'The beach is clear', () => st('salt3') >= 40 && !flag('tollyPaid'), ['Clear. For tonight. You stood on our beach and they went back in the water. Nobody has done that.', 'Here. It is not much. It is everything in the tin.'], () => { setFlag('tollyPaid'); pay(60); give('f_smokedeel', 2); disp('tolly', 20); });
// ---------- 4: the Admiral ----------
topic('admiral', 'A man from the Vale walked into the sea', () => st('salt3') === 40, ['Walked in. Alive. Then he is one of Orvane\'s now, or soon will be.', `${GRAVELORD}. A summoner who lost the old wars and never accepted it. He died, and it did not take. He keeps a fortress on the Isle of Mourne, out past the fog, and he means to march the drowned south. Through Saltmarrow first, then through your pass.`, 'The fog raises whatever dies in it. The Gullwatch Light used to keep it off the western shore. Its keeper drowned in the spring and the light went out. I want it lit.', 'I can use you. The question is whether you take orders.'], null,
  () => [{ t: 'I will serve the Admiralty.', then: () => { ADM().path = 'serve'; ADM().rep += 10; give('x_admtoken'); set('salt3', 100); set('salt4', 100); set('salt5', 10); return { lines: ['Good. That token gets you into the Admiralty and past my marines. Light the Gullwatch, and then we talk about the rest.'] }; } },
    { t: 'I work for myself. But I will light it.', then: () => { ADM().path = 'free'; set('salt3', 100); set('salt4', 100); set('salt5', 10); return { lines: ['A free hand. I have hanged free hands before. Light it, and we will see what you are worth.'] }; } }]);
// ---------- 5: the Gullwatch Light ----------
X.lightDoor = () => { const s = spot('lighthouse'); Gm.enterCell('lighthouse', { back: { x: s.x, z: s.z - 4, yaw: Math.PI } }); return true; };
X.greatLamp = () => { if (flag('lightLit')) { X.toast?.('The lamp burns. It will burn till morning, and every morning after.'); return true; }
  if (G.ents.some(e => e.mk === 'drownedkeeper' && !e.dead)) { X.toast?.('Something is standing between you and the lamp. It is wet.', 'warn'); return true; }
  setFlag('lightLit'); G.cells.vale?.sync?.(); X.sfx?.('cast'); X.toast?.('The wick takes. The light swings out over the sea, and the fog on the western shore draws back from it.'); R.journal('I relit the Gullwatch Light.'); if (st('salt5') === 10) set('salt5', 50); return true; };
topic('admiral', 'The Gullwatch Light burns', () => st('salt5') === 50, ['I saw it from my window. First time since spring. I did not expect to see it again.', 'Two hundred, from the Admiralty purse. Now: I have one fleet, half a city and no allies. The pirates at Blackwater, the sea-folk at Shellhome, the shipwrights and that sellsword company: I want them all, or as many as will come.'],
  () => { pay(200); ADM().rep += 10; set('salt5', 100); X.saltAct2?.(); });
// the fog: while the light is dark, the night on the western shore raises more of the drowned (a tick on the spawn table)
function tick(dt) { if (!S.world || !G.player) return; beach(); beachTick(dt); }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.saltTest = { ADM, scene: () => scene, raiders: () => raiders };
