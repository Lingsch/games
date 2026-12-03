// Scenery: gives the game the art layer's houses, walls, towers and trees through its scenery hook (Build 18j).
// The game asks SCENERY[name](zone, ...what it would have built) for a geometry before building its own; every shape
// here is in the style of the zone's area. Switching the art off, or Graphics: Low, hands the game's own shapes back.
// The zone is rebuilt where the hero stands when that changes (not in a dungeon or a fight: then it shows from the next zone).
import { STYLES, styleOf } from './models/propkit.js';
import { house, wall, tower, treeOf } from './models/scenery.js';
import { homeFor } from './models/homesfar.js';
import { TOWN, ruinWall, pillar, DUNGEON } from './models/townbits.js';
import { keep, gate, gateDoor, citadel, BUILDING, chapel, mill, hermitTower, dock, palm, cactus, rock, PIECE, palisade, watch } from './models/landmarks.js';
import { setStyle, bake, THREE } from './models/people.js';
export function initScenery(G) {
  if (G.game !== 'mmo') return { setOn() { } };
  const st = z => STYLES[styleOf(z)]; let n = 0, last = 0, on = false, timer = 0; const hn = {}; G.sceneryCalls = {};
  // scenery does not move: every point is part 0, whatever the model's flickering bits were tagged
  const geo = (name, fig) => { setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: .3 }); const g = bake(fig, 1); g.attributes.part.array.fill(0); soften(g); G.sceneryCalls[name] = (G.sceneryCalls[name] || 0) + 1; return g; };
  // a big glowing face (a lantern's pane, a pearl, a lit doorway) would bloom into a white blob in a dark land: big faces are
  // lit from within but not blinding, small ones (windows, lamps, crystals) keep their full glow
  const soften = g => { const p = g.attributes.position.array, gl = g.attributes.glow && g.attributes.glow.array; if (!gl || g.index) return;
    for (let i = 0; i < gl.length; i += 3) { if (!gl[i]) continue; const o = i * 3, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const area = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) / 2; if (area > .22) gl[i] = gl[i + 1] = gl[i + 2] = area > .8 ? .4 : .62; } };
  const live = () => on && G.quality() !== 'low';
  const far = (zone, size, name) => { if (!live()) return null; const f = homeFor(st(zone), size, hn[size] = (hn[size] || 0) + 1); return f ? geo(name, f) : null; };
  const little = (zone, k, name) => { if (!live()) return null; const g = new THREE.Group(), h = house(st(zone), hn.l = (hn.l || 0) + 1, {}); h.scale.setScalar(k); g.add(h); return geo(name, g); };
  const one = (name, f) => live() ? geo(name, f()) : null;
  const HOOKS = {
    // the game builds a town's houses one after another: each takes the next of the area's twelve shapes
    townhouse: (zone, o) => { if (!live()) return null; const t = performance.now(); if (t - last > 500) n = 0; last = t; return geo('townhouse', house(st(zone), n++, o || {})); },
    // the later lands' towns are tents, huts and halls: every land has its own (the far lands strange ones, the near lands their houses or a tent): each takes the next of that size
    'geo:tent': zone => far(zone, 'small', 'tent'), 'geo:hut': zone => far(zone, 'mid', 'hut'), 'geo:hall': zone => far(zone, 'big', 'hall'),
    'geo:cavehouse': zone => far(zone, 'cave', 'cavehouse'), 'geo:icehut': zone => far(zone, 'ice', 'icehut'), 'geo:giantyurt': zone => far(zone, 'giant', 'giantyurt'), 'geo:stall': zone => far(zone, 'stall', 'stall'),
    // the coast's fisher huts and the little houses of ports and forts: the area's houses, small
    hut: zone => little(zone, .6, 'hut'), house: (zone, f, s = 1) => f === 'human' ? little(zone, .5 * s, 'house') : null,
    wall: (zone, f, len) => live() ? geo('wall', f === 'human' ? wall(st(zone), f, len) : palisade(st(zone), len, f)) : null,
    tower: (zone, f) => live() ? geo('tower', f === 'human' ? tower(st(zone), f) : watch(st(zone), f)) : null,
    // landmarks, each to its own design
    keep: (zone, f) => one('keep', () => keep(st(zone), f)), gate: (zone, f, len) => one('gate', () => gate(st(zone), f, len)), door: (zone, len) => one('door', () => gateDoor(st(zone), len)),
    citadel: (zone, R, style) => one('citadel', () => citadel(st(zone), R, style)), chapel: zone => one('chapel', () => chapel(st(zone))), mill: zone => one('mill', () => mill(st(zone))), hermittower: zone => one('hermittower', () => hermitTower(st(zone))),
    dock: (zone, len) => one('dock', () => dock(st(zone), len)), palm: zone => one('palm', () => palm(st(zone))), cactus: zone => one('cactus', () => cactus(st(zone))), rock: (zone, c1, c2, v) => one('rock', () => rock(st(zone), c1, c2, v | 0)),
    pine: (zone, snow, v) => live() ? geo('pine', treeOf(st(zone), 0, v | 0)) : null, oak: (zone, v) => live() ? geo('oak', treeOf(st(zone), 1, v | 0)) : null, dead: (zone, v) => live() ? geo('dead', treeOf(st(zone), 2, v | 0)) : null,
  };
  for (const k in BUILDING) HOOKS['building:' + k] = zone => one('building:' + k, () => BUILDING[k](st(zone)));
  for (const k in PIECE) HOOKS['geo:' + k] = (zone, arg) => one(k, () => PIECE[k](st(zone), arg));
  for (const k in TOWN) HOOKS['town:' + k] = (zone, arg) => one('town:' + k, () => TOWN[k](st(zone), arg));
  for (const k in DUNGEON) HOOKS['dungeon:' + k] = zone => one('dungeon:' + k, () => DUNGEON[k](st(zone)));
  HOOKS.ruinwall = HOOKS['dungeon:wall'] = (zone, len, h) => one('ruinwall', () => ruinWall(st(zone), len, h)); HOOKS.pillar = (zone, h) => one('pillar', () => pillar(st(zone), h));
  // ---- the ground (Build 18l): each land's own surface drawn over the game's colours, which are kept (roads, shores and
  // fields are the game's), broken up into patches so no stretch is one flat colour; dungeon floors are laid in flagstones
  const GROUND = { vale: 'grass', weald: 'grass', marsh: 'marsh', ash: 'rock', coast: 'sand', grave: 'rock', north: 'snow', crown: 'grass', deep: 'dust', sky: 'grass', void: 'dust', lamp: 'rock', dusk: 'sand', moon: 'dust', ember: 'rock', night: 'grass', market: 'rock', steppe: 'grass', brass: 'rock' };
  const texs = {}, rnd = seed => { let a = seed >>> 0; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); };
  function tex(kind) { if (texs[kind]) return texs[kind]; const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), r = rnd(kind.length * 977 + kind.charCodeAt(0)), T = G.THREE;
    const wrap = f => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { c.save(); c.translate(dx, dy); f(); c.restore(); } }, g = v => { const k = Math.round(v * 255); return 'rgb(' + k + ',' + k + ',' + k + ')'; };
    c.fillStyle = g(.86); c.fillRect(0, 0, N, N);
    if (kind === 'grass') for (let i = 0; i < 900; i++) { const x = r() * N, y = r() * N, l = 4 + r() * 9, a = -1.57 + (r() - .5) * .9, v = r() < .5 ? .66 + r() * .12 : .94 + r() * .06; wrap(() => { c.strokeStyle = g(v); c.lineWidth = 1.2 + r() * .8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); }
    else if (kind === 'sand') { for (let i = 0; i < 26; i++) { const y = i * N / 26, v = i % 2 ? .78 : .95; c.strokeStyle = g(v); c.lineWidth = 2.2; c.beginPath(); for (let x = 0; x <= N; x += 8) c.lineTo(x, y + Math.sin(x / N * Math.PI * 4 + i) * 3); c.stroke(); } for (let i = 0; i < 500; i++) { c.fillStyle = g(r() < .5 ? .7 : .98); c.fillRect(r() * N, r() * N, 1.5, 1.5); } }
    else if (kind === 'snow') for (let i = 0; i < 90; i++) { const x = r() * N, y = r() * N, s = 8 + r() * 22, v = r() < .4 ? .78 : .97; wrap(() => { c.fillStyle = g(v); c.globalAlpha = .5; c.beginPath(); c.ellipse(x, y, s, s * .5, r() * 3, 0, 7); c.fill(); c.globalAlpha = 1; }); }
    else if (kind === 'marsh') { for (let i = 0; i < 60; i++) { const x = r() * N, y = r() * N, s = 6 + r() * 20; wrap(() => { c.fillStyle = g(.62 + r() * .1); c.globalAlpha = .6; c.beginPath(); c.ellipse(x, y, s, s * .6, r() * 3, 0, 7); c.fill(); c.globalAlpha = 1; }); } for (let i = 0; i < 400; i++) { c.fillStyle = g(r() < .5 ? .6 : .96); c.fillRect(r() * N, r() * N, 1.5, 4); } }
    else if (kind === 'dust') { for (let i = 0; i < 40; i++) { const x = r() * N, y = r() * N, s = 4 + r() * 14; wrap(() => { c.strokeStyle = g(.66); c.lineWidth = 2; c.beginPath(); c.arc(x, y, s, 0, 7); c.stroke(); c.strokeStyle = g(.97); c.lineWidth = 1.2; c.beginPath(); c.arc(x + 1.5, y + 1.5, s, .6, 2.6); c.stroke(); }); } for (let i = 0; i < 600; i++) { c.fillStyle = g(r() < .5 ? .7 : .97); c.fillRect(r() * N, r() * N, 1.6, 1.6); } }
    else if (kind === 'flag') { const n = 4, w = N / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * w + (j % 2 ? w / 2 : 0), y = j * w; wrap(() => { c.fillStyle = g(.74 + r() * .2); c.fillRect(x + 2, y + 2, w - 4, w - 4); c.strokeStyle = g(.5); c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, w - 3, w - 3); if (r() < .4) { c.strokeStyle = g(.58); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + r() * w, y + 4); c.lineTo(x + r() * w, y + w * .5); c.lineTo(x + r() * w, y + w - 4); c.stroke(); } }); } }
    else { for (let i = 0; i < 46; i++) { let x = r() * N, y = r() * N; wrap(() => { c.strokeStyle = g(.58 + r() * .1); c.lineWidth = 1.4 + r(); c.beginPath(); c.moveTo(x, y); let px = x, py = y; for (let k = 0; k < 4; k++) { px += (r() - .5) * 40; py += (r() - .5) * 40; c.lineTo(px, py); } c.stroke(); }); } for (let i = 0; i < 120; i++) { const x = r() * N, y = r() * N, s = 2 + r() * 5; wrap(() => { c.fillStyle = g(r() < .5 ? .68 : .96); c.beginPath(); c.ellipse(x, y, s, s * .7, r() * 3, 0, 7); c.fill(); }); } }
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return texs[kind] = t; }
  const h2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }, sm = t => t * t * (3 - 2 * t);
  const noise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = sm(x - xi), fz = sm(z - zi); return (h2(xi, zi) * (1 - fx) + h2(xi + 1, zi) * fx) * (1 - fz) + (h2(xi, zi + 1) * (1 - fx) + h2(xi + 1, zi + 1) * fx) * fz; };
  HOOKS.ground = (zone, info) => { if (!live()) return null; G.sceneryCalls.ground = (G.sceneryCalls.ground || 0) + 1; const S0 = st(zone), dun = info && info.kind === 'dungeon', kind = dun ? 'flag' : GROUND[S0.id] || 'rock', tone = new G.THREE.Color(dun ? S0.stone2 : kind === 'grass' || kind === 'marsh' ? S0.leaf : S0.stone), map = tex(kind), TILE = { grass: 7, sand: 9, snow: 12, marsh: 10, dust: 12, flag: 8 }[kind] || 10; let ext = 0;
    // the ground's picture is laid once over the whole land unless told otherwise: its size is read off the ground itself as the colours are asked for
    return { map, color: (x, z, c) => { if (x > ext) { ext = x; map.repeat.set(2 * ext / TILE, 2 * ext / TILE); } if (dun) { const k = .86 + h2(Math.floor(x / 2.2), Math.floor(z / 2.2)) * .24; c.multiplyScalar(k); return c; }
      const n = noise(x * .045, z * .045), m = noise(x * .012 + 40, z * .012 - 17), f = h2(Math.round(x * 3), Math.round(z * 3)); c.multiplyScalar(.88 + n * .22 + (f - .5) * .05); c.lerp(tone, Math.max(0, m - .55) * .5); return c; } }; };
  // the game's handle may not be there yet when the art layer starts: keep looking until it is
  function apply() { clearTimeout(timer); const W = window.__G; if (!W || !W.SCENERY) { timer = setTimeout(apply, 500); return; }
    if (on) Object.assign(W.SCENERY, HOOKS); else for (const k in HOOKS) if (W.SCENERY[k] === HOOKS[k]) delete W.SCENERY[k];
    try { W.rebuildScenery && W.rebuildScenery(); } catch (e) { console.warn('art: scenery rebuild', e); } }
  function setOn(v) { v = !!v; if (v === on) return; on = v; apply(); }
  return { setOn };
}
