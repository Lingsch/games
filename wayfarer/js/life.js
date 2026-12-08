// Wayfarer: the Vale talking to itself. People standing near each other pass the time of day, and people near you
// notice what you are doing: creeping about, keeping odd company, carrying a pig, standing next to somebody dead.
import { S, G, X, pick, hourOf, dayOf, on } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { env } from './world.js';
import { buriedChest, POSTSTOPS, BUOYS, itemMesh } from './places.js';
import { moveToward } from './combat.js';
import * as THREE from './three.js';
import { V } from './vfx.js';
import { close } from './ui.js';

const st = id => S.quests[id]?.st || 0;
const PAIRS = [['They say the passes open in spring.', 'They said that last spring.'], ['Seen the price of turnips?', 'Seen the turnips?'], ['Wick says the graveyard sings.', 'Wick says a lot of things. Mostly to graves.'],
  ['The lamps were out again on the Shrine Road.', 'I stay in at night. I recommend it.'], ['The Warden has the wrong cat.', 'Everybody has the wrong cat.'], ['Thorne is building a tower.', 'Thorne is building half a tower.'],
  ['Heard wolves last night.', 'That was Bram. He sings.'], ['Bone coins. Would you take one?', 'I would take two and say nothing.'], ['How is the ghost miller?', 'Dead. Busy. Same as ever.'], ['Dapple brought the post.', 'Whose?'],
  ['My cousin says the Grael are at the pass.', 'Your cousin says the moon is a cheese.'], ['Tally wants the guild dues early.', 'Tally wants a great many things.'], ['Is that a new hat?', 'It is the old hat. I turned it round.'],
  ['The hermit was in town.', 'Did he buy anything?', ], ['Somebody is digging at night.', 'Somebody is always digging at night. It is that sort of valley.'], ['Sister Maren asked after you.', 'I have been meaning to be good.'],
  ['A hundred years since the war.', 'And still nobody has swept up.'], ['How are the bees?', 'Opinionated.'], ['You look tired.', 'I am awake. It is the same thing.'], ['Never dice with Bryn.', 'Never with her dice. With anybody else\'s she is hopeless.'],
  ['Odda has books in.', 'Odda has had the same four books in since the lamps were new.'], ['The Folly is leaning.', 'It is not leaning. The hill is.'], ['There is a man on top of Thorne\'s tower.', 'There has been a man on top of Thorne\'s tower since Tuesday.'], ['Did you get post?', 'I got a bill for a dead man\'s flour.'], ['What is under the Ossuary?', 'The third article. Ask it.'], ['The Choir pays in bone.', 'Bone spends. I checked. I am not proud of it.'], ['I saw a light in the Hollow Oak.', 'Then stop looking at the Hollow Oak.'], ['The Watch is hiring.', 'The Watch is always hiring. Ask what happened to the last one.'], ['Somebody won at dice.', 'Against Bryn? With whose dice?'], ['The pig got out again.', 'The pig was let out. There is a difference, and the Warden knows it.'], ['Greymane took two sheep.', 'Greymane takes two sheep every year. It is practically a tithe.'], ['Is Tally still at the Registrar?', 'Somebody is at his desk. It may be him.'], ['They say no garrison is coming.', 'They say a lot. Who are they, and who told them?'], ['I could eat.', 'You can always eat. It is your only skill.']];
const MORN = [['Morning.', 'Is it.'], ['Sleep well?', 'I slept. Let us not grade it.'], ['Bread is out.', 'Then so am I.']];
const EVE = [['Another?', 'I have work in the morning. Yes.'], ['Long day.', 'They are all the same length. I have checked.'], ['Lamps are lit.', 'Good. Count them anyway.']];
const WET = [['Lovely weather.', 'For turnips.'], ['My knees said rain.', 'Your knees said rain all summer.'], ['It will pass.', 'Everything passes. That is not the comfort people think.'], ['Good for the wells.', 'I am not a well.']];
const REPLY = ['I heard.', 'No.', 'Who told you that?', 'Well. It is that sort of year.', 'Keep your voice down.', 'Hm.'];
const ok = e => e.t === 'npc' && !e.dead && !e.asleep && !e.talking && !e.hostilePC && !e.follower && !e.yielded && !e.ai?.tgt;
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const later = []; let tC = 5, tR = 1, cool = 0, lastPair = null;

function chatter() {
  const p = G.player, about = G.ents.filter(e => ok(e) && near(e, p) < 18); if (about.length < 2) return; const a = pick(about), b = about.find(e => e !== a && near(e, a) < 5); if (!b) return;
  const h = hourOf(), wet = G.cell.outdoor && env.rain > .3, gossip = Math.random() < .25 ? X.rumor?.() : null; let pair = gossip && gossip.length < 96 ? [gossip, pick(REPLY)] : pick(wet && Math.random() < .5 ? WET : h < 11 ? PAIRS.concat(MORN) : h >= 18 ? PAIRS.concat(EVE) : PAIRS);
  if (pair === lastPair) return; lastPair = pair; Gm.bark(a, pair[0]); later.push({ t: 2.7, e: b, text: pair[1] });
}
function react() {
  const p = G.player; for (const e of G.ents) { if (!ok(e)) continue; const d = near(e, p); if (d > 9) continue; const m = e.mem = e.mem || {};
    const say = (k, lines, gap = 40) => { if ((m[k] || 0) > G.time) return false; m[k] = G.time + gap; Gm.bark(e, pick(lines)); cool = 5; return true; };
    const body = G.ents.find(q => q.t === 'npc' && q.dead && q !== e && near(q, e) < 8 && !m['b_' + q.key]);
    if (body) { m['b_' + body.key] = 1; Gm.bark(e, e.npc.guard ? pick(['Who did this?', 'Nobody touch anything.', `${body.name}. Gods. Stand back, all of you.`]) : pick([`Gods. Is that ${body.name}?`, 'Somebody fetch the Watch!', 'Do not look. Do not look.'])); if (!e.npc.fight) e.fx.push({ id: 'fear', mag: 1, t: 4, a: 0 }); cool = 4; return; }
    if (p.sneak && e.sees && d < 6 && say('sneak', ['I can see you, you know.', 'Why are you walking like that?', 'Lost something down there?'], 30)) return;
    const pet = G.ents.find(q => q.team === 'summon' && !q.follower && !q.dead && near(q, e) < 6);
    if (pet && say('pet', pet.def?.undead ? ['Is that thing dead? It is dead. Why is it walking?', 'Keep it away from me.', 'Not in Halwick. Not ever.'] : ['Does it bite?', 'Keep that on a lead.', 'Not near the stall, please.'], 60)) return;
    if (p.barrel && d < 7 && p.an.speed > .3 && say('barrel', ['That barrel moved.', 'Did that barrel just walk?', 'Barrels do not do that.', 'I am not drinking at the Cat again.'], 40)) return;
    if (p.glide && d < 9 && say('glide', ['Is that a bed sheet?', 'Hobb sold you that, did he.', 'Not on the stall. Not on the stall!', 'I have seen that sheet on his line.'], 50)) return;
    if (d < 5 && R.itemCount('x_piglet') && say('pig', ['Is that a pig?', "That is somebody's pig.", 'He is looking at me.'], 90)) return;
    if (d < 5 && p.hp < R.maxHp() * .3 && say('hurt', ['You are bleeding on the cobbles.', 'Sit down before you fall down.', 'The temple is that way. Go.'], 120)) return;
    if (d < 5 && S.stats.murders > 2 && !e.npc.guard && Math.random() < .2 && say('fear', ['I have children.', 'I never saw anything. I never do.', 'Please.'], 300)) return;
    if (d < 6 && st('bones') === 100 && Math.random() < .12 && say('fame', ['That is the one who went down the Ossuary.', 'Mind yourself. That one opened the Ossuary and walked out.'], 900)) return;
  }
}
// with a big enough price on your head, somebody comes to collect it: once a day at most, out in the country
let tH = 30;
function hunters() {
  const p = G.player, w = S.world.flags; if (!G.cell.outdoor || S.bounty < 400 || w.hunterDay === dayOf() || Math.hypot(p.x, p.z) < 110 || G.threat || Math.random() > .3) return;
  w.hunterDay = dayOf(); let first = null; for (let i = 0; i < 2; i++) { const a = p.yaw + Math.PI + (i - .5) * .7, q = Gm.safeSpot(p.x + Math.sin(a) * 22, p.z + Math.cos(a) * 22), m = Gm.spawnMob('hunter', q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = p; first = first || m; }
  Gm.bark(first, pick(['The Warden sends her regards.', `${S.bounty} coin, walking about loose. Not for long.`, 'Nothing personal. It is a very good price.']));
}
// ---------- things that happen on the road (the older telling had these too): a chest half out of the ground, which is now and then bait; and company from behind ----------
let tE = 100, tM = 0, evChest = null;
function dropChest() { const c = G.cells.vale; if (!evChest || !c) return; c.group.remove(evChest.mesh); const i = c.objs.indexOf(evChest.ob); if (i >= 0) c.objs.splice(i, 1); evChest = null; }
function roadEvent() {
  const p = G.player, c = G.cell, w = S.world.flags; if (!c.outdoor) return; if (evChest && Math.hypot(evChest.ob.x - p.x, evChest.ob.z - p.z) > 170) dropChest();
  if (G.threat || G.combatT > 0 || p.boat || p.swim || p.dead || Math.hypot(p.x, p.z) < 130 || dayOf() < 2 || (w.evDay === dayOf() && (w.evN || 0) >= 3) || Math.random() > .45) return;
  if (w.evDay !== dayOf()) { w.evDay = dayOf(); w.evN = 0; } const roll = Math.random();
  if (roll < .55 && !evChest) { const a = p.yaw + (Math.random() - .5) * 1.3, q = Gm.safeSpot(p.x + Math.sin(a) * 27, p.z + Math.cos(a) * 27), y = c.hgt(q.x, q.z); if (y < .7 || Math.hypot(q.x, q.z) < 110) return;
    const mesh = buriedChest(); mesh.position.set(q.x, y, q.z); mesh.rotation.y = Math.random() * 6; c.group.add(mesh); w.evC = (w.evC || 0) + 1;
    const ob = { kind: 'container', x: q.x, y, z: q.z, r: 1.9, cid: 'ev_chest_' + w.evC, loot: 'chest', name: 'A Half-Buried Chest', lock: 0, items: [['gold', 15 + Math.floor(Math.random() * 40)]], bait: Math.random() < .3 }; c.objs.push(ob); evChest = { ob, mesh }; w.evN++; return; }
  if (S.lvl < 2) return; const night = hourOf() >= 21 || hourOf() < 5;
  if (roll > .78 && !evTrav && !night) { if (travEvent(p, c)) w.evN++; return; }
  w.evN++; const mob = night ? 'wolf' : 'bandit'; let first = null;
  for (let i = 0; i < 2; i++) { const a = p.yaw + Math.PI + (i - .5) * .7, q = Gm.safeSpot(p.x + Math.sin(a) * 23, p.z + Math.cos(a) * 23), m = Gm.spawnMob(mob, q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = p; first = first || m; }
  if (!night) Gm.bark(first, pick(['Your coin or your boots. Both, for preference.', 'Nice pack. Heavy, is it? We can help with that.', 'Nobody about. Funny how that happens on this road.']));
}
// a traveller with two raiders on him. See them off while he is still standing and he pays what he was hiding
let evTrav = null;
function travEvent(p, c) {
  const a = p.yaw + (Math.random() - .5) * 1.2, q = Gm.safeSpot(p.x + Math.sin(a) * 30, p.z + Math.cos(a) * 30); if (c.hgt(q.x, q.z) < .7 || Math.hypot(q.x, q.z) < 110) return false;
  const t = Gm.spawnMob('traveller', q.x, q.z, { team: 'free' }), foes = []; for (let i = 0; i < 2; i++) { const b = i * 3 + 1, m = Gm.spawnMob('bandit', q.x + Math.sin(b) * 3.2, q.z + Math.cos(b) * 3.2, {}); m.ai.tgt = t; m.ai.lost = 30; m.home = { x: q.x, z: q.z, r: 8 }; foes.push(m); }
  t.ai.tgt = foes[0]; t.ai.lost = 999; t.ai.alertT = 30; Gm.bark(t, pick(['Help! Somebody!', 'Take the pack! Not the boots!', 'I have nothing! I have less than nothing!'])); evTrav = { t, foes, life: 180 }; return true;
}
function travTick(dt) {
  const E = evTrav; if (!E) return; const p = G.player, t = E.t; E.life -= dt; if (t.gone || t.dead) { evTrav = null; return; }
  if (E.life <= 0) { if (Math.hypot(t.x - p.x, t.z - p.z) > 60) Gm.removeEnt(t); evTrav = null; return; }
  if (!E.done && E.foes.every(f => f.dead || f.gone)) { t.ai.tgt = null; t.ai.alertT = 0; if (Math.hypot(t.x - p.x, t.z - p.z) < 16) { E.done = 1; E.life = 45; const n = 15 + Math.floor(Math.random() * 26); S.gold += n; t.yaw = Math.atan2(p.x - t.x, p.z - t.z);
      Gm.bark(t, pick(['They wanted my boots. My boots! Here. It is all I was hiding.', 'I had that under control. I did not. Take this.', 'Bless you. Tell nobody I screamed.'])); X.toast?.(`${n} coin`, 'loot'); X.sfx?.('coin'); t.home = { x: 0, z: 0, r: 30 }; } }
}
// a chest that was planted, not buried, says so the first time it is touched
const cont0 = X.container; X.container = ob => { if (ob?.bait && !ob.sprung) { ob.sprung = 1; const p = G.player; for (let i = 0; i < 2; i++) { const a = i * 3 + 1, m = Gm.spawnMob('risen', ob.x + Math.sin(a) * 2.4, ob.z + Math.cos(a) * 2.4, {}); m.ai.tgt = p; } X.sfx?.('alarm'); X.toast?.('It was not buried. It was planted.', 'warn'); return; } return cont0?.(ob); };
function tick(dt) {
  if (!G.player || G.menu || !G.cell) return; cool -= dt;
  for (let i = later.length - 1; i >= 0; i--) { const l = later[i]; l.t -= dt; if (l.t <= 0) { later.splice(i, 1); if (ok(l.e) && G.ents.includes(l.e)) Gm.bark(l.e, l.text); } }
  tC -= dt; if (tC <= 0) { tC = 8 + Math.random() * 10; chatter(); }
  tR -= dt; if (tR <= 0) { tR = 1.1; if (cool <= 0) react(); }
  tH -= dt; if (tH <= 0) { tH = 20; hunters(); }
  tE -= dt; if (tE <= 0) { tE = 100 + Math.random() * 60; roadEvent(); } travTick(dt); raceTick(dt); dogTick(dt); stickTick(dt); starTick(dt); fairTick(dt);
  tM -= dt; if (tM <= 0) { tM = .4; const p = G.player; if (p.ride && p.an.speed > 8 && G.cell.outdoor && S.world.flags.bunThrown !== dayOf()) { const m = G.ents.find(e => e.key === 'mabel' && !e.dead && !e.asleep && !e.hostilePC);      // Dapple did say
      if (m && Math.hypot(m.x - p.x, m.z - p.z) < 13) { S.world.flags.bunThrown = dayOf(); Gm.bark(m, pick(['Not through the market!', 'Walk him! WALK him!', 'That is a bun you owe me for!'])); Gm.dropItem('f_bun', 1, p.x + Math.sin(p.yaw) * 1.5, p.z + Math.cos(p.yaw) * 1.5, true); p.hurt = .7; X.toast?.('A bun bounces off your head. It is still good.', 'warn'); X.sfx?.('deny'); } } }
}
const tick0 = X.questTick; X.questTick = dt => { tick0?.(dt); tick(dt); };
// ---------- timed runs: Dapple's fast post on Thursday, Aldous's buoys in the Patience ----------
const COURSES = {
  post: { name: "Dapple's Fast Post", limit: 120, r: 5, by: 'ride', who: 'dapple', pts: () => [...POSTSTOPS.map(([x, z]) => ({ x, z })), { x: 41, z: 4 }],
    first: () => { R.addItem('a_postcap', 1); X.toast?.("Post-Rider's Cap", 'loot'); R.journal("I rode Dapple's fast post inside the hour: the coast road, the graveyard gate, the Four and home. She gave me her spare cap. It still smells of pony."); },
    done: ['Inside the hour! I knew he had it in him. You, I mean. Him, mostly.', 'Not bad. Thursday says he could have done it without you.', 'Faster than the post has ever been. Do not tell the Crown, they will want it every time.'] },
  buoys: { name: "Aldous's Buoys", limit: 100, r: 6, by: 'boat', who: 'aldous', pts: () => [...BUOYS.map(([x, z]) => ({ x, z })), { x: -14, z: 256 }],
    first: () => { R.addItem('p_mere', 2); X.toast?.('Mere-Breath ×2', 'loot'); R.journal("I sailed Aldous's buoys round Pearler's Rock inside the bell. He says the pearlers raced that course for the good spot. He says he never lost."); },
    done: ['She went round like she meant it.', 'Round the rock and back before the bell. The perch are still talking about it.', 'You sail like a pearler. That is a compliment, from me. From anyone else it is not.'] },
  walls: { name: 'Round the Walls', limit: 130, r: 6, by: 'foot', who: 'gilly', pts: () => [{ x: 0, z: -52 }, { x: 52, z: 0 }, { x: 0, z: 52 }, { x: -52, z: 0 }, { x: 0, z: 8 }],
    first: () => { R.addItem('a_runners', 1); X.toast?.("Gilly's Old Runners", 'loot'); R.journal("I ran round the walls of Halwick inside Gilly Barrow's time. She gave me her old running shoes. They are mostly holes, but they are fast holes."); },
    done: ['Round the walls and back! Oake cheered. Oake never cheers.', 'Not bad. For somebody with legs that long.', 'You ran it! Now do it again, faster.'] },
};
let run = null, beam = null, tR2 = 0;
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function beamAt(q) {
  const c = G.cells.vale; if (!beam) { beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 60, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide })); beam.frustumCulled = false; beam.renderOrder = 2; }
  if (!q || !c) { if (beam.parent) beam.parent.remove(beam); return; } if (beam.parent !== c.group) c.group.add(beam); beam.position.set(q.x, Math.max(c.hgt(q.x, q.z), c.water ?? -99) + 28, q.z);
}
function endRun(msg) { if (msg) X.toast?.(msg, 'warn'); run = null; beamAt(null); }
function finishRun() {
  const C = run.C, k = run.k, w = S.world.flags, t = Math.round(run.t * 10) / 10, best = w['best_' + k], first = !w['did_' + k]; endRun();
  if (first) { w['did_' + k] = 1; S.gold += 60; X.toast?.('60 coin', 'loot'); C.first(); } else { const n = best && t < best ? 25 : 10; S.gold += n; X.toast?.(`${n} coin`, 'loot'); }
  if (k === 'walls' && t < 110 && !w.beatGilly) { w.beatGilly = 1; S.gold += 20; X.toast?.("20 coin. You beat Gilly's one fifty.", 'loot'); }
  w['best_' + k] = Math.min(best || 1e9, t); X.sfx?.('coin'); X.toast?.(`${C.name}: home in ${fmt(t)}${best ? (t < best ? '. A new best.' : `. Your best is ${fmt(best)}.`) : '.'}`, 'quest');
  const e = G.ents.find(q => q.key === C.who && !q.dead && Math.hypot(q.x - G.player.x, q.z - G.player.z) < 30); if (e) Gm.bark(e, pick(C.done));
}
X.raceStart = k => { const C = COURSES[k]; if (!C || run) return false; run = { k, C, pts: C.pts(), i: 0, t: 0, armed: 120 }; X.toast?.(`${C.name}: ${C.by === 'ride' ? 'get on Thursday, and the clock starts.' : C.by === 'boat' ? 'push off, and the clock starts.' : 'run!'}`, 'quest'); return true; };
X.raceState = () => run;
X.wallsStart = () => { if (G.menu) close(); return X.raceStart('walls'); };
function raceTick(dt) {
  if (!run) return; const p = G.player, C = run.C;
  if (G.cell?.id !== 'vale' || p.dead) return endRun('Off the course. That run is over.');
  if (C.by === 'foot' && (p.ride || p.boat || p.glide)) return endRun('On foot, Gilly said. On foot.');
  const on = C.by === 'ride' ? !!p.ride : C.by === 'boat' ? !!p.boat : true;
  if (run.armed > 0) { run.armed -= dt; if (on) { run.armed = 0; run.t = 0; X.sfx?.('bell'); X.toast?.('Go!', 'quest'); } else { if (run.armed <= 0) endRun('You never set off. Ask again when you mean it.'); return; } }
  run.t += dt; const q = run.pts[run.i]; beamAt(q);
  if (on && Math.hypot(p.x - q.x, p.z - q.z) < C.r) { run.i++; X.sfx?.('pick'); V.burst(q.x, Math.max(G.cell.hgt(q.x, q.z), G.cell.water ?? -99) + 1.5, q.z, [1, .88, .5], 12, 4); if (run.i >= run.pts.length) return finishRun(); }
  const left = C.limit - run.t; if (left <= 0) return endRun(`Too slow. ${{ dapple: 'Dapple', aldous: 'Aldous', gilly: 'Gilly' }[C.who] || 'Somebody'} will have something to say about it.`);
  tR2 -= dt; if (tR2 <= 0) { tR2 = .25; const n = run.pts.length - 1; X.toast?.(`${C.name} · ${fmt(left)} · ${run.i >= n ? 'now home' : `${run.i} of ${n}`}`, '', 'race'); }
}
{ const m0 = X.questMarks; X.questMarks = () => { const out = m0 ? m0() : []; if (run && run.armed <= 0 && run.pts[run.i]) out.push(run.pts[run.i]); return out; }; }
// ---------- Muddle, Haskett's dog: fed on three days he comes with you, digs, barks, and bolts home when it goes badly ----------
let dog = null, tDig = 100, tBark = 0;
function spawnDog(x, z, wait) { const e = Gm.spawnMob('muddlef', x, z, {}); e.team = 'summon'; e.follower = true; e.dog = true; e.waitHere = !!wait; e.home = { x, z, r: 2 }; dog = e; return e; }
function bringDog() { const d = S.world.dog, p = G.player; dog = null; if (!d?.adopted || d.home || !p) return; if (d.wait) { if (d.wait.cell === G.cell.id) spawnDog(d.wait.x, d.wait.z, true); return; } const a = p.yaw + Math.PI; spawnDog(p.x + Math.sin(a) * 1.6, p.z + Math.cos(a) * 1.6, false); }
on('enter', bringDog);
on('time', () => { if (!dog || dog.gone) bringDog(); });
on('pat', e => {
  const d = S.world.dog = S.world.dog || { fed: 0 };
  if (e.dog) { e.waitHere = !e.waitHere; d.wait = e.waitHere ? { cell: G.cell.id, x: +e.x.toFixed(1), z: +e.z.toFixed(1) } : null; Gm.bark(e, e.waitHere ? '*Sits. Stays. Mostly.*' : '*Up, and at your heel.*'); return; }
  if (e.mk !== 'muddle') return;
  const take = (line) => { const x = e.x, z = e.z; S.world.dead.muddle = dayOf() + 1e6; d.home = false; d.wait = null; Gm.removeEnt(e); spawnDog(x, z, false); Gm.bark(dog, line); };
  if (d.adopted) return take('*Pleased to see you. Very pleased. Sits on your foot.*');
  const meat = ['f_roast', 'f_ham', 'f_meat'].find(id => R.itemCount(id)); if (!meat) return;
  if (d.lastFed === dayOf()) { Gm.bark(e, '*Has had his dinner. Would have another. Will not be getting one.*'); return; }
  R.removeItem(meat, 1); d.fed = (d.fed || 0) + 1; d.lastFed = dayOf();
  if (d.fed < 3) { Gm.bark(e, d.fed === 1 ? '*Eats it, carefully. Looks at you. Looks at the mill.*' : '*Eats it. Walks you as far as the road, and goes back to the wheel.*'); return; }
  d.adopted = true; take('*Gets up, shakes off the flour, and comes with you.*'); X.toast?.('Muddle has decided. He is coming with you.', 'quest'); R.journal("Haskett's dog Muddle has decided to come with me. Haskett, by the wheel, lifted a hand.");
});
X.dogBolt = e => { const d = S.world.dog; if (d) { d.home = true; d.wait = null; } S.world.dead.muddle = dayOf(); V.dust(e.x, e.y, e.z, 6); Gm.removeEnt(e); if (dog === e) dog = null; X.toast?.('Muddle yelps and bolts for home. He will be back at the mill tomorrow.', 'warn'); };
function dogDig() {
  const p = G.player; if (!dog || dog.gone) return null; V.dust(dog.x, dog.y, dog.z, 7); const r = Math.random(); let got = null;
  if (!S.world.flags.dogMarble && Math.random() < .35) { S.world.flags.dogMarble = 1; Gm.dropItem('x_lostmarble', 1, dog.x + .6, dog.z + .6, true); Gm.bark(dog, '*Digs up something round and shiny. Will not give it back. Gives it back.*'); return ['x_lostmarble', 1]; }
  if (r < .4) got = ['gold', 2 + Math.floor(Math.random() * 7)]; else if (r < .62) got = ['i_bonemeal', 1]; else if (r < .72) got = ['x_boot', 1]; else if (r < .8) got = ['gem_garnet', 1]; else if (r < .84) got = ['x_ring', 1];
  if (got) { Gm.dropItem(got[0], got[1], dog.x + .6, dog.z + .6, true); Gm.bark(dog, got[0] === 'x_boot' ? '*Brings you a boot. It is not yours. It is not his.*' : '*Digs. Digs harder. Has something.*'); }
  else Gm.bark(dog, '*Was sure there was something. There was not.*'); return got;
}
function dogTick(dt) {
  if (!dog || dog.gone || dog.dead) return; const p = G.player;
  if (G.cell.outdoor && !dog.waitHere && !G.threat && !dog.ai.tgt) { tDig -= dt; if (tDig <= 0) { tDig = 120 + Math.random() * 120; if (Math.hypot(dog.x - p.x, dog.z - p.z) < 14) dogDig(); } }
  tBark -= dt; if (tBark <= 0) { tBark = 1; const foe = G.ents.find(e => !e.dead && e !== dog && e.t === 'mob' && e.team !== 'summon' && (e.ai?.tgt === p || e.ai?.tgt === dog) && Math.hypot(e.x - dog.x, e.z - dog.z) < 30); if (foe) { tBark = 25; Gm.bark(dog, 'Woof!'); X.sfx?.('growl'); } }
}
// ---------- fetch: Muddle brings you a good stick now and then; throw it and he brings it back ----------
let stick = null, tStick = 150;
X.throwStick = () => {
  const p = G.player, c = G.cell; if (stick || !R.itemCount('x_stick')) return false; R.removeItem('x_stick', 1);
  const mesh = itemMesh('x_stick'), f = [Math.sin(p.yaw), Math.cos(p.yaw)]; c.group.add(mesh);
  stick = { x: p.x + f[0] * .6, y: p.y + 1.4, z: p.z + f[1] * .6, vx: f[0] * 11, vy: 6, vz: f[1] * 11, mesh, st: 'fly', spin: 0 };
  X.sfx?.('swing'); if (dog && !dog.gone && !dog.dead && !dog.waitHere && c.outdoor) dog.fetch = true; return true;
};
function stickTick(dt) {
  const p = G.player, c = G.cell;
  if (dog && !dog.gone && !dog.dead && c.outdoor && !dog.waitHere && !stick && !G.threat) { tStick -= dt; if (tStick <= 0) { tStick = 200 + Math.random() * 200;
    if (!R.itemCount('x_stick') && Math.hypot(dog.x - p.x, dog.z - p.z) < 10 && !S.world.drops.some(d => d.item === 'x_stick' && d.cell === c.id)) { Gm.dropItem('x_stick', 1, p.x + Math.sin(p.yaw) * 1.2, p.z + Math.cos(p.yaw) * 1.2, true); Gm.bark(dog, '*Drops a stick at your feet. Looks at the stick. Looks at you.*'); } } }
  if (!stick) return; const s = stick;
  if (s.st === 'fly') { s.vy -= 16 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.spin += dt * 14; s.mesh.position.set(s.x, s.y, s.z); s.mesh.rotation.set(s.spin, 0, s.spin * .4);
    const gy = c.hgt(s.x, s.z); if (s.y <= gy + .05) { s.y = gy + .02; s.mesh.position.y = s.y; s.mesh.rotation.set(0, s.spin, 0);
      if (c.water != null && gy < c.water - .3) { s.mesh.parent?.remove(s.mesh); stick = null; if (dog) dog.fetch = false; X.toast?.('The stick floats off. Muddle watches it go, with feeling.'); return; }
      s.st = 'ground'; if (!dog || dog.gone || dog.dead || !dog.fetch) { s.mesh.parent?.remove(s.mesh); stick = null; Gm.dropItem('x_stick', 1, s.x, s.z, true); X.toast?.('Nobody fetches it.'); } } }
}
X.fetchAI = (e, dt, spd) => {
  if (e !== dog || !stick) { e.fetch = false; return false; } const s = stick, p = G.player;
  if (s.st !== 'carried') { const d = Math.hypot(e.x - s.x, e.z - s.z); if (s.st === 'ground' && d < .9) { s.st = 'carried'; s.mesh.parent?.remove(s.mesh); Gm.bark(e, '*Has it.*'); } else moveToward(e, s.x, s.z, spd * 1.8, dt, .4); return true; }
  const d = Math.hypot(e.x - p.x, e.z - p.z); if (d > 1.7) { moveToward(e, p.x, p.z, spd * 1.5, dt, 1.2); return true; }
  stick = null; e.fetch = false; Gm.dropItem('x_stick', 1, e.x + (p.x - e.x) * .4, e.z + (p.z - e.z) * .4, true); const w = S.world.dog; if (w) w.fetches = (w.fetches || 0) + 1;
  Gm.bark(e, w?.fetches === 1 ? '*Drops it. Sits. Has never been so pleased with anything.*' : pick(['*Drops it. Sits. Again?*', '*Drops it on your foot. On purpose.*', '*Brings it back. Not all of it.*', '*Again. Again. Again.*']));
  if (w?.fetches === 10) R.journal('Muddle has brought the same stick back ten times now. He would do a hundred. I would not.'); return true;
};
on('enter', () => { if (stick) { stick.mesh.parent?.remove(stick.mesh); stick = null; R.addItem('x_stick', 1); } if (dog) dog.fetch = false; });
X.fetchTest = { stick: () => stick, offer: () => { tStick = 0; } };
// ---------- falling stars: now and then at night one comes down somewhere near, and lies glowing until dawn ----------
let meteor = null, tStar = 30;
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function starOut() { const s = S.world.star; if (!s) return; S.world.star = null; const i = S.world.drops.findIndex(d => d.id === s.id); if (i < 0) return; const d = S.world.drops[i]; S.world.drops.splice(i, 1);
  const c = G.cells.vale, o = c && c.objs.find(q => q.drop === d); if (o) { c.group.remove(o.mesh); c.objs.splice(c.objs.indexOf(o), 1); const k = (c.dropObs || []).indexOf(o); if (k >= 0) c.dropObs.splice(k, 1); } }
function starFall(x, z) {
  const p = G.player, c = G.cells.vale, a = Math.random() * 6.283; meteor = { x0: x + Math.sin(a) * 260, y0: 170, z0: z + Math.cos(a) * 260, x1: x, y1: c.hgt(x, z) + .3, z1: z, t: 0, dur: 2.4 };
  const dir = DIRS[Math.round(((Math.atan2(x - p.x, -(z - p.z)) + 6.283) % 6.283) / .7854) % 8]; X.toast?.(`A star comes down, somewhere ${dir} of you.`, 'quest');
}
function starTick(dt) {
  const p = G.player, c = G.cell, w = S.world, h = hourOf();
  if (w.star && h >= 6 && h < 20) starOut();      // at dawn it goes dark, and nobody can find it again
  if (w.star && c.outdoor && Math.random() < dt * 3 && Math.hypot(w.star.x - p.x, w.star.z - p.z) < 70) V.magic(w.star.x, c.hgt(w.star.x, w.star.z) + .5, w.star.z, [1, .92, .55], 1, .25);      // it glints
  if (meteor) { meteor.t += dt; const u = Math.min(1, meteor.t / meteor.dur), k = 1 - (1 - u) * (1 - u), m = meteor;
    if (c.outdoor) for (let i = 0; i < 2; i++) V.meteor(m.x0 + (m.x1 - m.x0) * k, m.y0 + (m.y1 - m.y0) * k, m.z0 + (m.z1 - m.z0) * k);
    if (u >= 1) { meteor = null; const d0 = S.world.drops.length; if (G.cell === G.cells.vale) { Gm.dropItem('x_star', 1, m.x1, m.z1, true); V.burst(m.x1, m.y1 + .5, m.z1, [1, .9, .5], 18, 5); X.sfx?.('land'); if (Math.hypot(m.x1 - p.x, m.z1 - p.z) < 60) G.shake = Math.max(G.shake || 0, .3); const d = S.world.drops[S.world.drops.length - 1]; if (S.world.drops.length > d0 && d.item === 'x_star') w.star = { id: d.id, x: m.x1, z: m.z1, day: dayOf() }; } }
    return; }
  if (!c.outdoor || env.night < .7 || w.star || G.threat) return; tStar -= dt; if (tStar > 0) return; tStar = 20; if (Math.random() > .03) return;
  for (let k = 0; k < 8; k++) { const a = Math.random() * 6.283, r = 50 + Math.random() * 60, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (Math.abs(x) > 385 || Math.abs(z) > 385 || Math.hypot(x, z) < 60 || c.hgt(x, z) < (c.water ?? -99) + .4) continue; starFall(x, z); return; }
}
{ const m0 = X.questMarks; X.questMarks = () => { const out = m0 ? m0() : []; const s = S.world.star; if (s && S.world.drops.some(d => d.id === s.id)) out.push({ x: s.x, z: s.z }); return out; }; }
// ---------- Fair Day: bunting in the square, and Gilly Barrow's greased piglet ----------
let pigRun = null, tFair = 0;
export const fairDay = () => dayOf() % 7 === 0;
X.pigStart = () => { if (pigRun) return false; if (G.menu) close(); const p = G.player, pig = Gm.spawnMob('greasepig', p.x + Math.sin(p.yaw) * 5, p.z + Math.cos(p.yaw) * 5, {}); pig.home = { x: 0, z: 2, r: 14 }; pig.ai.alertT = 2; pigRun = { pig, t: 60 }; X.sfx?.('bell'); X.toast?.('Go! Catch the piglet!', 'quest'); return true; };
X.pigState = () => pigRun;
function pigEnd(msg, cls) { const r = pigRun; pigRun = null; if (r && r.pig && !r.pig.gone) Gm.removeEnt(r.pig); if (msg) X.toast?.(msg, cls || ''); }
on('grab', e => {
  if (!pigRun || e !== pigRun.pig) return; const p = G.player; if (Math.hypot(e.x - p.x, e.z - p.z) > 1.9) { X.toast?.('Not close enough. He knows.', 'warn'); return; }
  const k = .3 + R.sk('athletics') * .006 + (p.sneak ? .2 : 0); R.gain('athletics', 3);
  if (Math.random() > k) { e.ai.alertT = 4; V.dust(e.x, e.y, e.z, 4); X.sfx?.('deny'); X.toast?.('He slips straight through your hands. Greased.', 'warn'); return; }
  const w = S.world.flags, first = !w.pigWon; w.pigWon = (w.pigWon || 0) + 1; pigEnd(); X.sfx?.('coin');
  if (first) { R.addItem('x_ribbon', 1); S.gold += 25; X.toast?.('Blue Ribbon, and 25 coin', 'loot'); R.journal('I caught the greased piglet at the Halwick fair. Gilly Barrow gave me a blue ribbon. Nobody has given me a ribbon before.'); } else { S.gold += 10; X.toast?.('10 coin', 'loot'); }
  const g = G.ents.find(q => q.key === 'gilly' && !q.dead); if (g) Gm.bark(g, pick(first ? ['Somebody caught him! Somebody actually caught him!', 'He will sulk for a week. Well done.'] : ['Again? He is starting to like you.', 'You are making him look bad.']));
});
function fairTick(dt) {
  tFair -= dt; if (tFair <= 0) { tFair = 2; const c = G.cells.vale, h = hourOf(); if (c?.fair) c.fair.visible = fairDay() && h >= 8 && h < 20; }
  if (!pigRun) return; const p = G.player; pigRun.t -= dt;
  if (G.cell?.id !== 'vale' || p.dead || !pigRun.pig || pigRun.pig.gone) return pigEnd();
  if (Math.hypot(pigRun.pig.x, pigRun.pig.z) > 40) { const pg = pigRun.pig; pg.x *= .9; pg.z *= .9; }      // he does not get past the town walls
  if (pigRun.t <= 0) return pigEnd('Time. Gilly catches him on the first try. Show-off.', 'warn');
  X.toast?.(`The greased piglet · ${Math.ceil(pigRun.t)}s`, '', 'pig');
}
X.lifeTest = { fair: fairDay, star: starFall, starOut, meteor: () => meteor, dog: () => dog, dig: dogDig, chatter, react, later, hunters, road: roadEvent, chest: () => evChest, drop: dropChest, trav: () => travEvent(G.player, G.cell), travState: () => evTrav };      // a handle for tests
