// Wayfarer: homes. Wallside House in Halwick, under the west wall (Mott sells it, 1800 coin, and Old Hobb fits it out);
// a field above the mill road (Mott again, 400) that Old Hobb builds up as you pay him: the house, a kitchen, a workshop,
// a stall for your horse and a herb garden, each done by seven the next morning; and a room of your own at the Wrong Cat
// (Marta, 350), with a chest nobody else has a key to. Any house you own can be let through Mott: the rent piles up
// (sixty days at most), he keeps a tenth, and he pays the rest when asked. You cannot get into a house while it is let.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { Q } from './quests.js';
import { PLOT, syncUps } from './places.js';
import { card, bind, open } from './ui.js';

const { topic, flag, setFlag, pay } = Q;
const W = () => S.world;
const buy = (cost, poor, then) => { if (S.gold < cost) return { lines: [poor] }; S.gold -= cost; X.sfx?.('coin'); return then(); };
const sync = () => { const v = G.cells.vale; if (v) syncUps(v); if (G.cell && G.cell !== v) G.cell.sync?.(); };
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- Wallside House ----------
topic('mott', 'A house in town', () => !flag('ownWallside'), ['There is Wallside House, under the west wall, behind Hetta\'s. It has two rooms. The second one is quite small. I grew up in it, as it happens, my brother and I.', 'It is eighteen hundred coin. The roof is sound. I went up there myself to look, last week, and I sat there for a while. I had not meant to.'], null,
  () => [{ t: 'Pay 1800', then: () => buy(1800, 'It is eighteen hundred. I can keep it for you. Nobody else has asked. I would sooner that it was somebody who wanted it.', () => { setFlag('ownWallside'); W().unlocked.d_wallside = 1; S.stats.homes = (S.stats.homes || 0) + 1; R.journal('I own Wallside House, in Halwick, under the west wall.'); return { lines: ['You have only to sign there. That is the key. It sticks a little, you have to say please to it. If you want anything put in, then Old Hobb will do it for you.'] }; }) }, { t: 'Not yet.', then: () => null }]);
const KIT = [['wallsideAlch', 'An alchemy table', 180], ['wallsideRune', 'A rune bench', 220], ['wallsideBox', 'A strongbox', 150]];
topic('hobb', 'Something for Wallside House', () => flag('ownWallside') && KIT.some(k => !flag(k[0])), ['Wallside. I know that house. My father built the stairs. One of the walls belongs to the town, so I cannot put a nail in that one. What would you like?'], null,
  () => [...KIT.filter(k => !flag(k[0])).map(([f, n, cost]) => ({ t: `${n} (${cost})`, then: () => buy(cost, 'That is not quite enough. I do not like to do half of a thing.', () => { setFlag(f); sync(); return { lines: ['I will have it in before you get home. You need not leave the door open. Everybody in this town gave my father a key, and they have never asked for them back.'] }; }) })), { t: 'Nothing today.', then: () => null }]);

// ---------- the field above the mill road ----------
export const STAGES = [
  ['plotHall', 'The house', 1200, 'It would be a proper house. There are four walls, and a roof, and somewhere for a fire, and a bed, and a door that shuts. I have to have the money first, because I have to buy the wood.'],
  ['plotKitchen', 'A kitchen', 500, 'There is a stove, and a larder. I know a woman who has more hens than she can manage, and she would put something in it for you every few days.'],
  ['plotWork', 'A workshop', 800, 'It would have an anvil, and a table for potions, and a bench for the runes, with a roof over it. I would leave the sides open. You would want the air.'],
  ['plotStable', 'A stall for a horse', 400, 'There is a stall, and a trough, and some hay. He would come home to it by himself. They always know which one is theirs.'],
  ['plotGarden', 'A herb garden', 250, 'There are three beds, with a fence round. I would put in sunwort, and duskcap, and hollin, and tuskroot. If you leave the roots in, then they come again.'],
];
topic('mott', 'Land', () => !flag('plotOwned'), ['There is a field, up above the mill road. Nobody has used it since the old man died. You can see the mill from it. He used to sit up there, in the evening.', 'It is four hundred coin. It belongs to the Crown, and I am allowed to sell it for them. I do not think that they know that they have got it.'], null,
  () => [{ t: 'Pay 400', then: () => buy(400, 'It is four hundred. It is only a field. It will still be there.', () => { setFlag('plotOwned'); sync(); R.journal('I own a field, above the mill road. Old Hobb, in Halwick, would build on it for me.'); return { lines: ['The field is yours. You ought to go and see Old Hobb. He has been drawing houses on the back of his bills for years, and nobody has ever asked him for one.'] }; }) }, { t: 'Not yet.', then: () => null }]);
const openStages = () => STAGES.filter(([f]) => !flag(f) && (f !== 'plotKitchen' || flag('plotHall')));
topic('hobb', 'Build on my land', () => flag('plotOwned') && !W().build && openStages().length > 0, ['Is it the field above the mill road? I have been up there. I walked round it, and I stood where I would put the door. I hope that you do not mind. What would you like first?'], null,
  () => [...openStages().map(([f, n, cost, say]) => ({ t: `${n} (${cost})`, then: () => buy(cost, 'That is not enough. I could begin it, and then I would have to stop, and it would be standing there in the rain with no roof on. I could not do that to it.', () => { W().build = { f, at: dayOf() * 1440 + 7 * 60 }; return { lines: [say, 'It will be done by seven tomorrow morning. My lads like to work at night. They sing. You can hear it down in the town.'] }; }) })), { t: 'Nothing today.', then: () => null }]);
topic('hobb', 'How is the building going?', () => !!W().build, () => [`${STAGES.find(s => s[0] === W().build.f)?.[1] || 'It'}: done by seven tomorrow. I have said that about other things, but this time I have a cart.`]);

// ---------- a room at the Wrong Cat ----------
topic('marta', 'A room of my own (350 coin)', () => !flag('innRoom'), ['It is room three. The window shuts, and the bed is long enough for you, and there is a chest. There is only the one key to that, and here it is.', 'It is three hundred and fifty, and then it is yours. I mean it to be for as long as there is a Cat. You need not tell me when you are coming.'], null,
  () => [{ t: 'Pay 350', then: () => buy(350, 'It is three hundred and fifty. I cannot do it for less, my dear, I have asked myself.', () => { setFlag('innRoom'); sync(); return { lines: ['You can come in as late as you like. There will be something under a plate. Leave your boots at the bottom of the stairs, and I will do them.'] }; }) }, { t: 'Not yet.', then: () => null }]);

// ---------- letting ----------
export const HOMES = { cotD: ["the Widow's Cottage", 6, () => flag('ownCottage')], wallside: ['Wallside House', 15, () => flag('ownWallside')], plothall: ['your house above the mill road', 12, () => flag('plotHall')], shome: ['the Harbour House in Saltmarrow', 14, () => flag('ownSaltHouse')] };
const lets = () => W().lets || (W().lets = {});
const owedOn = k => { const l = lets()[k]; return l ? Math.max(0, dayOf() - Math.max(l.paid, dayOf() - 60)) * HOMES[k][1] : 0; };
export const rentOwed = () => Object.keys(lets()).reduce((t, k) => t + owedOn(k), 0);
const net = t => t - Math.floor(t / 10);
topic('mott', 'Let a house', () => Object.entries(HOMES).some(([k, h]) => h[2]() && !lets()[k]), ['You want to let it? I know of three families who need one, and one of them is sleeping in the mill. They would pay you. I take a tenth of it. I will not take it in a bad month.'], null,
  () => [...Object.entries(HOMES).filter(([k, h]) => h[2]() && !lets()[k]).map(([k, [n, r]]) => ({ t: `${cap(n)} (${r} a day)`, then: () => { lets()[k] = { paid: dayOf() }; return { lines: [`Then that is settled. It is ${r} coin a day, and I have taken off my tenth. You must knock now, before you go in. It is theirs while they are in it.`] }; } })), { t: 'Not yet.', then: () => null }]);
topic('mott', 'The rent', () => rentOwed() > 0, () => { const t = rentOwed(); return [`There are ${t} coin, since the last time. When I have taken off my tenth it is ${net(t)}.`]; }, () => { const t = net(rentOwed()); for (const l of Object.values(lets())) l.paid = dayOf(); S.stats.rentCoin = (S.stats.rentCoin || 0) + t; pay(t); });
topic('mott', 'End a let', () => Object.keys(lets()).length > 0, ['You would like them to go? I will have to write to them. I always find that rather a difficult letter.'], null,
  () => [...Object.keys(lets()).map(k => ({ t: cap(HOMES[k][0]), then: () => { const t = net(owedOn(k)); delete lets()[k]; if (t) pay(t); return { lines: [`They will be out by tonight. They have swept it.${t ? ' This is what they owed, and I have taken off my tenth.' : ''}`] }; } })), { t: 'Leave them be.', then: () => null }]);
X.doorBlock = o => { const k = typeof o.to === 'string' && o.to.startsWith('in_') && o.to.slice(3); if (!k || !lets()[k]) return false; X.toast?.('There is somebody living here. There is a chair against the door, and you can smell their supper.', 'warn'); X.sfx?.('deny'); return true; };

// ---------- the board, the stall, the garden ----------
X.plotSign = () => {
  const own = flag('plotOwned'), b = W().build;
  const rows = own ? STAGES.map(([f, n]) => `<div class="row"><span class="n">${n}</span><span class="v">${flag(f) ? 'built' : b?.f === f ? 'tomorrow' : '-'}</span></div>`).join('') : '';
  const say = own ? 'Your name is on the board, in Mott\'s writing. Old Hobb will build here, if you pay him. He is in Halwick.' : 'FOR SALE, BY ORDER. Ask at Mott &amp; Nephew, Halwick. A child has drawn a cow on it.';
  const k = card({ title: own ? 'Your field' : 'A board on a stake', cls: 'sm', body: `<p class="say">${say}</p>${rows ? `<div class="rows">${rows}</div>` : ''}`, foot: '<button data-a="close">Done</button>' }); bind(k, {}); open(k, { name: 'plotsign' });
  return true;
};
X.plotStall = () => {
  const h = W().horse, e = X.horseTest?.ent?.(), sx = PLOT.x - 10, sz = PLOT.z - 3.4;
  if (!h) { X.toast?.('It is an empty stall. There is clean straw in it.'); return true; }
  if (G.player.ride && G.player.ride === e) { X.toast?.(`You will have to get down. ${h.name} cannot go in there with you up on top.`, 'warn'); return true; }
  h.x = sx; h.z = sz; if (e && !e.gone && !e.dead) { e.x = sx; e.z = sz; e.home = { x: sx, z: sz, r: 1.2 }; if (e.ai) { e.ai.wx = null; e.ai.t = 30; } if (e.maxHp) e.hp = e.maxHp; }
  X.sfx?.('ui'); X.toast?.(`${h.name} is home, and has gone straight to the hay.`); return true;
};
{ const p0 = X.picked; X.picked = id => (typeof id === 'string' && id.startsWith('plotg') && !S.world?.flags?.plotGarden) || p0(id); }

// ---------- Hobb's lads, the larder, and keeping what you see in step with what you own ----------
let syncT = 0;
function tick(dt) {
  if (!S.world || !G.player) return;
  const b = W().build; if (b && S.clock >= b.at) { setFlag(b.f); delete W().build; const n = (STAGES.find(s => s[0] === b.f)?.[1] || 'it').toLowerCase(); sync(); if (b.f === 'plotGarden') Gm.refreshPlants(); R.journal(`Old Hobb's lads have finished, up on my land. It is ${n}.`); }
  if (flag('plotKitchen') && (W().larderDay || 0) < dayOf()) { W().larderDay = dayOf(); const c = W().cont.home_larder || (W().cont.home_larder = []);
    for (const [id, most] of [['f_eggs', 6], ['f_bread', 4]]) { const e = c.find(q => q[0] === id); if (!e) c.push([id, 1]); else if (e[1] < most) e[1]++; } }
  if ((syncT -= dt) < 0) { syncT = 1; sync(); }
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.homesTest = { STAGES, HOMES, lets, rentOwed, PLOT, sync }; X.homeSync = sync;
