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
const spot = k => G.cells.vale?.spots[k] || (BUILDINGS[k] ? (BUILDINGS[k].door || { x: BUILDINGS[k].x, z: BUILDINGS[k].z }) : null);
const npcAt = k => { const n = NPCS[k]; if (!n) return null; try { const w = whereIs(n, hourOf()); if (w && w.cell === 'vale' && w.x != null) return { x: w.x, z: w.z }; if (w && w.cell && w.cell.startsWith('in_')) return spot(w.cell.slice(3)); } catch (e) { /* fall through */ } return n.work?.cell === 'vale' ? n.work : spot(n.home); };
const LEADS = [['turnips', () => spot('farmN')], ['jam', () => spot('temple') || { x: 13, z: -20 }], ['graves', () => spot('graveyard')]];
QD.first = { name: 'A Bad Night on the Kingsroad', mark: s => s === 20 ? npcAt('ilse') || spot('watch') : s === 30 ? { x: 6.8, z: -14 } : s === 40 ? npcAt('marta') || spot('inn') : s === 50 ? (() => { const p = G.player; let b = null, bd = 1e9; for (const [id, f] of LEADS) { if (st(id)) continue; const m = f(); if (!m) continue; const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd) { bd = d; b = m; } } return b; })() : null,
  stages: { 10: 'Break out of the cells under the old toll-house.', 20: () => flag('tutSkipped') ? 'Halwick is through the gate. Find Warden Ilse, Captain of the Watch: she likes to know who is in her town.' : 'Tell Warden Ilse in Halwick that Gilt raiders are holding people under the old toll-house.', 30: 'Read the Watch notice board in Halwick market. It is where paid work is posted.', 40: 'Ask Marta Vane at the Wrong Cat what is going on in the Vale. Innkeepers hear everything.', 50: 'Three people with trouble: the Hartleys at the farm north-east of town (turnips), Sister Maren at the temple (a delivery), and Wick, about the singing in the graveyard. Pick one.', 100: 'I know my way round Halwick. The rest is up to me.' } };
X.guideStart = (s, skipped) => { if (skipped) setFlag('tutSkipped', 1); if (st('first') < s) set('first', s); S.track = 'first'; };
topic('ilse', 'Raiders are holding people under the toll-house', () => st('first') === 20 && !flag('tutSkipped'), ['Under the toll-house. A mile from my gate. I have ridden past it twice a week for eleven years.', 'You broke out by yourself? Then you are either useful or lucky, and I can use either.', 'Take this. It is what the Watch pays for a raider camp found, and you found it the hard way.', 'If you want more of the same, the board in the market is where I post it. Read it.'], () => { pay(40); R.gain('speech', 4); set('first', 30); });
topic('ilse', 'I am new in Halwick', () => st('first') === 20 && !!flag('tutSkipped'), ['Then you will want to know three things. The passes are shut. The Law has four articles and I enforce all of them. And paid work goes on the board in the market.', 'Read the board. Stay out of the Ossuary. We will get along.'], () => set('first', 30));
topic('marta', 'What is going on round here?', () => st('first') === 40, ['Sit down, you look like you slept in a cellar. Three things, since you ask.', 'The Hartleys, north-east of town, lose a row of turnips every night and will pay to know what to.', 'Sister Maren at the temple wants a jar carried up to the hermit in the tower, and nobody else will go.', 'And Wick the lamplighter swears there is singing in the graveyard after dark. Wick swears a lot of things. This one I believe.', 'Pick one. Or read the board again. Or sit here and drink, which also pays, though not you.'], () => set('first', 50));
{ const b0 = X.board; X.board = o => { const r = b0?.(o); if (st('first') === 30) { set('first', 40); X.hint?.('board', 'Notice boards', 'Tap a notice to take it. Bounties pay on proof; the Watch-house pays out. Every town has a board, and they change.'); } return r; }; }
// ---------- what is tracked ----------
const short = t => { t = typeof t === 'function' ? t() : t || ''; const m = /^[^.!?:]*[.!?:]/.exec(t); t = (m ? m[0] : t).replace(/[.:]$/, ''); return t.length > 74 ? t.slice(0, 72) + '…' : t; };
const abroad = () => !!(G.cell?.far || G.cell?.makers);      // in another land, where a place in the Vale is no mark at all
function tasks() { const out = []; { const d = X.dirTask?.(); if (d) out.push(d); } for (const id in S.quests) { const d = QD[id], q = S.quests[id]; if (!d || !q.st || q.st >= 99) continue; out.push({ id, name: d.name, text: d.stages[q.st], mark: (d.mark && !(abroad() && !d.far && !id.startsWith('fq_')) ? d.mark(q.st) : null) || (abroad() ? null : X.autoMark?.(id)) || null }); } for (const j of X.jobTasks?.() || []) out.push(abroad() ? { ...j, mark: null } : j); return out; }
const nearBoard = () => { const c = G.cells.vale, p = G.player; if (!c) return null; let b = null, bd = 1e9; for (const o of c.objs) if (o.kind === 'board') { const d = Math.hypot(o.x - (c === G.cell ? p.x : S.pos?.out?.x ?? 0), o.z - (c === G.cell ? p.z : S.pos?.out?.z ?? 0)); if (d < bd) { bd = d; b = o; } } return b; };
// in a place that goes down: the next thing that opens the way on
function delveGoal(c) { const id = c.dvId, D = c.dv, ob = k => c.objs.find(o => o.id === k); if (S.world.tutStash && c.dvOf === 'toll' && D.gates[0]?.open) { const o = ob(id + '_kit'); if (o) return { text: 'Take your things back from the pegs', x: o.x, z: o.z }; }
  const g = D.gates.filter(g => !g.open).sort((a, b) => a.k - b.k)[0]; if (!g) { const o = c.objs.find(o => o.delve); return o ? { text: o.tut ? 'The way out is past the Gaoler' : 'The way down', x: o.x, z: o.z } : null; }
  const stt = (S.world.dv || {})[id] || { k: {}, b: {} };
  if (g.type === 'cell') return { text: 'Get the cell door open: pick it or force it', x: g.x, z: g.z };
  if (g.type === 'lever') { const o = ob(`${id}_lev${g.k}`); return { text: 'Pull the lever to raise the gate', x: (o || g).x, z: (o || g).z }; }
  if (g.type === 'key') { if (!stt.k[g.k]) { const o = ob(`${id}_key${g.k}`); return { text: 'Take the key from the plinth', x: (o || g).x, z: (o || g).z }; } return { text: 'Unlock the door', x: g.x, z: g.z }; }
  if (g.type === 'brazier') { const b = D.braz.find(b => b.rk === g.k && !stt.b[b.key]); return { text: 'Light every brazier', x: (b || g).x, z: (b || g).z }; }
  if (g.type === 'block') { const b = D.blocks.find(b => b.rk === g.k), pl = D.plates.find(q => q.rk === g.k); const near = b && pl && Math.hypot(G.player.x - b.x, G.player.z - b.z) < 3.4; return { text: 'Push the block onto the brass plate', x: (near ? pl : b || g).x, z: (near ? pl : b || g).z }; }
  return { text: 'Find the way on', x: g.x, z: g.z }; }
function goal() { const c = G.cell, p = G.player; if (!c || !p) return null;
  if (c.dv && c.dvId) { const g = delveGoal(c); if (g) return { ...g, here: true }; }
  if (S.track === 'none') return null; const T = tasks(); let t = T.find(t => t.id === S.track) || T.find(t => t.mark) || T[0];
  if (!t) { if (!flag('tutDone') && !st('first')) return null; const b = nearBoard(); return b ? { text: 'Nothing in hand. Notice boards have work', x: b.x, z: b.z, here: c.outdoor } : null; }
  const op = c.outdoor || abroad(); return { text: short(t.text) || t.name, x: t.mark?.x, z: t.mark?.z, here: op && !!t.mark, away: !op && !!t.mark, id: t.id }; }
// ---------- the line under the compass ----------
const css = document.createElement('style'); css.textContent = `#track{position:fixed;left:50%;top:calc(var(--st-top,10px) + 34px);transform:translateX(-50%);max-width:min(520px,80vw);display:flex;align-items:center;gap:7px;padding:3px 10px 3px 8px;border-radius:12px;background:rgba(20,30,36,.55);color:#fff;font-size:12.5px;font-weight:700;line-height:1.25;white-space:nowrap;z-index:6;cursor:pointer;transition:opacity .4s;text-shadow:0 1px 0 rgba(0,0,0,.4)}#track.hide{opacity:0;pointer-events:none}#track span{overflow:hidden;text-overflow:ellipsis}#track em{font-style:normal;color:#ffd45a;flex:none}#track i{flex:none;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:12px solid #ffd45a;transition:transform .15s}#track i.dot{border:0;width:9px;height:9px;border-radius:50%;background:#ffd45a}@media (max-width:700px){#track{top:calc(var(--st-top,10px) + 80px);font-size:11.5px;max-width:86vw}}`; document.head.appendChild(css);
let box = null, tU = 0, last = '', pil = null, pilCell = null;
function cycle() { const T = tasks(), ids = [...T.map(t => t.id), 'none'], i = ids.indexOf(S.track); S.track = ids[(i + 1) % ids.length]; const t = T.find(t => t.id === S.track); X.toast?.(t ? `Following: ${t.name}. ${typeof t.text === 'function' ? t.text() : t.text || ''}` : 'Following nothing. Tap the compass line again to pick a task.', 'quest'); X.sfx?.('ui'); tU = 0; }
function marker(c, g) { if (pilCell !== c) { pil = null; pilCell = c; } if (!g || !g.here || g.x == null) { if (pil) pil.visible = false; return; }
  if (!pil) { const b = new GB(); if (c.outdoor || abroad()) { b.cyl(.35, .55, 70, 6, { p: [0, 35, 0], col: 0xffd45a, glow: 2, open: true }); b.torus(1.4, .1, 4, 14, { p: [0, .25, 0], r: [Math.PI / 2, 0, 0], col: 0xffd45a, glow: 2 }); } else b.ico(.28, 0, { p: [0, 0, 0], s: [.8, 1.5, .8], col: 0xffd45a, glow: 2 }); pil = b.mesh(c.outdoor ? M.world : M.worldIn); pil.frustumCulled = false; c.group.add(pil); }
  const p = G.player, d = Math.hypot(g.x - p.x, g.z - p.z); const op = c.outdoor || abroad(); pil.visible = d > (op ? 7 : 1.2); pil.position.set(g.x, op ? c.hgt(g.x, g.z) : 2.7 + Math.sin(performance.now() / 400) * .15, g.z); if (!op) pil.rotation.y += .05; }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const p = G.player, c = G.cell; if (!p || !c || !S.world) return;
  if (!box) { box = document.createElement('div'); box.id = 'track'; box.className = 'hide'; box.innerHTML = '<i></i><span></span><em></em>'; box.addEventListener('click', cycle); (document.getElementById('hud') || document.body).appendChild(box); }
  const g = goal(); marker(c, g); if ((tU -= dt) > 0 && g) { if (g.here && g.x != null) { const rel = angDiff(-G.camYaw, Math.atan2(g.x - p.x, -(g.z - p.z))); box.firstChild.style.transform = `rotate(${rel.toFixed(2)}rad)`; } return; } tU = .3;
  if (!g || G.menu || G.cut || (G.lockOn && !G.lockOn.dead)) { box.classList.add('hide'); return; } box.classList.remove('hide');
  const d = g.here && g.x != null ? Math.hypot(g.x - p.x, g.z - p.z) : null, key = g.text + '|' + (g.away ? 'a' : ''); if (key !== last) { last = key; box.children[1].textContent = g.text; }
  box.firstChild.className = d == null ? 'dot' : ''; box.children[2].textContent = g.away ? 'outside' : d == null ? '' : d < 6 ? 'here' : d < 1000 ? `${Math.round(d / 5) * 5} m` : `${(d / 1000).toFixed(1)} km`; }; }
// the first task ends when any of the three leads is taken up
on('enter', () => { if (st('first') === 50 && LEADS.some(([id]) => st(id) > 0)) set('first', 100); });
{ let tL = 0; const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tL -= dt) > 0) return; tL = 2; if (S.world && st('first') === 50 && LEADS.some(([id]) => st(id) > 0)) set('first', 100); if (S.world && st('first') === 10 && flag('tutDone')) set('first', 20); }; }
X.follow = id => { S.track = S.track === id ? 'none' : id; tU = 0; X.sfx?.('ui'); };
X.tracked = () => { if (!S.world || S.track === 'none') return null; const T = tasks(), t = T.find(t => t.id === S.track) || T.find(t => t.mark) || T[0]; return t ? { id: t.id, name: t.name, x: t.mark?.x, z: t.mark?.z } : null; };
X.guideTest = { goal, tasks, cycle, delveGoal, npcAt };
