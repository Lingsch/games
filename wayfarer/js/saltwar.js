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
import { ship, SALT } from './saltplaces.js';
import { standing } from './propart.js';
import { shipOf } from './shipart.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const ADM = () => S.world.adm || (S.world.adm = { path: null, rep: 0 });
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
export const allies = () => ['allyPirates', 'allyMerfolk', 'warship', 'allyCompany'].filter(f => flag(f)).length + (ADM().path !== 'villain' && !flag('navyLost') ? 1 : 0);

QD.salt6 = { name: 'The Free Captains', mark: s => s === 10 || s === 30 ? spot('blackwater') : s === 20 ? spot('fortgrim') : null, stages: {
  10: "The pirates of Blackwater Cove, the Free Captains, answer to Bess Redd. The Admiral wants their ships. Captain Tolland's Kestrel can carry me out there.",
  20: "Redd will sail against the dead if I find whoever has been taking her ships. A drowned captain, she thinks, working out of Fort Grimhold on the eastern cliffs. She wants his log.",
  30: "I have the Drowned Captain's log. Redd will want to see it.", 100: 'The Free Captains will sail against Mourne.' } };
QD.salt7 = { name: 'The Sea-Folk', mark: s => s === 10 ? { x: -404, z: -1010 } : s === 20 ? spot('seacave') : s === 30 ? spot('shellhome') : null, stages: {
  10: 'Siv, the sea-folk exile at Gullsend, might know whether Shellhome would fight.',
  20: "Shellhome will not hear a dry-lander unless the dry-lander brings back the Pearl of the Tide. The merrow who serve the Gravelord took it to their cave under the Gullwatch headland.",
  30: 'I have the Pearl of the Tide. Shellhome, out at sea, past Seal Rock. The grotto there.', 100: 'The sea-folk of Shellhome will fight.' } };
QD.salt8 = { name: 'A Ship of Your Own', mark: s => s === 10 || s === 20 ? { x: -38, z: -1040 } : null, stages: {
  10: "Master Wright at the Shipwrights' Hall will build a warship, for fifteen hundred coin or the wood, cloth and iron to make one.",
  20: () => `Wright's people are building her. Ready on day ${S.world.shipDay}.`, 100: () => `My ship, the ${S.world.shipName || 'unnamed'}, waits at the Saltmarrow quay.` } };
QD.salt9 = { name: 'The Iron Company', mark: s => s === 10 ? { x: 38, z: -1040 } : null, stages: { 10: 'Captain Rook and the Iron Company could stand on the walls at Saltmarrow, for a price, or for one of their own.', 100: 'The Iron Company stands with Saltmarrow.' } };
QD.salt10 = { name: "The Admiral's Order", mark: s => s === 10 ? { x: 0, z: -1030 } : null, stages: { 10: 'The Admiral has an order for me. About Gullsend.',
  100: () => ({ loyal: 'I did what the Admiral asked. Gullsend burned, and its people sleep in Saltmarrow now.', uneasy: 'I emptied Gullsend instead of burning it. Its people are in Saltmarrow. The Admiral did not thank me.', defy: 'I refused the Admiral. Gullsend stands, and so do I, and Lieutenant Prentice was listening.' })[ADM().path] || 'Gullsend.' } };
QD.salt11 = { name: 'The Siege of Saltmarrow', mark: s => s === 10 ? spot('saltquay') : null, stages: {
  10: 'The dead are coming for Saltmarrow itself. The Admiral expects them by night, up out of the harbour. Be on the quay after dark.',
  50: () => flag('terrothy') === 'spared' ? 'Saltmarrow held. Terrothy yielded on the quay; the marines have him. He told me the way through the sea gate at Mourne.' : 'Saltmarrow held. Terrothy is dead on the quay, with the key to the sea gate at Mourne on him.',
  100: 'Saltmarrow held.' } };

// ---------- the Kestrel: passage to the islands ----------
const STOPS = [['saltquay', 'Saltmarrow quay'], ['bwlanding', 'Blackwater Cove'], ['shellhome', 'Shellhome'], ['gullisle', 'Gull Isle'], ['sealrock', 'Seal Rock'], ['mournelanding', 'The Isle of Mourne']];
const landAt = k => { const s = spot(k); if (k === 'saltquay') return { x: s.x + 34, z: s.z - 4 }; if (k === 'bwlanding' || k === 'mournelanding') return s; const I = { shellhome: [300, -1300], gullisle: [-150, -1235], sealrock: [120, -1195] }[k]; return Gm.safeSpot(I[0] + 6, I[1] + 8); };
function sail(k, cost) { S.gold -= cost; S.clock += 60; X.sfx?.('splash'); Gm.enterCell('vale', { ...landAt(k), yaw: Math.PI }); X.toast?.(k === 'saltquay' ? 'The Kestrel puts you ashore at the quay.' : 'An hour under sail. Tolland drops you in the shallows and stands off.'); }
X.kestrel = from => {
  const ok = k => k !== from && (k !== 'mournelanding' || st('salt12') >= 10), rows = STOPS.filter(([k]) => ok(k)).map(([k, n]) => `<div class="row" data-a="go" data-id="${k}"><span class="n">${n}</span><span class="v">${k === 'saltquay' ? '' : '15 coin'}</span></div>`).join('');
  const c = card({ title: 'The Kestrel', cls: 'sm', body: `<p class="say">Captain Tolland looks at the sky, then at you. "Where?"</p><div class="rows">${rows}</div>`, foot: '<button data-a="close">Not now</button>' });
  bind(c, { go: d => { const k = d.id, cost = k === 'saltquay' ? 0 : 15; if (S.gold < cost) { X.toast?.('Fifteen coin. The Kestrel does not sail on promises.', 'warn'); return; } close(); sail(k, cost); } });
  open(c, { name: 'kestrel' }); return true; };
topic('tolland', 'Passage on the Kestrel', () => flag('northOpen'), ['The Kestrel goes where I say, and today I say where you pay. Fifteen coin to any island I can reach without dying.'], null,
  () => [...STOPS.filter(([k]) => k !== 'saltquay' && (k !== 'mournelanding' || st('salt12') >= 10)).map(([k, n]) => ({ t: `${n} (15 coin)`, then: () => { if (S.gold < 15) return { lines: ['Fifteen coin. The Kestrel does not sail on promises.'] }; sail(k, 15); return null; } })), { t: 'Not now.', then: () => null }]);
let signals = null;
// the nearest dry, clear ground to a place (Blackwater's landing is out at the end of a pier)
function ashore(c, x, z) { const ok = (a, b) => c.hgt(a, b) > .7 && !c.col.resolve({ x: a, z: b }, .5); if (ok(x, z)) return { x, z }; for (let r = 2; r < 48; r += 1.5) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, X0 = x + Math.sin(a) * r, Z0 = z + Math.cos(a) * r; if (ok(X0, Z0)) return { x: X0, z: Z0 }; } return { x, z }; }
function placeSignals() { const c = G.cells.vale; if (!c || signals) return; signals = [];
  for (const k of ['bwlanding', 'shellhome', 'gullisle', 'sealrock', 'mournelanding']) { const s = landAt(k), q = ashore(c, s.x + 1.5, s.z + 1.5), y = c.hgt(q.x, q.z); standing(c.group, q.x, y, q.z, 0, g => { g.cyl(.06, .07, 2.6, 5, { p: [0, 1.3, 0], col: 0x6a4628 }); g.box(.7, .5, .04, { p: [.35, 2.3, 0], col: 0x3a62a8, sway: .3 }); }, 'k_flagpole', null, 'coast');
    const ob = { kind: 'touch', id: 'sig_' + k, x: q.x, y, z: q.z, r: 2, name: 'Signal the Kestrel', verb: 'Wave the flag', act: () => X.kestrel(k) }; c.objs.push(ob); signals.push(ob); } }

// ---------- 6: the Free Captains ----------
X.saltAct2 = () => { for (const q of ['salt6', 'salt7', 'salt8', 'salt9']) if (!st(q)) set(q, 10); R.journal('The Admiral wants allies: the Free Captains, the sea-folk, a warship, the Iron Company.'); };
topic('redd', 'The Admiral wants your ships', () => st('salt6') === 10, ['The Admiral hanged my brother off her own yardarm. I would still sail with her against the dead. I would sail with the devil against the dead.', 'But somebody has been taking my ships. Five this year, crews and all, and the ships seen after, sailing with nobody aboard. A drowned captain, they say, working out of the old fort at Grimhold, on the east cliffs. Bring me his log. Then we talk.'], () => set('salt6', 20));
on('item', id => { if (id === 'x_redds' && st('salt6') === 20) set('salt6', 30); });
topic('redd', "The Drowned Captain's log", () => st('salt6') >= 20 && st('salt6') < 100 && has('x_redds'), ['Five ships. Every name I know. Hollis. Little Tam. The Marigold.', 'Right. The Free Captains sail. Not for the Admiral. For them. Tell her that in those words.'], () => { R.removeItem('x_redds', 1); setFlag('allyPirates'); set('salt6', 100); disp('redd', 20); pay(150); });
// ---------- 7: the sea-folk ----------
topic('siv', 'Will Shellhome fight?', () => st('salt7') === 10, ['Shellhome does not talk to dry-landers. It threw me out for trying.', 'But: the merrow, the ones who sing for the lich, stole the Pearl of the Tide from the grotto. They keep it in a cave under the lighthouse headland, where the sea comes in. Bring it back and Shellhome will have to listen. Even to you.'], () => set('salt7', 20));
on('item', id => { if (id === 'x_tidepearl' && st('salt7') === 20) set('salt7', 30); });
X.grotto = () => { if (st('salt7') >= 20 && st('salt7') < 100 && has('x_tidepearl')) { R.removeItem('x_tidepearl', 1); setFlag('allyMerfolk'); set('salt7', 100); X.toast?.('Faces under the water, many of them. A hand takes the Pearl. The singing under the sea changes key. Shellhome will fight.', 'quest'); R.journal('I returned the Pearl of the Tide. The sea-folk of Shellhome will fight.'); disp('siv', 25); return true; }
  X.toast?.('Water fills the arch to the brim. Whoever comes and goes here breathes it.'); return true; };
topic('siv', 'The Pearl is home', () => st('salt7') === 100 && !flag('sivThanks'), ['I heard. The whole sea heard. They sang your name, badly. Dry-land names do not sing.', 'I am still an exile. But I am an exile who was right. That is better.'], () => setFlag('sivThanks'));
// ---------- 8: a ship ----------
const NAMES = ['The Second Chance', 'The Vale Wind', 'The Lantern', 'The Wrong Cat'];
topic('wright', 'I need a warship', () => st('salt8') === 10, ['A warship. Guns both sides, a crew of twenty, sails that do not mind weather. Fifteen hundred coin.', 'Or bring me the makings and pay me for the work: thirty lengths of wood, ten of sailcloth, ten iron ingots, and three hundred coin. Two days either way.'], null,
  () => [{ t: 'Pay 1500', then: () => { if (S.gold < 1500) return { lines: ['Fifteen hundred. Ships are not built on hope. Hope sinks.'] }; S.gold -= 1500; X.sfx?.('coin'); S.world.shipDay = dayOf() + 2; set('salt8', 20); return { lines: ['Two days. Come and see her.'] }; } },
    { t: 'The makings, and 300', then: () => { if (!(has('m_wood', 30) && has('m_cloth', 10) && has('g_iron', 10) && S.gold >= 300)) return { lines: ['Thirty wood, ten cloth, ten iron, three hundred coin. Count them again.'] }; R.removeItem('m_wood', 30); R.removeItem('m_cloth', 10); R.removeItem('g_iron', 10); S.gold -= 300; X.sfx?.('coin'); S.world.shipDay = dayOf() + 2; set('salt8', 20); return { lines: ['Good timber. Two days.'] }; } }, { t: 'Not yet.', then: () => null }]);
topic('wright', 'Is she ready?', () => st('salt8') === 20 && dayOf() >= (S.world.shipDay || 1e9), ['She is. Finest thing I have built since the Admiral\'s flagship, and lighter on the turn. She needs a name. A ship without a name is just wood that floats.'], null,
  () => NAMES.map(n => ({ t: n, then: () => { S.world.shipName = n; setFlag('warship'); set('salt8', 100); X.syncShips?.(); return { lines: [`${n}. Good. The sea will remember it.`] }; } })));
// ---------- 9: the Iron Company ----------
topic('rook', 'Saltmarrow needs swords', () => st('salt9') === 10, () => [(S.fac.company | 0) >= 2 ? 'For one of our own? We march. No charge. I will charge the Admiral double later.' : 'Swords cost. Six hundred coin and the Company stands on Saltmarrow\'s walls.'], null,
  () => (S.fac.company | 0) >= 2 ? [{ t: 'Thank you.', then: () => { setFlag('allyCompany'); set('salt9', 100); return { lines: ['Do not thank me. Feed them.'] }; } }] : [{ t: 'Pay 600', then: () => { if (S.gold < 600) return { lines: ['Six hundred. Swords are cheap; the people holding them are not.'] }; S.gold -= 600; X.sfx?.('coin'); setFlag('allyCompany'); set('salt9', 100); return { lines: ['Done. The Company marches north tomorrow.'] }; } }, { t: 'Not yet.', then: () => null }]);
{ const w0 = X.whereOver; X.whereOver = (n, h) => { if ((n.id === 'rook' || n.id === 'sable') && flag('northOpen') && !(S.followers || []).includes(n.id)) { if (n.id === 'rook') return h >= 8 && h < 22 ? { cell: 'in_scompany', spot: 'bar' } : { cell: 'in_ssaltcellar', spot: 'seat', act: 'sit' }; return { cell: 'in_squiet', x: 0, z: 0, yaw: Math.PI }; } return w0?.(n, h) ?? null; }; }
// ---------- 10: the Admiral's order ----------
const gullFolk = ['tolly', 'ness', 'pruitt'];
topic('admiral', 'You had an order for me', () => st('salt10') === 0 && st('salt5') === 100 && [st('salt6'), st('salt7'), st('salt8'), st('salt9')].filter(v => v === 100).length >= 2, ['Gullsend. The drowned come ashore there every night now. Every night they take something: a dog, a boat, a man. Every night it is one more for Orvane.', 'I want it burned. Houses, boats, nets, all of it. Give them nothing to come ashore for. The people can sleep in Saltmarrow. Or not.'], null,
  () => [{ t: 'I will see it done.', then: () => { ADM().path = 'loyal'; ADM().rep += 20; setFlag('gullBurned'); setFlag('gullMoved'); set('salt10', 100); set('salt11', 10); S.world.siegeDay = dayOf() + 1; disp('rose', -15); disp('prentice', -10); G.cells.vale?.sync?.(); return { lines: ['Good. That is what this war costs. Somebody has to pay it.'] }; } },
    { t: 'I will empty it. I will not burn it.', then: () => { ADM().path = 'uneasy'; ADM().rep -= 5; setFlag('gullMoved'); set('salt10', 100); set('salt11', 10); S.world.siegeDay = dayOf() + 1; return { lines: ['Half an order is no order. But empty is better than full. Go.'] }; } },
    { t: 'No. Gullsend stays, and I will hold it.', then: () => { ADM().path = 'defy'; ADM().rep -= 20; setFlag('gullHeld'); set('salt10', 100); set('salt11', 10); S.world.siegeDay = dayOf() + 1; return { lines: ['Then hold it. And remember that I asked.'] }; } }]);
topic('prentice', 'I heard what you told the Admiral', () => ADM().path === 'defy' && !flag('prenticeOurs'), ['I was at the door. Nobody says no to her. You said no to her.', 'If it comes to it, and it might, I am with you. So are more of the marines than she thinks.'], () => setFlag('prenticeOurs'));
{ const w0 = X.whereOver; X.whereOver = (n, h) => { if (gullFolk.includes(n.id) && flag('gullMoved')) return h >= 8 && h < 20 ? { cell: 'vale', x: -84 + gullFolk.indexOf(n.id) * 6, z: -1040, yaw: Math.PI } : { cell: 'in_ssaltcellar', spot: 'seat', act: 'sit' }; return w0?.(n, h) ?? null; }; }
// Gullsend, burned: black roofs, smoke, nothing to come home to
let burnt = null;
// Gullsend, if it was burned: each of its houses is a black shell where it stood
function burnSync() { const c = G.cells.vale; if (!c || !burnt && !flag('gullBurned')) return; const homes = Object.values(BUILDINGS).filter(b => b.key.startsWith('gull') && b.mesh);
  if (flag('gullBurned')) { if (!burnt) { burnt = []; for (const b of homes) { const m = standing(c.group, b.x, b.y - .1, b.z, b.yaw || 0, gb => { gb.box(6.6, 2.4, 5.6, { p: [0, 1.2, 0], col: 0x2a2224 }); for (let k = 0; k < 4; k++) gb.box(.4, 1.6 + k * .4, .4, { p: [-2.5 + k * 1.6, 2.6, k % 2 * 2 - 1], col: 0x1a1416 }); }, 'r_shell', null, 'fall'); m.scale.set((b.w + .5) / 7, 1, (b.d + .5) / 6); burnt.push(m); c.emit.push({ x: b.x, y: b.y + 3, z: b.z, t: 'smoke', gull: 1 }); } }
    for (const b of homes) b.mesh.visible = false; }
  else if (burnt) { for (const m of burnt) m.parent?.remove(m); burnt = null; c.emit = c.emit.filter(e => !e.gull); for (const b of homes) b.mesh.visible = !b._art?.cur; } }      // another journey, where it still stands
{ const d0 = X.doorBlock; X.doorBlock = o => { if (d0?.(o)) return true; if (!burnt || typeof o.to !== 'string' || !o.to.startsWith('in_gull')) return false; X.toast?.('Burned out. There is nothing left to go into.'); X.sfx?.('deny'); return true; }; }
// ---------- 11: the siege ----------
let siege = null;
const WAVES = [['drowned', 6], ['ghostcrew', 5], ['drowned', 4, 'terrothy']];
function siegeTick(dt) {
  const p = G.player; if (st('salt11') !== 10 || !night() || dayOf() < (S.world.siegeDay || 1e9) || G.cell?.id !== 'vale' || Math.hypot(p.x - SALT.x, p.z - SALT.z) > 90) return;
  if (!siege) { siege = { w: 0, ents: [], t: 0, ships: null }; X.toast?.('Bells. Every bell in Saltmarrow. The dead are coming up out of the harbour.', 'warn'); X.sfx?.('alarm'); shipsIn(); }
  siege.t -= dt; const live = siege.ents.filter(e => !e.dead && !e.gone);
  if (!live.length && siege.t <= 0) { if (siege.w >= WAVES.length) return endSiege(); const [mk, n0, boss] = WAVES[siege.w++], n = Math.max(3, n0 - Math.floor(allies() / 2)); siege.ents = [];
    for (const [f, mkA, nm, k] of [['allyCompany', 'bandit', 'Iron Company Blade', 2], ['allyPirates', 'pirate', 'Free Captain', 1]]) if (flag(f)) for (let i = 0; i < k; i++) { const q = Gm.safeSpot(p.x + (i ? 2 : -2), p.z + 3), a = Gm.spawnMob(mkA, q.x, q.z, { team: 'summon' }); a.name = nm; a.timer = 70; a.hostilePC = false; }
    for (let i = 0; i < n; i++) { const px = [-34, 0, 34][i % 3], q = Gm.safeSpot(SALT.x + px + (i % 2 ? 1.5 : -1.5), SALT.z - 60), m = Gm.spawnMob(mk, q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = p; siege.ents.push(m); }
    if (boss) { const q = Gm.safeSpot(SALT.x, SALT.z - 58), T = Gm.spawnMob('terrothy', q.x, q.z, {}); T.hostilePC = true; T.ai.tgt = p; siege.ents.push(T); siege.T = T; Gm.bark(T, 'Still here? He told me you would be. He is never wrong. It is very tiresome.'); }
    for (const k of ['allyCompany', 'allyPirates', 'allyMerfolk']) if (flag(k) && siege.w === 1) X.toast?.({ allyCompany: 'The Iron Company holds the gate behind you.', allyPirates: 'Free Captains\' boats come in under the harbour wall, firing.', allyMerfolk: 'Something in the harbour pulls the drowned under before they reach the steps.' }[k]);
    X.toast?.(`Wave ${siege.w} of ${WAVES.length}.`, 'warn'); siege.t = 4; }
  if (siege.T && siege.T.yielded && !flag('terrothy')) { setFlag('terrothy', 'spared'); give('k_mourne'); Gm.bark(siege.T, 'Enough. Enough! The sea gate at Mourne. This opens it. Take it. Let the marines take me. Anything but him.'); const T = siege.T; setTimeout(() => { if (!T.dead) Gm.removeEnt(T); }, 3000); siege.ents = siege.ents.filter(e => e !== T); }
}
on('kill', e => { if (e.mk === 'terrothy' && !flag('terrothy')) { setFlag('terrothy', 'dead'); R.journal('Master Terrothy died on the Saltmarrow quay.'); } });
function shipsIn() { const c = G.cells.vale, look = { len: 16, dead: 1, hull: 0x2a2a30, sail: 0x5a6a6a, masts: 2 }; siege.ships = [[-60, -1130, .3], [20, -1150, -.2], [80, -1125, .5]].map(([x, z, ry]) => { const m = shipOf({ ...look, plain: g => ship(g, look) }).root; m.position.set(x, -.6, z); m.rotation.y = ry; c.group.add(m); return m; }); }
function endSiege() { const c = G.cells.vale; for (const m of siege.ships || []) c.group.remove(m); siege = null; if (!flag('terrothy')) setFlag('terrothy', 'dead'); if (flag('terrothy') === 'dead' && !has('k_mourne')) give('k_mourne'); set('salt11', 50); X.toast?.('The tide turns. The ghost ships draw off into the fog. Saltmarrow held.', 'quest'); R.journal('Saltmarrow held through the siege.'); }
topic('admiral', 'Saltmarrow held', () => st('salt11') === 50, () => ['It held. Because of you; I will say it once. ' + (ADM().path === 'defy' ? 'Do not mistake that for forgiveness.' : ''), allies() >= 3 ? 'And I have ships now, and spears, and sellswords. For the first time I think we can take the fight to him.' : 'I have one fleet and not enough of anything else. It will have to do.', 'Mourne, then. When you are ready.'],
  () => { set('salt11', 100); pay(300); X.saltAct3?.(); });

// ---------- the sea cave under the headland (the merrow, and the Pearl of the Tide) ----------
const SEACAVE = { x: -548, z: -1072 };
{ const b0 = X.buildCell; X.buildCell = id => id !== 'seacave' ? b0?.(id) : dungeon('seacave', 'The Merrow Cave', [
  '###########',
  '#www..Q.ww#',
  '#w.......w#',
  '#..m.#.m..#',
  '##.###.####',
  '#......m..#',
  '#.##w.##..#',
  '#..wwm....#',
  '####.E#####',
  '###########'], 'sea', { x: SEACAVE.x + 3, z: SEACAVE.z + 3, yaw: 0 }, (c, ch, x, z) => {
    if (ch === 'Q') { c.mobs.push({ mob: 'merrowqueen', x, z }); PH.container('chest', 'chestGood', x + 2.4, z - 1, 0, { cell: c, y: 0, name: 'A Shell Hoard', id: 'merrowhoard', items: [['x_tidepearl', 1], ['gem_pearl', 3], ['gold', 50]] }); }
    if (ch === 'm') c.mobs.push({ mob: 'merrow', x, z }, { mob: 'merrow', x: x + 1.4, z: z + .8 }); }); }
let caveOb = null;
function placeCave() { const c = G.cells.vale; if (!c || caveOb) return; const y = c.hgt(SEACAVE.x, SEACAVE.z); standing(c.group, SEACAVE.x + 4.7, -.55, SEACAVE.z, -Math.PI / 2, g => { g.torus(2.4, .8, 7, 12, { s: [1, 1.1, .6], col: [0x4a5a62, 0x7a8a92] }); g.box(3, 3.4, .2, { p: [0, 1.6, 0], col: 0x060a10 }); }, 'k_cave', null, 'coast');
  caveOb = { kind: 'touch', id: 'seacave', x: SEACAVE.x + 2.6, y: 0, z: SEACAVE.z, r: 2.8, name: 'A Sea Cave', verb: 'Go in', act: () => enterDungeon('seacave', { x: SEACAVE.x + 3, z: SEACAVE.z + 3, yaw: 0 }) }; c.objs.push(caveOb); c.spots.seacave = { x: SEACAVE.x, z: SEACAVE.z }; }

function tick(dt) { if (!S.world || !G.player) return; placeSignals(); placeCave(); burnSync(); siegeTick(dt); }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.warTest = { allies, siege: () => siege, landAt };
