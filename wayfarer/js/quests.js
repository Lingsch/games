// Wayfarer: things people ask of you, and the ways each can go. Stories are the Vale's own from the MMO
// (the singing in the graveyard, the lamps, the turnips, the guild ledger, the bounties), told so that you can
// solve them as a deputy, a thief, a liar or a friend. Nobody is safe from you; a quest whose people die just ends.
import { S, G, X, on, dayOf, isNight } from './core.js';
import { ITEMS, SPELLS } from './data.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { NPCS, npcAlive } from './people.js';
import { BUILDINGS } from './places.js';
import { V } from './vfx.js';

const QD = {}, T = [];
const st = id => S.quests[id]?.st || 0, flag = k => S.world.flags[k], setFlag = (k, v = 1) => { S.world.flags[k] = v; };
function set(id, v) { const q = S.quests[id] = S.quests[id] || { st: 0 }; if (q.st === v) return; const was = q.st; q.st = v; q.day = q.day || dayOf(); X.toast?.(v >= 100 ? `Done: ${QD[id].name}` : was ? `${QD[id].name}: journal updated` : `New: ${QD[id].name}`, 'quest'); X.sfx?.('quest'); }
const give = (id, n = 1) => { R.addItem(id, n); X.toast?.(`${ITEMS[id].name}${n > 1 ? ' ×' + n : ''}`, 'loot'); };
const pay = n => { S.gold += n; X.toast?.(`${n} coin`, 'loot'); X.sfx?.('coin'); };
const learn = id => { if (!S.spells.includes(id)) { S.spells.push(id); if (!S.spell) S.spell = id; X.toast?.(`Learned ${SPELLS[id].n}.`, 'skill'); } };
const has = (id, n = 1) => R.itemCount(id) >= n, disp = (k, n) => { const s = S.npc[k] = S.npc[k] || {}; s.disp = (s.disp || 0) + n; };
const topic = (npc, q, when, a, then, opts) => T.push({ npc, q, when, a, then, opts });
const spot = k => G.cells.vale?.spots[k] || (BUILDINGS[k] ? { x: BUILDINGS[k].x, z: BUILDINGS[k].z } : null);
X.topics = k => T.filter(t => t.npc === k && t.when()).map(t => ({ q: t.q, a: t.a, then: t.then, opts: typeof t.opts === 'function' ? t.opts() : t.opts }));
X.gate = k => k === 'corwin' && st('jam') < 20;
X.greet = k => k === 'corwin' && st('jam') >= 20 ? 'You again. Fine.' : null;
X.questList = () => { const on = [], done = []; for (const id in S.quests) { const d = QD[id], q = S.quests[id]; if (!d || !q.st) continue; const tx = typeof d.stages[q.st] === 'function' ? d.stages[q.st]() : d.stages[q.st]; (q.st >= 100 ? done : on).push({ name: d.name, text: tx || '' }); } return { on, done }; };
X.questMarks = () => { const out = []; for (const id in S.quests) { const d = QD[id], q = S.quests[id]; if (!d || q.st >= 100 || !d.mark) continue; const m = d.mark(q.st); if (m) out.push(m); } return out; };
X.intro = () => { R.journal('I came up the Kingsroad to Halwick with thirty coin and no particular plans.'); X.toast?.('Halwick is through the gate ahead.', 'quest'); };

// ---------- the singing in the graveyard ----------
QD.graves = { name: 'The Singing in the Graveyard', mark: s => s <= 20 ? spot('graveyard') : s === 40 || s === 50 ? spot('graveyard') : s === 60 ? { x: 13, z: -20 } : null, stages: {
  10: 'Wick Tallow hears singing in the Old Graveyard after dark and will not look. Be there between nine at night and four in the morning.',
  20: 'Grey robes, shovels and a hymn. The Pale Choir is digging up the war dead. Stop them, rob them or hear them out. Wick, the Warden and Sister Maren would each want to know.',
  30: 'The diggers answer to a Deacon who sings the dead up from a crypt under the graveyard. Wick, the Warden or Sister Maren should hear it.',
  40: 'Go down through the Old Crypt in the middle of the graveyard and deal with the Deacon.', 50: 'The Deacon is dead. His coffer may say who he dug for.',
  60: 'The Choir\'s map marks every old grave in the Vale, and the Ossuary in red: "for the Gravelord". The Warden should see it. So should Sister Maren. Aurelian Thorne would pay for it never to be seen.',
  100: () => flag('gravesEnd') === 'gilded' ? 'I sold the Choir\'s map to the Gilded Hand. It will not stay lost forever.' : flag('gravesEnd') === 'temple' ? 'Sister Maren has the Choir\'s map. The Ossuary is next on it, in red.' : 'The Warden has the Choir\'s map. The passes stay shut, and the Ossuary is next on it, in red.' } };
topic('wick', 'Singing?', () => st('graves') === 0, ['After dark. Up at the old graves. Three or four voices, and shovels.', 'I have three lanterns and I am still not going to look. Would you look?'], () => set('graves', 10));
topic('ansel', 'What are you doing here?', () => st('graves') >= 10 && st('graves') < 40, ['Digging. The map says where. The Deacon sings them up and they walk east.', 'They said the Mother gives them back. I only want the one.'], () => { if (st('graves') < 20) set('graves', 20); });
topic('ansel', 'Where is this Deacon?', () => st('graves') >= 20 && st('graves') < 40 && !has('k_crypt'), ['Under the old crypt, in the middle. I have a key. I am not supposed to give anyone the key.'], null, () => [
  { t: `Give it to me. (Speech ${R.sk('speech')})`, then: () => { if (R.sk('speech') >= 18 || R.dispOf(NPCS.ansel) >= 60) { give('k_crypt'); R.gain('speech', 6); if (st('graves') < 30) set('graves', 30); return { lines: ['...Take it. If my brother is down there, tell him I looked.'] }; } R.gain('speech', 1.5); return { lines: ['I cannot. He would know.'] }; } },
  { t: 'Twenty coin for it.', then: () => { if (!R.removeItem('gold', 20)) return { lines: ['You do not have twenty coin. Neither do I. That is why I dig.'] }; give('k_crypt'); if (st('graves') < 30) set('graves', 30); return { lines: ['It is not as if they pay us.'] }; } }, { t: 'Keep it.', then: () => null }]);
topic('ansel', 'Is the Choir hiring?', () => st('graves') >= 20 && !S.fac.choir, ['The Choir takes anyone who digs. Wear the grey. Do not speak to the Deacon unless he sings at you first.'], () => { S.fac.choir = 1; give('c_robe_grey'); give('c_hood_grey'); R.journal('I told Brother Ansel I would dig for the Pale Choir. In grey wool they take me for one of their own.'); });
const gravesTold = () => st('graves') >= 20 && st('graves') < 40;
topic('wick', 'About the singing', gravesTold, ['Digging them up? The ones I buried? I did those properly!', 'There is an old crypt in the middle. I keep it locked. Here. I do not want to know.'], () => { if (!has('k_crypt')) give('k_crypt'); pay(30); set('graves', 40); });
topic('ilse', 'Grave-robbers at the Old Graveyard', gravesTold, ['The Pale Choir. First article. Inside my Vale.', 'There is a crypt under those graves. If they have a singer down there I want him stopped. This is the evidence-room key. You are deputised. Do not make me regret it.'], () => { if (!has('k_crypt')) give('k_crypt'); pay(60); S.fac.watch = Math.max(S.fac.watch || 0, 1); set('graves', 40); });
topic('maren', 'The dead are being dug up', gravesTold, ['The dead shall stay dead. It is not a suggestion.', 'Take this with you. The light turns them. The crypt is locked; Wick keeps the key, and so does the Warden.'], () => { learn('turn'); set('graves', 40); });
const hasMap = () => st('graves') >= 50 && st('graves') < 100 && has('x_map_choir');
topic('ilse', "The Choir's map", hasMap, ['Every grave in the Vale. And the Ossuary, in red.', '"For the Gravelord." So that is who pays in bone.', 'The passes stay shut. You have done the Watch a service.'], () => { R.removeItem('x_map_choir'); pay(250); give('sh_watch'); S.fac.watch = 2; setFlag('gravesEnd', 'watch'); set('graves', 100); R.journal('The Warden has the Choir\'s map. Someone called the Gravelord is buying the war dead.'); });
topic('maren', "The Choir's map", hasMap, ['Red ink. They always use red.', 'The Ossuary is a war ruin. The third article sealed it. If the Choir wants it open, then it must stay shut.', 'You carried this out of the dark. Carry this, too.'], () => { R.removeItem('x_map_choir'); give('r_star'); learn('ward'); learn('mend'); S.fac.temple = 1; setFlag('gravesEnd', 'temple'); set('graves', 100); R.journal('Sister Maren has the Choir\'s map. Someone called the Gravelord is buying the war dead.'); });
topic('thorne', 'A map you might want', hasMap, ['Ah. That. My employers would rather that stayed lost.', 'Three hundred coin, and you never saw it. The Hand remembers its friends.'], () => { R.removeItem('x_map_choir'); pay(300); S.fac.gilded = 1; setFlag('gravesEnd', 'gilded'); set('graves', 100); R.journal('I sold the Choir\'s map to Aurelian Thorne. He pays in ordinary coin. His employers do not.'); });

// ---------- when the lanterns go out ----------
QD.lamps = { name: 'When the Lanterns Go Out', mark: s => s === 10 ? { x: -120, z: 18 } : s === 30 ? spot('hollin') : s === 20 || s === 50 ? { x: 4.6, z: -7.2 } : null, stages: {
  10: () => `Lamps are out on the Shrine Road between Halwick and Little Hollin. Relight them (${(S.quests.lamps.v || []).filter(id => !S.world.lampsOut[id]).length} of ${(S.quests.lamps.v || []).length}). They show best at night.`,
  20: 'The Shrine Road is lit again. Tell Old Wenlock.', 30: () => 'Somebody snuffs the lamps night after night. In Little Hollin they talk about a woman with a lantern who walks after dark, looking for someone.' + (flag('widowTold') ? ' Her man Tobias never came back from the war. Her cottage is the shut one on the west side. Something of his may still be in it.' : ' Ask the villagers.'),
  50: () => flag('widow') === 'rest' ? 'The Lantern Widow has her husband\'s tag, and has stopped walking. Tell Old Wenlock.' : 'The Lantern Widow will put out no more lamps. Tell Old Wenlock.', 100: 'The Shrine Road stays lit.' } };
topic('wenlock', 'The lamps on the Shrine Road', () => st('lamps') === 0, ['Out again. Five of them, between here and Hollin.', 'I would go myself. My knees have opinions. Take a torch and put them right.'], () => { const ids = G.cells.vale.lamps.filter(l => l.id.startsWith('road') && l.x < -55 && l.x > -215 && Math.abs(l.z - 22) < 30).slice(0, 5).map(l => l.id); for (const id of ids) S.world.lampsOut[id] = 1; set('lamps', 10); S.quests.lamps.v = ids; });
on('lamp', () => { if (st('lamps') === 10 && (S.quests.lamps.v || []).every(id => !S.world.lampsOut[id])) set('lamps', 20); });
topic('wenlock', 'The lamps are lit', () => st('lamps') === 20, ['Good. Good. A lit road is a promise.', 'They do not go out by themselves. In Hollin they will tell you about a woman with a lantern of her own. Find out what she wants.'], () => { pay(40); learn('lantern'); S.fac.lantern = 1; set('lamps', 30); });
for (const k of ['tam', 'ada', 'jory', 'pell']) topic(k, 'The woman with the lantern', () => st('lamps') >= 30 && st('lamps') < 50, ['Her man Tobias went to the last war and did not come back. Her cottage is the shut one, west side. Nobody goes in.', 'She puts the lamps out so she can see her own. That is what my gran said.'], () => setFlag('widowTold'));
on('kill', e => { if (e.mk === 'widow') { if (!flag('widow')) setFlag('widow', 'slain'); if (st('lamps') >= 30 && st('lamps') < 50) set('lamps', 50); } });
topic('wenlock', 'The Lantern Widow', () => st('lamps') === 50 || (st('lamps') === 30 && flag('widow')), () => flag('widow') === 'rest' ? ['You gave her the tag. She stopped.', 'That is the work. Not the mace. That.'] : ['Put down. Well. It needed doing.', 'I would have liked to know her name.'], () => { pay(100); S.fac.lantern = 2; R.gain('lamp', 30); if (flag('widow') === 'rest') give('p_charm', 2); set('lamps', 100); });

// ---------- turnips, again ----------
QD.turnips = { name: 'Turnips, Again', mark: s => s <= 20 ? spot('farmN') : null, stages: { 10: 'Something takes a row of the Hartleys\' turnips every night. Watch the field after dark. Mind the scarecrow.',
  20: 'A Sallow woman called Nessa is living on stolen turnips. She leaves a coin when she has one. What becomes of her is up to me.', 30: () => `Nessa is ${flag('nessa') === 'watch' ? 'the Watch\'s problem now' : flag('nessa') === 'granny' ? 'with Granny Wenlow' : 'on her way to the marsh lamps'}. Goodwife Hartley is owed some kind of answer.`, 100: 'The Hartley turnips are left alone.' } };
NPCS.nessa = { id: 'nessa', name: 'Nessa', title: 'Sallow', people: 'sallow', look: { people: 'sallow', female: true, hairStyle: 3, outfit: 'rags', top: 0x6a6a5a, brow: .5 }, faction: 'sallow', lvl: 1, sched: 'night', work: { cell: 'vale', x: 84, z: -43, yaw: 1, act: 'dig' }, when: () => st('turnips') >= 10 && st('turnips') < 30,
  bio: 'Woke up free a hundred years ago. Has been walking since.', greet: ['Sorry. Sorry. I will put it back.', 'Please do not shout.'], topics: [] };
topic('hartley', 'The turnips', () => st('turnips') === 0, ['A row a night. Whole plants. And a copper left in the dirt, twice.', 'Rabbits do not pay. Sit up and see what does.'], () => set('turnips', 10));
topic('nessa', 'Those are not your turnips', () => st('turnips') === 10, ['Sorry. I leave a coin when I have one. I have not had one in a while.', 'They burn us in the east. I walked until nobody was looking.'], () => set('turnips', 20));
topic('nessa', 'What am I to do with you?', () => st('turnips') === 20, ['Whatever you like. People usually do.'], null, () => [
  { t: 'There are lamps in the marsh. A man called Tam keeps them.', then: () => { setFlag('nessa', 'marsh'); set('turnips', 30); return { lines: ['Lamps. Ours? ...Which way is south?'] }; } },
  { t: 'Granny Wenlow, past Little Hollin, could use hands.', then: () => { setFlag('nessa', 'granny'); set('turnips', 30); return { lines: ['Would she have me? I can dig. I am very good at digging.'] }; } },
  { t: 'The Watch will hear of this.', then: () => { setFlag('nessa', 'watch'); set('turnips', 30); return { lines: ['Then I had better be gone before they do.'] }; } }]);
topic('hartley', 'About your turnips', () => st('turnips') === 30, ['Well?'], null, () => [
  { t: 'A hungry woman. She is gone now. She was sorry.', then: () => { pay(25); give('f_pie', 2); disp('hartley', 10); set('turnips', 100); return { lines: ['Hm. She could have asked. I would have said no, mind. But she could have asked.', 'Here. For your trouble.'] }; } },
  { t: 'Rabbits. Big ones.', then: () => { pay(25); R.gain('speech', 5); set('turnips', 100); return { lines: ['Rabbits that pay in copper. I see. Here is your coin. I did not hear the rest.'] }; } }]);
topic('qtam', 'A woman called Nessa', () => flag('nessa') === 'marsh' && !flag('tamThanks'), ['She came in two nights ago. She is asleep. First time in a year, she says.', 'Take this. We do not forget.'], () => { setFlag('tamThanks'); give('p_unseen'); disp('qtam', 25); });
topic('granny', 'Your new help', () => flag('nessa') === 'granny' && !flag('grannyThanks'), ['The pale girl? Digs like a badger and does not talk. Best help I have had in forty years.', 'You sent her. So. Sit. I will show you something.'], () => { setFlag('grannyThanks'); R.gain('alchemy', 40); give('p_heal2'); });
topic('ilse', 'A Sallow in the Hartley field', () => flag('nessa') === 'watch' && !flag('ilseSallow'), ['The Law has no clause for them. The witchfinders wrote their own. I do not send for witchfinders.', 'She is gone? Good. Here. Do not bring me another.'], () => { setFlag('ilseSallow'); pay(15); });

// ---------- the Watch's bounties ----------
const BOUNTY = [['b_greymane', 'greymane', 'Old Greymane', 'The oldest wolf in the Vale. Dens in the south-east wood. Sixty coin.', 60, 'wolfden'], ['b_bristle', 'bristle', 'Old Mother Bristle', 'A great sow in the Tuskwood, south-west, looking for her boy. Fifty coin.', 50, 'bristle'],
  ['b_tatters', 'tatters', 'Mister Tatters', 'A scarecrow that walks. Hartley field, north-east of town, after dark. Fire helps. Forty coin.', 40, 'farmN'], ['b_sorrel', 'sorrel', 'Raid-Captain Sorrel Gilt', 'Leads the Gilt raiders from a camp in the east hills. A hundred and fifty coin.', 150, 'raid']];
for (const [id, mob, name, text, coin, sp] of BOUNTY) { QD[id] = { name: `Wanted: ${name}`, mark: s => s === 10 ? spot(sp) : s === 20 ? { x: 13, z: -20 } : null, stages: { 10: text, 20: `${name} is dead. The Warden pays at the Watch-house.`, 100: 'Paid.' } };
  topic('ilse', `Bounty: ${name}`, () => st(id) === 20, ['Dead? You are sure. Good.', 'The Watch pays its debts.'], () => { pay(coin); S.fac.watch = Math.max(S.fac.watch || 0, 1); set(id, 100); }); }
on('kill', e => { for (const [id, mob] of BOUNTY) if (e.mk === mob && st(id) < 20) set(id, 20); });
X.boardItems = () => BOUNTY.map(([id, mob, name, text, coin]) => ({ title: `WANTED: ${name}`, text, state: st(id) === 0 ? 'Tap to take the notice.' : st(id) === 10 ? 'Taken.' : st(id) === 20 ? 'Dead. Collect from the Warden.' : 'Paid.', take: () => { if (st(id) === 0) set(id, 10); } })).concat([{ title: 'BY ORDER OF THE WARDEN', text: 'The four passes are shut until further notice. The Ossuary is sealed under the third article of the Fourfold Law. Stay out of it. Ilse.' }]);

// ---------- jam for a hermit, and his notes ----------
QD.jam = { name: 'Jam for a Hermit', mark: s => s === 10 ? spot('tower') : s === 20 ? { x: 29, z: -13 } : null, stages: { 10: 'Carry Sister Maren\'s jar of jam to the hermit Corwin Ashlar, in the tower on the crag east of Halwick.', 20: 'Corwin took the jam and called it adequate. Tell Sister Maren.', 100: 'Delivered. He let me stay.' } };
topic('maren', 'Anything need carrying?', () => st('jam') === 0, ['There is a hermit on the east crag. A jar of jam, every solstice. He has never once said thank you.', 'It is past the solstice. I have been busy. Take it up for me.'], () => { give('f_jam'); set('jam', 10); });
topic('corwin', 'Jam, from Sister Maren', () => st('jam') === 10 && has('f_jam'), ['...Hm.', 'Put it on the shelf. Not that shelf.', 'Tell her it was adequate. Do not tell her I said adequate.'], () => { R.removeItem('f_jam'); give('x_sock'); disp('corwin', 20); set('jam', 20); });
topic('maren', 'He said it was adequate', () => st('jam') === 20, ['Adequate. From him that is a sonnet.'], () => { pay(30); learn('mend'); set('jam', 100); });
QD.notes = { name: 'Socks and Spellbooks', mark: s => s === 10 ? spot('raid') : s === 20 ? spot('tower') : null, stages: { 10: 'Gilt raiders took a carter\'s load that held Corwin Ashlar\'s notes on stone. Raid-Captain Sorrel Gilt keeps whatever looks valuable. Their camp is in the east hills, south of the Coast Road.', 20: 'I have Ashlar\'s notes. He will want them back.', 100: 'Returned. He taught me what was in them.' } };
topic('corwin', 'Would you teach me?', () => st('jam') >= 20 && st('notes') === 0, ['I might. Raiders took a carter\'s load last month. My notes on stone were in it. They cannot read them. That is not the point.', 'Bring them back. Then ask me again. I sell and I teach in the meantime, if you must.'], () => set('notes', 10));
on('item', id => { if (id === 'x_spellbook' && st('notes') < 20) set('notes', 20); if (id === 'x_map_choir' && st('graves') < 60) set('graves', 60); if (id === 'x_ledger2' && st('ledger') < 20) set('ledger', 20); });
topic('corwin', 'Your notes on stone', () => st('notes') === 20 && has('x_spellbook'), ['Dog-eared. Somebody has been sitting on them.', 'Sit down. Stone listens, if you speak slowly. Like this.'], () => { R.removeItem('x_spellbook'); learn('stoneskin'); learn('fireball'); give('r_stone'); disp('corwin', 20); R.gain('elem', 30); set('notes', 100); });

// ---------- smaller troubles ----------
QD.wolves = { name: 'Wolves at the Sty', mark: s => s === 10 ? spot('sty') : s === 20 ? spot('farmW') : null, stages: { 10: 'Wolves come to Ned Barrow\'s sty after dark, east of his farm on the Shrine Road. Be there at night.', 20: 'The wolves are dead. Tell Ned Barrow.', 100: 'The pigs sleep.' } };
topic('barrow', 'Wolves at the sty', () => st('wolves') === 0, ['Two of them, most nights. I have a hoe. They have teeth. You see the problem.'], () => set('wolves', 10));
on('kill', e => { if (e.spawn?.id === 'wolfsty' && S.world.dead.wolfsty && st('wolves') < 20) set('wolves', 20); if (e.mk === 'deacon' && st('graves') < 50) set('graves', 50); });
topic('barrow', 'The wolves are dead', () => st('wolves') === 20, ['Both? You are worth more than my fence. Take a ham. Take two.'], () => { give('f_ham', 2); pay(20); set('wolves', 100); });
QD.ledger = { name: 'The Second Ledger', mark: s => s === 10 ? { x: 28, z: 9 } : s === 20 ? { x: 13, z: 22 } : null, stages: { 10: 'Edwin Marsh thinks Clerk Tally skims the guild dues. Proof would be a second ledger. Tally keeps one drawer in the Registrar\'s office locked, and its key in his pocket. Edwin is frightened. This may not keep.',
  20: 'I have Tally\'s second ledger: every tenth crown of the guild dues, sent east to the Pale Choir. Edwin wants it. Tally would pay to have it back.', 90: () => has('x_ledger2') ? 'Edwin Marsh was found dead in the lane behind the bank. I still have the ledger. The Warden should see it.' : 'Edwin Marsh was found dead in the lane behind the bank. Nobody asked him what he knew in time.',
  100: () => flag('ledger') === 'sold' ? 'I sold Tally his ledger. The dues keep going east.' : 'Clerk Tally is in the cells, and Junior Clerk Pim has his desk.' } };
topic('edwin', 'Can I help?', () => st('ledger') === 0, ['If there were a second ledger. Tally keeps one drawer locked. I am a bank clerk. I do not open other people\'s drawers.', 'You look like someone who might.'], () => { set('ledger', 10); S.quests.ledger.day = dayOf(); });
topic('edwin', "Tally's second ledger", () => st('ledger') === 20 && has('x_ledger2'), ['Every tenth crown. For years. To the Choir.', 'I will take this to Mott, and Mott will take it to the Warden. Thank you. I can sleep.'], () => { R.removeItem('x_ledger2'); pay(80); setFlag('tallyJailed'); setFlag('ledger', 'edwin'); disp('mott', 15); set('ledger', 100); R.journal('Clerk Tally was marched to the cells. Every tenth crown of the guild dues went to the Pale Choir "for the Deacon\'s work".'); });
topic('tally', 'I have your second ledger', () => st('ledger') === 20 && has('x_ledger2'), ['...How much.'], null, () => [{ t: 'A hundred and fifty.', then: () => { R.removeItem('x_ledger2'); pay(150); setFlag('ledger', 'sold'); set('ledger', 100); return { lines: ['Take it. You were never here. I was never here.'] }; } }, { t: 'It is not for sale.', then: () => ({ lines: ['Then we have nothing to discuss. Perfect order. Good day.'] }) }]);
topic('ilse', "Edwin Marsh, and Tally's ledger", () => st('ledger') === 90 && has('x_ledger2'), ['A clerk dead inside my walls. And you had this.', 'Tally. Guards! ...You could have brought it sooner.'], () => { R.removeItem('x_ledger2'); pay(60); setFlag('tallyJailed'); set('ledger', 100); });
NPCS.tally.when = () => !flag('tallyJailed');
QD.charm = { name: 'A Charm for the Doors', mark: s => s === 10 ? spot('graveyard') : s === 20 ? spot('hollin') : null, stages: { 10: 'Granny Wenlow needs five gravebloom for charm bags. It grows on old graves and out in the Grey Waste, pale blue.', 20: 'Take Granny\'s charm bags to Mayor Pell in Little Hollin.', 100: 'Every door in Little Hollin has a charm on it.' } };
topic('granny', 'Need anything fetched?', () => st('charm') === 0, ['Gravebloom. Five. Pale blue, grows where people are buried. Hollin wants a charm on every door and I am not walking to the graveyard at my age.'], () => set('charm', 10));
topic('granny', 'Five gravebloom', () => st('charm') === 10 && has('i_gravebloom', 5), ['Fresh. Good. Sit. No, do not sit, take these to Dobbin before he writes me another letter.'], () => { R.removeItem('i_gravebloom', 5); R.gain('alchemy', 12); set('charm', 20); });
topic('pell', "Granny's charm bags", () => st('charm') === 20, ['Charm bags! Yes! One for every door! Yes! I shall write to thank her. Six pages, at least.'], () => { pay(30); give('p_charm', 2); setFlag('hollinCharms'); set('charm', 100); });
QD.loaf = { name: 'A Loaf of Cold Air', mark: s => s === 10 ? { x: -233, z: 31 } : s === 20 ? spot('mill') : null, stages: { 10: 'Carry a ghost loaf from Haskett the Miller to Mrs. Gubbins at the old schoolhouse in Little Hollin.', 20: 'Mrs. Gubbins says the crusts are see-through. Tell Haskett.', 100: 'The dead of Little Hollin are still not speaking, but they are eating.' } };
topic('haskett', 'An errand for a dead man?', () => st('loaf') === 0, ['Would you? Mrs. Gubbins at the schoolhouse. We have not spoken since I died. Before that, either. Take her a loaf.'], () => { give('f_ghostloaf'); set('loaf', 10); });
topic('gubbins', 'A loaf, from Haskett', () => st('loaf') === 10 && has('f_ghostloaf'), ['From the miller. Hmph.', 'Tell Haskett his crusts are see-through. They always were.', 'You carried it without dropping it. Sit. I will teach you to be quiet. It is the only lesson that ever took.'], () => { R.removeItem('f_ghostloaf'); learn('hush'); set('loaf', 20); });
topic('haskett', 'She says the crusts are see-through', () => st('loaf') === 20, ['Ha! She ate it, then. She would not know otherwise.', 'Take two. No, they do not go stale. Nothing here does.'], () => { give('f_ghostloaf', 2); pay(15); set('loaf', 100); });

// ---------- things that happen whether or not you are watching ----------
let tick = 0;
X.questTick = dt => {
  tick -= dt; if (tick > 0 || !G.player || G.player.dead) return; tick = .8; const p = G.player, c = G.cell;
  if (c.id === 'vale') {
    if (st('graves') === 10 && isNight() && G.ents.some(e => e.def?.faction === 'choir' && !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 30)) set('graves', 20);
    if (st('graves') >= 10 && st('graves') < 30 && S.world.dead.choirG === dayOf() && S.world.dead.choirG2 === dayOf()) { set('graves', 30); R.journal('The diggers are dead. They carried bone coins, and one of them hummed about a Deacon under the crypt.'); }
    const w = G.ents.find(e => e.mk === 'widow' && !e.dead);
    if (w && has('x_tag') && Math.hypot(w.x - p.x, w.z - p.z) < 7 && !flag('widow')) { Gm.bark(w, '...Tobias?'); R.removeItem('x_tag'); setFlag('widow', 'rest'); S.world.dead.widow = dayOf() + 9999; V.heal(w.x, w.y, w.z, [.7, .9, 1]); V.poof(w.x, w.y + 1, w.z, [.7, .9, 1]); w.remove = true; X.sfx?.('bell'); R.journal('The Lantern Widow took her husband\'s tag, said his name, and was gone.'); if (st('lamps') >= 30 && st('lamps') < 50) set('lamps', 50); }
  }
  const q = S.quests.ledger; if (q && (q.st === 10 || q.st === 20) && dayOf() >= (q.day || 1) + 3 && npcAlive('edwin')) { (S.npc.edwin = S.npc.edwin || {}).dead = dayOf(); const e = G.ents.find(x => x.key === 'edwin'); if (e) e.remove = true; set('ledger', 90); R.journal('Edwin Marsh was found dead in the lane behind the bank this morning. Ink on the wall. A broken wax seal.'); }
};
on('npcdead', k => { if (k === 'edwin' && st('ledger') > 0 && st('ledger') < 90) set('ledger', 90); });
