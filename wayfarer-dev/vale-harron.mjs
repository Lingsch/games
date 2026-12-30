// Jam for a Hermit is earned in t447_opening. Ask for the lesson before
// visiting Sorrel, so the camp is a quest destination, not a known drop.
import assert from 'node:assert/strict';

// One paid job on the way to Little Hollin covers Brakka's actual price.
// Leave the other three quests of the river storyline untouched.
export function millPay({ S, Q, inside, out, use, objTo, talk, ob }) {
  const purse = S.gold;
  inside('mill');
  talk('haskett', 'The wheel');
  use(objTo('millrace'));
  talk('wat', 'Let go of the sluice', 'Leave him be.');
  inside('mill');
  talk('haskett', 'Little Wat is down there');
  use(objTo('millrace'));
  talk('wat', 'Let go of the sluice', 'Haskett says the flood is over.');
  use(ob('sluice'));
  inside('mill');
  talk('haskett', 'The wheel turns');
  assert.ok(Q.flag('watRest') && !Q.flag('watKilled'));
  assert.deepEqual([Q.st('race'), S.gold], [100, purse + 150]);
  out();
}

export async function earn(ctx) {
  const { G, S, X, Q, R, p, step, walk, talk, use, press, close,
    inside, out, train, checkpoint } = ctx;
  assert.deepEqual([Q.st('jam'), Q.st('notes'), Q.st('door'), Q.st('east1')], [100, 0, 0, 0]);
  out();
  walk({x:2,z:1});

  millPay(ctx);
  // Buy the ingredients at Granny's. There is no garden on this save.
  talk('granny', 'Trade');
  for (const id of ['i_tuskroot', 'i_hollin']) {
    for (let i=0; i<4; i++) press('buy', id);
    assert.equal(R.itemCount(id), 4);
  }
  press('buy', 'p_fire');
  assert.equal(R.itemCount('p_fire'), 1);
  close();
  const heals = R.itemCount('p_heal');
  use(G.cell.objs.find(o => o.st === 'alch'));
  press('add', 'i_hollin');
  press('add', 'i_tuskroot');
  for (let i=0; i<4; i++) press('brew');
  close();
  assert.equal(R.itemCount('p_heal'), heals + 4);
  ctx.recruit();
  checkpoint('Brakka and four brewed draughts');

  walk({x:-250,z:94});
  walk({x:2,z:1});
  inside('tower');
  talk('corwin', 'Would you teach me?');
  assert.equal(Q.st('notes'), 10);
  if (S.track !== 'notes') X.follow('notes');
  out();
  walk({x:200,z:5});
  walk({x:249,z:58});
  for (let n=0; n<150 && p.st<96; n++) step();
  walk({x:252,z:68});
  const captain = () => G.ents.find(e => e.mk === 'sorrel' && e.dead);
  walk({x:271,z:92}, 1.4, false, captain);
  assert.ok(captain(), 'Sorrel must be defeated');
  use(captain());
  press('all');
  assert.deepEqual([R.itemCount('x_spellbook'), Q.st('notes')], [1, 20]);
  for (const id of ['w_sword_steel', 'a_cuirass_steel', 'a_gilthelm', 'sh_kite']) {
    if (R.itemCount(id)) R.equip(id);
  }
  train();
  checkpoint('Harron’s notes recovered');

  inside('tower');
  const notes = X.guideTest.goal();
  assert.deepEqual([notes.id, notes.here, ctx.range(notes, ctx.actor('corwin'))], ['notes', true, 0]);
  talk('corwin', 'Your notes on stone');
  assert.deepEqual([Q.st('notes'), R.itemCount('x_spellbook')], [100, 0]);
  assert.ok(S.spells.includes('stoneskin') && S.spells.includes('fireball'));
  talk('corwin', 'What is under your floor?');
  assert.equal(R.itemCount('x_wardbook'), 1);
  if (S.track !== 'door') X.follow('door');
  const ward = X.guideTest.goal();
  assert.deepEqual([ward.id, ward.here], ['door', true]);
  assert.ok(['corwin','edda'].some(k => ctx.actor(k) && ctx.range(ward, ctx.actor(k)) === 0));
  talk('corwin', 'I will keep the ward myself', 'I will keep it.');
  assert.deepEqual([Q.st('door'), Q.flag('doorEnd'), R.itemCount('x_wardbook')], [100, 'you', 0]);
  assert.ok(S.spells.includes('ward'));
  assert.ok(!S.world.vfall.due);

  assert.ok(R.useItem('p_fire'));
  assert.equal(R.fxP('resFire'), 50);
  talk('corwin', 'Your floor hums', 'Fight him');
  assert.equal(Q.st('east1'), 10);
  if (S.track !== 'east1') X.follow('east1');
  const harron = G.ents.find(e => e.mk === 'harronboss');
  assert.ok(harron);
  walk(harron, 1, false, () => G.cell.id === 'vale');
  step();
  assert.deepEqual([X.playerLand(), Q.st('east1'), Q.st('east2'), S.track], ['east', 100, 10, 'east2']);
  assert.equal(S.world.lines.harron.end.proper, 'warden');
  checkpoint('Ash Circle before the fall');
}

export async function explore(ctx) {
  const { G, S, X, Q, p, walk, talk, step, spot, objTo, range, witness, checkpoint } = ctx;
  // The trap already carried us east. The fall must leave this quest intact.
  assert.equal(X.playerLand(), 'east');
  assert.deepEqual([Q.st('east2'), S.track], [10, 'east2']);
  assert.equal(range(X.tracked(), spot('cragholm')), 0);
  walk({x:-1377,z:-1477});
  walk({x:-1383,z:-1345});
  talk('gorrum', 'Where am I?');
  step();
  assert.deepEqual([Q.st('east2'), Q.st('east3'), S.track], [20, 10, 'east3']);
  assert.equal(range(X.tracked(), objTo('in_cmine')), 0);
  checkpoint('Gorrum sent Rowan to the Rock-Mouth');

  // Approach the camp from Cragholm before choosing among the people present.
  walk(spot('hydrashore'), 15);
  const moved = S.world.vfall.fall.moved;
  const nearby = G.ents.filter(e => e.key && moved[e.key] === 'east' && !e.dead && !e.gone)
    .sort((a,b) => range(a,p) - range(b,p));
  assert.ok(nearby.length, 'No eastern refugees at the Burning Mere');
  const survivor = nearby[0];
  walk(survivor, 1.5, true);
  await witness(survivor.key);
}
