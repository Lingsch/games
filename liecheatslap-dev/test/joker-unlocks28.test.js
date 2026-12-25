import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, Profile, Run } from '../src/core/index.js';

// Tables won, counter on the run, required value. Each joker must pass both tests.
const goals = {
  slap: {
    rising_nile: [18, 'keepers', 6], grave_digger: [29, 'burned', 10],
    market_scales: [41, 'sold', 5], royal_tally: [60, 'knockouts', 5],
    ripe_fig: [34, 'combos.sandwich', 25], date_cluster: [46, 'combos.double', 60],
    rope_maker: [54, 'piles', 120], vault_key: [66, 'keepers', 20],
    rowers_drum: [91, 'perfects', 15], twin_horizons: [104, 'combos.topbottom', 40],
  },
  lie: {
    repeated_oath: [18, 'liesPassed', 15], old_magistrate: [29, 'catches', 35],
    sworn_witness: [46, 'combos.white', 20], old_reputation: [59, 'combos.whopper', 12],
    nervous_laugh: [35, 'baits', 20], hungry_goat: [90, 'taken', 100],
    fine_collector: [113, 'best.catches', 6],
  },
  cheat: {
    outlaw: [18, 'combos.crook', 12], tinroof: [30, 'combos.longshot', 6],
    baron: [45, 'combos.honest', 60], sundown: [62, 'combos.drawdown', 24],
    tin: [39, 'combos.razor', 3], grace: [75, 'combos.perfect', 45],
    goldrush: [90, 'mostGold', 40], midnight: [113, 'combos.crook', 100],
    reed: [137, 'combos.evening', 10],
  },
};

// Pick the requested joker whenever it actually makes the eligible pool.
function offer(run, id) {
  const rng = {pick: list => list.find(j => j.id === id) || list[0]};
  return run.make('joker', null, {rarity: run.game.jokers[id].r, rng}).id;
}

for (const [game, entries] of Object.entries(goals)) {
  const start = profile => Run.start({game, seed: 'KEEP', profile});
  test(game + ' has one starter legend and no locked Commons', () => {
    const profile = Profile.load(), locked = profile.locked(game);
    assert.equal(locked.length, 36);
    assert.equal(locked.filter(id => GAMES[game].jokers[id].r === 'R').length,
      {slap: 13, lie: 12, cheat: 15}[game]);
    assert.equal(locked.filter(id => GAMES[game].jokers[id].r === 'L').length, 9);
    assert.ok(!locked.some(id => GAMES[game].jokers[id].r === 'C'));
    assert.equal(start(profile).make('joker', null, {rarity: 'L'}).id,
      {slap: 'atum', lie: 'silo_king', cheat: 'dandy'}[game]);
  });

  test(game + ' unlocks new jokers once, in either order, for later runs only', () => {
    for (const [id, [tables, counter, n]] of Object.entries(entries)) {
      for (const first of ['goal', 'tables']) {
        const profile = Profile.load(), run = start(profile);
        run.s.gate = 8;
        assert.notEqual(offer(run, id), id);
        const [key, subkey] = counter.split('.');
        const stats = run.s.stats, counts = subkey ? stats[key] : stats;
        stats.rounds = tables - (first === 'goal' ? 1 : 0);
        counts[subkey || key] = n - (first === 'tables' ? 1 : 0);
        profile.record(run);
        const progress = profile.goal(game, 'jokers', id);
        assert.ok(!progress.done && progress.have === progress.need - 1, id);
        const resumed = Profile.load(profile.save());
        assert.ok(!resumed.open(game, 'jokers', id));
        stats.rounds = tables;
        counts[subkey || key] = n;
        const awards = resumed.record(run).filter(a => a.kind === 'jokers' && a.id === id);
        assert.equal(awards.length, 1, id);
        assert.deepEqual(resumed.record(run), []);
        assert.notEqual(offer(Run.load(run.save()), id), id);
        const next = start(resumed);
        next.s.gate = 8;
        assert.equal(offer(next, id), id);
        const old = resumed.save();
        delete old[game].open.jokers[id];
        assert.ok(Profile.load(old).open(game, 'jokers', id), 'credit prior stats for ' + id);
      }
    }
  });

  test(game + ' keeps prior finds, wins and purchases from a saved older run', () => {
    const ids = Object.keys(entries);
    for (const id of ids) {
      const old = Profile.load().save();
      old[game].found.joker = {[id]: true};
      assert.ok(Profile.load(old).open(game, 'jokers', id));
      delete old[game].found.joker;
      old[game].jokerMarks[id] = 1;
      assert.ok(Profile.load(old).open(game, 'jokers', id));

      const profile = Profile.load(), save = start(profile).save();
      save.locked = save.locked.filter(j => !ids.includes(j));
      const active = Run.load(save);
      active.s.gate = 8;
      assert.equal(offer(active, id), id);
      active.addJoker(id);
      profile.record(active);
      assert.ok(profile.open(game, 'jokers', id));
      assert.equal(profile.locked(game).length, 35);
    }
  });
}
