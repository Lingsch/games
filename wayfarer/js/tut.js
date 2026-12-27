// Wayfarer: how you learn it (Build 7.4).
//   the cellar: a new journey begins with the old toll-house on the Kingsroad, a storm, and a rotten floor. You come
//     to in the cellars under it with your kit, a flint, and no stair. Nine rooms, one way through, each asking for
//     one thing you can already do: strike, pull a lever, time the spikes, find a key, light braziers, push a block,
//     rest, break a wall, raise a shield against darts, and beat the Toll-Keeper. Then daylight, and Halwick.
//     It can be skipped, and it only happens once.
//   pop-ups: a small card the first time something new matters, anywhere in the game: your first night, lock, shop,
//     level, wound, bounty, dungeon, worn blade, soft earth, heavy load. System has a switch for them.
import { G, S, X, on, hourOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { card, bind, open, close } from './ui.js';
import { Q } from './quests.js';
import * as THREE from './three.js';
import { M } from './toon.js';
import { ITEMS } from './data.js';
import { weaponMesh, shieldMesh } from './chars.js';
import { itemMesh } from './places.js';
const { flag, setFlag } = Q;
// ---------- the pop-up ----------
const css = document.createElement('style'); css.textContent = `#hintc{position:fixed;left:50%;top:calc(var(--st-top,10px) + 64px);transform:translateX(-50%);width:max-content;max-width:min(440px,92vw);background:#fffaf0;border:2px solid var(--ink,#22343c);border-radius:14px;padding:9px 12px;box-shadow:0 4px 0 rgba(34,52,60,.25);z-index:40;font-size:14px;line-height:1.35;cursor:pointer;transition:opacity .4s}#hintc.hide{opacity:0;pointer-events:none}@media (max-width:620px){#hintc{top:calc(var(--st-top,10px) + 118px);font-size:13px}}@media (max-height:480px){#hintc{top:calc(var(--st-top,10px) + 56px);max-width:min(600px,72vw);font-size:13px}}#hintc b{display:block;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--acc,#3b8fe6);margin-bottom:2px}#hintc small{display:block;color:var(--dim,#6a7a80);margin-top:4px;font-size:11px}`; document.head.appendChild(css);
let box = null, q = [], showT = 0, now = '';
const seen = () => S.hints || (S.hints = {});
export function hint(key, title, text, force) { if (!S.world || S.opts?.hints === false || seen()[key]) return false; seen()[key] = 1; if (/^toll/.test(key)) lift(); q.push([title, text, key]); return true; }
// what was said about one room of the cellar is no use in the next, and none at all outside
function lift() { q = q.filter(h => !/^toll/.test(h[2] || '')); if (showT > 0 && /^toll/.test(now)) { showT = 0; box?.classList.add('hide'); } }
X.hint = hint;
function pump(dt) { if (!box) { box = document.createElement('div'); box.id = 'hintc'; box.className = 'hide'; box.onclick = ev => { ev.stopPropagation(); showT = 0; box.classList.add('hide'); }; addEventListener('keydown', e => { if (showT > 0 && (e.code === 'Escape' || e.code === 'Enter')) { showT = 0; box.classList.add('hide'); } }); addEventListener('mousedown', () => { if (showT > 0 && document.pointerLockElement) { showT = 0; box.classList.add('hide'); } }); document.body.appendChild(box); }
  if (S.opts?.hints === false) { q.length = 0; if (showT > 0) { showT = 0; box.classList.add('hide'); } return; }      // switched off: the one on screen goes, and so does anything waiting
  if (showT > 0) { showT -= dt; if (showT <= 0 || G.menu) { box.classList.add('hide'); if (G.menu && showT > 0) showT = 0; } return; }
  if (q.length && !G.menu && !G.cut) { const [t, x, k] = q.shift(); now = k || ''; box.innerHTML = `<b>${t}</b>${x}<small>${G.touch ? 'Tap to put this away.' : 'Click to put this away.'} Hints can be turned off under System.</small>`; box.classList.remove('hide'); showT = 11; X.sfx?.('ui'); } }
const K = (a, b) => G.touch ? a : b;
// ---------- the cellar under the toll-house ----------
const ROOM = [
  ['Your cell', () => K('Left thumb walks; drag anywhere else to look. They took your sword and your purse and missed the picks in your boot. Walk up to the cell door and use it: pick the lock, or put your shoulder to it.', 'WASD walks, Shift runs, the mouse looks (click the view first). They took your sword and your purse and missed the picks in your boot. Walk up to the cell door and press E: pick the lock, or put your shoulder to it.')],
  ['Your things', () => K('Your kit is on the pegs. Take it back. The button with the three lines, at the top right, opens your pack: tap a thing to wear it, use it or read about it. The chest is theirs. Help yourself.', 'Your kit is on the pegs. Take it back (E). Tab opens your pack: click a thing to wear it, use it or read about it. The chest is theirs. Help yourself.')],
  ['Turnkeys', () => K('Two of them, and they have seen you. Tap the red button to strike; keep tapping and each weapon plays its own string of blows, ending in a finisher. Hold it for a charged blow. The ring on the ground shows who you will hit. Then pull the lever to raise the gate.', 'Two of them, and they have seen you. Left mouse or J strikes; keep striking and each weapon plays its own string of blows, ending in a finisher. Hold for a charged blow. The ring on the ground shows who you will hit. Then pull the lever (E) to raise the gate.')],
  ['Spikes, and a key', () => K('The spikes come in waves: watch one go round, then cross. The roll button gets you through a gap. The key on the plinth opens the door.', 'The spikes come in waves: watch one go round, then cross. R rolls. The key on the plinth opens the door.')],
  ['Fire', () => 'Three cold braziers. There is flint and steel in your pack, and a fire spell works too. Walk up to each and light it; the gate opens when all three burn.'],
  ['Weight', () => 'A stone block and a brass plate. Walk into the block and keep walking: it slides one pace at a time. Put it on the plate.'],
  ['Rest', () => 'The turnkeys\' fire. Sitting by one mends you and passes an hour. The game saves by itself; System has "Save now". Read what is on the stand.'],
  ['Darts', () => K('Plates in the floor fire darts along their row a moment after you step on them. Step off the line, roll, or hold the shield button.', 'Plates in the floor fire darts along their row a moment after you step on them. Step off the line, roll (R), or hold block (right mouse or K).')],
  ['The Gaoler', () => K('Watch the ring at his feet. Red means a heavy blow. When the ring draws tight and turns white, raise your shield or roll. Hit back while it’s green. If he yields, you can leave.', 'Watch the ring at his feet. Red means a heavy blow. When it draws tight and turns white, block with K or the right mouse button, or roll with R. Hit back while it’s green. If he yields, the stairs are clear.')],
];
// what the raiders took off you, and getting it back
function stash() { if (S.world.tutStash) return; const st = { items: [], gold: S.gold }; for (const slot of ['weapon', 'shield']) { const id = S.eq[slot]; if (id) { st.items.push(id); delete S.eq[slot]; R.removeItem(id, 1); } } S.gold = 0; S.world.tutStash = st; X.regear?.(); }
X.tutKit = quiet => {
  const kit = S.world.tutStash;
  if (!kit) {
    if (!quiet) X.toast?.('Empty pegs. You have everything.');
    return false;
  }
  delete S.world.tutStash;
  pegs();
  for (const id of kit.items) {
    R.addItem(id, 1);
    R.equip(id, true);
  }
  S.gold += kit.gold;
  X.regear?.();
  if (!quiet) {
    X.sfx?.('equip');
    X.toast?.(`Your own gear, and your ${kit.gold} coin. They had not even split it yet.`, 'loot');
    R.save();
  }
  return true;
};
// what hangs on the pegs is what they took: your own weapon, point down, your own shield, and the purse
function pegs() { const c = G.cell, o = c?.dvOf === 'toll' && c.objs.find(o => /_kit$/.test(o.id || '')); if (!o) return; if (c.pegG) { c.group.remove(c.pegG); c.pegG = null; } const st = S.world.tutStash; o.r = st ? 2.2 : 0; if (!st) return; const g = c.pegG = new THREE.Group(); g.position.set(o.x, 0, o.z - .6);
  for (const id of st.items) { const it = ITEMS[id]; if (!it) continue; const sh = it.type === 'shield', m = sh ? shieldMesh(it.look, M.char) : weaponMesh(it.look, M.char), long = /bow|staff|spear/.test(it.wtype || ''); if (sh) { m.position.set(0, 1.12, .1); m.rotation.x = -.1; } else { m.position.set(-.8, long ? 1.05 : 1.4, .06); m.rotation.z = long ? .04 : Math.PI - .05; } g.add(m); }
  const p = itemMesh('x_purse'); p.position.set(.8, 1.12, .08); p.scale.setScalar(1.5); g.add(p); c.group.add(g); }
on('enter', id => { if (id === 'toll_d1') pegs(); else lift(); });
X.cellDoor = done => { const force = S.world.tutForce || 0, n = R.itemCount('lockpick'), c = card({ title: 'The Cell Door', cls: 'sm', body: `<p class="say">Iron bars, an old lock, and hinges that have been wet for forty years.</p><p class="dim">Every lock in the world gives you the same choice: pick it quietly, or break it loudly. Chests and house doors too: hit them with whatever you are holding.</p>`, foot: `<button data-a="force">Put your shoulder to it${force ? ' again' : ''}</button><button class="pri" data-a="pick"${n ? '' : ' disabled'}>Pick the lock (${n} pick${n === 1 ? '' : 's'})</button>` });
  const finish = () => {
    delete S.world.tutForce;
    done();
    R.save();
  };
  bind(c, { pick: () => { close(); X.lockpick?.({ name: 'The Cell Door' }, { lvl: 1, id: 'tollcell' }, ok => { if (ok) { R.gain('lock', 6); finish(); } }); },
    force: () => {
      close();
      const attempts = force + 1;
      G.shake = .5;
      X.sfx?.('anvil');
      const p = G.player;
      if (p) p.st = Math.max(0, p.st - 20);
      if (attempts >= 3) {
        R.gain('athletics', 6);
        finish();
      } else {
        S.world.tutForce = attempts;
        X.toast?.(attempts === 1 ? 'The frame shifts. That was loud. Again.' : 'A hinge goes. Once more.', 'warn');
        R.save();
      }
    }
  });
  open(c, { name: 'celldoor' });
};
function startCellar() { delete S.world.flags.tutPending; delete S.world.tutForce; setFlag('tutOn', 1); stash(); if (!R.itemCount('x_flint')) R.addItem('x_flint', 1); if (R.itemCount('lockpick') < 3) R.addItem('lockpick', 3 - R.itemCount('lockpick')); (S.world.dvIn = S.world.dvIn || {}).toll = { cell: 'vale', back: { x: 2, z: 74, yaw: Math.PI } }; R.journal('Gilt raiders took me on the Kingsroad, a mile short of Halwick. I am in a cell under the old toll-house. They have my sword and my purse. They missed the picks in my boot.'); S.hints = S.hints || {}; X.guideStart?.(10); Gm.enterCell('toll_d1'); }
X.tutDone = () => { X.tutKit?.(true); setFlag('tutDone', 1); setFlag('tutOn', 0); R.journal('I broke out of the cells under the toll-house. The Gaoler will not be keeping anybody else. Halwick is just up the road, and its Warden will want to hear about this.'); X.toast?.('Daylight, and nobody behind you. Halwick is up the road.', 'quest'); R.gain('athletics', 10); pendIntro = true; X.guideStart?.(20); };
let pendIntro = false, intro0 = null;
{ intro0 = X.intro; X.intro = () => { if (flag('tutDone') || S.opts?.skipTut) return intro0?.();
    setFlag('tutPending', 1);
    const c = card({ title: 'The Kingsroad, after dark', cls: 'sm', noX: true, body: `<p class="say">A mile short of Halwick, with the town lights in sight, six people step out of the hedge. They are polite about it. They have done this before.</p><p class="say">You wake on straw, behind bars, under the old toll-house. Somebody upstairs is arguing about what a traveller with thirty coin and a decent sword is worth to anybody.</p><p class="dim">Breaking out takes about ten minutes and teaches everything the game asks of you.</p>`, foot: '<button data-a="skip">Skip it: I know how this goes</button><button class="pri" data-a="go">Wake up</button>' });
    bind(c, { go: () => { close(); startCellar(); }, skip: () => { close(); delete S.world.flags.tutPending; setFlag('tutDone', 1); intro0?.(); X.guideStart?.(20, true); R.save(); } }); open(c, { name: 'tut' }); }; }
// enterCell saves after these handlers. Repair interrupted 18.2 starts and temple rescues once.
on('enter', () => {
  if (!S.world?.flags?.tutOn || flag('tutDone')) return;
  const current = Q.st('first');
  if (G.cell?.dvOf === 'toll') {
    if (!current) X.guideStart?.(10);
    return;
  }
  setFlag('tutOn', 0);
  delete S.world.tutForce;
  setFlag('tutDone', 1);
  if (current > 10 || S.world.vfall?.fall) return;
  setFlag('tutRescued', 1);
  R.journal('I woke in the temple. I need to tell Warden Ilse about the prisoners under the toll-house.');
  Q.set('first', 20);
  if (!S.track || S.track === 'first') S.track = 'first';
});
on('enter', () => { if (S.world?.tutStash && G.cell?.dvOf !== 'toll') X.tutKit?.(true); if (pendIntro && G.cell?.id === 'vale') { pendIntro = false; hint('world', 'Where to go', 'The line under the compass is what you are doing now, how far it is, and which way. A gold pillar of light stands on the spot. Tap the line to change which task you follow. Boards, innkeepers and anyone with a name have more.'); } });
// ---------- first times ----------
let tT = 0, lastRoom = -1;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); pump(dt); if ((tT -= dt) > 0) return; tT = .6; const p = G.player, c = G.cell; if (!p || !c || !S.world) return;
  if (c.dvOf === 'toll' && c.meta) { const r = c.meta.rooms.find(r => p.x > c.px(r.i0) && p.x < c.px(r.i0 + 8) && p.z > c.pz(r.j0) && p.z < c.pz(r.j0 + 8)); if (r && r.k !== lastRoom) { lastRoom = r.k; const H = ROOM[r.k]; if (H) hint('toll' + r.k, H[0], H[1](), true); } }
  if (S.lvl > 1) hint('lvl', 'A level', 'Skills rise by being used. Ten rises in the skills of your calling make a level, and the others count for half. When it is quiet you are asked what grows. Every level brings a perk point as well, and so does every twenty-fifth rise of any skill. You spend them on the Skills page.');
  if (c.outdoor && (hourOf() >= 20.5 || hourOf() < 4)) hint('night', 'Night', 'Shops shut, honest people go home, and other things come out. A torch or lantern in the off hand lights your way; an inn sells a bed.');
  if (p.hp < R.maxHp() * .3 && p.hp > 0) hint('hurt', 'Badly hurt', K('Drink a healing draught from the pack, or put one on a quick slot beforehand. Food mends slowly. Sleep mends everything.', 'Drink a healing draught from the pack (Tab), or put one on a quick slot (1 to 6) beforehand. Food mends slowly. Sleep mends everything.'));
  if (S.bounty > 0) hint('bounty', 'A price on your head', 'Somebody saw. Guards will stop you: pay, go to the cells, or run. The Warden at the Watch-house takes payment; a fence does not ask where things came from.');
  if (R.carried() > R.carryMax()) hint('heavy', 'Too much to carry', 'Over your limit you cannot run. Sell it, store it in a chest you own, or give it to a companion.');
  if (c.dungeon && !c.dvOf?.startsWith?.('toll')) hint('dungeon', 'Going down', 'Places that go down are a string of rooms with one way through: fights, traps, a locked way on, a quiet room with a fire, and a guardian before the bottom. The chamber at the bottom has a door straight back outside, and after that the entrance takes you straight there.');
  const f = G.focus?.ob; if (f && (f.kind === 'door' || f.kind === 'container') && f.lock > 0 && Gm.lockState(f)) hint('lock', 'Locked', 'Three ways in: the key, a lockpick (use the door or chest and the lock comes up), or hit it until it gives. Breaking is quick with an axe or hammer, loud, and a crime if the thing is somebody\'s. Houses have a front window that breaks, too.');
  if (G.menu === 'barter') hint('shop', 'Buying and selling', 'Tap a thing to buy or sell one; the buttons at the top change that to five or fifty. Green arrows mark what is better than what you wear. Stolen goods only sell to a fence.');
  if (X.fightMark?.()) hint('aim', 'Where you strike', K('The ring on the ground is round whoever your next blow will go to. Push the stick as you strike and the blow goes that way. You can also pull the red button: pull it to the right and you strike to the right. With a bow, pulling it aims.', 'The ring on the ground is round whoever your next blow will go to. Hold a direction as you strike and the blow goes that way.'));
  if (G.focus?.thing) hint('things', 'Everything has a use', K('Walk up to anything and tap its name, or tap the thing itself. Lift picks it up: attack throws it, block sets it down. If the name is red, it belongs to somebody.', 'Walk up to anything and press E. Hold E to lift what can be lifted: attack throws it, E sets it down. If the name is red, it belongs to somebody.'));
  if (p.carry) hint('carry', 'Carrying', K('Attack throws it at whatever is in front of you; block or use sets it down. Thrown things hurt, and turn heads.', 'Attack throws it at whatever is in front of you; block or E sets it down. Thrown things hurt, and turn heads.'));
  if (p.flurry > 0) hint('flurry', 'Flurry', 'You rolled at the last moment. While the world is slow, every blow is twice as fast and costs nothing: hit it as many times as you can.');
  if (X.condOf && S.eq.weapon && X.condOf(S.eq.weapon) != null && X.condOf(S.eq.weapon) < .3) hint('wear', 'Wearing thin', 'Weapons and armour wear with use. Ruined gear does half its job. Any smith will mend the lot for coin; a whetstone or an armour kit mends some of it on the road.');
  if (S.stats?.felled) hint('felled', 'Timber', 'Trees grow back in five days. Firewood sells, burns, and builds. A hammer does the same to boulders; any blade clears bushes.');
  if (S.stats?.dug) hint('dug', 'Soft earth', 'Mounds of turned earth are everywhere once you know to look. Most hold coin. Some hold better. A few hold whoever was buried with it.');
  if ((S.followers || []).length) hint('friend', 'Company', 'A companion fights beside you, carries for you, and has opinions. Talk to them to trade gear, tell them to wait, or ask what is on their mind.');
  if (S.world.flags?.sagaOn) hint('saga', 'The world moves', 'From here on the world does not wait. Boards and innkeepers have fresh work every day, towns are raided, and what you leave undone gets worse.');
}; }
X.tutTest = { startCellar, hint, q: () => q, ROOM, stash };
