// Wayfarer: the Saltmarrow story, Act 2. Four allies to win (the Free Captains at Blackwater, the sea-folk of
// Shellhome, a warship from the shipwrights, the Iron Company), the Admiral's order about Gullsend (obey, empty it,
// or refuse her), and the siege of Saltmarrow, with Terrothy at the head of the drowned. Captain Tolland's Kestrel
// carries you to the islands until you have a ship of your own. Quests salt6 to salt11.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
import { dungeon, enterDungeon } from './seadungeons.js';
import { PH, BUILDINGS } from './places.js';
import { coastNpc, coastObject, coastPoint, followCoast } from './saltstory.js';
import { ship, SALT } from './saltplaces.js';
import { standing } from './propart.js';
import { shipOf } from './shipart.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const ADM = () => S.world.adm || (S.world.adm = { path: null, rep: 0 });
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
export const allies = () => ['allyPirates', 'allyMerfolk', 'warship', 'allyCompany'].filter(f => flag(f)).length + (ADM().path !== 'villain' && !flag('navyLost') ? 1 : 0);

QD.salt6 = { name: 'The Free Captains', mark: s => s === 10 || s === 30 ? coastNpc('redd') : s === 20 ? coastObject('fortgrimdoor', 'fortgrim') : null, stages: {
  10: 'The pirates at Blackwater Cove call themselves the Free Captains, and Bess Redd speaks for them. The Admiral wants their ships. I can book passage with Captain Tolland or signal the Kestrel at the blue flag on the east quay.',
  20: 'Captain Redd will sail against the dead, if I find out who has been taking her ships. She thinks that it is a drowned captain, who works out of Fort Grimhold, on the cliffs to the east. She wants to see his log. I’ll need silver or magic for the ghosts. Gorm sells silver swords in Saltmarrow and Tamsin sells silver arrows.',
  30: 'I have the Drowned Captain\'s log. Bess Redd ought to see it.', 100: 'The Free Captains are going to sail against Mourne.' } };
QD.salt7 = { name: 'The Sea-Folk', mark: s => s === 10 ? coastNpc('siv') : s === 20 ? coastObject('seacave', 'seacave') : s === 30 ? coastObject('grotto', 'shellhome') : null, stages: {
  10: 'Siv, at Gullsend, was one of the sea-folk. She might know whether Shellhome would fight.',
  20: 'They will not listen to anybody from the land in Shellhome, unless he brings back the Pearl of the Tide. The merrow took it, for the Gravelord. It is in their cave, under the headland, at the Gullwatch.',
  30: 'I have the Pearl of the Tide. I should take it to the grotto at Shellhome, past Seal Rock. The blue flag on the east quay calls the Kestrel.', 100: 'The sea-folk of Shellhome are going to fight.' } };
QD.salt8 = { name: 'A Ship of Your Own', mark: s => s === 10 || s === 20 ? coastNpc('wright') : null, stages: {
  10: 'Master Wright could build me a warship, at the Shipwrights\' Hall. He’ll take 1,500 coin, or 300 coin with 30 firewood, 10 linen and 10 iron ingots.',
  20: () => `Master Wright's people are building her. She will be ready on day ${S.world.shipDay}.`, 100: () => `I have a ship. She is ${S.world.shipName || 'unnamed'}, and she is lying at the quay in Saltmarrow.` } };
QD.salt9 = { name: 'The Iron Company', mark: s => s === 10 ? coastNpc('rook') : null, stages: { 10: 'Captain Rook and the Iron Company might stand on the walls at Saltmarrow. They would do it for money, or for one of their own.', 100: 'The Iron Company is going to stand with Saltmarrow.' } };
QD.salt10 = { name: "The Admiral's Order", mark: s => s === 10 ? coastNpc('admiral') : null, stages: { 10: 'The Admiral has an order for me. It is about Gullsend.',
  100: () => ({ loyal: 'I did what the Admiral had asked. Gullsend burned. The people from there are in Saltmarrow now, and they do not look at me.', uneasy: 'I got everybody out of Gullsend, and I did not burn it. They are in Saltmarrow. The Admiral did not thank me.', defy: 'I told the Admiral that I would not do it. Gullsend is still there. Lieutenant Prentice was standing at the door, and he heard me.' })[ADM().path] || 'Gullsend.' } };
QD.salt11 = { name: 'The Siege of Saltmarrow', mark: s => s === 10 ? spot('saltquay') : s === 50 ? coastNpc('admiral') : null, stages: {
  10: () => `The dead are coming up through the harbour. I’ll need silver or magic against the ghost crews. Gorm sells silver swords and Tamsin sells silver arrows. I need to be on the quay ${dayOf() < S.world.siegeDay ? 'tomorrow night' : 'after dark'}.`,
  50: () => flag('terrothy') === 'spared' ? 'Saltmarrow has held. Terrothy gave himself up, on the quay, and the marines have got him. He told me how to get through the sea gate at Mourne. I should report to Admiral Stroud at the Admiralty.' : 'Saltmarrow has held. Terrothy is dead. He had the key to the sea gate at Mourne on him. I should report to Admiral Stroud at the Admiralty.',
  100: 'Saltmarrow held.' } };

QD.salt6.localGoal = c => st('salt6') === 20
  ? c.id === 'grim' && coastPoint(c.objs.find(o => o.cid === 'grimbox'), "Open the Captain's Strongbox")
  : Q.speakTo('redd');
QD.salt7.localGoal = c => st('salt7') === 20 && c.id === 'seacave'
  && coastPoint(c.objs.find(o => o.cid === 'merrowhoard'), 'Take the Pearl of the Tide');
QD.salt8.localGoal = () => Q.speakTo('wright');
QD.salt9.localGoal = () => Q.speakTo('rook');
QD.salt10.localGoal = () => Q.speakTo('admiral');
QD.salt11.localGoal = () => st('salt11') === 50 && Q.speakTo('admiral');

// ---------- the Kestrel: passage to the islands ----------
const STOPS = [['saltquay', 'Saltmarrow quay'], ['bwlanding', 'Blackwater Cove'], ['shellhome', 'Shellhome'], ['gullisle', 'Gull Isle'], ['sealrock', 'Seal Rock'], ['mournelanding', 'The Isle of Mourne']];
// The voice can invite you before the Admiral's bargain. Her death must
// not strand a passenger returning to the throne with her sword.
const canSail = k => k !== 'mournelanding' || st('salt12') >= 10 || [10, 20, 30, 40].includes(st('dark1'));
const landAt = k => { const s = spot(k); if (k === 'saltquay') return { x: s.x + 34, z: s.z - 4 }; if (k === 'bwlanding' || k === 'mournelanding') return s; const I = { shellhome: [300, -1300], gullisle: [-150, -1235], sealrock: [120, -1195] }[k]; return Gm.safeSpot(I[0] + 6, I[1] + 8); };
function sail(k, cost) { S.gold -= cost; S.clock += 60; X.sfx?.('splash'); Gm.enterCell('vale', { ...landAt(k), yaw: Math.PI }); X.toast?.(k === 'saltquay' ? 'The Kestrel puts you off at the quay.' : 'An hour later the crew put you ashore in the shallows. They wait offshore for your signal.'); }
X.kestrel = from => {
  if (from === 'saltquay' && !flag('northOpen')) { X.toast?.('The crew are still waiting for sailing orders.'); return true; }
  const ok = k => k !== from && canSail(k), rows = STOPS.filter(([k]) => ok(k)).map(([k, n]) => `<div class="row" data-a="go" data-id="${k}"><span class="n">${n}</span><span class="v">${k === 'saltquay' ? '' : '15 coin'}</span></div>`).join('');
  const c = card({ title: 'The Kestrel', cls: 'sm', body: `<p class="say">${npcAlive('tolland') ? 'Captain Tolland looks at the sky, then at you.' : 'The mate takes the tiller.'} "Where?"</p><div class="rows">${rows}</div>`, foot: '<button data-a="close">Not now</button>' });
  bind(c, { go: d => { const k = d.id, cost = k === 'saltquay' ? 0 : 15; if (!STOPS.some(([id]) => id === k && ok(id))) return; if (S.gold < cost) { X.toast?.('It is fifteen coin. I am sorry. She has nine men on her, and they all eat.', 'warn'); return; } close(); sail(k, cost); } });
  open(c, { name: 'kestrel' }); return true; };
topic('tolland', 'Passage on the Kestrel', () => flag('northOpen'), ['I go where I am paid to go. It is fifteen coin, to any of the islands that I can get to and come back from. There are some that I can only do the first half of.'], null,
  () => [...STOPS.filter(([k]) => k !== 'saltquay' && canSail(k)).map(([k, n]) => ({ t: `${n} (15 coin)`, then: () => { if (S.gold < 15) return { lines: ['It is fifteen coin. I would do it for less if she was all mine.'] }; sail(k, 15); return null; } })), { t: 'Not now.', then: () => null }]);
let signals = null, quaySignal = null;
// the nearest dry, clear ground to a place (Blackwater's landing is out at the end of a pier)
function ashore(c, x, z) { const ok = (a, b) => c.hgt(a, b) > .7 && !c.col.resolve({ x: a, z: b }, .5); if (ok(x, z)) return { x, z }; for (let r = 2; r < 48; r += 1.5) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, X0 = x + Math.sin(a) * r, Z0 = z + Math.cos(a) * r; if (ok(X0, Z0)) return { x: X0, z: Z0 }; } return { x, z }; }
function signal(c, k) {
  const s = landAt(k), q = ashore(c, s.x + 1.5, s.z + 1.5), y = c.hgt(q.x, q.z);
  const mesh = standing(c.group, q.x, y, q.z, 0, g => { g.cyl(.06, .07, 2.6, 5, { p: [0, 1.3, 0], col: 0x6a4628 }); g.box(.7, .5, .04, { p: [.35, 2.3, 0], col: 0x3a62a8, sway: .3 }); }, 'k_flagpole', null, 'coast');
  const ob = { kind: 'touch', id: 'sig_' + k, x: q.x, y, z: q.z, r: 2, name: 'Signal the Kestrel', verb: 'Wave the flag', act: () => X.kestrel(k) }; c.objs.push(ob);
  return { ob, mesh };
}
function placeSignals() {
  const c = G.cells.vale;
  if (!c) return;
  // Add the mainland service only once the road opens. Other saves may
  // share this scene, but a locked quay should offer no interaction.
  const open = !!flag('northOpen');
  if (open && !quaySignal) quaySignal = signal(c, 'saltquay');
  if (quaySignal) {
    quaySignal.ob.gone = !open;
    quaySignal.mesh.visible = open;
  }
  if (!signals) signals = ['bwlanding', 'shellhome', 'gullisle', 'sealrock', 'mournelanding'].map(k => signal(c, k));
}

// ---------- 6: the Free Captains ----------
X.saltAct2 = () => { for (const q of ['salt6', 'salt7', 'salt8', 'salt9']) if (!st(q)) set(q, 10); followCoast(); R.journal('The Admiral needs friends. There are the Free Captains, and the sea-folk, and the Iron Company, and I might be able to have a warship built.'); };
topic('redd', 'The Admiral wants your ships', () => st('salt6') === 10, ['She hanged my brother. It was off the end of her own yardarm, and I was standing on the quay. He was twenty-four. ...I would sail with her tomorrow, if it was against them. You may tell her that. You may tell her that I had to sit down first.', 'But somebody has been taking my ships. There have been five of them this year, with everybody on board. And then the ships are seen again, with nobody in them, and all their sails up. They say that it is a captain who drowned, and that he works out of the old fort at Grimhold, on the cliffs. Bring me his log. I want to see the names.'], () => set('salt6', has('x_redds') ? 30 : 20));
on('item', id => { if (id === 'x_redds' && st('salt6') === 20) set('salt6', 30); });
topic('redd', "The Drowned Captain's log", () => st('salt6') >= 20 && st('salt6') < 100 && has('x_redds'), ['Five of them. It is all here, he has written them down as if they were stores. Hollis. Little Tam. He was fifteen, I had promised his mother. The Marigold.', 'Right. We will sail. It is not for the Admiral. It is for them. I want you to say that to her, just as I have said it to you, and I want you to look at her while you do it.'], () => { R.removeItem('x_redds', 1); setFlag('allyPirates'); set('salt6', 100); disp('redd', 20); pay(150); });
// ---------- 7: the sea-folk ----------
topic('siv', 'Will Shellhome fight?', () => st('salt7') === 10, ['They do not speak to anybody from the land. They put me out for it. You could stand on the rock and shout, and they would only wait until you had finished.', 'But there is the Pearl of the Tide. The merrow took it, the ones who sing for the dead man. Without it the tide is late, and all the songs are wrong. It is in a cave, under the headland, where the lighthouse is. If you were to bring that home, then I think that they would have to say something to you.'], () => set('salt7', has('x_tidepearl') ? 30 : 20));
on('item', id => { if (id === 'x_tidepearl' && st('salt7') === 20) set('salt7', 30); });
X.grotto = () => { if (st('salt7') >= 20 && st('salt7') < 100 && has('x_tidepearl')) { R.removeItem('x_tidepearl', 1); setFlag('allyMerfolk'); set('salt7', 100); X.toast?.('There are faces under the water. There are a great many of them. Somebody\'s hand comes up, and takes the Pearl out of yours. The singing stops, and then it begins again, a little higher. Shellhome is going to fight.', 'quest'); R.journal('I took the Pearl of the Tide home. The sea-folk of Shellhome are going to fight.'); disp('siv', 25); return true; }
  X.toast?.('The arch is full of water, right up to the top. You would have to be able to breathe it.'); return true; };
topic('siv', 'The Pearl is home', () => st('salt7') === 100 && !flag('sivThanks'), ['I know. I was standing in the surf, and it went right through my legs. They sang your name. You do not have a name that is made for singing. They had to go round it.', 'They have not asked me to come home. But I heard my mother. She was on the low part, she always is. She held it for longer than she needed to. I think that she knew that I was there.'], () => setFlag('sivThanks'));
// ---------- 8: a ship ----------
const NAMES = ['The Second Chance', 'The Vale Wind', 'The Lantern', 'The Wrong Cat'];
topic('wright', 'I need a warship', () => st('salt8') === 10, ['You want a warship. She would need guns on both sides, and a crew of twenty. She would have to be able to stand weather that nobody ought to be out in. I could do it for fifteen hundred coin.', 'Or you could bring me what she is made of, and only pay me for the work. That would be thirty lengths of wood, and ten of sailcloth, and ten iron ingots, and three hundred coin. It would be two days. We would not sleep, but it would be two days.'], null,
  () => [{ t: 'Pay 1500', then: () => { if (S.gold < 1500) return { lines: ['It is fifteen hundred. I cannot do it for less. I would have to leave something out, and I would know what it was.'] }; S.gold -= 1500; X.sfx?.('coin'); S.world.shipDay = dayOf() + 2; set('salt8', 20); return { lines: ['Then it is two days. You need not come and look at her before that. I do not like people to see them when they have not got any skin on.'] }; } },
    { t: 'The makings, and 300', then: () => { if (!(has('m_wood', 30) && has('m_cloth', 10) && has('g_iron', 10) && S.gold >= 300)) return { lines: ['It is thirty of wood, and ten of cloth, and ten of iron, and three hundred. Would you count it again? I have to have it all here before I begin.'] }; R.removeItem('m_wood', 30); R.removeItem('m_cloth', 10); R.removeItem('g_iron', 10); S.gold -= 300; X.sfx?.('coin'); S.world.shipDay = dayOf() + 2; set('salt8', 20); return { lines: ['This is good timber. Where did you get it? Somebody grew that carefully. Come back in two days.'] }; } }, { t: 'Not yet.', then: () => null }]);
topic('wright', 'Is she ready?', () => st('salt8') === 20 && dayOf() >= (S.world.shipDay || 1e9), ['There she is. I built the Admiral\'s flagship, and this one is better. She turns like somebody who has heard their name. Which she has not got, yet. You must give her one. I never send them out without.'], null,
  () => NAMES.map(n => ({ t: n, then: () => { S.world.shipName = n; setFlag('warship'); set('salt8', 100); X.syncShips?.(); return { lines: [`${n}. Yes. I will cut that into her myself, tonight, on the inside, where nobody will see it. I do that with all of them.`] }; } })));
// ---------- 9: the Iron Company ----------
topic('rook', 'Saltmarrow needs swords', () => st('salt9') === 10, () => [(S.fac.company | 0) >= 2 ? 'You got one of ours home. Then you need not say anything else. We will march. There is nothing to pay. I am going to send the bill to the Admiral, and I am going to enjoy writing it.' : 'It would be six hundred coin, and for that the Company will stand on the walls of Saltmarrow. I am not a greedy man. I have to send it to their mothers, when it goes wrong.'], null,
  () => (S.fac.company | 0) >= 2 ? [{ t: 'Thank you.', then: () => { setFlag('allyCompany'); set('salt9', 100); return { lines: ['You need not thank me. Give them something hot when they come off the wall. That is what they talk about afterwards.'] }; } }] : [{ t: 'Pay 600', then: () => { if (S.gold < 600) return { lines: ['It is six hundred. I could find you somebody who would do it for less. They would not be there in the morning.'] }; S.gold -= 600; X.sfx?.('coin'); setFlag('allyCompany'); set('salt9', 100); return { lines: ['Then it is done. We will march north tomorrow. I had better go and tell them. Half of them have never seen the sea.'] }; } }, { t: 'Not yet.', then: () => null }]);
{ const w0 = X.whereOver; X.whereOver = (n, h) => { if ((n.id === 'rook' || n.id === 'sable') && flag('northOpen') && !(S.followers || []).includes(n.id)) { if (n.id === 'rook') return h >= 8 && h < 22 ? { cell: 'in_scompany', spot: 'bar' } : { cell: 'in_ssaltcellar', spot: 'seat', act: 'sit' }; return { cell: 'in_squiet', x: 0, z: 0, yaw: Math.PI }; } return w0?.(n, h) ?? null; }; }
// ---------- 10: the Admiral's order ----------
const gullFolk = ['tolly', 'ness', 'pruitt'];
const orderReady = () => st('salt5') === 100 && !st('salt11') && !flag('necropolis') && npcAlive('admiral') &&
  [st('salt6'), st('salt7'), st('salt8'), st('salt9')].filter(v => v === 100).length >= 2;
topic('admiral', 'You had an order for me', () => (st('salt10') === 0 || st('salt10') === 10) && orderReady(), ['It is Gullsend. The drowned come ashore there every night. Every night they take something. It was a dog, and then a boat, and then it was a man. And whatever they take is his, the next night, and it comes up the beach with the others.', 'I want it burned. I want the houses gone, and the boats, and the nets. If there is nothing there then they will have nothing to come for. The people can sleep in Saltmarrow, if there is time to get them out. I have written "if there is time". I have looked at that for an hour, and I have not been able to cross it out.'], null,
  () => [{ t: 'I will see it done.', then: () => { ADM().path = 'loyal'; ADM().rep += 20; setFlag('gullBurned'); setFlag('gullMoved'); set('salt10', 100); set('salt11', 10); followCoast(); S.world.siegeDay = dayOf() + 1; disp('rose', -15); disp('prentice', -10); G.cells.vale?.sync?.(); return { lines: ['Very well. Then go now, while I am still able to say it.'] }; } },
    { t: 'I will get them out. I will not burn it.', then: () => { ADM().path = 'uneasy'; ADM().rep -= 5; setFlag('gullMoved'); set('salt10', 100); set('salt11', 10); followCoast(); S.world.siegeDay = dayOf() + 1; return { lines: ['That is half of an order. They will still have the boats. ...But there will be nobody in them. Go on, then. Go quickly.'] }; } },
    { t: 'No. Gullsend stays, and I will hold it.', then: () => { ADM().path = 'defy'; ADM().rep -= 20; setFlag('gullHeld'); set('salt10', 100); set('salt11', 10); followCoast(); S.world.siegeDay = dayOf() + 1; return { lines: ['Then you will have to hold it. I cannot send you anybody. I want you to know that I would, if I had them. And I want you to know that I did ask.'] }; } }]);
topic('prentice', 'I heard what you told the Admiral', () => ADM().path === 'defy' && !flag('prenticeOurs'), ['I was at the door. I am always at the door. I have stood there for two years, and I have never heard anybody tell her no. I thought that the roof would fall in. She only looked out of the window.', 'I had been given that order as well. She gave it to me first. I had said yes. If it should ever come to that again, then I am with you, and there are more of the marines who are than she thinks.'], () => setFlag('prenticeOurs'));
{ const w0 = X.whereOver; X.whereOver = (n, h) => { if (gullFolk.includes(n.id) && flag('gullMoved')) return h >= 8 && h < 20 ? { cell: 'vale', x: -84 + gullFolk.indexOf(n.id) * 6, z: -1040, yaw: Math.PI } : { cell: 'in_ssaltcellar', spot: 'seat', act: 'sit' }; return w0?.(n, h) ?? null; }; }
// Gullsend, burned: black roofs, smoke, nothing to come home to
let burnt = null;
// Gullsend, if it was burned: each of its houses is a black shell where it stood
function burnSync() { const c = G.cells.vale; if (!c || !burnt && !flag('gullBurned')) return; const homes = Object.values(BUILDINGS).filter(b => b.key.startsWith('gull') && b.mesh);
  if (flag('gullBurned')) { if (!burnt) { burnt = []; for (const b of homes) { const m = standing(c.group, b.x, b.y - .1, b.z, b.yaw || 0, gb => { gb.box(6.6, 2.4, 5.6, { p: [0, 1.2, 0], col: 0x2a2224 }); for (let k = 0; k < 4; k++) gb.box(.4, 1.6 + k * .4, .4, { p: [-2.5 + k * 1.6, 2.6, k % 2 * 2 - 1], col: 0x1a1416 }); }, 'r_shell', null, 'fall'); m.scale.set((b.w + .5) / 7, 1, (b.d + .5) / 6); burnt.push(m); c.emit.push({ x: b.x, y: b.y + 3, z: b.z, t: 'smoke', gull: 1 }); } }
    for (const b of homes) b.mesh.visible = false; }
  else if (burnt) { for (const m of burnt) m.parent?.remove(m); burnt = null; c.emit = c.emit.filter(e => !e.gull); for (const b of homes) b.mesh.visible = !b._art?.cur; } }      // another journey, where it still stands
on('enter', burnSync);
{ const d0 = X.doorBlock; X.doorBlock = o => { if (d0?.(o)) return true; if (!flag('gullBurned') || typeof o.to !== 'string' || !o.to.startsWith('in_gull')) return false; X.toast?.('It has burned down. There is nothing left to go into.'); X.sfx?.('deny'); return true; }; }
// ---------- 11: the siege ----------
let siege = null;
const WAVES = [['drowned', 6], ['ghostcrew', 5], ['drowned', 4, 'terrothy']];
// The wave roster belongs to the save. Scene entities can be replaced by
// travel, temple revival or a reload without earning a single defeat.
function clearSiege() {
  if (!siege) return;
  for (const m of siege.ships || []) m.parent?.remove(m);
  for (const m of [...G.ents]) if (m.owner && siege.ents.includes(m.owner) && !m.dead && !m.gone) Gm.removeEnt(m);
  for (const e of [...siege.ents, ...siege.friends]) {
    if (e && !e.gone && !e.dead && G.ents.includes(e)) Gm.removeEnt(e);
  }
  siege = null;
}
on('enter', clearSiege);
function resolveRaider(e) {
  const wave = S.world?.saltSiege;
  if (!wave || wave !== siege?.state || st('salt11') !== 10) return;
  const i = siege.ents.indexOf(e);
  if (i < 0 || wave.down[i]) return;
  if (e.mk === 'terrothy' && !flag('terrothy')) {
    if (e.yielded && !e.dead) {
      setFlag('terrothy', 'spared');
      if (!has('k_mourne')) give('k_mourne');
      Gm.bark(e, 'That is enough. Please, that is enough. Here. This is for the sea gate, at Mourne. It will let you in. Tell the marines that they can have me. Tell them that they must put me somewhere without a window. I do not want him to be able to see where I am.');
      setTimeout(() => { if (G.ents.includes(e) && !e.dead && !e.gone) Gm.removeEnt(e); }, 3000);
    } else {
      setFlag('terrothy', 'dead');
      R.journal('Master Terrothy died on the quay at Saltmarrow.');
    }
  }
  wave.down[i] = true;
}
on('kill', resolveRaider);
function siegeTick(dt) {
  const p = G.player, world = S.world;
  if (siege && (siege.state !== world.saltSiege || st('salt11') !== 10 || G.cell?.id !== 'vale')) clearSiege();
  if (st('salt11') !== 10 || !night() || dayOf() < (world.siegeDay || 1e9) || G.cell?.id !== 'vale' ||
      p.dead || Math.hypot(p.x - SALT.x, p.z - SALT.z) > 90) return;
  const wave = world.saltSiege ||= { index: 0, roster: [], down: [] };
  if (!siege) {
    siege = { state: wave, w: wave.index, ents: [], friends: [], ships: null, t: 0 };
    X.toast?.('All the bells in Saltmarrow are ringing. The dead are coming up out of the harbour.', 'warn');
    X.sfx?.('alarm'); shipsIn();
  }
  siege.t -= dt;
  for (const e of siege.ents) if (e && (e.dead || (e.mk === 'terrothy' && e.yielded))) resolveRaider(e);
  if (wave.roster.length && wave.roster.every((_, i) => wave.down[i])) {
    if (siege.t > 0) return;
    if (++wave.index === WAVES.length) return endSiege();
    wave.roster = []; wave.down = []; siege.ents = [];
    for (const e of siege.friends) if (G.ents.includes(e) && !e.gone && !e.dead) Gm.removeEnt(e);
    siege.friends = [];
    R.save();
  }
  if (!wave.roster.length) {
    const [kind, count, boss] = WAVES[wave.index];
    wave.roster = Array(Math.max(3, count - Math.floor(allies() / 2))).fill(kind);
    if (boss && !flag('terrothy')) wave.roster.push(boss);
  }
  if (!siege.ents.length) {
    siege.w = wave.index + 1;
    for (const [f, mkA, nm, k] of [['allyCompany', 'bandit', 'Iron Company Blade', 2], ['allyPirates', 'pirate', 'Free Captain', 1]]) if (flag(f)) for (let i = 0; i < k; i++) { const q = Gm.safeSpot(p.x + (i ? 2 : -2), p.z + 3), a = Gm.spawnMob(mkA, q.x, q.z, { team: 'summon' }); a.name = nm; a.timer = 70; a.hostilePC = false; siege.friends.push(a); }
    for (const k of ['allyCompany', 'allyPirates', 'allyMerfolk']) if (flag(k) && siege.w === 1) X.toast?.({ allyCompany: 'The Iron Company has the gate, behind you.', allyPirates: 'The Free Captains are coming in, under the harbour wall, with all their guns.', allyMerfolk: 'There is something in the harbour, and it is pulling them back under before they can get to the steps.' }[k]);
    X.toast?.(`That is ${siege.w} of ${WAVES.length}.`, 'warn');
    siege.t = 4;
  }
  wave.roster.forEach((mk, i) => {
    const e = siege.ents[i];
    if (wave.down[i] || (e && !e.gone && G.ents.includes(e))) return;
    const boss = mk === 'terrothy';
    if (boss && e) for (const m of [...G.ents]) if (m.owner === e && !m.dead && !m.gone) Gm.removeEnt(m);
    const q = boss ? Gm.safeSpot(SALT.x, SALT.z - 58)
      : Gm.safeSpot(SALT.x + [-34, 0, 34][i % 3] + (i % 2 ? 1.5 : -1.5), SALT.z - 60);
    const m = Gm.spawnMob(mk, q.x, q.z, {});
    m.hostilePC = true; m.ai.tgt = p; siege.ents[i] = m;
    if (boss) { siege.T = m; Gm.bark(m, 'You are still here? He said that you would be. He told me what you would be wearing. He is never wrong about anything, and I have not slept since the autumn.'); }
  });
}
function shipsIn() { const c = G.cells.vale, look = { len: 16, dead: 1, hull: 0x2a2a30, sail: 0x5a6a6a, masts: 2 }; siege.ships = [[-60, -1130, .3], [20, -1150, -.2], [80, -1125, .5]].map(([x, z, ry]) => { const m = shipOf({ ...look, plain: g => ship(g, look) }).root; m.position.set(x, -.6, z); m.rotation.y = ry; c.group.add(m); return m; }); }
function endSiege() {
  clearSiege();
  delete S.world.saltSiege;
  if (!has('k_mourne')) give('k_mourne');
  set('salt11', 50); X.toast?.('The tide turns. The ghost ships go back into the fog. Saltmarrow has held.', 'quest'); R.journal('Saltmarrow held on, all through the siege. In the morning people came out, and began to sweep.'); R.save();
}
topic('admiral', 'Saltmarrow held', () => st('salt11') === 50, () => ['It held. I had written two letters, one for if it did, and one for if it did not. I have burned the second one. That is because of you. ' + (ADM().path === 'defy' ? 'I have not forgotten the other thing. I do not expect that you have, either.' : ''), allies() >= 3 ? 'And I have got ships now, and I have people to put in them. I have been looking at this chart for nine years. It is the first time that I have been able to see how it might be done.' : 'I have one fleet, and I have not got enough of anything else. I have never had enough of anything. We will do it with what there is.', 'It will have to be Mourne, then. You must tell me when you are ready. I have been ready since I was a girl.'],
  () => { set('salt11', 100); pay(300); X.saltAct3?.(); });

// ---------- the sea cave under the headland (the merrow, and the Pearl of the Tide) ----------
const SEACAVE = { x: -548, z: -1072 };
{ const b0 = X.buildCell; X.buildCell = id => id !== 'seacave' ? b0?.(id) : dungeon('seacave', 'The Merrow Cave', [
  '###########',
  '#www..Q.ww#',
  '#w.......w#',
  '#..m.#.m..#',
  '##.###.####',
  '#.m.....m.#',
  '#.##w.##..#',
  '#..ww.....#',
  '####.E#####',
  '###########'], 'sea', { x: SEACAVE.x + 3, z: SEACAVE.z + 3, yaw: 0 }, (c, ch, x, z) => {
    if (ch === 'Q') { c.mobs.push({ mob: 'merrowqueen', x, z }); PH.container('chest', 'chestGood', x + 2.4, z - 1, 0, { cell: c, y: 0, name: 'A Shell Hoard', id: 'merrowhoard', items: [['x_tidepearl', 1], ['gem_pearl', 3], ['gold', 50]] }); }
    // Both bends cover the approach. The upper pairs guard the Mother
    // and the hoard. Keep the same eight guard slots for existing saves.
    if (ch === 'm') c.mobs.push({ mob: 'merrow', x, z },
      { mob: 'merrow', x: x + Math.sign(x) * 4, z: z < 0 ? z - 4 : z }); }); }
let caveOb = null;
function placeCave() { const c = G.cells.vale; if (!c || caveOb) return; const y = c.hgt(SEACAVE.x, SEACAVE.z); standing(c.group, SEACAVE.x + 4.7, -.55, SEACAVE.z, -Math.PI / 2, g => { g.torus(2.4, .8, 7, 12, { s: [1, 1.1, .6], col: [0x4a5a62, 0x7a8a92] }); g.box(3, 3.4, .2, { p: [0, 1.6, 0], col: 0x060a10 }); }, 'k_cave', null, 'coast');
  caveOb = { kind: 'touch', id: 'seacave', x: SEACAVE.x + 2.6, y: 0, z: SEACAVE.z, r: 2.8, name: 'A Sea Cave', verb: 'Go in', act: () => enterDungeon('seacave', { x: SEACAVE.x + 3, z: SEACAVE.z + 3, yaw: 0 }) }; c.objs.push(caveOb); c.spots.seacave = { x: SEACAVE.x, z: SEACAVE.z }; }

on('enter', () => {
  // Earlier saves may already have taken the objective before accepting the job.
  if (st('salt6') === 20 && has('x_redds')) set('salt6', 30);
  if (st('salt7') === 20 && has('x_tidepearl')) set('salt7', 30);
});
function tick(dt) { if (!S.world || !G.player) return; placeSignals(); placeCave(); burnSync(); siegeTick(dt);
  if (!st('salt10') && orderReady()) set('salt10', 10);
  followCoast();
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.warTest = { allies, siege: () => siege, landAt };
