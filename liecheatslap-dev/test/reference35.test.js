import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, Profile, Run } from '../src/core/index.js';
import { BOARDS, BACKS } from '../src/content/shared.js';
import { markSet } from '../src/core/marks.js';
import { cardText, effectInfo } from '../src/ui/effect-info.js';

for (const [game,G] of Object.entries(GAMES)) {
  const start = options => Run.start({game,seed:'REFERENCE',...options});
  const roster = Object.values(G.jokers);

  test(game + ' credits a gold unlock earned by selling before spending again', () => {
    const profile = Profile.load();
    const goal = roster.find(j => j.need?.best === 'gold');
    const r = start({profile});
    r.s.stats.rounds = 300;
    r.addItem('spell','s_gold');
    r.pay(goal.need.n - 1 - r.s.gold, 'test');
    profile.record(r);
    assert.equal(profile.open(game,'jokers',goal.id),false);
    assert.equal(r.sell('spell',0).price,1);
    r.pay(-4,'test');
    const rewards = profile.record(r);
    assert.equal(profile.s[game].best.gold,goal.need.n);
    assert.ok(rewards.some(x => x.kind === 'jokers' && x.id === goal.id));
    assert.deepEqual(profile.record(r),[]);
  });

  test(game + ' Legendary and copy previews match the transaction without advancing the run', () => {
    const r = start();
    assert.match(effectInfo(G,'curse','c_soul',r).name,/No trade/);
    assert.match(effectInfo(G,'spell','s_again',r).name,/Nothing/);
    const common = roster.filter(j=>j.r==='C');
    const first = common[0], second = common.find(j=>j.price===first.price && j.id!==first.id);
    r.addJoker(first.id,{finish:'jeweled'});
    r.addJoker(second.id);
    const before = r.save();
    const preview = effectInfo(G,'curse','c_soul',r);
    assert.ok(preview.name.includes(first.name));
    assert.deepEqual(r.save(),before);
    r.cast('curse','c_soul');
    assert.equal(r.s.jokers[0].id,second.id);
    assert.equal(G.jokers[r.s.jokers[1].id].r,'L');
    r.cast('spell','s_gold',[r.s.cards[0].id]);
    assert.equal(effectInfo(G,'spell','s_again',r).name,G.spells.s_gold.name);
    const god = Object.values(G.gods)[0];
    r.cast('god',god.id);
    assert.equal(effectInfo(G,'spell','s_again',r).name,god.name);
    r.cast('spell','s_again');
    assert.equal(r.s.items[0].id,god.id);
  });

  test(game + ' inspection uses scoring chips and clean punctuation for layered cards', () => {
    if (G.decks.wild) assert.match(cardText(G,{rank:0}),/\+20 chips/);
    for (const up of Object.keys(G.materials)) for (const seal of Object.keys(G.cartouches)) {
      const mark=Object.keys(markSet(game))[0];
      const text=cardText(G,{rank:7,suit:'H',up,seal,mark});
      assert.doesNotMatch(text,/\.\.|undefined/);
      assert.ok(text.includes(G.text('material',up)) && text.includes(G.text('cartouche',seal)));
      assert.ok(text.includes(markSet(game)[mark].text));
    }
  });

  test(game + ' every recruit is eligible somewhere and has a live rules description', () => {
    const missing = new Set(Object.keys(G.jokers));
    for (const deck of Object.keys(G.decks)) {
      const r = start({deck,heart:8});
      r.s.gate=8;
      r.s.cards[0].mark=Object.keys(markSet(game))[0];
      for (const id of missing) {
        const rng = {pick:list=>list.find(j=>j.id===id)};
        if (!r.make('joker',null,{rarity:G.jokers[id].r,rng})) continue;
        r.addJoker(id);
        const text=r.text('joker',id,0);
        assert.ok(text.trim(),id);
        assert.doesNotMatch(text,/\bjokers?\b|undefined|\bNaN\b|\[object Object\]/i,id);
        r.destroyJoker(r.s.jokers[0].key);
        missing.delete(id);
      }
      if (!missing.size) break;
    }
    assert.deepEqual([...missing],[]);
  });

  test(game + ' retired decks and missing portraits never advance new unlocks', () => {
    const p = Profile.load(), state=p.s[game];
    state.marks.retired = 8;
    state.marks.standard = 1;
    state.stats.decksWon = 2;
    state.found.joker = {retired:true, [roster[0].id]:false, [roster[1].id]:true};
    for (const need of [{decks:2},{stat:'decksWon',n:2},{found:2}]) {
      assert.equal(p.progress(need,[game]).have,1);
    }
    assert.equal(p.progress({winHeart:8},[game]).have,0);
    state.looks.boards.goldleaf = true;
    assert.ok(Profile.load(p.save()).open(game,'boards','goldleaf'));
  });

  test(game + ' unlock prerequisites name actual decks, difficulties and moves, with no cycles', () => {
    const p = Profile.load(), state=p.s[game];
    const lists={decks:Object.values(G.decks),jokers:roster,boards:BOARDS,backs:BACKS};
    // Assume enough performances for all repeatable feats, then only credit
    // victories and finds that are actually open at each stage.
    state.stats.rounds=300;
    for (const [kind,defs] of Object.entries(lists)) for (const {id} of defs) {
      const n=p.need(game,kind,id);
      if (!n) continue;
      const text=p.words(game,kind,id);
      assert.doesNotMatch(text,/\bjokers?\b|undefined|\bNaN\b/i,id);
      for (const deck of n.winDecks || (n.winDeck ? [n.winDeck] : [])) {
        assert.ok(text.includes(G.decks[deck].name),text);
      }
      if (n.winHeart) {
        assert.ok(text.includes(G.hearts[n.winHeart-1].name),text);
        if (n.winHeart < G.hearts.length) assert.match(text,/or harder/);
      }
      if (n.combo) for (const move of [].concat(n.combo)) {
        assert.ok(G.combos[move],text);
        state.combos[move]=Math.max(state.combos[move]||0,n.n);
      }
      for (const key of ['stat','best','runBest']) if (n[key] && n[key]!=='decksWon') {
        const scores=state[key==='stat'?'stats':key];
        scores[n[key]]=Math.max(scores[n[key]]||0,n.n);
      }
    }
    do {
      for (const d of lists.decks) if (p.open(game,'decks',d.id)) state.marks[d.id]=8;
      state.stats.decksWon=Object.keys(state.marks).length;
      state.wins=state.stats.decksWon*8;
      state.found.joker=Object.fromEntries(roster.filter(j=>p.open(game,'jokers',j.id)).map(j=>[j.id,true]));
    } while(p.unlock(game).length);
    for (const [kind,defs] of Object.entries(lists)) for (const {id} of defs) {
      assert.ok(p.open(game,kind,id),kind+'/'+id);
    }
  });
}
