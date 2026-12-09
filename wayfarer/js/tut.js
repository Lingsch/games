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
const { flag, setFlag } = Q;
// ---------- the pop-up ----------
const css = document.createElement('style'); css.textContent = `#hintc{position:fixed;left:50%;top:calc(var(--st-top,10px) + 64px);transform:translateX(-50%);max-width:min(440px,86vw);background:#fffaf0;border:2px solid var(--ink,#22343c);border-radius:14px;padding:9px 12px;box-shadow:0 4px 0 rgba(34,52,60,.25);z-index:40;font-size:14px;line-height:1.35;cursor:pointer;transition:opacity .4s}#hintc.hide{opacity:0;pointer-events:none}#hintc b{display:block;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--acc,#3b8fe6);margin-bottom:2px}#hintc small{display:block;color:var(--dim,#6a7a80);margin-top:4px;font-size:11px}`; document.head.appendChild(css);
let box = null, q = [], showT = 0;
const seen = () => S.hints || (S.hints = {});
export function hint(key, title, text, force) { if (!S.world || (S.opts?.hints === false && !force) || seen()[key]) return false; seen()[key] = 1; q.push([title, text]); return true; }
X.hint = hint;
function pump(dt) { if (!box) { box = document.createElement('div'); box.id = 'hintc'; box.className = 'hide'; box.onclick = () => { showT = 0; }; document.body.appendChild(box); }
  if (showT > 0) { showT -= dt; if (showT <= 0 || G.menu) { box.classList.add('hide'); if (G.menu && showT > 0) showT = 0; } return; }
  if (q.length && !G.menu && !G.cut) { const [t, x] = q.shift(); box.innerHTML = `<b>${t}</b>${x}<small>${G.touch ? 'Tap to put this away.' : 'Click to put this away.'} Hints can be turned off under System.</small>`; box.classList.remove('hide'); showT = 11; X.sfx?.('ui'); } }
const K = (a, b) => G.touch ? a : b;
// ---------- the cellar under the toll-house ----------
const ROOM = [
  ['Moving', () => K('Left thumb walks; push it all the way to run. Drag anywhere else to look. The way on is through the gap in the wall.', 'WASD walks, Shift runs, the mouse looks (click the view first). The way on is through the gap in the wall.')],
  ['Fighting', () => K('Rats. Tap the red button to strike; keep tapping and each weapon plays its own string of blows, ending in a finisher. Hold it for a charged blow. Then pull the lever.', 'Rats. Left mouse or J strikes; keep striking and each weapon plays its own string of blows, ending in a finisher. Hold for a charged blow. Then pull the lever (E).')],
  ['Spikes, and a key', () => K('The spikes come in waves: watch one go round, then cross. The roll button gets you through a gap. The key on the plinth opens the door.', 'The spikes come in waves: watch one go round, then cross. R rolls. The key on the plinth opens the door.')],
  ['Fire', () => 'Three cold braziers. You have flint and steel in your pack, and a fire spell works too. Walk up to each and light it; the gate opens when all three burn.'],
  ['Weight', () => 'A stone block and a brass plate. Walk into the block and keep walking: it slides one pace at a time. Put it on the plate.'],
  ['Rest', () => 'A fire somebody left. Sitting by one mends you and passes an hour. The game saves by itself; System has "Save now". Read what is on the stand.'],
  ['Breaking things', () => K('That wall is cracked: walk up and break through. Pots and crates break too, and can be lifted (use, with nothing else in reach) and thrown. Open your pack with the bag button to see what you found.', 'That wall is cracked: walk up and break through (E). Pots and crates break too, and can be lifted (E, with nothing else in reach) and thrown. Tab opens your pack.')],
  ['Darts', () => K('Plates in the floor fire darts along their row a moment after you step on them. Step off the line, roll, or hold the shield button.', 'Plates in the floor fire darts along their row a moment after you step on them. Step off the line, roll (R), or hold block (right mouse or K).')],
  ['The Toll-Keeper', () => K('He hits hard. A white flash over a head means a blow is coming; a red one means a heavy blow that breaks a held block. Roll at the last moment and the world slows for you. Raise the shield at the last moment and you turn the blow.', 'He hits hard. A white flash over a head means a blow is coming; a red one means a heavy blow that breaks a held block. Roll (R) at the last moment and the world slows for you. Block at the last moment and you turn the blow.')],
];
function startCellar() { setFlag('tutOn', 1); if (!R.itemCount('x_flint')) R.addItem('x_flint', 1); (S.world.dvIn = S.world.dvIn || {}).toll = { cell: 'vale', back: { x: 2, z: 74, yaw: Math.PI } }; Gm.enterCell('toll_d1'); R.journal('The floor of the old toll-house gave way under me. I am in its cellars, with my kit, a flint, and no stair.'); S.hints = S.hints || {}; }
X.tutDone = () => { setFlag('tutDone', 1); setFlag('tutOn', 0); R.journal('I climbed out of the toll-house cellars into daylight. Halwick is just up the road.'); X.toast?.('Daylight. You know what you are doing now, more or less.', 'quest'); R.gain('athletics', 10); pendIntro = true; };
let pendIntro = false, intro0 = null;
{ intro0 = X.intro; X.intro = () => { if (flag('tutDone') || S.opts?.skipTut) return intro0?.();
    const c = card({ title: 'The Kingsroad, in the rain', cls: 'sm', noX: true, body: `<p class="say">Two days up the Kingsroad the weather turns, and the only roof for a mile is the old toll-house: no door, half a floor, nobody in it for forty years.</p><p class="say">You get a fire going. You sleep. Some time after midnight the half a floor decides it has held up long enough.</p><p class="dim">The cellars under the toll-house are a short way in to everything the game asks of you. They take about ten minutes.</p>`, foot: '<button data-a="skip">Skip it: I know how this goes</button><button class="pri" data-a="go">Fall</button>' });
    bind(c, { go: () => { close(); startCellar(); }, skip: () => { close(); setFlag('tutDone', 1); intro0?.(); } }); open(c, { name: 'tut' }); }; }
on('enter', () => { if (pendIntro && G.cell?.id === 'vale') { pendIntro = false; intro0?.(); hint('world', 'The world', 'Nobody will tell you where to go. Notice boards, innkeepers and anyone with a name have work. The journal (in the menu) keeps what you have learned.'); } });
// ---------- first times ----------
let tT = 0, lastRoom = -1;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); pump(dt); if ((tT -= dt) > 0) return; tT = .6; const p = G.player, c = G.cell; if (!p || !c || !S.world) return;
  if (c.dvOf === 'toll' && c.meta) { const r = c.meta.rooms.find(r => p.x > c.px(r.i0) && p.x < c.px(r.i0 + 8) && p.z > c.pz(r.j0) && p.z < c.pz(r.j0 + 8)); if (r && r.k !== lastRoom) { lastRoom = r.k; const H = ROOM[r.k]; if (H) hint('toll' + r.k, H[0], H[1](), true); } }
  if (S.lvl > 1) hint('lvl', 'A level', 'Skills rise by being used, and enough of that raises your level. Sleep in a bed to take it: you choose what grows. The Skills page shows what each skill unlocks at 25, 50, 75 and 100.');
  if (c.outdoor && (hourOf() >= 20.5 || hourOf() < 4)) hint('night', 'Night', 'Shops shut, honest people go home, and other things come out. A torch or lantern in the off hand lights your way; an inn sells a bed.');
  if (p.hp < R.maxHp() * .3 && p.hp > 0) hint('hurt', 'Badly hurt', K('Drink a healing draught from the pack, or put one on a quick slot beforehand. Food mends slowly. Sleep mends everything.', 'Drink a healing draught from the pack (Tab), or put one on a quick slot (1 to 6) beforehand. Food mends slowly. Sleep mends everything.'));
  if (S.bounty > 0) hint('bounty', 'A price on your head', 'Somebody saw. Guards will stop you: pay, go to the cells, or run. The Warden at the Watch-house takes payment; a fence does not ask where things came from.');
  if (R.carried() > R.carryMax()) hint('heavy', 'Too much to carry', 'Over your limit you cannot run. Sell it, store it in a chest you own, or give it to a companion.');
  if (c.dungeon && !c.dvOf?.startsWith?.('toll')) hint('dungeon', 'Going down', 'Places that go down are a string of rooms with one way through: fights, traps, a locked way on, a quiet room with a fire, and a guardian before the bottom. The chamber at the bottom has a door straight back outside, and after that the entrance takes you straight there.');
  const f = G.focus?.ob; if (f && (f.kind === 'door' || f.kind === 'container') && f.lock > 0 && Gm.lockState(f)) hint('lock', 'Locked', 'Three ways in: the key, a lockpick (and the nerve), or hit it until it gives. Breaking is quick with an axe or hammer, loud, and a crime if the thing is somebody\'s. Houses have a front window that breaks, too.');
  if (G.menu === 'barter') hint('shop', 'Buying and selling', 'Tap a thing to buy or sell one; the buttons at the top change that to five or fifty. Green arrows mark what is better than what you wear. Stolen goods only sell to a fence.');
  if (p.carry) hint('carry', 'Carrying', K('Attack throws it at whatever is in front of you; block or use sets it down. Thrown things hurt, and turn heads.', 'Attack throws it at whatever is in front of you; block or E sets it down. Thrown things hurt, and turn heads.'));
  if (p.flurry > 0) hint('flurry', 'Flurry', 'You rolled at the last moment. While the world is slow, every blow is twice as fast and costs nothing: hit it as many times as you can.');
  if (X.condOf && S.eq.weapon && X.condOf(S.eq.weapon) != null && X.condOf(S.eq.weapon) < .3) hint('wear', 'Wearing thin', 'Weapons and armour wear with use. Ruined gear does half its job. Any smith will mend the lot for coin; a whetstone or an armour kit mends some of it on the road.');
  if (S.stats?.felled) hint('felled', 'Timber', 'Trees grow back in five days. Firewood sells, burns, and builds. A hammer does the same to boulders; any blade clears bushes.');
  if (S.stats?.dug) hint('dug', 'Soft earth', 'Mounds of turned earth are everywhere once you know to look. Most hold coin. Some hold better. A few hold whoever was buried with it.');
  if ((S.followers || []).length) hint('friend', 'Company', 'A companion fights beside you, carries for you, and has opinions. Talk to them to trade gear, tell them to wait, or ask what is on their mind.');
  if (S.world.flags?.sagaOn) hint('saga', 'The world moves', 'From here on the world does not wait. Boards and innkeepers have fresh work every day, towns are raided, and what you leave undone gets worse.');
}; }
X.tutTest = { startCellar, hint, q: () => q, ROOM };
