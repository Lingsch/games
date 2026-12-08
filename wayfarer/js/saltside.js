// Wayfarer: the Salt Coast's side work. Thirteen smaller stories, none of them about the Gravelord, all of them about
// the people who live here while he is busy:
//   Saltmarrow: Cobb's fish and Old Clatter, Tamsin's lost cargo, Mother Oona's drowned, Peg's ropewalk, Gorm's sword.
//   Gullsend: Ness's list, the Widow's turnips, Merrin's daughter and the sealskin.
//   Bramblemoor: wolves in Ottery's barley.  Cragwick: Harl's beacon night, Agna's brother at Fort Kell.
//   Gull Isle: Dunstan's grandad's cairn.
// Places they need (a body, a cairn, crates, a sealskin, a figure on the ropewalk) are built into the outdoor map here.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { EXTRA, PH } from './places.js';
import { ISLES } from './world.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const near = (q, r) => { const p = G.player; return !!q && !!p && G.cell?.id === 'vale' && Math.hypot(p.x - q.x, p.z - q.z) < r; };
const take = (id, n = 1) => R.removeItem(id, n);
const isle = k => ISLES.find(i => i.k === k);
// ---------- the places ----------
const PL = {};
EXTRA.push(cell => {
  const { GB, M, yOf, P, stat, WOOD, DARKW } = PH;
  const mesh = (x, z, yaw, fn) => { const g = new GB(); g.push(x, yOf(x, z), z, yaw); fn(g); g.pop(); const m = g.mesh(M.world); cell.group.add(m); return m; };
  const touch = (id, x, z, name, verb, act) => { const o = { kind: 'touch', id, x, y: yOf(x, z), z, r: 2.2, name, verb, act, gone: true }; cell.objs.push(o); return o; };
  // Fort Kell: Wil Gale, by the broken east wall
  { const s = cell.spots.fortkell, x = s.x + 19, z = s.z + 6; PL.body = touch('wilbody', x, z, 'A Body by the Wall', 'Look', () => X.ssBody?.());
    PL.bodyM = mesh(x, z, .6, g => { g.box(.5, .22, 1.7, { p: [0, .11, 0], col: 0x5a4a3a }); g.sph(.2, 6, 5, { p: [0, .2, .95], col: 0xe8e0c8 }); g.box(.9, .05, .5, { p: [.4, .02, -.4], col: 0x3a2a1a }); }); }
  // Gull Isle: four stones on top of each other
  { const I = isle('gullisle'), x = I.x - 9, z = I.z + 7; PL.cairn = touch('cairn', x, z, 'A Cairn of Four Stones', 'Dig', () => X.ssCairn?.());
    PL.cairnM = mesh(x, z, .3, g => { for (let i = 0; i < 4; i++) g.ico(.55 - i * .1, 0, { p: [i * .05, .3 + i * .42, 0], col: [0x8a8f9c, 0xb8bcc8][i % 2] }); }); }
  // the Shoals: three crates, washed up
  PL.crates = []; { const I = isle('shoals'); for (const [i, dx, dz] of [[0, -6, 4], [1, 2, -7], [2, -3, -3]]) { const x = I.x + dx, z = I.z + dz;
    PL.crates.push({ o: touch('ssCrate' + i, x, z, 'A Washed-up Crate', 'Open', () => X.ssCrate?.(i)), m: mesh(x, z, i, g => { g.box(1, .8, .8, { p: [0, .3, 0], col: [0x8a5a34, 0xb07a44], tile: PH.TILE.planks, uvS: .6 }); g.box(1.04, .1, .1, { p: [0, .55, .4], col: 0x3a3a44 }); }) }); } }
  // Seal Rock: a sealskin, folded on a rock
  { const I = isle('sealrock'), x = I.x + 4, z = I.z - 3; PL.skin = touch('sealskin', x, z, 'A Sealskin on the Rocks', 'Look', () => X.ssSkin?.());
    PL.skinM = mesh(x, z, .8, g => { g.box(1.1, .12, .7, { p: [0, .35, 0], col: 0x5a6068 }); g.sph(.18, 6, 5, { p: [.55, .38, 0], s: [1, .5, 1], col: 0x4a5058 }); }); }
  // the ropewalk, outside the east wall: a long rope on posts, and at night somebody walking it
  { const x0 = 106, z0 = -1030; mesh(x0, z0, 0, g => { for (let i = 0; i < 6; i++) { g.cyl(.07, .08, 1.2, 5, { p: [0, .6, -i * 4], col: DARKW }); } g.cyl(.04, .04, 20, 5, { p: [0, 1.1, -10], r: [Math.PI / 2, 0, 0], col: 0xd8c8a0 }); });
    PL.walker = touch('ropewalker', x0 + .8, z0 - 12, 'A Wet Figure on the Ropewalk', 'Speak', () => X.ssWalker?.());
    PL.walkerM = mesh(x0 + .8, z0 - 12, Math.PI, g => { g.cyl(.22, .28, 1.3, 7, { p: [0, .65, 0], col: 0x4a6a7a, glow: .2 }); g.sph(.18, 7, 6, { p: [0, 1.45, 0], col: 0x9ab8c4, glow: .3 }); }); }
});
// ---------- 1. Nine Thousand Fish (Cobb, the west pier) ----------
QD.ss_cobb = { name: 'Nine Thousand Fish', mark: s => s === 10 ? { x: -34, z: -1092 } : null, stages: {
  10: 'Cobb Netter has caught the same kind of fish nine thousand times. He wants to see something else before he dies: an eel or a pike.',
  100: 'I brought Cobb a fish he had never caught. He looked at it for a long time, then sold it to Brina.' } };
topic('cobb', 'Caught anything?', () => !st('ss_cobb'), ['Same fish. Same fish as yesterday. Same fish as forty years of yesterdays. Nine thousand of them, about.', 'Before I die I want to hold something else. An eel. A pike. Something with ambition.'], () => set('ss_cobb', 10));
topic('cobb', 'Something with ambition', () => st('ss_cobb') === 10 && (has('f_eel') || has('f_pike')), () => [has('f_pike') ? 'A pike! Look at the teeth on it. It hates me. Wonderful.' : 'An eel. It is looking at me like I owe it money. Wonderful.', 'Here. Fifty coin, and the smoked eel is on me.'],
  () => { take(has('f_pike') ? 'f_pike' : 'f_eel'); pay(50); give('f_smokedeel', 2); set('ss_cobb', 100); disp('cobb', 15); });
// ---------- 2. Old Clatter (Cobb, after the fish) ----------
QD.ss_clatter = { name: 'Old Clatter', mark: s => s === 10 ? spot('sealrock') : s === 20 ? { x: -34, z: -1092 } : null, stages: {
  10: 'Cobb says a crab as big as a cart lives on Seal Rock. It took his nets twenty years ago and his best friend\'s boat. It comes up at night. He calls it Old Clatter.',
  20: 'Old Clatter is dead. Cobb will want to hear it.', 100: 'Cobb cried a bit about Old Clatter. Not for the crab.' } };
topic('cobb', 'Tell me about the nets', () => st('ss_cobb') === 100 && !st('ss_clatter'), ['Old Clatter. Crab the size of a cart, shell like a church door. Lives on Seal Rock, comes up at night. Took my nets, and Joss Hallam\'s boat, and Joss.', 'Everyone says it is a story. Go and look at Seal Rock after dark, if it is a story.'], () => set('ss_clatter', 10));
topic('cobb', 'Old Clatter is dead', () => st('ss_clatter') === 20, ['Dead? Really dead? ...Joss. Hear that? Somebody got it.', 'Take this. It was for Joss\'s funeral. There never was one, so it is yours.'], () => { pay(250); give('gem_pearl', 3); set('ss_clatter', 100); disp('cobb', 20); });
let clatter = null;
// ---------- 3. Lost Cargo (Tamsin) ----------
QD.ss_tamsin = { name: 'Lost Cargo', mark: s => s === 10 ? spot('shoals') : s === 20 ? { x: 30, z: -1008 } : null, stages: {
  10: 'Tamsin\'s supply ship hit the Shoals in the fog. Three crates of her stock washed up on the sandbar, east along the coast. Ghost crews walk the Shoals.',
  20: 'I have all three of Tamsin\'s crates.', 100: 'Tamsin has her stock back, and owes me, which she hates.' } };
topic('tamsin', 'You look like you lost something', () => !st('ss_tamsin'), ['A whole ship. The Merry Gull, on the Shoals, in the fog. Nobody lived. The ghosts on the sandbar saw to that.', 'Three crates of my stock washed up out there. Bring them back and I will pay. Mostly in coin.'], () => set('ss_tamsin', 10));
topic('tamsin', 'Your crates', () => st('ss_tamsin') === 20, ['All three? Lamp oil, rope and... yes, the brandy. Somebody had the brandy. Fine. Fine.', 'Two hundred coin, and I will forget the brandy. I will not forget the brandy.'], () => { pay(200); set('ss_tamsin', 100); disp('tamsin', 20); });
X.ssCrate = i => { const W = S.world.ss = S.world.ss || {}; (W.crates = W.crates || {})[i] = 1; X.sfx?.('chest'); const n = Object.keys(W.crates).length; X.toast?.(`Tamsin's crate: ${n} of 3.`, 'loot'); if (n >= 3) set('ss_tamsin', 20); };
// ---------- 4. Those Who Will Not Stay Down (Mother Oona) ----------
QD.ss_oona = { name: 'Those Who Will Not Stay Down', mark: s => s === 20 ? { x: 32, z: -976 } : null, stages: {
  10: 'Mother Oona buries sailors, and lately they climb back out of the harbour at night. She wants six of the drowned put back down, near the city.',
  20: 'Six of the drowned are back down. Mother Oona should hear it.', 100: 'Mother Oona blessed me with something that smelled strongly of seaweed.' } };
topic('oona', 'Is something wrong?', () => !st('ss_oona'), ['I buried Tom Hask on Tuesday. On Thursday he walked past my window. Wet.', 'The drowned climb out of the harbour after dark. Put six of them back down, near the city, and I will do the rest.'], () => { set('ss_oona', 10); S.world.ssOona = 0; });
topic('oona', 'Six of them, down', () => st('ss_oona') === 20, ['Six. I will say their names tonight, the ones I know. Thank you.', 'Take these. Sea-blessed. They will not stop you drowning, but they help.'], () => { give('p_heal2', 3); give('r_star', 1); set('ss_oona', 100); disp('oona', 20); });
// ---------- 5. The Walker on the Ropewalk (Peg) ----------
QD.ss_peg = { name: 'The Walker on the Ropewalk', mark: s => s === 10 ? { x: 106, z: -1042 } : s === 20 ? { x: 100, z: -1020 } : null, stages: {
  10: 'Peg Ropewalk says somebody walks her ropewalk at night, outside the east wall, and leaves wet footprints. She will not go and look.',
  20: 'The walker is Aldric, Peg\'s husband, drowned nine years ago. He is still walking his old ropewalk. Peg should know.', 100: 'Peg goes out to the ropewalk at night now. I do not ask what they talk about.' } };
topic('peg', 'You look tired', () => !st('ss_peg'), ['Somebody walks my ropewalk at night. Up and down, up and down, the whole length. In the morning there are wet footprints.', 'I will not go and look. I am old and I know whose feet those are. You go. Tell me I am wrong.'], () => set('ss_peg', 10));
X.ssWalker = () => { if (st('ss_peg') !== 10) return; set('ss_peg', 20); const k = card({ title: 'A Wet Figure', cls: 'sm', body: '<p class="say">It stops. A man in an oilskin, grey with water, holding a length of rope. "Tell Peg the rope is good," he says. "It held. It was the ship that did not."</p><p class="say">"I keep walking it. I cannot remember why. Tell her."</p>', foot: '<button data-a="close">Leave him to it</button>' }); bind(k, {}); open(k, { name: 'walker' }); };
topic('peg', 'It was Aldric', () => st('ss_peg') === 20, ['...I knew. I knew the footprints. He walked like a man with a bad left knee.', '"The rope held." Nine years I have thought it was my rope that failed. Nine years.', 'I will go out tonight. Take this. It was his.'], () => { pay(80); give('k_whet', 2); set('ss_peg', 100); disp('peg', 30); });
// ---------- 6. A Sword for Nobody (Gorm) ----------
QD.ss_gorm = { name: 'A Sword for Nobody', mark: () => null, stages: {
  10: 'Gorm made the Admiral\'s sword, and has not made a good one since. Bring him four iron ingots and a hundred and fifty coin, and he will make one for me.',
  100: 'Gorm made me a silver-edged sword. He talked about the Admiral\'s the whole time.' } };
topic('gorm', 'Tell me about the Admiral\'s sword', () => !st('ss_gorm'), ['Made it twenty years back. Folded steel, a sea-glass pommel, an edge you could shave a fish with. Best thing I ever made.', 'She never thanked me. I have not made a good sword since. Bring me four iron ingots and a hundred and fifty, and I will try. For you. Not for her.'], () => set('ss_gorm', 10));
topic('gorm', 'Four ingots, and the coin', () => st('ss_gorm') === 10 && has('g_iron', 4) && S.gold >= 150, ['Good iron. Give me the night.', '...Here. Silver on the edge, for the drowned. Better than hers. Do not tell her.'], () => { take('g_iron', 4); S.gold -= 150; give('w_sword_silver'); set('ss_gorm', 100); disp('gorm', 20); });
// ---------- 7. Ness's List (Gullsend) ----------
QD.ss_ness = { name: "Ness's List", mark: () => null, stages: {
  10: 'Ness Tarry keeps a list of what Gullsend needs. Now I am on it: six lengths of wood, two bolts of cloth, five fish.',
  100: 'Gullsend has roofs, sails and supper. Ness crossed me off the list. I was oddly proud.' } };
topic('ness', 'What is on the list?', () => !st('ss_ness'), ['Roofs leak. Sails rip. People eat. Six lengths of wood, two bolts of cloth, five fish. You are on the list now. Everybody is on the list.'], () => set('ss_ness', 10));
topic('ness', 'Everything on the list', () => st('ss_ness') === 10 && has('m_wood', 6) && has('m_cloth', 2) && has('f_fish', 5), ['Wood, cloth, fish. All of it.', 'Here is a hundred and fifty. Not from me; the whole village put in. Do not argue, they will be offended.'], () => { take('m_wood', 6); take('m_cloth', 2); take('f_fish', 5); pay(150); set('ss_ness', 100); disp('ness', 25); disp('tolly', 10); });
// ---------- 8. The Widow's Turnips (Pruitt) ----------
QD.ss_pruitt = { name: "The Widow's Turnips", mark: s => s === 10 ? spot('gullsend') : null, stages: {
  10: 'Crabs come up from the beach at Gullsend at night and eat Widow Pruitt\'s turnips. She wants five dead crabs. At night, round Gullsend.',
  20: 'Five crabs fewer. Widow Pruitt\'s turnips are safe for a week or so.', 100: 'Widow Pruitt paid me in coin and an alarming amount of turnip.' } };
topic('pruitt', 'Trouble?', () => !st('ss_pruitt'), ['Crabs. Every night. Up the beach, into the patch, eating my turnips like they paid for them.', 'Five of them dead, at night, round the village, and I will pay. I would do it myself but they pinch.'], () => { set('ss_pruitt', 10); S.world.ssCrab = 0; });
topic('pruitt', 'Five crabs', () => st('ss_pruitt') === 20, ['Five! I heard them screaming. Do crabs scream? I heard something.', 'Here. Eighty coin, and stew. Turnip stew.'], () => { pay(80); give('f_stew', 2); set('ss_pruitt', 100); disp('pruitt', 20); });
// ---------- 9. The Sealskin (Merrin) ----------
QD.ss_merrin = { name: 'The Sealskin', mark: s => s === 10 ? spot('sealrock') : s === 20 ? { x: -100, z: -1020 } : null, stages: {
  10: 'Merrin Gale\'s daughter Lira swims out to Seal Rock every evening and comes back later each time. Last night she did not come back. Merrin asked me to look.',
  20: 'On Seal Rock I found a sealskin, folded neatly, and seals in the water watching me. One of them had Lira\'s eyes.', 100: 'I told Merrin what I found on Seal Rock.' } };
topic('merrin', 'Is everything all right?', () => !st('ss_merrin'), ['Lira swims to Seal Rock every evening. Every evening she comes back later. Last night she did not come back at all.', 'Her father was not from here. He came out of the sea one winter and went back into it one spring. I did not ask questions. Maybe I should have. Please. Go and look.'], () => set('ss_merrin', 10));
X.ssSkin = () => { if (st('ss_merrin') !== 10) return; const k = card({ title: 'A Sealskin on the Rocks', cls: 'sm', body: '<p class="say">A sealskin, soft and grey, folded as neatly as a shirt. In the water, a dozen seals watch you. One of them has a girl\'s brown eyes, and she is watching the skin.</p>', foot: '<button data-a="take">Take the skin</button><button data-a="leave">Leave it</button>' });
  const done = c => { S.world.ssSkin = c; set('ss_merrin', 20); if (c === 'take') X.toast?.('The seal with brown eyes dives and does not come up.', 'quest'); else X.toast?.('The seal with brown eyes barks once, and swims off with the others.', 'quest'); };
  bind(k, { take: () => { close(); done('take'); }, leave: () => { close(); done('leave'); } }); open(k, { name: 'sealskin' }); };
topic('merrin', 'I found Lira', () => st('ss_merrin') === 20, () => S.world.ssSkin === 'take' ? ['You took her skin. Then she will come home. She will have to; she cannot go back without it.', '...She will hate me. She will be here, and she will hate me. That is better than not here. Is it? Take this. Go, before I change my mind.'] : ['You left it. Then she is with them. With her father\'s people.', 'She was always cold, as a baby. Always wanted the water. I knew. ...Thank you for not lying to me. Take this.'],
  () => { pay(S.world.ssSkin === 'take' ? 120 : 60); give('j_ring_copper'); set('ss_merrin', 100); disp('merrin', S.world.ssSkin === 'take' ? 10 : 25); R.journal(S.world.ssSkin === 'take' ? 'Lira came home to Merrin. She sits on the west pier every evening and does not speak.' : 'Lira stayed with the seals. Merrin leaves fish on Seal Rock now.'); });
// ---------- 10. Wolves in the Barley (Ottery) ----------
QD.ss_ottery = { name: 'Wolves in the Barley', mark: s => s === 10 ? spot('bramble') : null, stages: {
  10: 'Wolves come down off the moor into Farmer Ottery\'s barley at Bramblemoor. Four dead wolves, near the farm, and he will pay.',
  20: 'Four wolves dead near Bramblemoor.', 100: 'Farmer Ottery paid me and complained about it, which I gather is how he says thank you.' } };
topic('ottery', 'How is the farm?', () => !st('ss_ottery'), ['Terrible. It is always terrible. This year it is wolves. In the barley, in the sheep, in my dreams.', 'Four of them dead, near the farm. Ninety coin. It is too much. I will pay it anyway.'], () => { set('ss_ottery', 10); S.world.ssWolf = 0; });
topic('ottery', 'Four wolves', () => st('ss_ottery') === 20, ['Four. Good. Now it will be rain. It is always something.', 'Ninety. And a roast. Do not say I never gave anybody anything.'], () => { pay(90); give('f_roast', 2); set('ss_ottery', 100); disp('ottery', 20); });
// ---------- 11. Beacon Night (Harl, Cragwick) ----------
QD.ss_harl = { name: 'Beacon Night', mark: s => s === 10 || s === 15 ? spot('cragwick') : null, stages: {
  10: 'Harl the Lookout says the drowned climb the cliff path to Cragwick on dark nights. He wants someone at the tower with him after dark.',
  15: 'The drowned are coming up the cliff at Cragwick.', 20: 'Cragwick held. Harl should be told.', 100: 'Harl lit the beacon for me, which he says is an honour. It is mainly smoke.' } };
topic('harl', 'Seen anything?', () => !st('ss_harl'), ['Ships with no lights. Four times this month. And after them, the drowned, up the cliff path, looking for the village.', 'Come back after dark. Stand at the tower with me. Two pairs of eyes, one of them yours.'], () => set('ss_harl', 10));
topic('harl', 'It is over', () => st('ss_harl') === 20, ['Over for tonight. They will be back. So will you, I hope.', 'Here. Steel cap, from the garrison at Kell, before it fell. It is a bit dented. So am I.'], () => { pay(150); give('a_helm_steel'); set('ss_harl', 100); disp('harl', 25); });
let harlWave = [];
// ---------- 12. The Brother at Fort Kell (Agna) ----------
QD.ss_agna = { name: 'The Brother at Fort Kell', mark: s => s === 10 ? spot('fortkell') : s === 20 ? spot('cragwick') : null, stages: {
  10: 'Agna Gale\'s brother Wil went to Fort Kell to dig for the old garrison\'s pay chest. That was a month ago.',
  20: 'I found Wil Gale\'s body by the east wall of Fort Kell, and his ring. The dead in the fort found him first.', 100: 'I told Agna about her brother.' } };
topic('agna', 'You keep looking at the door', () => !st('ss_agna'), ['My brother Wil. He went to Fort Kell a month ago, to dig for the garrison\'s pay chest. Everybody knows it is there. Nobody who goes to get it comes back.', 'If he is dead, I want to know. If he is alive, I want to hit him.'], () => set('ss_agna', 10));
X.ssBody = () => { if (st('ss_agna') !== 10) return; give('j_ring_copper'); set('ss_agna', 20); X.toast?.('A copper ring, and a shovel with a broken handle. The bones around him are not all his.', 'quest');
  const s = PL.body; for (let i = 0; i < 3; i++) { const q = Gm.safeSpot(s.x - 6 + i * 4, s.z - 8), m = Gm.spawnMob('skeleton', q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = G.player; } };
topic('agna', 'I found Wil', () => st('ss_agna') === 20, ['...Tell me.'], null, () => [
  { t: 'He died fighting the dead. He did not run.', then: () => { take('j_ring_copper'); pay(120); set('ss_agna', 100); disp('agna', 25); R.journal('I told Agna her brother died fighting. I do not know if it is true.'); return { lines: ['Did he. Good. Good. That is something to tell Mother.', 'Keep the reward. Keep his ring, no, give it here. Thank you.'] }; } },
  { t: 'He was digging for the money. They caught him alone.', then: () => { take('j_ring_copper'); pay(120); set('ss_agna', 100); disp('agna', 15); return { lines: ['Of course he was. Of course. The idiot. The stupid, stupid...', 'Thank you for not dressing it up. Here.'] }; } }]);
// ---------- 13. Grandad's Cairn (Dunstan, Gull Isle) ----------
QD.ss_dunstan = { name: "Grandad's Cairn", mark: s => s === 10 ? spot('gullisle') : s === 20 ? { x: 84, z: -1022 } : null, stages: {
  10: 'Dunstan Salter\'s grandfather buried his savings on Gull Isle, under a cairn of four stones, and then forgot to tell anyone else before he died. Dunstan cannot swim.',
  20: 'I dug up Dunstan\'s grandad\'s savings on Gull Isle.', 100: 'I settled up with Dunstan about his grandad\'s money.' } };
topic('dunstan', 'Something on your mind?', () => !st('ss_dunstan'), ['My grandad buried his savings on Gull Isle. Under four stones, one on another. He told me on his deathbed, and then he told me about a dog he had, for an hour.', 'I cannot swim and I get sick in boats. Dig it up. Half is yours.'], () => set('ss_dunstan', 10));
X.ssCairn = () => { if (st('ss_dunstan') !== 10) return; S.gold += 240; give('gem_pearl', 1); X.sfx?.('coin'); X.toast?.('An oilskin bag: 240 coin, and a pearl.', 'loot'); set('ss_dunstan', 20); };
topic('dunstan', 'About your grandad\'s money', () => st('ss_dunstan') === 20, ['You found it? How much?'], null, () => [
  { t: 'Two hundred and forty. Here is your half.', then: () => { if (S.gold < 120) return { lines: ['You have spent it already. Grandad would have liked you.'] }; S.gold -= 120; set('ss_dunstan', 100); disp('dunstan', 25); X.sfx?.('coin'); return { lines: ['A hundred and twenty! Grandad. He said he was rich. I thought he meant in spirit.', 'Keep the pearl. He would want it gone to someone who can swim.'] }; } },
  { t: 'There was nothing there. Somebody got to it first.', then: () => { set('ss_dunstan', 100); return { lines: ['Nothing. Of course. Of course there was nothing. He probably drank it.', 'Well. Thank you for looking.'] }; } }]);
// ---------- what happens out there ----------
on('kill', (e, byMe) => {
  if (!byMe) return; const W = S.world;
  if (st('ss_oona') === 10 && (e.mk === 'drowned' || e.mk === 'ghostcrew') && near({ x: 0, z: -1000 }, 160)) { W.ssOona = (W.ssOona || 0) + 1; if (W.ssOona >= 6) { set('ss_oona', 20); X.toast?.('Six of the drowned, back down. Mother Oona should hear it.', 'quest'); } }
  if (st('ss_pruitt') === 10 && (e.mk === 'crab' || e.mk === 'bigcrab') && near(spot('gullsend'), 70)) { W.ssCrab = (W.ssCrab || 0) + 1; if (W.ssCrab >= 5) { set('ss_pruitt', 20); X.toast?.('Five crabs. Back to Widow Pruitt.', 'quest'); } }
  if (st('ss_ottery') === 10 && e.mk === 'wolf' && near(spot('bramble'), 110)) { W.ssWolf = (W.ssWolf || 0) + 1; if (W.ssWolf >= 4) { set('ss_ottery', 20); X.toast?.('Four wolves. Back to Farmer Ottery.', 'quest'); } }
  if (e === clatter) { clatter = null; set('ss_clatter', 20); give('sh_clatter'); X.toast?.('Old Clatter is dead.', 'quest'); }
  if (st('ss_harl') === 15 && harlWave.includes(e) && harlWave.every(m => m.dead)) { harlWave = []; set('ss_harl', 20); X.toast?.('Cragwick held. Back to Harl.', 'quest'); }
});
let tS = 0;
function tick(dt) {
  if ((tS -= dt) > 0 || !S.world || !G.player || G.cell?.id !== 'vale' || !PL.body) return; tS = 1; const W = S.world, ss = W.ss || {}, nt = night();
  PL.body.gone = st('ss_agna') !== 10; PL.cairn.gone = st('ss_dunstan') !== 10; PL.skin.gone = st('ss_merrin') !== 10; PL.skinM.visible = st('ss_merrin') !== 20 || W.ssSkin !== 'take';
  PL.walker.gone = !(st('ss_peg') === 10 && nt); PL.walkerM.visible = (st('ss_peg') === 10 || st('ss_peg') === 100) && nt;
  for (const [i, c] of PL.crates.entries()) { const got = !!ss.crates?.[i]; c.o.gone = got || st('ss_tamsin') !== 10; c.m.visible = !got; }
  // Pruitt's crabs come up the beach at night
  if (st('ss_pruitt') === 10 && nt && near(spot('gullsend'), 45) && W.ssCrabNight !== dayOf()) { W.ssCrabNight = dayOf(); const g = spot('gullsend'); for (let i = 0; i < 5; i++) { const q = Gm.safeSpot(g.x - 10 + i * 5, g.z - 22), m = Gm.spawnMob('crab', q.x, q.z, {}); m.hostilePC = true; } X.toast?.('Clicking, on the beach. Lots of clicking.', 'warn'); }
  // Old Clatter, at night, on Seal Rock
  if (st('ss_clatter') === 10 && nt && !clatter && near(spot('sealrock'), 40)) { const s = spot('sealrock'), q = Gm.safeSpot(s.x - 2, s.z + 2); clatter = Gm.spawnMob('bigcrab', q.x, q.z, {}); clatter.name = 'Old Clatter'; clatter.hp = clatter.hpMax = 420; clatter.lvl = 12; clatter.dmgMul = 1.6; clatter.hostilePC = true; clatter.ai.tgt = G.player; X.toast?.('Something the size of a cart climbs out of the sea.', 'warn'); X.sfx?.('alarm'); }
  if (clatter && (clatter.dead || clatter.gone) && st('ss_clatter') === 10 && !near(spot('sealrock'), 60)) clatter = null;
  // Harl's night: the drowned climb the cliff
  if (st('ss_harl') === 10 && nt && near(spot('cragwick'), 30)) { set('ss_harl', 15); const g = spot('cragwick'); harlWave = []; for (let i = 0; i < 5; i++) { const q = Gm.safeSpot(g.x - 12 + i * 5, g.z - 30), m = Gm.spawnMob('drowned', q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = G.player; harlWave.push(m); } X.toast?.('Harl shouts. The drowned are on the cliff path.', 'warn'); X.sfx?.('alarm'); }
  if (st('ss_harl') === 15 && !near(spot('cragwick'), 90)) { for (const m of harlWave) if (!m.dead) Gm.removeEnt(m); harlWave = []; set('ss_harl', 10); }   // walked off, or reloaded: try another night
}
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); }; }
X.sideTest = { PL, tick: () => { tS = 0; tick(1); }, clatter: () => clatter, harl: () => harlWave };
