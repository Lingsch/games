import { great } from './propart.js';
import { dressHarbour, fountain, booth } from './harbour.js';
// Wayfarer: the north. The North Gate in the pass (shut until the Warden opens it), and beyond it Saltmarrow's land:
// the walled port city on its harbour, Gullsend's beach, Bramblemoor's farm, Cragwick on the cliffs, the Gullwatch
// lighthouse, the ruined forts Kell and Grimhold, and out at sea Blackwater Cove (the pirates), Shellhome (the merfolk),
// Gull Isle, Seal Rock, the shoals and their wreck, and the Isle of Mourne, where the Gravelord keeps his fortress.
// Everything here is built into the one outdoor map (the north is part of world.js's land); places.js runs EXTRA.
import * as THREE from './three.js';
import { S, X, TAU, hash2 } from './core.js';
import { EXTRA, PH, BUILDINGS } from './places.js';
import { ISLES, NOGRASS, clears, paintGround, TERR } from './world.js';

export const SALT = { x: 0, z: -1000, R: 54 };
export const GATE = { x: 0, z: -401 };
// big ships: a hull, a deck, a stern castle, masts and furled or set sails; used moored, wrecked and (later) sailed
export function ship(g, o = {}) {
  const L = o.len || 14, W = o.w || 4.2, hull = o.hull ?? 0x5a3a22, trim = o.trim ?? 0xd9a441, dead = o.dead, sail = o.sail ?? (dead ? 0x6a6a72 : 0xf4ecd8);
  for (let i = 0; i < 5; i++) { const t = i / 4, w = W * (1 - Math.pow(Math.abs(t - .45) * 1.45, 2.2) * .9), y = .2 + i * .12; g.box(w, .5, L * (1 - i * .05), { p: [0, y + .25, -i * .08], col: [hull, PH.shade(hull, 1.25)], tile: PH.TILE.planks, uvS: .5 }); }
  g.box(W * .9, .12, L * .9, { p: [0, 1.0, 0], col: 0xb8824a, tile: PH.TILE.planks, uvS: .4 });
  g.cone(W * .5, L * .18, 6, { p: [0, .75, L * .55], r: [Math.PI / 2, 0, 0], s: [1, 1, .55], col: hull });
  g.box(W * .86, 1.6, L * .22, { p: [0, 1.8, -L * .38], col: [hull, PH.shade(hull, 1.2)], tile: PH.TILE.planks, uvS: .5 }); g.box(W * .9, .12, L * .24, { p: [0, 2.66, -L * .38], col: trim });
  for (const s of [-1, 1]) g.box(.12, .5, L * .8, { p: [s * W * .45, 1.3, .1], col: trim });
  const masts = o.masts || 2;
  for (let m = 0; m < masts; m++) { const z = masts === 1 ? .5 : L * (.22 - m * .38), H = 7.5 - m * 1.2;
    if (dead && m === 1) { g.cyl(.14, .16, 2.4, 6, { p: [0, 2.2, z], r: [.5, 0, .3], col: 0x3a2a1a }); continue; }
    g.cyl(.12, .16, H, 6, { p: [0, 1 + H / 2, z], col: 0x4a3020 }); g.box(W * 1.1, .12, .12, { p: [0, 1 + H * .82, z], col: 0x4a3020 });
    if (o.furled) g.cyl(.18, .18, W * 1.05, 6, { p: [0, 1 + H * .78, z], r: [0, 0, Math.PI / 2], col: sail });
    else { g.box(W * 1.02, H * .5, .06, { p: [0, 1 + H * .55, z + .1], col: [PH.shade(sail, .85), sail], tile: PH.TILE.cloth, uvS: 1, sway: dead ? .1 : .04 }); if (dead) for (let k = 0; k < 3; k++) g.box(.5, .9, .07, { p: [-W * .3 + k * W * .3, 1 + H * .3, z + .12], col: 0x1a1a22 }); }
    if (o.flag) g.box(.9, .5, .04, { p: [.45, 1 + H + .3, z], col: o.flag, sway: .3 }); }
  return g;
}
function build(cell) {
  const { building, stat, container, placeItem, lamp, pot, later, laterGB, P, TILE, DARKW, WOOD, STONE, flat, yOf, GB, M, shade } = PH;
  cell.shoreBase={};
  const retain=(key,m)=>{cell.shoreBase[key]=m;cell.group.add(m);};
  const display=(key,fn,x,z,yaw,col)=>{
    const g=new GB();g.push(x,yOf(x,z)-.04,z,yaw);fn(g);g.pop();
    retain(key,g.mesh(M.world));cell.col.add({x,z,...col,yaw});
  };
  const S4 = (x, z) => yOf(x, z), spot = (k, x, z) => { cell.spots[k] = { x, z }; };
  const wsObj = (id, name, x, z) => { stat(P.waystone, x, z, 0, 1.3); cell.objs.push({ kind: 'waystone', x, y: S4(x, z), z, r: 2.6, name, id }); };
  const atG = (g, x, z, yaw, s, fn, dy = 0) => { g.push(x, S4(x, z) + dy, z, yaw, s); fn(g); g.pop(); };
  // ---------- the North Gate ----------
  { const gx = GATE.x, gz = GATE.z, y0 = S4(gx, gz), g = cell.gb;
    g.push(gx, y0 - .3, gz, 0); for (const s of [-1, 1]) { g.push(s * 7, 0, 0, s > 0 ? 0 : Math.PI, [1.06, 1.22, 1.06]); great(g, 'wl_tower', g => { g.cyl(2.45, 2.83, 9, 10, { p: [0, 4.5, 0], col: [0x8a8f9c, 0xc2c7d2], tile: TILE.stone, uvS: .4 }); g.cone(3.2, 2.95, 10, { p: [0, 10.5, 0], col: [0x2f4f9a, 0x4a78d0], tile: TILE.shingle, uvS: .5 }); }, null, 130, { t: [0xc2c7d2, 0x4a78d0] }); g.pop();
      for (const k of [13, 21]) { g.push(s * k, 0, 0, k > 13 ? Math.PI : 0, [.837, 1.42, 1.35]); great(g, 'wl_wall', g => { g.box(9.56, 6.3, 1.78, { p: [0, 3.15, 0], col: [0x8a8f9c, 0xc2c7d2], tile: TILE.stone, uvS: .4 }); for (let i = 0; i < 5; i++) g.box(1.1, .7, .4, { p: [-3.8 + i * 1.9, 6.6, .8], col: 0xc2c7d2 }); }, null, 110, { t: [0xc2c7d2] }); g.pop(); } }
    g.push(0, 0, 0, 0, [1.45, 1.38, 1.42]); great(g, 'wl_lintel', g => g.box(7.6, 2.2, 1.83, { p: [0, 6.15, 0], col: [0x8a8f9c, 0xc2c7d2], tile: TILE.stone, uvS: .4 }), null, 130, { t: [0xc2c7d2] }); great(g, 'wl_crest', g => { for (let i = 0; i < 4; i++) for (const z of [-.94, .94]) g.box(1, .75, .42, { p: [-2.7 + i * 1.8, 7.9, z], col: 0xc2c7d2 }); }, null, 130, { t: [0xc2c7d2] }); g.pop(); g.box(2.2, 3.2, .1, { p: [0, 7.4, 1.35], col: [0x2f4f9a, 0x4a78d0], tile: TILE.cloth, uvS: 1, sway: .05 }); g.ico(.4, 0, { p: [0, 7.8, 1.42], col: 0xffcf40, glow: 1 }); g.pop();
    for (const s of [-1, 1]) cell.col.add({ x: gx + s * 7, z: gz, r: 3 }), cell.col.add({ x: gx + s * 17, z: gz, hw: 8, hd: 1.3, yaw: 0 });
    const pg = new GB(); pg.push(gx, y0 - .3, gz, 0); for (let i = 0; i < 6; i++) pg.box(.22, 7, .22, { p: [-4.4 + i * 1.76, 3.5, 0], col: 0x3a3a44 }); for (let j = 0; j < 4; j++) pg.box(10.2, .22, .22, { p: [0, 1 + j * 1.8, 0], col: 0x3a3a44 }); pg.pop();
    const bars = pg.mesh(M.world); cell.group.add(bars); const col = cell.col.add({ x: gx, z: gz, hw: 5.2, hd: .5, yaw: 0 });
    cell.objs.push({ kind: 'touch', id: 'northgate', x: gx, y: y0, z: gz + 2.2, r: 2.6, name: 'The North Gate', verb: 'Look', act: () => X.northGate?.() ?? X.toast?.('Shut, by order of the Warden. The bar across it is as thick as you are.') });
    const s0 = cell.sync; cell.sync = () => { s0?.(); const open = !!S.world?.flags?.northOpen; bars.visible = !open; col.off = open; };
    spot('northgate', gx, gz - 6); }
  // ---------- Saltmarrow ----------
  const cx = SALT.x, cz = SALT.z, y0 = flat('salt').y; NOGRASS.push([cx, cz, 60], [-90, -1028, 22], [90, -1028, 22]);
  { const R = SALT.R, wg = new GB(), N = 36; wg.street = cell.gb.street; const pc = (n, R, was, o = null) => wg.street ? wg.street.add(n, o, was, [], wg.M, R) : was(wg);      // a model out of the furniture, which is always there
    for (let i = 0; i < N; i++) { if (i === 0 || i === 9 || i === 27 || (i >= 13 && i <= 23)) continue; const a = i / N * TAU, x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R, L = 2 * R * Math.tan(Math.PI / N) + .3;
      { const g = cell.gb; g.push(x, yOf(x, z) - 1.2, z, a, [1.02, 1.08, 1.08]); great(g, 'wl_wall', g => { g.box(9.56, 6.76, 1.67, { p: [0, 3.0, 0], col: [0xa8b0bc, 0xe4e8ee], tile: TILE.stone, uvS: .4 }); g.box(9.66, .28, 2.04, { p: [0, 6.1, 0], col: 0xc8ced8 }); for (let k = 0; k < 4; k++) g.box(1.2, .65, .46, { p: [-3.59 + k * 2.39, 6.57, .79], col: 0xd2d8e2 }); }, null, 90, { t: [0xe4e8ee] }); g.pop(); }
      cell.col.add({ x, z, hw: L / 2, hd: 1, yaw: a }); }
    for (const [i, ry] of [[0, Math.PI], [9, -Math.PI / 2], [27, Math.PI / 2]]) { const a = i / N * TAU, gx = cx + Math.sin(a) * R, gz = cz + Math.cos(a) * R; wg.push(gx, yOf(gx, gz) - .4, gz, ry);
      { const g = cell.gb; g.push(gx, yOf(gx, gz) - .4, gz, ry); for (const s of [-1, 1]) { g.push(s * 5.4, 0, 0, 0, [.98, 1.055, .98]); great(g, 'wl_tower', g => { g.cyl(2.45, 2.86, 9, 10, { p: [0, 4.5, 0], col: [0xa8b0bc, 0xe4e8ee], tile: TILE.stone, uvS: .4 }); g.cone(3.27, 3.2, 10, { p: [0, 10.6, 0], col: [0x1f4f7a, 0x3a7ab0], tile: TILE.shingle, uvS: .5 }); }, null, 110, { t: [0xe4e8ee, 0x3a7ab0] }); g.pop(); }
        g.push(0, .3, 0); great(g, 'wl_lintel', g => g.box(7, 2.2, 1.8, { p: [0, 6.3, 0], col: [0xa8b0bc, 0xe4e8ee], tile: TILE.stone, uvS: .4 }), null, 110, { t: [0xe4e8ee] }); great(g, 'wl_crest', g => { for (let i = 0; i < 4; i++) for (const z of [-.94, .94]) g.box(1, .75, .42, { p: [-2.7 + i * 1.8, 7.9, z], col: 0xd2d8e2 }); }, null, 110, { t: [0xe4e8ee] }); g.pop(); g.pop(); } wg.box(1.6, 2.6, .08, { p: [0, 5.8, -1.0], col: [0x1f4f7a, 0x3a7ab0], tile: TILE.cloth, uvS: 1, sway: .05 }); wg.ico(.3, 0, { p: [0, 6.1, -1.06], col: 0xf4f0e8, glow: 1 }); wg.pop();
      for (const s of [-1, 1]) cell.col.add({ x: gx + Math.cos(ry) * s * 5.4, z: gz - Math.sin(ry) * s * 5.4, r: 2.7 }); }
    // the terraces: two broad flights of pale steps right across the town, with lamps at the ends and planters between
    for (const [z0, dy] of TERR) { const hw = Math.sqrt(Math.max(0, 50 * 50 - (z0 + 2.5 - cz) ** 2)) - 1, yb = yOf(cx, z0 - 1), n = 5; for (let i = 0; i < n; i++) wg.box(hw * 2, dy / n + .08, 5 / n + .06, { p: [cx, yb + (i + .5) * dy / n - .02, z0 + (i + .5) * 5 / n], col: i % 2 ? [0xb8bec8, 0xe4e8ee] : [0xa8aeba, 0xd8dce4], tile: TILE.stone, uvS: .35 });
      for (const s of [-1, 1]) for (const k of [.33, .66, 1]) { const px = cx + s * hw * k - s * 1.2; { wg.push(px, yb, z0 + 2.5, 0, [1, dy + .95, 1]); great(wg, 'k_stub', g => { g.box(1.3, 1.25, 5.4, { p: [0, .34, 0], col: [0x8a909a, 0xc8ced8], tile: TILE.stone, uvS: .4 }); g.box(1.5, .06, 5.6, { p: [0, .97, 0], col: 0xd8dce4 }); }, 'coast', 70, { t: [0xe4e8ee] }); wg.pop();
          wg.push(px, yb + dy + .95, z0 + 4.2, k * 5); great(wg, 'k_pot', g => { g.cyl(.5, .4, .5, 8, { p: [0, .25, 0], col: [0xa8553a, 0xd0764e] }); g.sph(.55, 7, 5, { p: [0, .75, 0], col: [0x3a7a4a, 0x6ab86a] }); }, 'coast', 60); wg.pop();
          wg.push(px, yb + dy + .95, z0 + .8, s > 0 ? -Math.PI / 2 : Math.PI / 2, .84); pc('s_lampnorth', 60, g => { g.cyl(.07, .09, 2.9, 6, { p: [0, 1.45, 0], col: 0x2a2a30 }); g.ico(.24, 0, { p: [0, 3.1, 0], col: 0xfff0b0, glow: 2 }); }); wg.pop(); } cell.col.add({ x: px, z: z0 + 2.5, hw: .7, hd: 2.8, yaw: 0 }); } }
    // the quay: a stone face into the harbour, and three piers
    for (let k = 0; k < 12; k++) { wg.push(cx - 59 + 118 / 12 * (k + .5), y0 + .7, cz - 57.5, Math.PI); great(wg, 'k_quay', g => { g.box(9.84, 5, 2, { p: [0, -2.7, 0], col: [0x8a8f9c, 0xb8bcc8], tile: TILE.stone, uvS: .4 }); g.box(9.84, .3, 2.4, { p: [0, -.15, 0], col: 0xc8ced8 }); }, 'coast', 80, { t: [0xc8ced8] }); wg.pop();
      wg.push(cx - 52 + k * 9.5, y0 + .7, cz - 58, k * 1.9, 1.1); pc('s_bollard', 45, g => g.cyl(.25, .3, .7, 8, { p: [0, .35, 0], col: 0x3a3a44 })); wg.pop(); }
    for (const px of [-34, 0, 34]) { wg.push(cx + px, 0, cz - 80, 0); wg.box(3.4, .3, 42, { p: [0, 2.6, 0], col: WOOD, tile: TILE.planks, uvS: .5 }); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) wg.cyl(.18, .2, 5, 6, { p: [s * 1.6, .4, -19 + i * 5.4], col: DARKW }); wg.pop();
      cell.plat.push({ x: cx + px, z: cz - 80, hw: 1.7, hd: 21, y: 2.75 }); (cell.noBoat = cell.noBoat || []).push({ x: cx + px, z: cz - 80, hw: 2.4, hd: 22 }); cell.objs.push({ kind: 'fishing', x: cx + px, y: 2.75, z: cz - 99, r: 2.6, name: 'End of the Pier' }); }
    dressHarbour(wg,cell,cx,cz,yOf,paintGround,()=>new GB(),g=>g.mesh(M.world));
    cell.group.add(wg.mesh(M.world));
    // ships at the piers
    for (const [x, z, ry, o] of [[cx - 41.5, cz - 82, 0, { len: 16, flag: 0x1f4f7a, furled: 1 }], [cx + 27, cz - 84, 0, { len: 13, hull: 0x6a4a2a, furled: 1, masts: 1 }], [cx + 41.5, cz - 78, Math.PI, { len: 18, hull: 0x2a3a5a, trim: 0xe8e8e8, flag: 0x1f4f7a, furled: 1, masts: 3 }]]) { const sg=new GB();sg.push(x,-.6,z,ry);ship(sg,o);sg.pop();
      retain(x<cx?'packet':x<cx+34?'lugger':'merchant',sg.mesh(M.world)); (cell.noBoat = cell.noBoat || []).push({ x, z, hw: 3, hd: 10 }); }

    const T = [
      ['sadmiralty', 'The Admiralty', cx, cz - 30, 0, { w: 14, d: 10, floors: 2, style: 'stone', roof: 0x1f4f7a, sign: 0x3a62a8, kind: 'watch', owner: 'admiral', tower: true, gable: true }],
      ['ssaltcellar', 'The Salt Cellar', cx - 30, cz - 6, Math.PI / 2, { w: 12, d: 9, floors: 2, wall: 0xf4f0e8, roof: 0x2f6f9a, sign: 0xd9a441, kind: 'inn', owner: 'brina', gable: true, hours: [6, 26] }],
      ['schandler', "Tamsin's Chandlery", cx + 30, cz - 8, -Math.PI / 2, { w: 10, d: 8, wall: 0xeef4f8, roof: 0x2f6f73, sign: 0x3f8f52, kind: 'store', owner: 'tamsin', hours: [8, 19] }],
      ['sforge', 'The Anchor Forge', cx - 34, cz + 22, Math.PI / 2, { w: 9, d: 7, style: 'stone', roof: 0x4a5a78, sign: 0x5a5a68, kind: 'smithy', owner: 'gorm', hours: [7, 20] }],
      ['schapel', 'Chapel of the Tides', cx + 32, cz + 24, -Math.PI / 2, { w: 10, d: 12, h: 4, style: 'stone', roof: 0x2f5a8a, kind: 'temple', owner: 'oona', tower: true, chimney: false, gable: true, hours: [6, 21] }],
      ['swrights', "The Shipwrights' Hall", cx - 38, cz - 40, 0, { w: 11, d: 8, style: 'log', roof: 0x8a5a34, sign: 0x8a5a34, kind: 'workshop', owner: 'wright', hours: [7, 19] }],
      ['scompany', 'The Iron Company Hall', cx + 38, cz - 40, 0, { w: 10, d: 8, style: 'stone', roof: 0x5a3a2a, sign: 0xb8483a, kind: 'workshop', owner: 'rook', hours: [8, 22] }],
      ['squiet', 'The Quiet House', cx - 14, cz + 34, Math.PI, { w: 6, d: 6, wall: 0x9a9aa6, roof: 0x3a3a46, owner: 'sable', lock: 3, gable: true }],
      ['shome', 'The Harbour House', cx - 22, cz + 20, Math.PI / 2, { w: 8, d: 7, wall: 0xeef2f8, roof: 0x2f5a8a, owner: 'nobody', lock: 3, kind: 'home', gable: true, smoke: false }],
      ['srose', "Rose's House", cx + 14, cz + 34, Math.PI, { w: 7, d: 6, wall: 0xf8e8e0, roof: 0xc8452f, owner: 'rose', lock: 1 }],
      ['shouseA', 'Netter House', -84, -1022, Math.PI, { w: 7, d: 6, style: 'cottage', wall: 0xf4f0e8, roof: 0x3a6a9a, beam: 0x4a3020, owner: 'cobb', lock: 1 }],
      ['shouseB', 'Gale House', -100, -1020, Math.PI, { w: 6.5, d: 5.5, style: 'cottage', wall: 0xf8f4e0, roof: 0x2f6f73, beam: 0x4a3020, owner: 'merrin', lock: 1, gable: true }],
      ['shouseC', 'Salter House', 84, -1022, Math.PI, { w: 7, d: 6, style: 'cottage', wall: 0xf4f0e8, roof: 0xc8452f, beam: 0x4a3020, owner: 'dunstan', lock: 1 }],
      ['shouseD', 'Rope House', 100, -1020, Math.PI, { w: 6.5, d: 5.5, style: 'cottage', wall: 0xf0ece0, roof: 0x3a6a9a, beam: 0x4a3020, owner: 'peg', lock: 1, gable: true }],
    ];
    for (const [k, n, x, z, yaw, o] of T) building(k, n, x, z, yaw, { ...o, saltKey:k });
    // the square: waystone, fountain, stalls, board, lamps
    wsObj('salt', 'Saltmarrow Waystone', cx - 6, cz + 6); spot('salt', cx, cz);
    stat(fountain, cx + 6, cz + 4, 0, 1.3); cell.objs.push({ kind: 'well', x: cx + 6, y: y0, z: cz + 4, r: 2.4, name: 'The Fountain' });
    display('fishmongers',g => booth(g, 0x203954), cx - 10, cz - 12, .4, { hw: 1.4, hd: .7 }); display('orchard',g => booth(g, 0xd9a441), cx + 11, cz - 13, -.5, { hw: 1.4, hd: .7 }); display('spices',g => booth(g, 0xd04a3a), cx + 12, cz + 12, 2.6, { hw: 1.4, hd: .7 });
    display('notices',P.board, cx + 8, cz - 20, 0, { hw: 1, hd: .2 }); cell.objs.push({ kind: 'board', x: cx + 8, y: y0, z: cz - 19.2, r: 2.2, name: 'Admiralty Notices' });
    for (const [x, z] of [[-14, 16], [14, 16], [-14, -18], [14, -18], [3.6, 44], [-44, 3.6], [44, 3.6], [-20, -52], [20, -52], [-3.6, -52]]) { const lx = cx + x, lz = cz + z; lamp(lx, lz, Math.atan2(-x, -z)); }
    for (const [k, x, z] of [['barrel', -20, -50], ['barrel', -21, -49], ['crate', -24, -50], ['crate', 22, -50], ['barrel', 25, -49], ['sack', 26, -51], ['crate', -8, -51]]) container(k, k, cx + x, cz + z, hash2(x, z, 3) * 3, { owner: 'admiral' });
    for (const [x, z, big] of [[-8, 8], [9, -6, 1], [-26, 30], [26, 30, 1], [-18, -24]]) pot(cell, cx + x, cz + z, { big, owner: 'town' });
    spot('saltquay', cx, cz - 56); spot('saltsquare', cx, cz); }
  // ---------- villages ----------
  const village = (k, name, list) => { for (const [b, bn, x, z, yaw, o] of list) building(b, bn, x, z, yaw, o); };
  { const f = flat('gullsend'), x0 = f.x, z0 = f.z, C = (k, n, dx, dz, yaw, o) => [k, n, x0 + dx, z0 + dz, yaw, { style: 'cottage', roof: 0x7a8a9a, beam: 0x4a3020, h: 2.6, w: 6, d: 5, ...o }];
    village('gullsend', 'Gullsend', [C('gullA', "Tolly's Cottage", -14, -4, Math.PI / 2, { wall: 0xf4f0e8, owner: 'tolly', lock: 1 }), C('gullB', 'The Net Loft', 13, -6, -Math.PI / 2, { wall: 0xf8ecd8, owner: 'ness', lock: 1, gable: true }),
      C('gullC', "Widow Pruitt's", -10, 12, Math.PI * .8, { wall: 0xeef0f4, owner: 'pruitt', lock: 1 }), C('gullD', 'The Smokehouse', 12, 10, -Math.PI * .8, { style: 'log', roof: 0x5a4a3a, owner: 'tolly', lock: 0, chimney: true })]);
    wsObj('gullsend', 'Gullsend Waystone', x0 + 2, z0 + 2); spot('gullsend', x0, z0);
    const g = cell.gb; atG(g, x0, z0 - 30, 0, 1, g2 => { g2.box(2.6, .25, 18, { p: [0, 1.4, 0], col: WOOD, tile: TILE.planks, uvS: .6 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g2.cyl(.14, .16, 3.4, 6, { p: [s * 1.2, -.2, -8 + i * 3.2], col: DARKW }); }, -yOf(x0, z0 - 30));
    cell.plat.push({ x: x0, z: z0 - 30, hw: 1.3, hd: 9, y: 1.52 }); cell.objs.push({ kind: 'fishing', x: x0, y: 1.52, z: z0 - 38, r: 2.6, name: 'End of the Jetty' });
    for (const [dx, dz, ry] of [[-8, -20, .4], [7, -19, -.3], [-16, -17, 1.2]]) atG(g, x0 + dx, z0 + dz, ry, 1, g2 => { P.sailboat(g2); }, -.1);
    for (const [dx, dz] of [[-4, -12], [5, -11]]) atG(g, x0 + dx, z0 + dz, 0, 1, g2 => { for (const s of [-1, 1]) g2.cyl(.06, .07, 2.4, 5, { p: [s * 1.6, 1.2, 0], col: DARKW }); g2.box(3.4, 1.4, .05, { p: [0, 1.5, 0], col: [0x8a7a5a, 0xb8a878], tile: TILE.cloth, uvS: 1.5, sway: .2 }); });
    stat(P.campfire, x0 - 2, z0 - 8, 0, .6); cell.fires.push({ x: x0 - 2, y: f.y + .5, z: z0 - 8 }); container('barrel', 'barrel', x0 + 9, z0 - 2, 0, { owner: 'tolly', items: [['f_fish', 3]] }); lamp(x0 + 4, z0 + 4, 2.2); }
  { const f = flat('bramble'), x0 = f.x, z0 = f.z, C = (k, n, dx, dz, yaw, o) => [k, n, x0 + dx, z0 + dz, yaw, { style: 'cottage', roof: 0xe4c45a, beam: 0x5a3a22, h: 2.7, w: 6.5, d: 5.5, ...o }];
    village('bramble', 'Bramblemoor', [C('bramA', 'Bramble Farm', -6, -8, 0, { wall: 0xfff4dc, owner: 'hob', lock: 1, w: 8, d: 6 }), C('bramB', 'The Old Byre', 10, 4, -Math.PI / 2, { style: 'log', roof: 0x8a5a34, owner: 'hob', lock: 0, w: 9, d: 6, chimney: false })]);
    paintGround(x0 - 14, z0 + 10, 5.5, 7.5, 0, 0x8a6a48); PH.brk(P.scarecrow, x0 - 14, z0 + 10, .5, .3, 'crow'); for (const [dx, dz, L, ry] of [[-14, 2, 12, 0], [-14, 18, 12, 0], [-20, 10, 16, Math.PI / 2], [-8, 10, 16, Math.PI / 2]]) PH.brk(g => P.fence(g, L), x0 + dx, z0 + dz, ry, { hw: L / 2, hd: .12 }, 'fence');
    spot('bramble', x0, z0); lamp(x0 + 2, z0 + 2, 1); }
  { const f = flat('cragwick'), x0 = f.x, z0 = f.z, C = (k, n, dx, dz, yaw, o) => [k, n, x0 + dx, z0 + dz, yaw, { style: 'stone', roof: 0x4a5a78, h: 2.8, w: 6.5, d: 5.5, ...o }];
    village('cragwick', 'Cragwick', [C('cragA', "The Lookout's House", -10, -6, Math.PI / 2, { owner: 'harl', lock: 1 }), C('cragB', 'Cliff Cottage', 10, -8, -Math.PI / 2, { owner: 'agna', lock: 1, gable: true }), C('cragC', 'The Gull and Gale', 0, 12, Math.PI, { w: 9, d: 7, kind: 'inn', owner: 'agna', sign: 0xd9a441, hours: [8, 24] })]);
    wsObj('cragwick', 'Cragwick Waystone', x0 + 4, z0 + 1); spot('cragwick', x0, z0);
    const g = cell.gb; atG(g, x0 + 2, z0 - 18, 0, 1, g0 => great(g0, 'k_watch', g2 => { g2.cyl(2.2, 2.6, 8, 8, { p: [0, 4, 0], col: [0x8a8f9c, 0xc2c7d2], tile: TILE.stone, uvS: .4 }); g2.box(5.4, .3, 5.4, { p: [0, 8.1, 0], col: WOOD }); for (const [a, b] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) g2.cyl(.1, .1, 2.2, 5, { p: [a, 9.2, b], col: DARKW }); g2.cone(3.6, 2, 4, { p: [0, 11, 0], r: [0, Math.PI / 4, 0], col: [0x3a4a6a, 0x5a6a8a], tile: TILE.shingle, uvS: .5 }); g2.ico(.5, 0, { p: [0, 9.4, 0], col: 0xffcf40, glow: 1 }); }, 'coast', 130));
    cell.col.add({ x: x0 + 2, z: z0 - 18, r: 2.7 }); lamp(x0 - 3, z0 + 3, 0); }
  // ---------- the Gullwatch light, and the forts ----------
  { const f = flat('lighthouse'), x0 = f.x, z0 = f.z, g = cell.gb; atG(g, x0, z0, 0, 1, g0 => great(g0, 'k_light', g2 => { for (let i = 0; i < 6; i++) g2.cyl(2.6 - i * .2, 2.8 - i * .2, 3.4, 12, { p: [0, 1.7 + i * 3.4, 0], col: i % 2 ? [0xb83a30, 0xd8483a] : [0xd8d8d8, 0xf4f4f0], tile: TILE.plaster, uvS: .4 });
      g2.cyl(1.9, 1.9, .3, 12, { p: [0, 20.6, 0], col: 0x3a3a44 }); g2.cyl(1.4, 1.4, 2.2, 10, { p: [0, 21.9, 0], col: 0xbfe0ff, open: true }); g2.cone(1.8, 1.8, 10, { p: [0, 23.9, 0], col: [0x3a3a44, 0x5a5a68] }); g2.box(1.2, 2, .1, { p: [0, 1, 2.62], col: 0x5a3a22, tile: TILE.door, uvFit: 1 }); }, 'coast', 190));
    cell.col.add({ x: x0, z: z0, r: 2.9 }); const lg = new GB(); lg.push(x0, S4(x0, z0), z0, 0); lg.ico(.9, 1, { p: [0, 21.9, 0], col: 0xfff0a0, glow: 1 }); lg.pop(); const lampMesh = lg.mesh(M.world); cell.group.add(lampMesh); cell.lighthouse = lampMesh; lampMesh.userData.at = new THREE.Vector3(x0, S4(x0, z0) + 22.05, z0);
    const s0 = cell.sync; cell.sync = () => { s0?.(); lampMesh.visible = !!S.world?.flags?.lightLit; };
    building('lkeeper', "The Keeper's Hut", x0 + 9, z0 + 5, -Math.PI / 2, { w: 5.5, d: 4.5, style: 'stone', roof: 0x5a6a8a, h: 2.5, owner: 'nobody', lock: 2, smoke: false });
    cell.objs.push({ kind: 'touch', id: 'lightdoor', x: x0, y: S4(x0, z0), z: z0 + 3.6, r: 2, name: 'The Lighthouse Door', verb: 'Try', act: () => X.lightDoor?.() || X.toast?.('It is barred on the inside. There is something in there that is leaning on it.') });
    spot('lighthouse', x0, z0 + 10); }
  const fort = (k, name, x0, z0, yaw, door) => { const g = cell.gb, y = S4(x0, z0), D = 15, kell = k === 'fortkell', ST = [kell ? 0xa8adb8 : 0x949c9e], COL = [0x7a7f8c, 0xa8adb8]; g.push(x0, y, z0, yaw);
    const whole = g => g.box(6.1, 5.3, 1.8, { p: [0, 2.35, 0], col: COL, tile: TILE.stone, uvS: .4 }), bitten = g => { g.box(6.1, 2.6, 1.8, { p: [0, 1, 0], col: COL, tile: TILE.stone, uvS: .4 }); g.box(3.4, 2.4, 1.8, { p: [-1.35, 3.5, 0], col: COL, tile: TILE.stone, uvS: .4 }); };
    for (const [ax, az, L, ry, broken] of [[0, -D, 2 * D, 0, 0], [0, D, 2 * D, 0, 1], [-D, 0, 2 * D, Math.PI / 2, 0], [D, 0, 2 * D, Math.PI / 2, 1]]) { const segs = 5; for (let i = 0; i < segs; i++) { if (broken && (i === 2 || i === 3 && hash2(x0, z0, i) < .5)) continue; const t = -L / 2 + (i + .5) * L / segs, h = 5 - (broken ? hash2(i, x0, 2) * 2.5 : hash2(i, z0, 3) * 1.2);
        const px = ax + Math.cos(ry) * t, pz = az - Math.sin(ry) * t, open = broken && (i === 1 || i > 2 && !(i === 4 && hash2(x0, z0, 3) >= .5)), out = ax < 0 || az < 0 ? Math.PI : 0;      // next to a gap the wall steps down towards it
        g.push(px, 0, pz, ry + (open ? i > 2 ? Math.PI : 0 : out), [1, open ? 1 : h / 5, 1]); great(g, open ? 'kp_wallb' : 'kp_wall', open ? bitten : whole, 'forts', 110, { t: ST }); g.pop();
        const c = Math.cos(yaw), s = Math.sin(yaw); cell.col.add({ x: x0 + px * c + pz * s, z: z0 - px * s + pz * c, hw: L / segs / 2, hd: 1, yaw: yaw + ry }); } }
    for (const [ax, az] of [[-D, -D], [D, -D], [-D, D], [D, D]]) { const top = 4 + (7 + hash2(ax, az, x0) * 3) / 2, down = az > 0 && (ax > 0) === kell; g.push(ax, 0, az, down ? Math.atan2(-ax, -az) - 2.6 : hash2(az, ax, 4) * TAU, [1, down ? 1 : top / 8, 1]);
      great(g, down ? 'kp_towerb' : 'kp_tower', down ? g => { g.cyl(2.7, 3, 4.8, 8, { p: [0, 1.6, 0], col: COL, tile: TILE.stone, uvS: .4 }); g.box(3.6, 3.6, .8, { p: [1.0, 5.4, -1.7], r: [0, -.54, 0], col: COL, tile: TILE.stone, uvS: .4 }); } : g => g.cyl(2.6, 3, 8.4, 8, { p: [0, 3.8, 0], col: COL, tile: TILE.stone, uvS: .4 }), 'forts', 150, { t: ST }); g.pop();
      const c = Math.cos(yaw), s = Math.sin(yaw); cell.col.add({ x: x0 + ax * c + az * s, z: z0 - ax * s + az * c, r: 3 }); }
    great(g, 'kp_keep', g => { g.box(8, 6.3, 8, { p: [0, 2.85, -4], col: [0x6a6f7c, 0x9aa0ac], tile: TILE.stone, uvS: .4 }); g.box(2, 2.6, .2, { p: [0, 1, .05], col: 0x2a2026 }); }, 'forts', 160, { t: [ST[0], kell ? 0x1f5a56 : 0x8a2436] }); great(g, kell ? 'kp_sigk' : 'kp_sigg', g => { for (const s of [-1, 1]) g.box(.4, .4, .02, { p: [s * 2.45, 4.05, .22], col: 0xf4ead0 }); }, 'forts', 70); g.pop();
    const c = Math.cos(yaw), s = Math.sin(yaw); cell.col.add({ x: x0 - 4 * s, z: z0 - 4 * c, hw: 4, hd: 4, yaw }); NOGRASS.push([x0 - 2 * s, z0 - 2 * c, 3]);
    cell.objs.push({ kind: 'touch', id: k + 'door', x: x0 + .6 * s, y, z: z0 + .6 * c, r: 2, name: door, verb: 'Try', act: () => X.fortDoor?.(k) || X.toast?.('There is a stair, going down into the dark. You find that you do not want to go down it today.') });
    spot(k, x0, z0); };
  fort('fortkell', 'Fort Kell', flat('fortkell').x, flat('fortkell').z, -.3, 'The Undercroft Stair'); fort('fortgrim', 'Fort Grimhold', flat('fortgrim').x, flat('fortgrim').z, .4, 'The Cellar Stair');
  // ---------- the islands ----------
  { const f = flat('blackwater'), x0 = f.x, z0 = f.z, C = (k, n, dx, dz, yaw, o) => [k, n, x0 + dx, z0 + dz, yaw, { style: 'log', roof: 0x3a3a3a, h: 2.5, w: 6, d: 5, ...o }];
    village('blackwater', 'Blackwater Cove', [C('bwA', 'The Free Captains\' Hall', 0, -8, Math.PI * .75, { w: 10, d: 7, kind: 'inn', owner: 'redd', sign: 0x1a1a1a, hours: [0, 24] }), C('bwB', 'A Shack', 12, 4, -Math.PI / 2, { owner: 'redd', lock: 1 }), C('bwC', 'The Powder Store', -12, 6, Math.PI / 2, { style: 'stone', roof: 0x2a2a2a, owner: 'redd', lock: 3, chimney: false })]);
    const g = cell.gb; for (const [dx, dz] of [[6, 12], [-6, 14], [16, -6]]) atG(g, x0 + dx, z0 + dz, 0, 1, g0 => great(g0, 'k_jolly', g2 => { g2.cyl(.07, .08, 6, 5, { p: [0, 3, 0], col: DARKW }); g2.box(1.6, 1, .05, { p: [.8, 5.4, 0], col: 0x141418, sway: .3 }); g2.sph(.16, 6, 5, { p: [.8, 5.45, .04], col: 0xe8e8e0 }); }, 'coast', 70));
    stat(P.campfire, x0 + 2, z0 + 6, 0, .6); cell.fires.push({ x: x0 + 2, y: f.y + .5, z: z0 + 6 }); for (const [dx, dz] of [[-4, 12], [9, 13]]) stat(g2 => P.tent(g2, 0x5a4a3a, 1), x0 + dx, z0 + dz, hash2(dx, dz, 2) * 3, 2);
    for (const [k, dx, dz] of [['crate', 4, -2], ['barrel', 5, -1], ['crate', -3, -14], ['barrel', 8, 8]]) container(k, k, x0 + dx, z0 + dz, 0, { owner: 'redd' });
    const cv = ISLES[0].cove; atG(g, cv.x - 4, cv.z + 18, -.7, 1, g2 => { g2.box(2.6, .25, 16, { p: [0, 1.4, 0], col: WOOD, tile: TILE.planks, uvS: .6 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g2.cyl(.14, .16, 3.6, 6, { p: [s * 1.2, -.3, -7 + i * 3.5], col: DARKW }); }, -yOf(cv.x - 4, cv.z + 18));
    cell.plat.push({ x: cv.x - 4, z: cv.z + 18, hw: 4.5, hd: 4.5, y: 1.52 }); const sg2 = new GB(); sg2.push(cv.x + 6, -.6, cv.z + 4, -.7); ship(sg2, { len: 15, hull: 0x2a2a2a, trim: 0xb8483a, flag: 0x141418, masts: 2 }); sg2.pop(); retain('corsair',sg2.mesh(M.world)); (cell.noBoat = cell.noBoat || []).push({ x: cv.x + 6, z: cv.z + 4, hw: 4, hd: 9 });
    spot('blackwater', x0, z0); spot('bwlanding', cv.x - 4, cv.z + 22); }
  { const f = flat('shellhome'), x0 = f.x, z0 = f.z, g = cell.gb; for (let i = 0; i < 7; i++) { const a = .82+i*(TAU-1.64)/6, x = x0 + Math.sin(a)*10.4, z = z0 + Math.cos(a)*9.6; const COL = [0xf0c0c4, 0x9cd4d2, 0xd0bae0][i % 3]; atG(g, x, z, a+Math.PI, [1.1, (3.6 + i % 3 * .34) / 3.45, 1.1], g0 => great(g0, 'k_shell', g2 => { g2.lathe([[0, 0], [1.1, .2], [1.4, 1.2], [1.0, 2.6], [.4, 3.2], [0, 3.5]], 9, { col: [COL, 0xfff0f0] });
    g2.sph(1,8,4,{p:[0,.8,1.28],s:[.55,.85,.17],col:0x293751});
    g2.torus(.61,.09,4,12,{p:[0,.84,1.39],s:[1,1.4,1],col:0xffe0ad}); }, 'coast', 80, { t: [COL] })); cell.col.add({ x, z, r: 1.55 }); }
    for (let i = 0; i < 12; i++) { const a = hash2(i, 3, 7) * TAU, r = 12 + hash2(i, 4, 7) * 8; atG(g, x0 + Math.sin(a) * r, z0 + Math.cos(a) * r, a, .8 + hash2(i, 5, 7) * .6, g0 => great(g0, ['k_coral1', 'k_fan', 'k_coral2'][i % 3], g2 => { for (let k = 0; k < 4; k++) g2.cone(.18, 1.4 + k * .3, 5, { p: [(k - 1.5) * .3, .7 + k * .15, (k % 2) * .25], r: [(k - 1.5) * .2, 0, (k - 1.5) * .25], col: [0xff7a6a, 0xffb0a0, 0xb88aff, 0x7ad8c8][k] }); }, 'coast', 60)); }
    atG(g, x0, z0 - 4, Math.PI, 1, g2 => { g2.torus(3.2, .9, 8, 14, { p: [0, .2, 0], r: [0, 0, 0], s: [1, 1, .6], col: [0x8ab8c8, 0xc8f0ff] }); g2.box(3.6, 3.6, .2, { p: [0, 1.6, 0], col: 0x0a1a28 }); });
    cell.objs.push({ kind: 'touch', id: 'grotto', x: x0, y: f.y, z: z0 - 2.6, r: 2.2, name: 'The Grotto', verb: 'Look', act: () => X.grotto?.() || X.toast?.('Water fills the arch to the brim. Whoever comes and goes here breathes it.') });
    spot('shellhome', x0, z0); }
  { const I = ISLES.find(i => i.k === 'gullisle'), g = cell.gb; atG(g, I.x + 3, I.z, .4, 1, g2 => { P.pillar(g2, 3, true); }); atG(g, I.x - 4, I.z + 2, 1.3, 1, g2 => { P.pillar(g2, 4.4); }); atG(g, I.x, I.z - 3, 0, [1, .56, .62], g0 => great(g0, 'kp_wallb', g2 => g2.box(6.1, 4, 1.45, { p: [0, 1.9, 0], col: [0x7a7f8c, 0xa8adb8], tile: TILE.stone, uvS: .4 }), 'forts', 60, { t: [0xa8adb8] }));
    cell.col.add({ x: I.x, z: I.z - 3, hw: 3, hd: .5, yaw: 0 }); container('chest', 'chestGood', I.x + 1, I.z + 1, .4, { lock: 2, name: "A Drowned Man's Chest", id: 'gullchest' }); spot('gullisle', I.x, I.z); }
  { const I = ISLES.find(i => i.k === 'sealrock'); spot('sealrock', I.x, I.z); }
  { const I = ISLES.find(i => i.k === 'shoals'), sg = new GB(); sg.push(0, 0, 0, .9); ship(sg, { len: 15, dead: 1, hull: 0x4a3a2a, masts: 2 }); sg.pop(); const m = sg.mesh(M.world); m.rotation.z=.35;m.position.set(I.x+6,-1,I.z+2);retain('shoals',m); spot('shoals', I.x, I.z); }
  for (const [x, z, ry] of [[-250, -1012, 1.2], [-470, -1046, .3]]) { const sg = new GB(); sg.push(0, 0, 0, ry); ship(sg, { len: 12, dead: 1, hull: 0x5a4a3a, masts: 1 }); sg.pop(); const m = sg.mesh(M.world); m.rotation.z=-.3;m.position.set(x,-1.2,z);retain(x===-250?'strand':'reef',m); cell.col.add({ x, z, hw: 2.2, hd: 6, yaw: ry, low: true }); }
  // ---------- the Isle of Mourne ----------
  { const f = flat('mourne'), x0 = f.x, z0 = f.z, y = f.y, g = cell.gb, R = 26, DS = [0x3a3a46, 0x5a5a68], ST = { t: [0x5e5e6e] }, L = 2 * R * Math.tan(Math.PI / 24) + .3, HAT = [0x1a1a22, 0x2a2a36];
    g.push(x0, y - .4, z0, 0); for (let i = 1; i < 24; i++) { const a = i / 24 * TAU, x = Math.sin(a) * R, z = Math.cos(a) * R; g.push(x, 0, z, a); great(g, 'mk_wall', g => { g.box(L, 9, 2.2, { p: [0, 4.5, 0], col: DS, tile: TILE.stone, uvS: .4 }); for (let k = 0; k < 3; k++) g.box(L / 6, 1, .6, { p: [-L / 2 + L / 6 + k * L / 3, 9.4, 1], col: 0x4a4a56 }); }, 'forts', 130, ST); g.pop(); cell.col.add({ x: x0 + x, z: z0 + z, hw: L / 2, hd: 1.3, yaw: a }); }
    for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU, x = Math.sin(a) * R, z = Math.cos(a) * R; g.push(x, 0, z, a); great(g, 'mk_tower', g => { g.cyl(3, 3.4, 14, 8, { p: [0, 7, 0], col: DS, tile: TILE.stone, uvS: .4 }); g.cone(3.6, 7.4, 8, { p: [0, 17.7, 0], col: HAT }); }, 'forts', 180, ST); g.pop(); cell.col.add({ x: x0 + x, z: z0 + z, r: 4 }); }
    great(g, 'mk_keep', g => { g.cyl(8, 9.5, 26, 10, { p: [0, 13, -4], col: DS, tile: TILE.stone, uvS: .3 }); g.cone(9.4, 13.2, 10, { p: [0, 32.6, -4], col: HAT }); g.box(3, 4.4, .3, { p: [0, 2.2, 5.2], col: 0x0a0a10 }); for (let k = 0; k < 10; k++) if (k % 3) g.box(.9, 3.6, .2, { p: [Math.sin(k * TAU / 10) * 8.7, 12.4, -4 + Math.cos(k * TAU / 10) * 8.7], r: [0, k * TAU / 10, 0], col: 0x7affc8, glow: 3 }); }, 'forts', 230, ST);
    g.push(0, 0, R); great(g, 'mk_gate', g => { for (const s of [-1, 1]) { g.cyl(2.6, 3, 12, 8, { p: [s * 5, 6, 0], col: DS, tile: TILE.stone, uvS: .4 }); g.cone(2.9, 5.6, 8, { p: [s * 5, 14.6, 0], col: HAT }); } g.box(7, 3, 2.4, { p: [0, 10.5, 0], col: DS, tile: TILE.stone, uvS: .4 }); }, 'forts', 190, ST); g.pop(); g.pop();
    cell.col.add({ x: x0, z: z0 - 4, r: 9.6 }); for (const s of [-1, 1]) { cell.col.add({ x: x0 + s * 5, z: z0 + R, r: 3.2 }); cell.col.add({ x: x0 + s * 3.5, z: z0 + 6.3, r: .45 }); } for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; cell.col.add({ x: x0 + Math.sin(a) * 10.4, z: z0 - 4 + Math.cos(a) * 10.4, r: .85 }); }
    cell.objs.push({ kind: 'touch', id: 'mournekeep', x: x0, y, z: z0 + 6.4, r: 2.4, name: 'The Keep of Mourne', verb: 'Try', act: () => X.mourneKeep?.() || X.toast?.('The door is cold enough to burn. It does not open for the living. Not yet.') });
    const I = ISLES.find(i => i.k === 'mourne'), lz = I.z + I.r * 1.102; const pg = cell.gb; pg.push(x0, 0, lz, 0); pg.box(3, .25, 16, { p: [0, 1.3, 0], col: 0x3a2a22, tile: TILE.planks, uvS: .6 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) pg.cyl(.15, .17, 7, 6, { p: [s * 1.4, -2, -7 + i * 3.5], col: 0x2a2026 }); pg.pop();
    cell.plat.push({ x: x0, z: lz, hw: 1.5, hd: 8, y: 1.42 }); spot('mourne', x0, z0 + 30); spot('mournelanding', x0, lz - 8); }      // the pier runs out from the beach (it used to lie buried in the hill)
  // things not to grow trees on
  for (const [x, z, r] of [[-90, -1028, 22], [90, -1028, 22], [GATE.x, GATE.z, 24]]) clears.push({ x, z, r });
}
EXTRA.push(build);
