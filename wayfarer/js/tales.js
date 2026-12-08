// Wayfarer: a storyline for each guild, and a quest of their own for each companion (Build 5.8).
//   Guilds (offered by the head once you hold the second rank): the Cellar Ring, the Quiet Book, Harron's Circle, the
//   Iron Company, the Free Captains, the Shipwrights' Hall. Each is three steps: what is wrong, a fight somewhere, and
//   a choice back at the guild.
//   Companions (offered while they travel with you): fifteen, one each, Vale and Salt Coast.
// Most of the fights are "ambushes": when you reach the place (at night, for some) the trouble turns up; kill all of
// it and the quest moves on; walk away and it is gone, to come back next time.
import { G, S, X, on, hourOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { Q } from './quests.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const near = (q, r) => { const p = G.player; return !!q && !!p && G.cell?.id === 'vale' && Math.hypot(p.x - q.x, p.z - q.z) < r; };
const ap = (k, n) => { const a = S.world.approve = S.world.approve || {}; a[k] = Math.max(-100, Math.min(100, (a[k] || 0) + n)); };
const rank = h => S.fac[h] | 0;
const travels = k => (S.followers || []).includes(k);
// ---------- ambushes ----------
const AMB = [];
function ambush(q, stage, at, mobs, next, o = {}) { AMB.push({ q, stage, at, mobs, next, r: o.r || 30, night: o.night, say: o.say, done: o.done, ents: [] }); }
function ambTick() {
  for (const a of AMB) {
    if (st(a.q) !== a.stage) { a.ents = []; continue; } const at = typeof a.at === 'function' ? a.at() : a.at; if (!at) continue;
    if (!a.ents.length) { if (!near(at, a.r) || (a.night && !night())) continue;
      for (const [mk, n, name, hpM] of a.mobs) for (let i = 0; i < n; i++) { const q = Gm.safeSpot(at.x + (i - n / 2) * 3 + (name ? 0 : 2), at.z - 10 - (name ? 3 : 0)), m = Gm.spawnMob(mk, q.x, q.z, {}); if (name) m.name = name; if (hpM) { m.hp = m.hpMax = Math.round(m.hpMax * hpM); m.lvl += 2; } m.hostilePC = true; m.ai.tgt = G.player; m.tale = a.q; a.ents.push(m); }
      X.toast?.(a.say || 'Trouble. Here it comes.', 'warn'); X.sfx?.('alarm'); continue; }
    if (a.ents.every(m => m.dead)) { a.ents = []; set(a.q, a.next); a.done?.(); X.toast?.(`${QD[a.q].name}: done here.`, 'quest'); continue; }
    if (!near(at, a.r * 3)) { for (const m of a.ents) if (!m.dead) Gm.removeEnt(m); a.ents = []; }
  }
}
let tT = 0; { const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tT -= dt) > 0 || !S.world || !G.player) return; tT = 1; ambTick(); }; }
// a quest whose journal has a start, a "go back" and an end
const QQ = (id, name, at, s10, s20, s100) => { QD[id] = { name, mark: s => s === 10 ? (typeof at === 'function' ? at() : at) : null, stages: { 10: s10, 20: s20, 100: s100 } }; };

// =====================================================================================================
// GUILDS
// =====================================================================================================
// ---------- the Cellar Ring: the Gilded collectors ----------
QQ('guild_cellar', 'The Hand Wants a Cut', { x: -90, z: 100 }, 'Gharro\'s Gilded Hand wants a cut of everything that goes through the Cellars. Three of his collectors wait on the mill road after dark to make the point. Mags wants them to make a different point.',
  'The three collectors are dead. Mags will want to know what to do with their purses.', 'The Hand and the Cellar Ring have an understanding now.');
topic('mags', 'Something on your mind?', () => rank('cellar') >= 2 && !st('guild_cellar'), ['Gharro. He wants a tenth of the Cellars. A tenth! I would rather give it to the rats; at least the rats are honest about it.', 'Three of his collectors drink at the mill on the road home, after dark. Go and be the road home.'], () => set('guild_cellar', 10));
ambush('guild_cellar', 10, { x: -90, z: 100 }, [['bandit', 2, 'Gilded Collector'], ['bandit', 1, 'Collector Harrod', 2]], 20, { night: true, say: 'Three men in gilt step off the road. "Mags sent you? How sweet."' });
topic('mags', 'The collectors', () => st('guild_cellar') === 20, ['Dead? All three? Hm. Now. Their purses. Send them back to Gharro, with a note, and he knows exactly what we are. Or keep them, and he never knows who did it.'], null, () => [
  { t: 'Send them back. With a note.', then: () => { set('guild_cellar', 100); setFlag('cellarDefied'); pay(200); disp('mags', 15); disp('thorne', -30); return { lines: ['"With compliments, the Cellar." He will frame it. And then he will think very hard about cellars. Here.'] }; } },
  { t: 'Keep them. Let him wonder.', then: () => { set('guild_cellar', 100); pay(320); disp('mags', 8); return { lines: ['Wondering is good for a man like Gharro. It keeps him up at night. Here is your share; it is a big share.'] }; } }]);
// ---------- the Quiet Book: a name Sable will not write ----------
QQ('guild_quiet', 'A Name in Her Own Hand', () => spot('stones'), 'Somebody paid to have Sable\'s name written in somebody else\'s book. The knives are waiting at the Standing Stones at night, where she meets her clients.',
  'Sable\'s knives are dead. One had a receipt on him, in a very good hand.', 'I told Sable who paid.');
topic('sable', 'You look like you are waiting for something', () => rank('quiet') >= 2 && !st('guild_quiet'), ['I am. Somebody has paid for my name. Three knives, waiting at the Standing Stones, where I meet the people who want names written.', 'I could go. I would rather you went, and I stayed alive. That is what the second rank is for.'], () => set('guild_quiet', 10));
ambush('guild_quiet', 10, () => spot('stones'), [['mark', 2, 'Hired Knife'], ['mark', 1, 'The Knife Who Talks', 2.2]], 20, { night: true, r: 26, say: 'Three cloaks at the stones. "Not her. Never mind. You will do."' });
topic('sable', 'Your knives', () => st('guild_quiet') === 20, ['A receipt. "Thirty gold for the woman in the tunnel. Paid in full." That hand. I know that hand.'], null, () => [
  { t: 'It is Gharro\'s clerk\'s hand. Tally.', then: () => { set('guild_quiet', 100); pay(220); give('gem_star'); disp('sable', 20); disp('tally', -20); R.journal('Clerk Tally wrote the receipt for Sable\'s death. Gharro\'s money, Tally\'s pen.'); return { lines: ['Tally. Of course. The little man who counts. I will write him down. Not tonight. I like to let them wait.'] }; } },
  { t: 'Burn it. Whoever paid, they wasted their money.', then: () => { set('guild_quiet', 100); pay(160); disp('sable', 10); return { lines: ['Wasted. Yes. That is a better ending than most of mine. Here.'] }; } }]);
// ---------- Harron's Circle: the first spark ----------
QQ('guild_circle', 'The First Spark', () => spot('stones'), 'Harron\'s very first fire spirit, made when he was nineteen and careless, never stopped. It walks the Standing Stones on clear nights, burning the pages he lost.',
  'The First Spark is out. Harron will pretend he is not upset.', 'Harron told me about being nineteen.');
topic('corwin', 'Is anything troubling the Circle?', () => rank('circle') >= 2 && !st('guild_circle'), ['When I was nineteen I made a fire spirit and forgot to tell it to stop. It did not stop. Sixty years.', 'It walks the Standing Stones at night. It burns pages. My pages. Put it out, please. Gently, if you can. You cannot.'], () => set('guild_circle', 10));
ambush('guild_circle', 10, () => spot('stones'), [['firespirit', 1, 'The First Spark', 3], ['firespirit', 2]], 20, { night: true, r: 26, say: 'Between the stones, a fire with a face, and two smaller ones that learned from it.' });
topic('corwin', 'The First Spark', () => st('guild_circle') === 20, ['Out. Sixty years. I should feel relieved. I feel old.', 'Here. The pages it did not burn. And a rune I made the same year; I was better at runes than at stopping things.'], () => { set('guild_circle', 100); pay(180); give('r_star', 2); give('p_mana', 3); disp('corwin', 20); });
// ---------- the Iron Company: the banner ----------
QQ('guild_company', 'The Company Banner', () => spot('raid'), 'Gilt raiders took the Iron Company\'s old banner from the Wrong Cat\'s wall. It hangs at their camp east of Halwick, under a sergeant who thinks it is funny.',
  'The banner is back in my hands.', 'The Iron Company\'s banner hangs at the Cat again.');
topic('rook', 'Where is the banner?', () => rank('company') >= 2 && !st('guild_company'), ['Gone. Off the wall, in the night, while the lads were asleep and I was... also asleep. Gilt raiders. Their sergeant is flying it at the camp.', 'Bring it back. Bring the sergeant back too, in whatever shape you like.'], () => set('guild_company', 10));
ambush('guild_company', 10, () => spot('raid'), [['bandit', 3], ['banditbow', 1], ['bandit', 1, 'Raid-Sergeant Coll', 2.2]], 20, { r: 34, say: 'The Company banner, on a pole, with a sergeant underneath it laughing. Not for long.' });
topic('rook', 'Your banner', () => st('guild_company') === 20, ['That is it. The burn in the corner is from Kilnhold, the year before you were born.', 'The lads will drink to you. I will drink to you twice. And this was the old captain\'s; she would want it used.'], () => { set('guild_company', 100); pay(250); give('sh_kite'); disp('rook', 25); });
// ---------- the Free Captains: a ghost galleon ----------
QQ('guild_captains', 'Captain Hollow Comes to Call', () => spot('blackwater'), 'A ghost galleon anchors off Blackwater Cove every new moon and sends her crew ashore to take back what they lost. This time Bess Redd wants it to be the last time.',
  'Captain Hollow and his crew are back in the sea. Bess Redd will want to divide the haul.', 'Blackwater Cove sleeps easier.');
topic('redd', 'Trouble at the Cove?', () => rank('captains') >= 2 && !st('guild_captains'), ['Captain Hollow. Drowned a hundred years and still sore about it. Every new moon his crew come ashore here, looking for what we took off his wreck. We did take it. That is not the point.', 'Tonight. Stay at the Cove after dark and help me make it the last time.'], () => set('guild_captains', 10));
ambush('guild_captains', 10, () => spot('blackwater'), [['ghostcrew', 4], ['ghostcrew', 1, 'Captain Hollow', 3]], 20, { night: true, say: 'Fog, and lanterns in it, and the crunch of dead boots on the beach.' });
topic('redd', 'Hollow is gone', () => st('guild_captains') === 20, ['Gone. He left his hat. I am keeping his hat.', 'Now the haul from his wreck. It is ours now, properly. Split it with the crew, and they will follow you anywhere. Or take the captain\'s share and they will grumble and follow you anyway.'], null, () => [
  { t: 'Split it with the crew.', then: () => { set('guild_captains', 100); pay(120); disp('redd', 20); disp('finch', 10); return { lines: ['The crew will sing about you. Badly. Here is your part.'] }; } },
  { t: 'Captain\'s share.', then: () => { set('guild_captains', 100); pay(340); disp('redd', 5); return { lines: ['Fair. Captains eat first. Do not let it become a habit.'] }; } }]);
// ---------- the Shipwrights' Hall: the timber ----------
QQ('guild_wrights', 'Black Oak for the Hall', () => spot('bramble'), 'Master Wright has bought the black oaks behind Bramblemoor for a new keel. The wolves of the moor think they are theirs. Guard the fellers while they work.',
  'The black oak is down and on the cart. Wright will want to hear.', 'The Hall\'s new keel is black oak.');
topic('wright', 'A new keel?', () => rank('wrights') >= 2 && !st('guild_wrights'), ['Black oak, behind Bramblemoor. Best keel wood on this coast, and the moor\'s wolves sleep under it. My fellers will not go without a sword.', 'Go and stand there while they cut. You will know when the wolves arrive.'], () => set('guild_wrights', 10));
ambush('guild_wrights', 10, () => spot('bramble'), [['wolf', 4], ['bear', 1, 'Old Moor-Bear', 1.6]], 20, { r: 40, say: 'Axes in the trees, then howling, then something much bigger than a wolf.' });
topic('wright', 'The black oak', () => st('guild_wrights') === 20, ['On the cart. All of it. And the fellers have all their fingers, which is not usual.', 'Here. And iron for your own work; you will be building something one day. Everyone does.'], () => { set('guild_wrights', 100); pay(240); give('g_iron', 4); disp('wright', 20); });

// =====================================================================================================
// COMPANIONS: one each, asked while they travel with you
// =====================================================================================================
const C = (k, id, name, at, ask, s10, s20, mobs, o, end) => {
  QQ(id, name, at, s10, s20, end[0]);
  topic(k, o.topic || 'Something on your mind?', () => travels(k) && !st(id) && (S.world.approve?.[k] || 0) >= (o.need ?? 10), ask, () => set(id, 10));
  if (mobs) ambush(id, 10, at, mobs, 20, { night: o.night, r: o.r, say: o.say });
  topic(k, o.back || 'It is done', () => st(id) === 20, end[1], () => { set(id, 100); ap(k, 25); disp(k, 15); if (end[2]) pay(end[2]); for (const g of end[3] || []) give(...g); });
};
C('uln', 'comp_uln', 'Silverback', () => spot('wolfden'), ['A Varr hunt-name is earned. Mine was taken from me when I left the Weald. I want it back.', 'There is a wolf at the den south of the Folly the Varr call Silverback. Hunt him with me, properly, and I am Uln Silverback-Taker.'],
  'Uln wants her hunt-name back. Silverback, the old wolf at the den south of the Folly.', 'Silverback is dead.', [['wolf', 3], ['wolf', 1, 'Silverback', 3]], { say: 'Wolves, and one with a grey back walking slower than the others because he does not need to hurry.' },
  ['Uln is Uln Silverback-Taker now. She says it is too long and she will use it anyway.', ['Silverback-Taker. Say it. No. I will say it. ...Good.', 'Thank you. The Weald will hear it.'], 120]);
C('gh1', 'comp_gh1', 'Back Pay', () => spot('folly'), ['Gharro owes me six weeks. I asked. He sent two of the Hand to explain why I should not ask again.', 'They wait by the Folly. I would like to explain back. With you standing beside me.'],
  'The sellsword is owed six weeks by Gharro. Gharro sent the Hand to say no.', 'Gharro\'s two enforcers are dead.', [['bandit', 2, 'Gilded Enforcer', 1.4]], { say: '"Six weeks? Here is six weeks." Two of the Hand, swords out.' },
  ['The sellsword got paid, out of the enforcers\' purses. It came to about six weeks.', ['About six weeks. A little over. I will call it interest.', 'If you ever need a sword that is owed nothing, that is me.'], 100]);
C('brakka', 'comp_brakka', 'The Poacher Chief', () => spot('bristle'), ['Poachers in the Weald again. Taking sows with young. The Hunt-Mother asked for me by name.', 'Their chief camps by the old wallow. Come with me.'],
  'Brakka has been asked to deal with the poachers by Old Mother Bristle\'s wallow.', 'The poacher chief is dead.', [['poacher', 2], ['poacherbow', 1], ['poacher', 1, 'Poacher Chief Hagg', 2]], { say: 'Snares, a camp, and men who look up from skinning a sow.' },
  ['The Hunt-Mother sent Brakka a feather. Brakka says this is a very great honour and will not explain.', ['Done. The Hunt-Mother will hear it from me and from the trees.', 'You hunted like a Varr. Do not let it go to your head.'], 80, [['m_bearpelt', 1]]]);
C('bryn', 'comp_bryn', 'The Card Sharp', () => spot('dock'), ['A sharp from Saltmarrow cleaned me out at the Cat. Marked cards. I know marked cards; I invented half the marks.', 'He leaves on the Dunmere boat at night with two friends. I want my money, and I want him to know it was me.'],
  'A card sharp cheated Bryn and leaves from Dunmere dock at night with two friends.', 'The sharp\'s friends are dead and his purse is mine.', [['bandit', 2, 'Sharp\'s Muscle'], ['banditbow', 1, 'The Card Sharp', 1.4]], { night: true, say: 'On the dock: three men and a deck of cards that is far too new.' },
  ['Bryn got her money back, and a deck of marked cards she says are "historically important".', ['My money! And his cards. Look at this work. Clumsy. Lovely.', 'Drinks are on me. Not literally; I am still poor.'], 150]);
C('wick', 'comp_wick', 'The Old Sexton', () => spot('graveyard'), ['There is a man in the Old Graveyard who digs graves at night. He has been dead eighty years. He was the sexton before Mother.', 'He digs graves for people who are not dead yet. Mother\'s name was on one. I want him to stop.'],
  'The Old Sexton digs graves at night in the Old Graveyard, for people who are not dead yet. One had Mother Tallow\'s name on it.', 'The Old Sexton has stopped digging.', [['risen', 4], ['risen', 1, 'The Old Sexton', 2.4]], { night: true, say: 'A shovel, ringing on stone, and the dead getting up to help.' },
  ['Wick filled in the grave with Mother Tallow\'s name on it himself. It took an hour. He hummed.', ['Done. I filled it in myself. It felt nice. Is that strange? Mother says it is strange.', 'Here. Mother made you socks. I am supposed to say they are from both of us.'], 60, [['f_bread', 3]]]);
C('qtam', 'comp_qtam', 'The Lamp-Eater', () => spot('sallow'), ['Something eats the marsh lamps. Not puts them out. Eats them. The light goes into it.', 'Come out to the lamps at night. Bring something silver, or something bright.'],
  'Something at the Sallow marsh lamps eats the light. Quiet Tam wants it gone. Silver or magic will be needed.', 'The Lamp-Eater is gone and the lamps burn.', [['wraith', 2], ['wraith', 1, 'The Lamp-Eater', 2]], { night: true, say: 'The lamps dim one by one, and something pale and fat with light comes out of the reeds.' },
  ['Quiet Tam relit every lamp in the marsh, one by one, without speaking.', ['...', 'Thank you. That is two words. They are both for you.'], 90, [['p_night', 2]]]);
C('moth', 'comp_moth', 'One Last House', () => spot('hollin'), ['Mags wants one more job from me. A house in Little Hollin with the Hand guarding it. Gharro keeps his bribes there.', 'If I do it, I am square with Mags forever. If you come, nobody dies who does not have to.'],
  'Moth\'s last job for Mags: a house in Little Hollin where Gharro keeps his bribes, guarded by the Hand at night.', 'The guards are down and Moth has the strongbox.', [['bandit', 2, 'Gilded Guard'], ['banditbow', 1, 'Gilded Guard']], { night: true, say: 'Moth slips off. Three of the Hand turn round at the wrong moment.' },
  ['Moth is square with Mags. She kept one coin from the strongbox, to remember it by.', ['Square. Forever. ...It feels lighter than I thought.', 'Your half. And this one coin is mine. Do not ask.'], 200]);
C('hesk', 'comp_hesk', 'The Last Collector', () => spot('shrine'), ['Gharro has sent Vane for me. Vane taught me. He is the best of the collectors.', 'He wants to meet at the Shrine of the Four. He always did have a sense of drama.'],
  'Vane, the collector who taught Hesk, waits at the Shrine of the Four with two of the Hand.', 'Vane is dead.', [['bandit', 2], ['bandit', 1, 'Collector Vane', 2.6]], { say: '"Hesk. You look well. That will not last." Vane draws.' },
  ['Hesk buried Vane at the Shrine. He said the Four could sort him out.', ['He was right about most things. Not about this.', 'I am done running now. Really done.'], 100]);
C('ysa', 'comp_ysa', 'Tuppence\'s Flock', () => spot('hollowoak'), ['Tuppence\'s flock is being eaten. Spiders, at the Hollow Oak. Crows go in and do not come out.', 'Tuppence is very upset. He is a crow. You can tell.'],
  'Spiders at the Hollow Oak are eating Tuppence\'s crows.', 'The spiders at the Hollow Oak are dead.', [['spider', 3], ['bigspider', 1]], { say: 'Webs, full of black feathers.' },
  ['Tuppence\'s flock came back to the Oak. Ysa says they are grateful. They brought me a button.', ['They are coming back. Look. Look!', 'They brought you a present. It is a button. It is a very good button.'], 50, [['x_crowfeather', 6]]]);
C('rose', 'comp_rose', 'A Name for the Book', () => spot('shoals'), ['My father\'s ship is in the book with no ending. "Sailed, the Linnet, autumn." Nothing after.', 'Tamsin says a wreck on the Shoals has a linnet carved on the bow. I want to write the end. I need you there; the dead walk on the Shoals.'],
  'Rose\'s father sailed on the Linnet and never came back. A wreck on the Shoals may be her.', 'The Linnet\'s dead crew are at rest.', [['ghostcrew', 4]], { say: 'A bow with a carved linnet, and men in rotten coats who still think they are crew.' },
  ['Rose wrote the end of her father\'s line in the harbour book. "The Linnet. Found. At rest."', ['"Found. At rest." There. It is written.', 'I am going to sit here a while. You can sit too, if you like.'], 0, [['gem_pearl', 2]]]);
C('tolland', 'comp_tolland', 'Captain Garrow', () => spot('gullisle'), ['My old captain, Garrow, turned pirate after I left him. He uses Gull Isle. He takes fishing boats.', 'I owe him my first command and a broken nose. Time to pay one of those back.'],
  'Captain Garrow, Tolland\'s old captain, raids fishing boats from Gull Isle.', 'Garrow is dead.', [['pirate', 3], ['piratebow', 1], ['pirate', 1, 'Captain Garrow', 2.2]], { say: '"Marra! Still sailing that bathtub?" Garrow\'s crew draw.' },
  ['Tolland took Garrow\'s spyglass. She says she will give it back to him one day, at the bottom of the sea.', ['He taught me everything. Including this. Especially this.', 'His glass. I will keep it.'], 150]);
C('prentice', 'comp_prentice', 'The Tags at Kell', () => spot('fortkell'), ['My uncle\'s company held Fort Kell in the last war. None came home. Their tags are still up there, on the dead.', 'Regulation thirty-one: the navy brings its people home. Nobody has. I would like to.'],
  'Prentice wants the tags of his uncle\'s company, who died holding Fort Kell.', 'The dead at Kell are down, and Prentice has the tags.', [['skeleton', 3], ['skelarcher', 2]], { say: 'Skeletons in old navy coats get up out of the grass, still holding the wall.' },
  ['Prentice brought the Kell tags home to the Admiralty. There will be a service. He asked me to stand at the front.', ['Thirty-one tags. Thirty-one names. Regulation satisfied.', 'Will you stand with me at the service? You do not have to wear the uniform.'], 120]);
C('siv', 'comp_siv', 'The Song Under Seal Rock', () => spot('sealrock'), ['Sirens at Seal Rock are singing my name. Shellhome\'s song, sung wrong. They want me back under. Not as me.', 'Come with me at night. Put your hands over your ears. Then take them off and fight.'],
  'Sirens at Seal Rock sing Siv\'s name at night, trying to draw her under.', 'The sirens are silent.', [['siren', 2], ['siren', 1, 'The Old Singer', 2]], { night: true, say: 'Singing, low and lovely, with Siv\'s name in it. She does not look round.' },
  ['The sirens are quiet. Siv sang something back, after, that she would not translate.', ['Silent. Good. My name is mine again.', 'I sang them something. It was rude. Do not ask me to translate.'], 80, [['gem_pearl', 2]]]);
C('jonas', 'comp_jonas', 'The Bright Mary\'s Mate', () => spot('gullisle'), ['My mate on the Bright Mary, Ben Coyle. He did not lie down when the others did. He walks Gull Isle with what is left of the crew of somebody else.', 'He would want it finished. So would I.'],
  'Ben Coyle, mate of the Bright Mary, still walks Gull Isle with other drowned crews.', 'Ben Coyle lies down at last.', [['drowned', 3], ['drowned', 1, 'Ben Coyle, Mate', 2]], { say: '"Jonas? Jonas, is that you? Why are you with the living?"' },
  ['Jonas sat with Ben Coyle\'s body until the tide came in, then let the sea have him.', ['He knew me. At the end. That was the worst part, and the best.', 'Thank you. I do not know what I am now. Something with friends, apparently.'], 0, [['j_ring_silver', 1]]]);
C('finch', 'comp_finch', 'Father\'s Boat', () => spot('saltquay'), ['The Admiralty still has my father\'s boat. The Wren. She is rotting at the Admiralty pier as a lesson.', 'I could steal her. I could buy her. I cannot do either with the Admiral watching me.'],
  'Finch wants his father\'s boat, the Wren, back from the Admiralty pier. Buy her, or help him take her.', 'The Wren is Finch\'s again.', null, { topic: 'Tell me about your father\'s boat', back: 'About the Wren' },
  ['Finch has the Wren back. He has not sailed her. He sits in her.', ['She leaks. She is perfect.', 'I owe you. I do not say that. I am saying it.'], 0]);
topic('finch', 'The Wren', () => st('comp_finch') === 10, ['Buy her from the harbour clerk: three hundred, all above board, and the Admiral sees me grateful. Or we walk on at night and sail her out, and the Admiral sees me gone.'], null, () => [
  { t: 'Buy her. 300 coin.', then: () => { if (S.gold < 300) return { lines: ['You are short. So am I. We are a matched pair.'] }; S.gold -= 300; X.sfx?.('coin'); set('comp_finch', 20); return { lines: ['Above board. I feel itchy. Come on, before the clerk changes his mind.'] }; } },
  { t: 'Take her at night.', then: () => { set('comp_finch', 20); disp('admiral', -10); S.bounty = (S.bounty || 0) + 40; R.journal('Finch and I took the Wren off the Admiralty pier. 40 on my head for it.'); return { lines: ['Ha! Now that is how a Finch gets a boat. Forty on your head. You will wear it well.'] }; } },
  { t: 'Not yet.', then: () => null }]);
X.taleTest = { AMB, ambTick: () => { tT = 0; ambTick(); } };
