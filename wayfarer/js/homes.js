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
topic('mott', 'A house in town', () => !flag('ownWallside'), ["Wallside House. Under the west wall, behind Hetta's. Two rooms, if you count the cupboard, which I do, for the price.", 'Eighteen hundred coin. It has a roof. I have checked the roof personally, from the street.'], null,
  () => [{ t: 'Pay 1800', then: () => buy(1800, 'Eighteen hundred. The roof is not going anywhere. Neither, it seems, are you.', () => { setFlag('ownWallside'); W().unlocked.d_wallside = 1; S.stats.homes = (S.stats.homes || 0) + 1; R.journal('I own Wallside House, in Halwick, under the west wall.'); return { lines: ['Signed, and the door is open. Old Hobb will fit it out, for money. Everybody pays Hobb eventually.'] }; }) }, { t: 'Not yet.', then: () => null }]);
const KIT = [['wallsideAlch', 'An alchemy table', 180], ['wallsideRune', 'A rune bench', 220], ['wallsideBox', 'A strongbox', 150]];
topic('hobb', 'Something for Wallside House', () => flag('ownWallside') && KIT.some(k => !flag(k[0])), ["Wallside. Good walls. One of them belongs to the town, so do not hang anything heavy on it. What do you want in?"], null,
  () => [...KIT.filter(k => !flag(k[0])).map(([f, n, cost]) => ({ t: `${n} (${cost})`, then: () => buy(cost, 'That is not enough. I do not do half a bench.', () => { setFlag(f); sync(); return { lines: ['It will be in before you are. I have a key. Everyone gives Hobb a key.'] }; }) })), { t: 'Nothing today.', then: () => null }]);

// ---------- the field above the mill road ----------
export const STAGES = [
  ['plotHall', 'The house', 1200, 'A house. Four walls, a roof, a hearth, a bed and a door that shuts. Money first. The wood insists.'],
  ['plotKitchen', 'A kitchen', 500, 'A range and a larder. The larder fills itself, which is to say I know a woman with hens.'],
  ['plotWork', 'A workshop', 800, 'An anvil, an alchemy table and a rune bench, under a roof. No walls. Walls are extra and you do not need them.'],
  ['plotStable', 'A stall for a horse', 400, 'A stall, a trough and some hay. Your horse will come home to it. Horses like a home. So do I.'],
  ['plotGarden', 'A herb garden', 250, 'Three beds and a fence. Sunwort, duskcap, hollin, tuskroot. Pick them and they come back, if you leave the roots.'],
];
topic('mott', 'Land', () => !flag('plotOwned'), ['There is a field above the mill road that nobody is using. It has a stake and a board in it, and a view of the mill, if you like mills.', 'Four hundred coin. The Crown sells it, and for this purpose I am the Crown.'], null,
  () => [{ t: 'Pay 400', then: () => buy(400, 'Four hundred. It is a field. It will wait.', () => { setFlag('plotOwned'); sync(); R.journal('I own a field above the mill road. Old Hobb, in Halwick, builds on land for money.'); return { lines: ['The field is yours. Go and see Old Hobb. He has been wanting to build something nobody asked for.'] }; }) }, { t: 'Not yet.', then: () => null }]);
const openStages = () => STAGES.filter(([f]) => !flag(f) && (f !== 'plotKitchen' || flag('plotHall')));
topic('hobb', 'Build on my land', () => flag('plotOwned') && !W().build && openStages().length > 0, ['Your field above the mill road? I have been up. I have paced it out twice and got two answers. What first?'], null,
  () => [...openStages().map(([f, n, cost, say]) => ({ t: `${n} (${cost})`, then: () => buy(cost, 'Not enough. I could build you a third of it, but you would not like where the third stops.', () => { W().build = { f, at: dayOf() * 1440 + 7 * 60 }; return { lines: [say, 'Done by seven tomorrow morning. The lads work at night. I do not ask why.'] }; }) })), { t: 'Nothing today.', then: () => null }]);
topic('hobb', 'How is the building going?', () => !!W().build, () => [`${STAGES.find(s => s[0] === W().build.f)?.[1] || 'It'}: done by seven tomorrow. I have said that about other things, but this time I have a cart.`]);

// ---------- a room at the Wrong Cat ----------
topic('marta', 'A room of my own (350 coin)', () => !flag('innRoom'), ['Room three. The window shuts, the bed is long enough, and the chest is yours. I have not got a key to it, which is the selling point.', 'Three hundred and fifty, and it is yours for as long as the Cat stands.'], null,
  () => [{ t: 'Pay 350', then: () => buy(350, 'Three fifty. I am fond of you. Not that fond.', () => { setFlag('innRoom'); sync(); return { lines: ['Sleep when you like. Put what you like in the chest. Do not put Bryn in the chest; he has asked.'] }; }) }, { t: 'Not yet.', then: () => null }]);

// ---------- letting ----------
export const HOMES = { cotD: ["the Widow's Cottage", 6, () => flag('ownCottage')], wallside: ['Wallside House', 15, () => flag('ownWallside')], plothall: ['your house above the mill road', 12, () => flag('plotHall')], shome: ['the Harbour House in Saltmarrow', 14, () => flag('ownSaltHouse')] };
const lets = () => W().lets || (W().lets = {});
const owedOn = k => { const l = lets()[k]; return l ? Math.max(0, dayOf() - Math.max(l.paid, dayOf() - 60)) * HOMES[k][1] : 0; };
export const rentOwed = () => Object.keys(lets()).reduce((t, k) => t + owedOn(k), 0);
const net = t => t - Math.floor(t / 10);
topic('mott', 'Let a house', () => Object.entries(HOMES).some(([k, h]) => h[2]() && !lets()[k]), ['Let it? I know three people who want a house. Two of them pay. I take a tenth, and the third one.'], null,
  () => [...Object.entries(HOMES).filter(([k, h]) => h[2]() && !lets()[k]).map(([k, [n, r]]) => ({ t: `${cap(n)} (${r} a day)`, then: () => { lets()[k] = { paid: dayOf() }; return { lines: [`Done. ${r} coin a day, less my tenth, which I have already counted. Keep out while they are in. Tenants have rights. Not many.`] }; } })), { t: 'Not yet.', then: () => null }]);
topic('mott', 'The rent', () => rentOwed() > 0, () => { const t = rentOwed(); return [`${t} coin since you last asked. Less my tenth, ${net(t)}.`]; }, () => { const t = net(rentOwed()); for (const l of Object.values(lets())) l.paid = dayOf(); S.stats.rentCoin = (S.stats.rentCoin || 0) + t; pay(t); });
topic('mott', 'End a let', () => Object.keys(lets()).length > 0, ['Turn them out? I will write a letter. I write a very good letter.'], null,
  () => [...Object.keys(lets()).map(k => ({ t: cap(HOMES[k][0]), then: () => { const t = net(owedOn(k)); delete lets()[k]; if (t) pay(t); return { lines: [`They will be out by tonight.${t ? ' Here is what they owed, less my tenth.' : ''}`] }; } })), { t: 'Leave them be.', then: () => null }]);
X.doorBlock = o => { const k = typeof o.to === 'string' && o.to.startsWith('in_') && o.to.slice(3); if (!k || !lets()[k]) return false; X.toast?.("Let to a tenant. There is a chair against the door and a smell of somebody else's supper.", 'warn'); X.sfx?.('deny'); return true; };

// ---------- the board, the stall, the garden ----------
X.plotSign = () => {
  const own = flag('plotOwned'), b = W().build;
  const rows = own ? STAGES.map(([f, n]) => `<div class="row"><span class="n">${n}</span><span class="v">${flag(f) ? 'built' : b?.f === f ? 'tomorrow' : '-'}</span></div>`).join('') : '';
  const say = own ? "Your name on the board, in Mott's hand. Old Hobb builds. You pay him, in Halwick." : 'FOR SALE, BY ORDER. Enquire at Mott &amp; Nephew, Halwick. Somebody has drawn a cow on it.';
  const k = card({ title: own ? 'Your field' : 'A board on a stake', cls: 'sm', body: `<p class="say">${say}</p>${rows ? `<div class="rows">${rows}</div>` : ''}`, foot: '<button data-a="close">Done</button>' }); bind(k, {}); open(k, { name: 'plotsign' });
  return true;
};
X.plotStall = () => {
  const h = W().horse, e = X.horseTest?.ent?.(), sx = PLOT.x - 10, sz = PLOT.z - 3.4;
  if (!h) { X.toast?.('An empty stall. It smells hopeful.'); return true; }
  if (G.player.ride && G.player.ride === e) { X.toast?.(`Get down first. ${h.name} will not walk into a stall with you on top.`, 'warn'); return true; }
  h.x = sx; h.z = sz; if (e && !e.gone && !e.dead) { e.x = sx; e.z = sz; e.home = { x: sx, z: sz, r: 1.2 }; if (e.ai) { e.ai.wx = null; e.ai.t = 30; } if (e.maxHp) e.hp = e.maxHp; }
  X.sfx?.('ui'); X.toast?.(`${h.name} is home. There is hay. ${h.name} approves of hay.`); return true;
};
{ const p0 = X.picked; X.picked = id => (typeof id === 'string' && id.startsWith('plotg') && !S.world?.flags?.plotGarden) || p0(id); }

// ---------- Hobb's lads, the larder, and keeping what you see in step with what you own ----------
let syncT = 0;
function tick(dt) {
  if (!S.world || !G.player) return;
  const b = W().build; if (b && S.clock >= b.at) { setFlag(b.f); delete W().build; const n = (STAGES.find(s => s[0] === b.f)?.[1] || 'it').toLowerCase(); sync(); if (b.f === 'plotGarden') Gm.refreshPlants(); R.journal(`Old Hobb's lads finished on my land: ${n}.`); }
  if (flag('plotKitchen') && (W().larderDay || 0) < dayOf()) { W().larderDay = dayOf(); const c = W().cont.home_larder || (W().cont.home_larder = []);
    for (const [id, most] of [['f_eggs', 6], ['f_bread', 4]]) { const e = c.find(q => q[0] === id); if (!e) c.push([id, 1]); else if (e[1] < most) e[1]++; } }
  if ((syncT -= dt) < 0) { syncT = 1; sync(); }
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.homesTest = { STAGES, HOMES, lets, rentOwed, PLOT, sync }; X.homeSync = sync;
