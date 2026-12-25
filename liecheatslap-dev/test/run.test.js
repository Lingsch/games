import test from 'node:test';
import { assert, SLAP, Run, Profile, run, shopping } from './helpers.mjs';
import { playSlap, playRun, PEOPLE } from '../tools/bot.mjs';
import { DECKS } from '../src/core/slap/decks.js';
import { BOARDS, BACKS } from '../src/content/shared.js';

test('a run goes gate by gate', () => {
  const r = run(), seen = [];
  while (r.s.phase !== 'won') { const o = r.offer(); seen.push(`${o.gate}${o.round}${o.kind[0]}`); assert.equal(!!o.gatekeeper, o.round === 2); assert.equal(!!o.omen, o.round < 2); assert.ok(o.rivals.length >= 1); r.sit().give({ score: 1e12 }); r.settle(); if (r.s.phase === 'shop') r.leave(); }
  assert.equal(seen.length, 24); assert.equal(seen[23], '82g'); assert.equal(new Set(Object.values(r.s.keepers)).size, 8, 'eight different gatekeepers');
  assert.ok(SLAP.gatekeepers[r.s.keepers[8]].last); for (let g = 1; g < 8; g++) assert.ok(!SLAP.gatekeepers[r.s.keepers[g]].last && SLAP.gatekeepers[r.s.keepers[g]].gate <= g);
  assert.ok(r.endless().ok); r.leave(); assert.equal(r.offer().gate, 9); assert.ok(r.offer().bet > r.betAt(8, 2));
});

test('bets climb, tables fill up and stacks grow', () => {
  for (let heart = 1; heart <= 8; heart++) {
    const r = run({ heart }), max = SLAP.levelRules(heart).rivals; let bet = 0, most = 0;
    while (r.s.phase !== 'won') { const o = r.offer(); if (o.gatekeeper !== 'geb') { if (o.round === 0 && o.gate > 1) assert.ok(o.bet > bet); if (o.round === 0) bet = o.bet; } most = Math.max(most, o.rivals.length); assert.ok(o.rivals.length <= max); assert.equal(new Set(o.rivals.map(p => p.id)).size, o.rivals.length); r.sit().give({ score: 1e12 }); r.settle(); if (r.s.phase === 'shop') r.leave(); }
    assert.equal(most, max, 'heart ' + heart);
  }
});

test('the shop', () => {
  const r = run({ seed: 'SHOP' }); r.sit().give({ score: 1e9 }); const s = r.settle(); assert.equal(s.lines[0].why, 'round'); assert.equal(r.s.phase, 'shop');
  let shop = r.shop(); assert.equal(shop.goods.length, 2); assert.equal(shop.goods[0].kind, 'joker', 'the first shop always has a joker'); assert.equal(shop.jars.length, 2); assert.ok(shop.amulet);
  for (const g of [...shop.goods, ...shop.jars, shop.amulet]) { assert.ok(g.price > 0 && g.name && g.text || g.kind === 'card', JSON.stringify(g)); }
  r.s.gold = 0; assert.equal(r.buy(shop.goods[0].key).why, 'gold'); r.s.gold = 100;
  assert.ok(r.buy(shop.goods[0].key).ok); assert.equal(r.buy(shop.goods[0].key).why, 'sold'); assert.equal(r.s.jokers.length, 1); assert.equal(r.s.gold, 100 - shop.goods[0].price);
  assert.ok(r.buy(shop.amulet.key).ok); assert.equal(r.s.amulets.length, 1); r.leave(); r.sit().give({ score: 1e9 }); r.settle(); assert.ok(r.shop().amulet.sold, 'one amulet a gate');
  const was = r.shop().goods.map(g => g.key).join(); assert.ok(r.reroll().ok); assert.notEqual(r.shop().goods.map(g => g.key).join(), was); assert.equal(r.shop().reroll, 6);
  const gold = r.s.gold, worth = r.worth('joker', 0); assert.equal(r.sell('joker', 0).price, worth); assert.equal(r.s.gold, gold + worth); assert.equal(r.s.jokers.length, 0);
  for (let i = 0; i < 5; i++) r.cheat({ joker: 'mud_brick' }); r.s.shop.goods[0] = { key: 'x', kind: 'joker', id: 'jackal_pup', price: 1, sold: false }; assert.equal(r.buy('x').why, 'room'); r.s.shop.goods[0].finish = 'ka'; assert.ok(r.buy('x').ok, 'a Ka takes no space');
  assert.ok(r.move(5, 0).ok); assert.equal(r.s.jokers[0].id, 'jackal_pup'); assert.equal(r.move(0, 9).ok, false);
});

test('only the Thief gets a choice of captured cards, with one free pick', () => {
  for (const deck of ['standard', 'thief']) {
    const r = run({ deck, seed: 'won' });
    playSlap(r.sit(), { person: PEOPLE.sharp });
    assert.ok(r.settle().won);
    const { won } = r.shop();
    if (deck === 'standard') { assert.deepEqual(won, []); continue; }
    const gold = r.s.gold, c = won[0];
    assert.ok(c && c.free && c.price === 0);
    assert.ok(r.buy(c.key).ok);
    assert.equal(r.s.gold, gold);
    assert.equal(r.s.cards.length, 53);
    assert.equal(r.s.cards.at(-1).owner, 0);
    assert.equal(r.s.cards.at(-1).rank, c.card.rank);
    assert.deepEqual(r.shop().won, []);
    for (const stale of won) assert.ok(!r.buy(stale.key).ok);
    assert.equal(r.s.cards.length, 53);
  }
});

test('learning a combo', () => { const r = shopping(); r.s.gold = 50; r.s.shop.goods = [{ key: 'q', kind: 'combo', id: 'flush', price: 6, sold: false }]; assert.ok(r.buy('q').ok); r.leave(); const t = r.sit(); assert.ok(t.known().has('flush')); assert.ok(!SLAP.combosToLearn(r).includes('flush')); });

test('saves: any moment, and the run goes on the same', () => {
  const play = r => { const t = r.table; for (let i = 0; i < 260 && t.s.phase !== 'over'; i++) { t.tick(70); if (i % 7 === 0) t.flip(); if (t.found().length && i % 5 === 0) t.slap(); } return JSON.stringify(t.save()); };
  for (const deck of ['standard', 'glass', 'hidden', 'magic', 'shifting']) {
    const a = run({ deck, seed: 'save', heart: 3 }); a.cheat({ joker: 'rowers_drum' }); a.cheat({ joker: 'nut' }); a.sit(); play(a);
    const b = Run.load(JSON.parse(JSON.stringify(a.save()))); assert.equal(b.s.phase, 'table'); assert.equal(play(a), play(b)); assert.strictEqual(b.table.s.jokers, b.s.jokers, 'the table shares the run\'s jokers');
    a.table.give({ score: 1e9 }); b.table.give({ score: 1e9 }); assert.deepEqual(a.settle(), b.settle()); assert.deepEqual(a.shop(), b.shop());
    const c = Run.load(JSON.parse(JSON.stringify(a.save()))); a.reroll(); c.reroll(); assert.deepEqual(a.shop(), c.shop()); a.leave(); c.leave(); assert.deepEqual(a.offer(), c.offer());
  }
});

test('the same seed gives the same run', () => { const a = run({ seed: 'SAME' }), b = run({ seed: 'SAME' }), c = run({ seed: 'OTHER' }); assert.deepEqual(a.offer(), b.offer()); assert.deepEqual(a.sit().save(), b.sit().save()); assert.notDeepEqual(a.save().cards && a.table.save().seats, c.sit().save().seats); });

test('classic, shared and custom', () => {
  const c = run({ mode: 'classic', rules: { rivals: 4 } }); assert.equal(c.offer().bet, 0); assert.equal(c.offer().rivals.length, 4); const t = c.sit(); assert.equal(t.s.seats.reduce((n, p) => n + p.stack.length, 0), 52); assert.deepEqual(t.s.seats.map(p => p.stack.length), [11, 11, 10, 10, 10]);
  const out = playSlap(t); assert.ok(['sweep', 'cards', 'time'].includes(out.why), out.why); const s = c.settle(); assert.equal(c.s.phase, out.won ? 'won' : 'lost'); assert.ok(!s.lines.some(l => l.why === 'round'));
  const h = run({ shared: true, heart: 2 }); assert.equal(h.sit().s.seats.reduce((n, p) => n + p.stack.length, 0), 52); h.table.give({ score: 1e9 }); assert.ok(h.settle().won);
  const x = run({ mode: 'custom', deck: 'red', rules: { rivals: 5, rivalsMin: 5, slaps: 9, deal: 'beat' } }); assert.equal(x.offer().rivals.length, 5); assert.equal(x.sit().view().slaps, 9);
});

test('deck spells and sealed card offers are available in shared and separate runs', () => {
  const cardwork = (g, kind, id) => (kind === 'spell' && !!g.spells[id].targets) || (kind === 'curse' && (!!g.curses[id].targets || ['c_oneface', 'c_onesuit', 'c_grave', 'c_royal'].includes(id))) || (kind === 'joker' && ['embalmer', 'grave_digger', 'isis'].includes(id));
  const look = o => {
    let cards = 0, work = 0, seen = 0; const kinds = new Set();
    const see = x => { seen++; kinds.add(x.kind); if (x.kind === 'card' || (x.kind === 'jar' && /card/.test(x.id))) cards++; else if (cardwork(SLAP, x.kind, x.id)) work++; };
    for (let k = 0; k < 60; k++) {
      const r = run({ seed: 'one' + k, ...o }); const t = r.sit(); t.s.taken = [{ id: 'z1', rank: 13, suit: 'S' }, { id: 'z2', rank: 4, suit: 'H' }]; t.give({ score: 1e9 }); assert.ok(r.settle().won); r.s.gold = 1e6;
      for (let i = 0; i < 6; i++) { const shop = r.shop(); [...shop.goods, ...shop.won, ...shop.jars].forEach(see); r.reroll(); }
      for (const jar of ['spell_big', 'curse', 'joker_big', 'god']) { r.openJar(jar); const list = r.jar().cards; assert.equal(list.length, SLAP.jars[jar].size); assert.equal(new Set(list.map(c => c.id)).size, list.length); list.forEach(see); r.skip(); }
      for (let i = 0; i < 8; i++) for (const kind of ['spell', 'curse']) see({ kind, id: r.make(kind).id });
      see({ kind: 'joker', id: r.make('joker', null, { rarity: 'L' }).id });
    }
    assert.ok(seen > 1500 && kinds.has('joker') && kinds.has('jar')); return [cards, work];
  };
  for (const o of [{}, { shared: false }, { mode: 'custom', rules: { shared: true } }]) {
    const [cards, work] = look(o);
    assert.ok(cards > 50 && work > 50, JSON.stringify({ o, cards, work }));
  }
});

test('jokers that could never work on a deck are not offered', () => {
  const offered = deck => { const r = shopping({ deck }), out = new Set(); for (let i = 0; i < 1500; i++) out.add(r.make('joker').id); return out; };
  const nofaces = offered('nofaces'); for (const id of ['spear_bearer', 'old_king', 'side_door', 'face_thief', 'wedding_cup']) assert.ok(!nofaces.has(id), id); assert.ok(nofaces.has('capsized_boat'));
  const red = offered('red'); assert.ok(!red.has('obsidian_flake') && !red.has('black_land') && red.has('gold_ring')); const asc = offered('ascending'); assert.ok(!asc.has('twin_fish') && !asc.has('flood_marker') && asc.has('stone_stair'));
  assert.ok(!offered('standard').has('osiris'), 'legends only come from a curse');
  const gods = new Set(); const r = shopping({ deck: 'ascending' }); for (let i = 0; i < 300; i++) gods.add(r.make('god').id); assert.deepEqual([...gods].sort(), ['g_challenge', 'g_run']);
});

test('profile: unlocks, marks and the collection', () => {
  const p = Profile.load(null); assert.ok(p.open('slap', 'decks', 'standard')); assert.ok(!p.open('slap', 'decks', 'queens')); assert.deepEqual(p.goal('slap', 'decks', 'queens'), { text: 'Win a run with the Jacks deck', have: 0, need: 1, done: false }); assert.equal(p.goal('slap', 'decks', 'standard'), null);
  const win = (deck, heart) => { const r = run({ deck, heart, profile: p, seed: deck + heart }); r.s.locked = p.locked('slap'); while (!['won', 'lost'].includes(r.s.phase)) { r.sit(); r.table.s.score = 1e12; r.table.finish(true, 'bet'); r.settle(); if (r.s.phase === 'shop') { news.push(...p.record(r)); r.leave(); } } news.push(...p.record(r)); return r; };
  const news = []; const r = win('jacks', 1); assert.ok(news.some(n => n.kind === 'decks' && n.id === 'queens')); assert.ok(news.some(n => n.kind === 'boards' && n.id === 'lapis')); assert.ok(news.some(n => n.kind === 'backs' && n.id === 'reeds')); assert.ok(!p.open('slap','backs','cobra')); assert.ok(news.some(n => n.kind === 'jokers' && n.id === 'your_own_shadow')); assert.ok(news.every(n => n.name));
  assert.equal(p.mark('slap', 'jacks'), 1); assert.equal(p.s.slap.runs, 1); assert.equal(p.s.slap.stats.rounds, 24); assert.deepEqual(p.record(r), [], 'recording twice changes nothing'); assert.equal(p.s.slap.runs, 1); assert.equal(p.topHeart('slap', 'jacks'), 2);
  win('queens', 2); win('kings', 4); assert.ok(p.open('slap', 'decks', 'aces')); assert.ok(p.open('slap', 'decks', 'cursed')); assert.equal(p.mark('slap', 'kings'), 4); assert.equal(p.topHeart('slap', 'kings'), 1); assert.ok(p.open('slap', 'boards', 'granite')); assert.ok(!p.open('slap', 'boards', 'malachite'), 'no Sandwiches yet');
  assert.equal(p.s.lie.runs, 0); const q = Profile.load(JSON.parse(JSON.stringify(p.save()))); assert.deepEqual(q.save(), p.save()); q.pick('slap', 'board', 'granite'); assert.equal(q.s.slap.looks.board, 'granite'); q.pick('slap', 'board', 'goldleaf'); assert.equal(q.s.slap.looks.board, 'granite', 'locked');
  const c = run({ profile: p }); c.sit().give({ score: 1e9 }); c.settle(); assert.deepEqual(p.record(c), []); assert.equal(p.s.slap.runs, 3, 'runs helped by the test panel do not count');
});

test('every goal can be measured', () => {
  const p = Profile.load(null);
  for (const kind of ['decks', 'jokers']) for (const id in SLAP[kind]) { const d = SLAP[kind][id]; assert.equal(!!d.goal, !!d.need, id); if (d.goal) { const g = p.goal('slap', kind, id); assert.ok(g.text && g.need > 0 && g.have === 0 && !g.done, id); } }
  for (const [kind, list] of [['boards', BOARDS], ['backs', BACKS]]) for (const b of list) { assert.equal(!!b.goal, !b.start); const g = p.goal('slap', kind, b.id); if (b.goal) assert.ok(g && g.need > 0 && g.have === 0, b.id); else assert.equal(g, null); }
  const locked = p.locked('slap'), by = r => locked.filter(id => SLAP.jokers[id].r === r).length, all = r => Object.values(SLAP.jokers).filter(j => j.r === r).length; assert.equal(by('L'), all('L') - 1); assert.equal(by('C'), 0); assert.ok(Math.abs(by('U') / all('U') - 1 / 3) < 0.08 && Math.abs(by('R') / all('R') - 1 / 3) < 0.08, `${by('U')}/${all('U')} ${by('R')}/${all('R')}`);
});

test('bots play whole runs on every deck and heart without a hitch', () => {
  let n = 0; const p = Profile.load(null);
  for (const deck of Object.keys(DECKS)) for (const heart of [1, 4, 8]) { const r = playRun({ deck, heart, seed: deck + heart, profile: p, person: PEOPLE.sharp, wild: true }); assert.ok(['won', 'lost'].includes(r.s.phase)); p.record(r); n++; }
  console.log(n, 'runs, profile:', p.s.slap.wins, 'won,', Object.keys(p.s.slap.found.joker).length, 'jokers found');
});
