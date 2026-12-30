// Wayfarer: what to do and where to go (Build 7.6).
//   the line: under the compass, one line says what you are doing now, how far it is, and an arrow says which way.
//     Tap it to follow a different task, or none. In a dungeon it names the next thing that opens the way on.
//   the pillar: a gold pillar of light stands on the spot you are heading for; indoors, a gold diamond hangs over it.
//   the first task: breaking out of the cells leads to the Warden, the Warden to the notice board, the board to the
//     inn, and the inn to three named people with trouble. After that the line follows whatever you have taken on,
//     and with nothing in hand it points at the nearest notice board.
import { G, S, X, on, angDiff, hourOf } from './core.js';
import * as R from './rules.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { Q } from './quests.js';
import { NPCS, whereIs } from './people.js';
import { BUILDINGS } from './places.js';
const { topic, st, set, flag, setFlag, pay, QD } = Q;
const spot = k => BUILDINGS[k]?.door || G.cells.vale?.spots?.[k] || (BUILDINGS[k] ? { x: BUILDINGS[k].x, z: BUILDINGS[k].z } : null);
const npcAt = k => { const n = NPCS[k]; if (!n) return null; try { const w = whereIs(n, hourOf()); if (w && w.cell === 'vale' && w.x != null) return { x: w.x, z: w.z }; if (w && w.cell && w.cell.startsWith('in_')) return spot(w.cell.slice(3)); } catch (e) { /* fall through */ } return n.work?.cell === 'vale' ? n.work : spot(n.home); };
const LEADS = [['turnips', () => spot('farmN'), 'hartley'], ['jam', () => spot('temple') || { x: 13, z: -20 }, 'maren'], ['graves', () => spot('graveyard'), 'wick']];
function firstContact() {
  switch (st('first')) {
    case 20: return Q.speakTo('ilse');
    case 40: return Q.speakTo('marta');
    case 50: return Q.speakTo(...LEADS.filter(([id]) => !st(id)).map(([, , who]) => who));
  }
}
function nextLead() {
  // Interior coordinates are room-relative. Measure from the doorway on the Vale map.
  const room = G.cell?.id || '';
  const p = room.startsWith('in_') && BUILDINGS[room.slice(3)]?.door || G.player;
  if (!p) return null;
  let nearest = null, best = Infinity;
  for (const [id, mark] of LEADS) {
    if (st(id)) continue;
    const m = mark();
    if (!m) continue;
    const d = Math.hypot(m.x - p.x, m.z - p.z);
    if (d < best) { best = d; nearest = m; }
  }
  return nearest;
}
QD.first = { localGoal: firstContact, name: 'A Bad Night on the Kingsroad', mark: s => s === 20 ? npcAt('ilse') || spot('watch') : s === 30 ? { x: 6.8, z: -14 } : s === 40 ? npcAt('marta') || spot('inn') : s === 50 ? nextLead() : null,
  stages: { 10: 'Break out of the cells under the old toll-house.', 20: () => flag('tutSkipped') ? 'Halwick is through the gate. Find Warden Ilse, Captain of the Watch: she likes to know who is in her town.' : 'Tell Warden Ilse in Halwick that Gilt raiders are holding people under the old toll-house.', 30: 'Read the Watch notice board in Halwick market. It is where paid work is posted.', 40: 'Ask Marta Vane at the Wrong Cat what is going on in the Vale. Innkeepers hear everything.', 50: 'There are three people who need somebody: the Hartleys, at the farm north-east of the town, about their turnips; Sister Maren, at the temple, who has something to be carried; and Wick, about the singing in the graveyard. Choose one of them.', 100: 'I know my way round Halwick. The rest is up to me.' } };
X.guideStart = (s, skipped) => { if (skipped) setFlag('tutSkipped', 1); if (st('first') < s) set('first', s); S.track = 'first'; };
topic('ilse', 'Raiders are holding people under the toll-house', () => st('first') === 20 && !flag('tutSkipped'), () => ['Under the toll-house? That is a mile from my gate. I have ridden past it twice a week for eleven years. I used to say good morning to the man at the door.', flag('tutRescued') ? 'Maren said they brought you in half dead. Sit down. I’ll have somebody up there before you’ve finished telling me.' : 'You got out by yourself. Sit down. No, do sit down, your hands are shaking. I ought to have found you. It ought not to have been you who came and found me.', 'This is yours. We pay it to anybody who finds one of their camps. I know that you did not go looking for it.', 'If you want some work then there is a board, in the market. I put the notices up myself. You can read it when you have slept.'], () => { if (st('first') !== 20 || flag('tutSkipped')) return; pay(40); R.gain('speech', 4); set('first', 30); });
topic('ilse', 'I am new in Halwick', () => st('first') === 20 && !!flag('tutSkipped'), ['Then there are three things that you will want to know. The passes are shut. There is the Law, which has four articles, and I hold people to all of them. And if you need money then there is a board in the market, with work on it.', 'Please do not go near the Ossuary. I have lost two people up there. You can find out everything else by asking. They are good people here, and they like to be asked.'], () => set('first', 30));
topic('marta', 'What is going on round here?', () => st('first') === 40, ['Sit down. You look as if you had slept in a cellar. ...You had? Then have some of this. I am not going to charge you for it. I know of three people who need somebody.', 'The Hartleys have a farm, north-east of the town. Something takes a row of their turnips, every night. She sits up with a lamp now, and she is not well.', 'Sister Maren, at the temple, has a jar that has to go up to the old man in the tower. Nobody else will take it, because he is rude to everybody. I think that he would mind very much if it did not come.', 'And there is Wick, who digs the graves. He says that he can hear singing up there, when it is dark. People laugh at him. I went up there with him, one night, and I have not laughed since.', 'You could go to any of them. Or you can stay here for a bit, and get warm. They will still be there in the morning.'], () => set('first', 50));
{ const b0 = X.board; X.board = o => { const r = b0?.(o); if (st('first') === 30) { set('first', 40); X.hint?.('board', 'Notice boards', 'Tap a notice to take it. Bounties pay on proof; the Watch-house pays out. Every town has a board, and they change.'); } return r; }; }
// ---------- what is tracked ----------
const short = t => { t = typeof t === 'function' ? t() : t || ''; const m = /^[^.!?:]*[.!?:]/.exec(t); t = (m ? m[0] : t).replace(/[.:]$/, ''); return t.length > 74 ? t.slice(0, 72) + '…' : t; };
const abroad = () => !!(G.cell?.far || G.cell?.makers);      // in another land, where a place in the Vale is no mark at all
function tasks() { const out = [];
  const orders = X.envoyTask?.();
  if (orders) out.push(orders);
  { const d = X.dirTask?.(); if (d) out.push(d); } for (const id in S.quests) { const d = QD[id], q = S.quests[id]; if (!d || !q.st || q.st >= 99) continue; out.push({ id, name: d.name, text: d.stages[q.st], mark: (d.mark && !(abroad() && !d.far && !id.startsWith('fq_')) ? d.mark(q.st) : null) || (abroad() ? null : X.autoMark?.(id)) || null }); } for (const j of X.jobTasks?.() || []) out.push(abroad() ? { ...j, mark: null } : j); return out; }
const nearBoard = () => { const c = G.cells.vale, p = G.player; if (!c) return null; let b = null, bd = 1e9; for (const o of c.objs) if (o.kind === 'board') { const d = Math.hypot(o.x - (c === G.cell ? p.x : S.pos?.out?.x ?? 0), o.z - (c === G.cell ? p.z : S.pos?.out?.z ?? 0)); if (d < bd) { bd = d; b = o; } } return b; };
// The tracked objective stays on the real lock or creature. When the direct
// bearing hits rock, aim the compass at the next bend instead. Never include a
// hidden room or closed return passage. Recalculate only on tile or gate changes.
function bearing(c, p, target) {
  const q = c.grid, t = c.dv;
  if (!t?.discovery || !q || !target?.here || target.x == null || c.dvOf === 'toll') return target;
  const n = q.cols, tile = (x, z) => Math.round((x - 2) / 4 + n / 2) + n * Math.round((z - 2) / 4 + q.rows / 2);
  const start = tile(p.x, p.z), end = tile(target.x, target.z);
  if (start === end || !c.col.blocksBlow(p, target)) return target;
  const last = t.bearing;
  if (last?.start === start && last.end === end && last.rev === t.revision) return last.point || target;
  const memo = t.bearing = { start, end, rev: t.revision };
  const closed = new Set(t.gates.filter(g => !g.open).map(g => tile(g.x, g.z)));
  const dist = new Int32Array(n * q.rows).fill(-1), queue = [end];
  dist[end] = 0;
  for (let h = 0; h < queue.length && dist[start] < 0; h++) {
    const i = queue[h];
    for (const j of [i + 1, i - 1, i + n, i - n]) {
      if (dist[j] !== -1 || closed.has(j) || q.at(j % n, Math.floor(j / n)) === '#') continue;
      dist[j] = dist[i] + 1; queue.push(j);
    }
  }
  if (dist[start] < 2) return target;
  const step = [1, -1, n, -n].find(s => dist[start + s] === dist[start] - 1);
  if (!step) return target;
  let turn = start + step;
  while (dist[turn] > 1 && dist[turn + step] === dist[turn] - 1) turn += step;
  const x = q.px(turn % n), z = q.pz(Math.floor(turn / n));
  return memo.point = { x, z, distance: dist[turn] * 4 + Math.hypot(x - p.x, z - p.z) };
}
// in a place that goes down: the next thing that opens the way on
function delveGoal(c) { const id = c.dvId, D = c.dv, ob = k => c.objs.find(o => o.id === k); if (S.world.tutStash && c.dvOf === 'toll' && D.gates[0]?.open) { const o = ob(id + '_kit'); if (o) return { text: 'Take your things back from the pegs', x: o.x, z: o.z }; }
  const g = D.gates.filter(g => !g.optional && !g.open).sort((a, b) => a.k - b.k)[0]; if (!g) {
    const o = c.objs.find(o => o.delve);
    if (!o) return null;
    const boss = o.deep && G.ents.find(e => e.mini && !e.dead && !e.yielded);
    if (boss) return { text: `Get past ${boss.name.replace(/^The /, 'the ')}`, x: boss.x, z: boss.z };
    return { text: o.tut ? 'Leave the toll-house' : 'The way down', x: o.x, z: o.z };
  }
  const stt = (S.world.dv || {})[id] || { k: {}, b: {} };
  if (g.type === 'cell') return { text: 'Get the cell door open: pick it or force it', x: g.x, z: g.z };
  if (g.type === 'lever') { const o = ob(`${id}_lev${g.k}`); return { text: 'Pull the lever to raise the gate', x: (o || g).x, z: (o || g).z }; }
  if (g.type === 'key') { if (!stt.k[g.k]) { const o = ob(`${id}_key${g.k}`); return { text: 'Take the key from the plinth', x: (o || g).x, z: (o || g).z }; } return { text: 'Unlock the door', x: g.x, z: g.z }; }
  if (g.type === 'brazier') { const b = D.braz.find(b => b.rk === g.k && !stt.b[b.key]); const left = D.braz.filter(b => b.rk === g.k && !stt.b[b.key]).length; return { text: left === 1 ? 'Light the last brazier' : 'Light the remaining braziers (' + left + ')', x: (b || g).x, z: (b || g).z }; }
  if (g.type === 'block') { const b = D.blocks.find(b => b.rk === g.k), pl = D.plates.find(q => q.rk === g.k); const near = b && pl && Math.hypot(G.player.x - b.x, G.player.z - b.z) < 3.4; return { text: 'Push the block onto the brass plate', x: (near ? pl : b || g).x, z: (near ? pl : b || g).z }; }
  return { text: 'Find the way on', x: g.x, z: g.z }; }
function goal() { const c = G.cell, p = G.player; if (!c || !p || S.track === 'none') return null;
  if (c.dv && c.dvId) { const g = delveGoal(c); if (g) return { ...g, here: true }; }
  const T = tasks(); let t = T.find(t => t.id === S.track) || T.find(t => t.mark) || T[0];
  if (!t) { if (!flag('tutDone') && !st('first')) return null; const b = nearBoard(); return b ? { text: 'Nothing in hand. Notice boards have work', x: b.x, z: b.z, here: c.outdoor } : null; }
  // An indoor objective belongs to this room. The world map keeps the entrance.
  const local = !c.outdoor && (t.localGoal?.() || QD[t.id]?.localGoal?.(c, p));
  if (local) return { ...local, here: true, id: t.id };
  const op = c.outdoor || abroad(); return { text: short(t.text) || t.name, x: t.mark?.x, z: t.mark?.z, here: op && !!t.mark, away: !op && !!t.mark, id: t.id }; }
// ---------- the line under the compass ----------
const css = document.createElement('style'); css.textContent = `#track{position:fixed;left:50%;top:calc(var(--st-top,10px) + 34px);transform:translateX(-50%);max-width:min(520px,80vw);display:flex;align-items:center;gap:7px;padding:3px 10px 3px 8px;border-radius:12px;background:rgba(20,30,36,.55);color:#fff;font-size:12.5px;font-weight:700;line-height:1.25;white-space:nowrap;z-index:6;cursor:pointer;transition:opacity .4s;text-shadow:0 1px 0 rgba(0,0,0,.4)}#track.hide{opacity:0;pointer-events:none}#track span{overflow:hidden;text-overflow:ellipsis}#track em{font-style:normal;color:#ffd45a;flex:none}#track i{flex:none;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:12px solid #ffd45a;transition:transform .15s}#track i.dot{border:0;width:9px;height:9px;border-radius:50%;background:#ffd45a}@media (max-width:700px){#track{top:calc(var(--st-top,10px) + 80px);font-size:11.5px;max-width:86vw}}`; document.head.appendChild(css);
let box = null, tU = 0, last = '', pil = null, pilCell = null;
function cycle() { const T = tasks(), ids = [...T.map(t => t.id), 'none'], i = ids.indexOf(S.track); S.track = ids[(i + 1) % ids.length]; const t = T.find(t => t.id === S.track); X.toast?.(t ? `Following: ${t.name}. ${typeof t.text === 'function' ? t.text() : t.text || ''}` : 'Following nothing. Tap the compass line again to pick a task.', 'quest'); X.sfx?.('ui'); tU = 0; }
function marker(c, g) {
  if (pilCell !== c) {
    // The outdoor scene stays resident. Retire only our beacon geometry,
    // never its shared world material, before drawing in the next cell.
    if (pil) { pilCell.group.remove(pil); pil.geometry.dispose(); }
    pil = null; pilCell = c; tU = 0;
  }
  if (!g || !g.here || g.x == null) { if (pil) pil.visible = false; return; }
  if (!pil) { const b = new GB(); if (c.outdoor || abroad()) { b.cyl(.35, .55, 70, 6, { p: [0, 35, 0], col: 0xffd45a, glow: 2, open: true }); b.torus(1.4, .1, 4, 14, { p: [0, .25, 0], r: [Math.PI / 2, 0, 0], col: 0xffd45a, glow: 2 }); } else b.ico(.28, 0, { p: [0, 0, 0], s: [.8, 1.5, .8], col: 0xffd45a, glow: 2 }); pil = b.mesh(c.outdoor ? M.world : M.worldIn); pil.frustumCulled = false; c.group.add(pil); }
  const p = G.player, d = Math.hypot(g.x - p.x, g.z - p.z); const op = c.outdoor || abroad(); pil.visible = d > (op ? 7 : 1.2); pil.position.set(g.x, op ? c.hgt(g.x, g.z) : 2.7 + Math.sin(performance.now() / 400) * .15, g.z); if (!op) pil.rotation.y += .05; }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const p = G.player, c = G.cell; if (!p || !c || !S.world) return;
  if (!box) { box = document.createElement('div'); box.id = 'track'; box.className = 'hide'; box.innerHTML = '<i></i><span></span><em></em>'; box.addEventListener('click', cycle); (document.getElementById('hud') || document.body).appendChild(box); }
  const g = goal(), direction = bearing(c, p, g); marker(c, g); if ((tU -= dt) > 0 && g) { if (g.here && g.x != null) { const rel = angDiff(-G.camYaw, Math.atan2(direction.x - p.x, -(direction.z - p.z))); box.firstChild.style.transform = `rotate(${rel.toFixed(2)}rad)`; } return; } tU = .3;
  if (!g || G.menu || G.cut || (G.lockOn && !G.lockOn.dead)) { box.classList.add('hide'); return; } box.classList.remove('hide');
  const d = g.here && g.x != null ? direction.distance ?? Math.hypot(g.x - p.x, g.z - p.z) : null, key = g.text + '|' + (g.away ? 'a' : ''); if (key !== last) { last = key; box.children[1].textContent = g.text; }
  box.firstChild.className = d == null ? 'dot' : ''; box.children[2].textContent = g.away ? 'outside' : d == null ? '' : d < 6 ? 'here' : d < 1000 ? `${Math.round(d / 5) * 5} m` : `${(d / 1000).toFixed(1)} km`; }; }
// the first task ends when any of the three leads is taken up
on('enter', () => { if (st('first') === 50 && LEADS.some(([id]) => st(id) > 0)) set('first', 100); });
{ let tL = 0; const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tL -= dt) > 0) return; tL = 2; if (S.world && st('first') === 50 && LEADS.some(([id]) => st(id) > 0)) set('first', 100); if (S.world && st('first') === 10 && flag('tutDone')) set('first', 20); }; }
X.follow = id => { S.track = S.track === id ? 'none' : id; tU = 0; X.sfx?.('ui'); };
X.tracked = () => { if (!S.world || S.track === 'none') return null; const T = tasks(), t = T.find(t => t.id === S.track) || T.find(t => t.mark) || T[0]; return t ? { id: t.id, name: t.name, x: t.mark?.x, z: t.mark?.z } : null; };
X.guideTest = { goal, tasks, cycle, delveGoal, bearing, npcAt };
