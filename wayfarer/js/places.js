import {marketGeometry} from './marketArt.js';
import {gearGeometry,whenGear,goodsOf} from './gearart.js';
import { buildChest, buildCabinet } from './chests.js';
import {frontage,lanes} from "./townplans.js";
import { plinth } from './relief.js';
import { districts, foundry, facade, forgeCourt } from './districts.js';
import { exterior, gate, towerBands } from './architecture.js';
// Wayfarer: everything built. Halwick and its wall, Little Hollin, the farms, mill, graveyard, tower, camps and ruins,
// plus the insides of buildings and the Choir Catacombs. Each area has its own way of building, so nothing reads as a copy.
import * as THREE from './three.js';
import { G, S, X, TAU, clamp, mulberry32, strSeed, hash2 } from './core.js';
import { GB, shade, mix } from './geo.js';
import { M, toonMat } from './toon.js';
import { TILE } from './atlas.js';
import { roughWalls, poolWater, WATER } from './caverock.js';
import { hgt, flat, paintGround, clears, CGrid, ROADS, BRIDGE, addPlant, PR, WH, plantMesh, roadDist, LAKE, slopeAt, landOf } from './world.js';
import { KITS, KITLAND } from './kits.js';
import { ITEMS, SPELLS } from './data.js';
import { weaponMesh, shieldMesh } from './chars.js';
import { buildBeast } from './creatures.js';
import { dressP, propMesh, Street, modelled, great } from './propart.js';
import { dressGrid, stand, torch, put } from './dungeonart.js';

const STONE = [0x8f94a2, 0xc2c7d2], WOOD = [0x6c4629, 0x9a6a3c], DARKW = [0x4e3220, 0x74502e];
// ---------- small things, drawn at the builder's current spot ----------
export const P = {
  barrel: gb => { gb.lathe([[0, 0], [.3, 0], [.36, .25], [.37, .5], [.3, .9], [0, .9]], 9, { col: WOOD }); gb.cyl(.365, .365, .05, 9, { p: [0, .25, 0], col: 0x4a4a52, open: true }); gb.cyl(.345, .345, .05, 9, { p: [0, .68, 0], col: 0x4a4a52, open: true }); },
  crate: (gb, s = .8) => gb.box(s, s, s, { p: [0, s / 2, 0], col: [0xa87a48, 0xcf9c60], tile: TILE.crate, uvS: 1 / s }),
  sack: gb => { gb.sph(.32, 7, 6, { p: [0, .26, 0], s: [1, .9, .8], col: [0xb89a68, 0xdcc090] }); gb.cone(.1, .16, 5, { p: [0, .58, 0], col: 0xc8aa78 }); },
  chest: (gb, c = 0x8a5a2a) => { gb.box(.9, .45, .55, { p: [0, .225, 0], col: [shade(c, .75), c], tile: TILE.planks, uvS: 1.2 }); gb.cyl(.275, .275, .9, 8, { p: [0, .45, 0], r: [0, 0, Math.PI / 2], col: c }); for (const x of [-.36, 0, .36]) gb.box(.07, .5, .58, { p: [x, .26, 0], col: 0xd9a441 }); gb.box(.12, .14, .04, { p: [0, .42, .29], col: 0xd9a441 }); },
  table: (gb, w = 1.6, d = .9) => { gb.box(w, .08, d, { p: [0, .78, 0], col: WOOD, tile: TILE.planks, uvS: 1 }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gb.box(.09, .76, .09, { p: [x * (w / 2 - .1), .38, z * (d / 2 - .1)], col: DARKW }); },
  chair: gb => { gb.box(.45, .06, .45, { p: [0, .46, 0], col: WOOD }); gb.box(.45, .55, .06, { p: [0, .76, -.2], col: WOOD }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gb.box(.06, .46, .06, { p: [x * .19, .23, z * .19], col: DARKW }); },
  stool: gb => { gb.cyl(.2, .2, .06, 8, { p: [0, .45, 0], col: WOOD }); for (let i = 0; i < 3; i++) gb.cyl(.03, .03, .45, 4, { p: [Math.cos(i * 2.1) * .13, .22, Math.sin(i * 2.1) * .13], col: DARKW }); },
  bed: (gb, c = 0x3a62a8) => { gb.box(1.05, .3, 2.05, { p: [0, .27, 0], col: DARKW }); gb.box(.98, .16, 1.96, { p: [0, .48, 0], col: 0xf0e8d8 }); gb.box(.98, .08, 1.3, { p: [0, .58, .32], col: [shade(c, .8), c], tile: TILE.cloth, uvS: 1.5 }); gb.sph(.2, 7, 5, { p: [0, .62, -.72], s: [1.6, .5, 1], col: 0xffffff }); gb.box(1.1, .75, .1, { p: [0, .55, -1.05], col: WOOD }); gb.box(1.1, .45, .1, { p: [0, .4, 1.05], col: WOOD }); },
  shelf: (gb, w = 1.4, books = true) => { gb.box(w, 2, .38, { p: [0, 1, 0], col: DARKW }); if (books) gb.plane(w - .14, 1.84, { p: [0, 1, .195], col: 0xffffff, tile: TILE.books, uvFit: 1 }); else for (let i = 0; i < 3; i++) gb.box(w - .12, .05, .36, { p: [0, .45 + i * .6, .02], col: WOOD }); },
  cupboard: gb => { gb.box(1.1, 1.7, .5, { p: [0, .85, 0], col: WOOD, tile: TILE.planks, uvS: 1 }); gb.box(.04, 1.5, .02, { p: [0, .85, .26], col: 0x3a2618 }); for (const x of [-.12, .12]) gb.sph(.035, 5, 4, { p: [x, .9, .27], col: 0xd9a441 }); gb.box(1.2, .08, .56, { p: [0, 1.72, 0], col: DARKW }); },
  drawers: gb => { gb.box(.95, .85, .48, { p: [0, .425, 0], col: WOOD, tile: TILE.planks, uvS: 1 }); for (let i = 0; i < 3; i++) { gb.box(.85, .2, .02, { p: [0, .17 + i * .26, .25], col: shade(0x9a6a3c, 1.1) }); gb.sph(.03, 5, 4, { p: [0, .17 + i * .26, .27], col: 0xd9a441 }); } },
  counter: (gb, w = 3) => { gb.box(w, 1.0, .7, { p: [0, .5, 0], col: WOOD, tile: TILE.planks, uvS: 1 }); gb.box(w + .16, .08, .86, { p: [0, 1.04, 0], col: DARKW }); },
  hearth: gb => { gb.box(2.2, 2.6, .8, { p: [0, 1.3, 0], col: STONE, tile: TILE.stone, uvS: .6 }); gb.box(1.3, 1.1, .5, { p: [0, .6, .2], col: 0x1c1418 }); gb.box(2.4, .14, .95, { p: [0, 1.5, .05], col: DARKW }); for (let i = 0; i < 3; i++) gb.cyl(.07, .07, .7, 5, { p: [-.25 + i * .25, .14, .25], r: [0, .4 * (i - 1), Math.PI / 2], col: 0x4a3020 }); gb.ico(.2, 0, { p: [0, .32, .25], col: 0xffb030, glow: 1 }); },
  anvil: gb => { gb.cyl(.3, .36, .5, 8, { p: [0, .25, 0], col: WOOD, tile: TILE.bark, uvS: 1 }); gb.box(.6, .2, .26, { p: [0, .6, 0], col: [0x4a4a56, 0x6c6c7a] }); gb.cone(.12, .34, 6, { p: [.46, .62, 0], r: [0, 0, -Math.PI / 2], col: 0x5a5a68 }); gb.box(.3, .14, .2, { p: [0, .45, 0], col: 0x3a3a46 }); },
  forge: gb => { gb.box(1.8, .9, 1.4, { p: [0, .45, 0], col: STONE, tile: TILE.stone, uvS: .6 }); gb.box(1.3, .12, .9, { p: [0, .93, 0], col: 0x2a1c1c }); gb.ico(.34, 0, { p: [0, 1.0, 0], s: [1.5, .5, 1], col: 0xff7a20, glow: 1 }); gb.box(.7, 2.2, .7, { p: [0, 2.0, -.6], col: STONE, tile: TILE.stone, uvS: .6 }); gb.cone(.95, .9, 4, { p: [0, 1.7, -.2], r: [0, Math.PI / 4, 0], col: 0x5a5a68 }); },
  rack: gb => { for (const x of [-.8, .8]) gb.box(.08, 1.6, .08, { p: [x, .8, 0], col: DARKW }); for (const y of [.5, 1.4]) gb.box(1.7, .07, .07, { p: [0, y, 0], col: DARKW }); gb.box(1.4, .8, .03, { p: [0, .95, 0], col: [0xb8824a, 0xd8a468] }); },
  cauldron: gb => { gb.sph(.42, 9, 7, { p: [0, .45, 0], s: [1, .85, 1], col: [0x2a2a32, 0x4a4a56] }); gb.torus(.38, .05, 5, 10, { p: [0, .68, 0], r: [Math.PI / 2, 0, 0], col: 0x3a3a46 }); gb.cyl(.35, .35, .02, 9, { p: [0, .66, 0], col: 0x7ad860, glow: 1 }); for (let i = 0; i < 3; i++) gb.cyl(.04, .04, .3, 4, { p: [Math.cos(i * 2.1) * .3, .12, Math.sin(i * 2.1) * .3], col: 0x2a2a32 }); },
  alch: gb => { P.table(gb, 1.5, .8); gb.cyl(.12, .16, .14, 7, { p: [-.4, .9, 0], col: 0xd8d2c4 }); gb.cyl(.02, .03, .2, 4, { p: [-.36, 1.0, .04], r: [0, 0, .5], col: 0xb8b2a4 }); for (const [x, c] of [[.1, 0xe8504a], [.32, 0x4a9ae8], [.52, 0x7ad860]]) { gb.sph(.07, 6, 5, { p: [x, .9, -.1], col: c }); gb.cyl(.025, .025, .09, 5, { p: [x, .99, -.1], col: 0xd8d2c4 }); } },
  runebench: gb => { P.table(gb, 1.5, .8); gb.box(.5, .06, .4, { p: [0, .85, 0], col: 0x8f94a2 }); gb.ico(.07, 0, { p: [0, .93, 0], col: 0x7fe0ff, glow: 1 }); gb.box(.04, .04, .3, { p: [.4, .84, 0], r: [0, .5, 0], col: 0x5a5a68 }); },
  tanrack: gb => { for (const x of [-.8, .8]) { gb.cyl(.05, .06, 2, 5, { p: [x, 1, 0], r: [.14, 0, 0], col: DARKW }); gb.cyl(.05, .06, 2, 5, { p: [x, 1, -.5], r: [-.14, 0, 0], col: DARKW }); } gb.cyl(.04, .04, 1.8, 5, { p: [0, 1.9, -.25], r: [0, 0, Math.PI / 2], col: DARKW }); gb.box(1.3, 1.2, .03, { p: [0, 1.15, -.25], r: [.1, 0, 0], col: [0x9a6a3c, 0xc89a62] }); },
  well: gb => { gb.cyl(1.1, 1.2, .9, 12, { p: [0, .45, 0], col: STONE, tile: TILE.stone, uvS: .6, open: true }); gb.torus(1.1, .14, 5, 12, { p: [0, .9, 0], r: [Math.PI / 2, 0, 0], col: 0xc2c7d2 }); gb.cyl(1.0, 1.0, .02, 12, { p: [0, .5, 0], col: 0x2a70c8 }); for (const x of [-1, 1]) gb.box(.14, 2.2, .14, { p: [x, 1.6, 0], col: DARKW }); gb.cone(1.6, .8, 4, { p: [0, 3.0, 0], r: [0, Math.PI / 4, 0], col: [0xb84434, 0xe06048], tile: TILE.shingle, uvS: .7 }); gb.cyl(.07, .07, 2, 6, { p: [0, 2.3, 0], r: [0, 0, Math.PI / 2], col: DARKW }); },
  lamppost: gb => { gb.cyl(.07, .1, 3.1, 6, { p: [0, 1.55, 0], col: [0x3a3a46, 0x5a5a68] }); gb.box(.5, .06, .06, { p: [.2, 3.05, 0], col: 0x3a3a46 }); gb.box(.26, .34, .26, { p: [.42, 2.78, 0], col: 0xfff0b0, glow: 1 }); gb.cone(.24, .16, 4, { p: [.42, 3.02, 0], r: [0, Math.PI / 4, 0], col: 0x3a3a46 }); gb.cyl(.16, .2, .25, 6, { p: [0, .12, 0], col: 0x5a5a68 }); },
  signpost: gb => { gb.cyl(.06, .08, 2.4, 5, { p: [0, 1.2, 0], col: DARKW }); gb.box(1.0, .26, .05, { p: [.4, 2.1, 0], col: WOOD, tile: TILE.planks, uvS: 2 }); gb.box(.9, .24, .05, { p: [-.35, 1.75, 0], r: [0, .5, 0], col: WOOD, tile: TILE.planks, uvS: 2 }); },
  fence: (gb, L = 3) => { for (const x of [-L / 2, L / 2]) gb.box(.12, 1.1, .12, { p: [x, .55, 0], col: DARKW }); for (const y of [.45, .85]) gb.box(L, .09, .06, { p: [0, y, 0], col: WOOD }); },
  headstone: (gb, v = 0) => { if (v % 3 === 0) { gb.box(.6, .8, .16, { p: [0, .4, 0], col: STONE }); gb.cyl(.3, .3, .16, 8, { p: [0, .8, 0], r: [Math.PI / 2, 0, 0], col: 0xb4b9c6 }); } else if (v % 3 === 1) { gb.box(.14, 1.1, .12, { p: [0, .55, 0], col: STONE }); gb.box(.6, .14, .12, { p: [0, .8, 0], col: 0xb4b9c6 }); } else gb.box(.7, .6, .2, { p: [0, .28, 0], r: [.1, 0, .08], col: STONE, tile: TILE.rock, uvS: 1 }); gb.box(.8, .08, 1.7, { p: [0, .02, .9], col: 0x8a7458 }); },
  pillar: (gb, h = 4, broken = false) => { gb.box(1.2, .4, 1.2, { p: [0, .2, 0], col: STONE }); gb.cyl(.4, .46, h, 8, { p: [0, .4 + h / 2, 0], r: broken ? [.04, 0, .05] : [0, 0, 0], col: STONE, tile: TILE.crypt, uvS: .5 }); if (!broken) gb.box(1.1, .35, 1.1, { p: [0, h + .55, 0], col: 0xc2c7d2 }); },
  tent: (gb, c = 0xc8b088, s = 1) => { if (c === 0x7a2a1a || c === 0x8a5a3a || c === 0x5a4a3a) {
    gb.push(0,0,0,0,s);
    const h=c===0x7a2a1a?2.7:2.25;
    for(const a of [-1,1]){
      gb.poly([[0,h,-1.4],[0,h,1.4],[1.52*a,0,1.4],[1.52*a,0,-1.4]],{col:c,ds:1});
      gb.poly([[0,h,1.4],[1.52*a,0,1.4],[.65*a,0,1.4]],{col:shade(c,.77),ds:1});
      gb.box(.09,h+.25,.09,{p:[0,h/2,a*1.41],col:DARKW});
    }
    gb.poly([[0,h,-1.4],[1.52,0,-1.4],[-1.52,0,-1.4]],{col:shade(c,.55),ds:1});
    gb.box(.19,.14,3.15,{p:[0,h,0],col:0xedba68});gb.pop();return;
  }
  gb.cyl(1.24*s,1.40*s,.18*s,6,{p:[0,1.05*s,0],col:c===0x7a8a9a?0x96eaff:0xf1c57b});
  gb.cone(2.2 * s, 2.6 * s, 6, { p: [0, 1.3 * s, 0], col: [shade(c, .75), c], tile: TILE.cloth, uvS: .5 }); gb.cyl(.05, .05, 3.2 * s, 5, { p: [0, 1.6 * s, 0], col: DARKW }); gb.poly([[-.5 * s, 0, 1.92 * s], [.5 * s, 0, 1.92 * s], [0, 1.5 * s, 1.3 * s]], { col: 0x1c1418, ds: 1 }); },
  campfire: gb => { for (let i = 0; i < 7; i++) gb.ico(.16, 0, { p: [Math.cos(i * .9) * .55, .1, Math.sin(i * .9) * .55], col: 0x8f94a2, flat: 1 }); for (let i = 0; i < 4; i++) gb.cyl(.06, .07, .8, 5, { p: [0, .2, 0], r: [0, i * .8, 1.2], col: 0x4a3020 }); gb.ico(.22, 0, { p: [0, .32, 0], col: 0xffa020, glow: 1 }); },
  stall: (gb, c = 0xd04a3a) => { P.table(gb, 2.6, 1.1); for (const [x, z] of [[-1.3, -.6], [1.3, -.6], [-1.3, .6], [1.3, .6]]) gb.cyl(.045, .045, 2.6, 5, { p: [x, 1.3, z], col: DARKW }); gb.box(3.0, .08, 1.7, { p: [0, 2.62, .12], r: [.22, 0, 0], col: [shade(c, .85), c], tile: TILE.cloth, uvS: .9 }); },
  cart: gb => { gb.box(1.3, .5, 2.2, { p: [0, .85, 0], col: WOOD, tile: TILE.planks, uvS: 1 }); for (const x of [-.75, .75]) gb.cyl(.5, .5, .1, 10, { p: [x, .5, -.2], r: [0, 0, Math.PI / 2], col: DARKW }); for (const x of [-.4, .4]) gb.box(.07, .07, 1.6, { p: [x, .75, 1.8], col: DARKW }); },
  altar: gb => { gb.box(1.8, 1.0, .9, { p: [0, .5, 0], col: STONE, tile: TILE.stone, uvS: .7 }); gb.box(2.0, .1, 1.0, { p: [0, 1.05, 0], col: 0xf0e8d8 }); for (const x of [-.6, .6]) { gb.cyl(.04, .05, .3, 6, { p: [x, 1.25, 0], col: 0xd9a441 }); gb.ico(.05, 0, { p: [x, 1.45, 0], col: 0xffe080, glow: 1 }); } },
  pew: gb => { gb.box(2.2, .08, .5, { p: [0, .45, 0], col: WOOD }); gb.box(2.2, .6, .08, { p: [0, .75, -.24], col: WOOD }); for (const x of [-1.05, 1.05]) gb.box(.08, .8, .5, { p: [x, .4, 0], col: DARKW }); },
  desk: gb => { gb.box(1.5, .08, .8, { p: [0, .78, 0], col: DARKW }); gb.box(.45, .7, .7, { p: [-.5, .38, 0], col: WOOD, tile: TILE.planks, uvS: 1.2 }); gb.box(.08, .76, .7, { p: [.7, .38, 0], col: WOOD }); gb.box(.3, .04, .22, { p: [.2, .84, 0], r: [0, .2, 0], col: 0xf0e8d8 }); },
  bars: (gb, w = 3) => { for (let i = 0; i <= w / .28; i++) gb.cyl(.03, .03, 2.6, 5, { p: [-w / 2 + i * .28, 1.3, 0], col: 0x3a3a46 }); gb.box(w, .1, .1, { p: [0, 2.6, 0], col: 0x3a3a46 }); gb.box(w, .1, .1, { p: [0, .05, 0], col: 0x3a3a46 }); },
  statue: (gb, c = 0xc2c7d2) => { gb.box(.9, .5, .9, { p: [0, .25, 0], col: STONE }); gb.lathe([[.3, .5], [.34, .9], [.22, 1.6], [.3, 2.0], [.12, 2.2], [0, 2.2]], 8, { col: [shade(c, .8), c] }); gb.sph(.2, 8, 6, { p: [0, 2.4, 0], col: c }); },
  scarecrow: gb => { gb.cyl(.05, .05, 2, 5, { p: [0, 1, 0], col: DARKW }); gb.cyl(.04, .04, 1.4, 5, { p: [0, 1.5, 0], r: [0, 0, Math.PI / 2], col: DARKW }); gb.sph(.22, 7, 6, { p: [0, 1.95, 0], col: 0xc9b27a }); gb.cone(.36, .3, 8, { p: [0, 2.2, 0], col: 0x7a5a36 }); gb.box(.6, .7, .2, { p: [0, 1.35, 0], col: [0x7a4a3a, 0xa8684e] }); },
  board: gb => { for (const x of [-.9, .9]) gb.box(.12, 2.4, .12, { p: [x, 1.2, 0], col: DARKW }); gb.box(2, 1.3, .08, { p: [0, 1.6, 0], col: WOOD, tile: TILE.planks, uvS: 1 }); for (const [x, y] of [[-.5, 1.8], [.3, 1.7], [-.1, 1.3], [.6, 1.25]]) gb.box(.4, .5, .02, { p: [x, y, .05], r: [0, 0, (x + y) % .3 - .15], col: 0xf2e8cc }); gb.cone(1.3, .4, 4, { p: [0, 2.6, 0], r: [0, Math.PI / 4, 0], s: [1, 1, .3], col: 0xb84434 }); },
  waystone: gb => { gb.cyl(1.5, 1.7, .3, 10, { p: [0, .15, 0], col: STONE, tile: TILE.flag, uvS: .5 }); gb.box(.9, 3.4, .6, { p: [0, 2.0, 0], col: [0x7d8291, 0xc2c7d2], tile: TILE.rock, uvS: .4, def: v => { const t = v.y / 3.4 + .5; v.x *= 1.15 - t * .4; v.z *= 1.1 - t * .3; } }); gb.torus(.24, .05, 5, 10, { p: [0, 2.5, .28], col: 0x7fe0ff, glow: 1 }); gb.box(.05, .5, .05, { p: [0, 1.9, .3], col: 0x7fe0ff, glow: 1 }); },
  boat: gb => { gb.sph(1, 10, 6, { p: [0, .25, 0], s: [.75, .45, 2.0], col: [0x7a5232, 0xa87a48], tile: TILE.planks, uvS: .7, def: v => { if (v.y > .1) v.y = .1; } }); gb.box(1.2, .06, .3, { p: [0, .28, 0], col: DARKW }); },
  // a small sailing boat: the hull and mast are one piece; the sail is its own, so the boom can swing
  sailboat: gb => { P.boat(gb); gb.sph(1, 10, 6, { p: [0, .3, 0], s: [.6, .02, 1.78], col: 0x4a3020 }); gb.box(1.0, .06, .26, { p: [0, .36, -.3], col: DARKW }); gb.box(.95, .06, .26, { p: [0, .36, 1.05], col: DARKW }); gb.cyl(.045, .06, 2.95, 6, { p: [0, 1.72, .7], col: DARKW });
    gb.box(.06, .5, .28, { p: [0, .2, -2.0], col: DARKW }); gb.box(.05, .05, .5, { p: [0, .56, -1.74], col: DARKW }); gb.poly([[0, 3.18, .7], [0, 2.92, .7], [0, 3.05, .28]], { col: 0xc8452f, ds: 1 }); },
  sail: gb => { gb.box(.05, .05, 1.66, { p: [0, .78, -.83], col: DARKW }); gb.poly([[0, .86, -.06], [0, 3.02, -.03], [0, .86, -1.6]], { col: 0xf2ead6, ds: 1 }); for (const s of [-1, 1]) gb.poly([[0, 1.5, -.06], [0, 1.82, -.06], [0, 1.82, -.89], [0, 1.5, -1.12]], { p: [.03 * s, 0, 0], col: 0xc8452f, ds: 1 }); },
};
dressP(P);      // Build 16.38: the modelled pieces stand in front of these shapes (propart.js)
// ---------- houses ----------
// local frame: front faces +z. o: { w, d, h, floors, style: 'town'|'stone'|'cottage'|'log', wall, roof, gable, chimney, win, doorX, tower }
export function house(gb, o) {
  if(o.ward==='cragholm')return foundry(gb,o);
  if(o.ward){
    const [base,finish]=facade(o);
    exterior(gb,base,{...o,finish,shut:finish,style:o.ward==='lastember'?'log':'stone'});
    return;
  }
  if (o.archKey && exterior(gb,o.archKey,o)) return;
  if (o.kit && KITS[o.kit]) return KITS[o.kit](gb, o);
  const w = o.w, d = o.d, fl = o.floors || 1, h = (o.h || 3.0) * fl, base = .5, st = o.style || 'town', wall = o.wall ?? 0xf8eed6, roofC = o.roof ?? 0xd4543c, beam = o.beam ?? 0x6a4428, H1 = base + h;
  gb.box(w + .4, base, d + .4, { p: [0, base / 2, 0], col: STONE, tile: TILE.stone, uvS: .45 });
  const taper = v => { const t = v.y / h + .5; v.x *= 1.045 - t * .065; v.z *= 1.045 - t * .065; };
  if (st === 'stone') gb.box(w, h, d, { p: [0, base + h / 2, 0], col: [0xa2a7b5, 0xd4d8e2], tile: TILE.stone, uvS: .42, def: taper });
  else if (st === 'log') gb.box(w, h, d, { p: [0, base + h / 2, 0], col: [0x7a5232, 0xb8824a], tile: TILE.planks, uvS: .5, def: taper });
  else gb.box(w, h, d, { p: [0, base + h / 2, 0], col: [shade(wall, .8), wall], tile: TILE.plaster, uvS: .35, def: taper });
  if (st === 'town' || st === 'cottage') { const bc = [shade(beam, .8), beam];
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gb.box(.26, h + .05, .26, { p: [x * w / 2 * 1.0, base + h / 2, z * d / 2 * 1.0], col: bc, tile: TILE.planks, uvS: .6 });
    for (let f = 1; f <= fl; f++) { const y = base + h * f / fl - .1; gb.box(w + .16, .2, .16, { p: [0, y, d / 2], col: bc }); gb.box(w + .16, .2, .16, { p: [0, y, -d / 2], col: bc }); gb.box(.16, .2, d + .16, { p: [w / 2, y, 0], col: bc }); gb.box(.16, .2, d + .16, { p: [-w / 2, y, 0], col: bc }); }
    if (st === 'town') for (const x of [-w * .22, w * .22]) gb.box(.16, h, .1, { p: [x, base + h / 2, d / 2 + .01], col: bc }); }
  // roof
  const roof = (rw, rd, tile) => { const over = st === 'cottage' ? .85 : .6, s = rd / 2 + over, rh = s * (st === 'cottage' ? .78 : .92), sl = Math.hypot(s, rh) + .15, th = Math.atan2(rh, s), rc = [shade(roofC, .78), roofC];
    for (const sg of [1, -1]) gb.box(rw + over * 2, st === 'cottage' ? .34 : .2, sl, { p: [0, H1 + rh / 2 + .05, sg * s / 2], r: [sg * th, 0, 0], col: rc, tile, uvS: st === 'cottage' ? .5 : .55 });
    gb.box(rw + over * 2 + .1, .2, .3, { p: [0, H1 + rh + .08, 0], col: shade(roofC, .7) });
    for (const sx of [1, -1]) { const x = sx * rw / 2 * .985; gb.poly([[x, H1 - .05, rd / 2], [x, H1 - .05, -rd / 2], [x, H1 + rh, 0]], { col: st === 'stone' ? 0xc2c7d2 : st === 'log' ? 0xa87a48 : shade(wall, .92), ds: 1 });
      if (st !== 'stone') gb.box(.14, .14, rd * .7, { p: [x + sx * .04, H1 + .05, 0], col: beam }); }
    return rh; };
  const tile = st === 'cottage' ? TILE.thatch : TILE.shingle; let rh;
  if (o.gable) { gb.push(0, 0, 0, Math.PI / 2); rh = roof(d, w, tile); gb.pop(); } else rh = roof(w, d, tile);
  if (o.chimney !== false) { const cx = w * .28, cz = o.gable ? 0 : -d * .18; gb.box(.75, rh + 1.3, .75, { p: [cx, H1 + rh * .55, cz], col: STONE, tile: TILE.stone, uvS: .6 }); gb.box(.95, .16, .95, { p: [cx, H1 + rh * .55 + (rh + 1.3) / 2, cz], col: 0x7d8291 }); }
  // door, step, lantern
  const dx = o.doorX ?? 0, zf = d / 2 * 1.035;
  gb.box(1.7, 2.45, .3, { p: [dx, base + 1.2, zf], col: [shade(beam, .7), beam] }); gb.plane(1.3, 2.15, { p: [dx, base + 1.08, zf + .16], col: o.door ?? 0xb8824a, tile: TILE.door, uvFit: 1 });
  gb.box(1.9, .25, .8, { p: [dx, .13, d / 2 + .6], col: STONE }); gb.box(1.5, .25, .4, { p: [dx, .38, d / 2 + .35], col: STONE });
  gb.box(.2, .26, .2, { p: [dx + 1.15, base + 2.1, zf + .22], col: 0xfff0b0, glow: 1 }); gb.box(.08, .08, .3, { p: [dx + 1.15, base + 2.28, zf + .12], col: 0x3a3a46 });
  // windows (front, back, sides) with shutters and a flower box
  const win = (x, y, z, ry) => { gb.push(x, y, z, ry); gb.box(1.15, 1.15, .22, { col: [shade(beam, .7), beam] }); gb.plane(.9, .9, { p: [0, 0, .12], col: 0xfff6e0, tile: TILE.window, uvFit: 1, glow: 1 });
    if (st !== 'stone') { for (const sx of [-1, 1]) gb.box(.42, 1.0, .07, { p: [sx * .82, 0, .08], col: o.shut ?? 0x3f8f52, tile: TILE.planks, uvS: 1.5 }); gb.box(1.1, .2, .26, { p: [0, -.68, .2], col: DARKW }); for (let i = 0; i < 4; i++) gb.sph(.09, 5, 4, { p: [-.36 + i * .24, -.52, .22], col: [0xe8504a, 0xffd040, 0xff8ab0, 0xffffff][(i + (x * 3 | 0)) & 3] }); }
    gb.pop(); };
  const wy = base + (o.h || 3.0) * .58, nf = o.win ?? (w > 8 ? 2 : 1);
  for (let f = 0; f < fl; f++) { const y = wy + f * (o.h || 3.0), k = 1.03 - (f + .55) / fl * .05;
    for (let i = 0; i < nf; i++) { const x = (i === 0 ? -1 : 1) * (w * .5 - 1.5) * (nf === 1 ? (dx > 0 ? -1 : 1) : 1); if (f === 0 && Math.abs(x - dx) < 1.6) continue; win(x, y, d / 2 * k, 0); }
    if (f > 0 && Math.abs(dx) < 1) win(0, y, d / 2 * k, 0);
    win(w / 2 * k, y, d * .12, Math.PI / 2); win(-w / 2 * k, y, -d * .12, -Math.PI / 2); if (w > 7) win(w * .2, y, -d / 2 * k, Math.PI); }
  if (o.sign) { gb.box(.08, .08, 1.0, { p: [dx - 1.25, base + 2.75, zf + .5], col: 0x3a3a46 }); gb.box(.06, .7, .9, { p: [dx - 1.25, base + 2.3, zf + .7], col: o.sign, tile: TILE.planks, uvS: 1.4 }); }
  if (o.tower) { const tx = -w * .28, tz = -d * .3, th = H1 + rh + 3; gb.box(2.6, th, 2.6, { p: [tx, th / 2, tz], col: [0xa2a7b5, 0xd4d8e2], tile: TILE.stone, uvS: .42 }); gb.cone(2.3, 2.6, 4, { p: [tx, th + 1.3, tz], r: [0, Math.PI / 4, 0], col: [shade(roofC, .78), roofC], tile: TILE.shingle, uvS: .55 });
    for (const [ax, az, ry] of [[0, 1.31, 0], [1.31, 0, Math.PI / 2], [0, -1.31, Math.PI], [-1.31, 0, -Math.PI / 2]]) gb.box(.9, 1.3, .08, { p: [tx + ax, th - 1.2, tz + az], r: [0, ry, 0], col: 0x1c1418 }); gb.sph(.3, 8, 6, { p: [tx, th - 1.0, tz], s: [1, 1.1, 1], col: 0xd9a441 }); }
  return { H1, rh };
}

// ---------- registry ----------
export const BUILDINGS = {};       // key → { key, name, x, z, yaw, w, d, door:{x,z}, in:{...} }
export const DOORS = [];
let cell;
const yOf = (x, z) => hgt(x, z);
function building(key, name, x, z, yaw, o) {
  o = { ...o, archKey:key };
  if (o.kit === undefined) { const k = KITLAND[landOf(x, z)]; if (k) o = { ...o, kit: k, seed: x * .37 + z * .11 }; }
  [x,z,yaw]=frontage(key,flat,x,z,yaw);
  const y = yOf(x, z), gb = new GB();
  if(o.ward==='cragholm'&&!o.shell){const pg=new GB();plinth(pg,'cragholm',x,z,yaw,o.w,o.d,y-.12,hgt);cell.group.add(pg.mesh(M.world));}      // the plinth is ground, kept apart from the house so art.js can swap the house alone
  gb.push(x, y - .12, z, yaw); house(gb, o); gb.pop(); const bm = gb.mesh(M.world); cell.group.add(bm);
  cell.col.add({ x, z, hw: o.w / 2 + .25, hd: o.d / 2 + .25, yaw }); const s = Math.sin(yaw), c = Math.cos(yaw), dx = o.doorX ?? 0, fz = o.d / 2 + 1.0;
  const door = { x: x + dx * c + fz * s, z: z - dx * s + fz * c, yaw }; const b = BUILDINGS[key] = { key, name, x, y, z, yaw, w: o.w, d: o.d, door, kind: o.kind || 'house', owner: o.owner, lock: o.lock || 0, o, mesh: bm };
  if (o.chimney !== false && o.smoke !== false) cell.emit.push({ x: x + (o.w * .28) * c, y: y + .5 + (o.h || 3) * (o.floors || 1) + o.d * .5 + 1.2, z: z - (o.w * .28) * s, t: 'smoke' });
  cell.objs.push({ kind: 'door', x: door.x - s * .55, y, z: door.z - c * .55, r: 1.9, to: 'in_' + key, name, b, lock: o.lock || 0, lockId: 'd_' + key, key: o.key, owner: o.owner, hours: o.hours });
  return b;
}
const brk = (fn, x, z, yaw = 0, col = 0, k = 'furn', o = {}) => { (cell.brk = cell.brk || []).push({ fn, x, z, yaw, col, k, ...o }); };
const stat = (fn, x, z, yaw = 0, col = 0, s = 1) => { const gb = cell.gb; gb.push(x, yOf(x, z) - .04, z, yaw, s); fn(gb); gb.pop(); if (col) cell.col.add(typeof col === 'number' ? { x, z, r: col, low: col < .8 } : { x, z, ...col, yaw: (col.yaw || 0) + yaw }); };
function container(kind, loot, x, z, yaw, o = {}) { const fn = kind === 'chest' ? P.chest : kind === 'barrel' ? P.barrel : kind === 'crate' ? P.crate : kind === 'sack' ? P.sack : kind === 'drawers' ? P.drawers : kind === 'cupboard' ? P.cupboard : P.crate;
  const c = o.cell || cell, gb = c.gb; if (!o.hinged) { gb.push(x, (o.y ?? c.hgt(x, z)) - .02, z, yaw); fn(gb); gb.pop(); } c.col.add({ x, z, r: kind === 'chest' || kind === 'drawers' || kind === 'cupboard' ? .55 : .4, low: true });
  const ob = { kind: 'container', x, y: o.y ?? c.hgt(x, z), z, r: 1.7, cid: o.id || `${c.id}_c${c.nc = (c.nc || 0) + 1}`, loot, name: o.name || { chest: 'Chest', barrel: 'Barrel', crate: 'Crate', sack: 'Sack', drawers: 'Drawers', cupboard: 'Cupboard' }[kind], owner: o.owner, lock: o.lock || 0, key: o.key, items: o.items }; c.objs.push(ob); return ob; }
// a loose thing lying in the world that can be picked up (or stolen)
// what lives in Dunmere (riseThing in game.js brings it up): a neck, a head, and a lot of eye
export function lakeThing() { const gb = new GB(), dk = 0x1f3a3c, md = 0x3a6e66, lt = 0xa8d0b0;
  for (let i = 0; i < 6; i++) gb.sph(1, 10, 7, { p: [0, .3 + i * .62, Math.sin(i * .55) * .4 - .2], s: [.66 - i * .045, .52, .66 - i * .045], col: [dk, md] });
  for (let i = 0; i < 5; i++) gb.cone(.2, .55, 4, { p: [0, .9 + i * .62, Math.sin(i * .55) * .4 - .78], r: [-.7, 0, 0], col: dk });
  gb.sph(1, 12, 9, { p: [0, 4.05, .55], s: [.74, .6, 1.1], col: [md, dk] }); gb.sph(1, 9, 6, { p: [0, 3.8, 1.05], s: [.6, .28, .72], col: lt });
  for (const sx of [-1, 1]) { gb.sph(.3, 10, 8, { p: [sx * .56, 4.28, .8], s: [.45, 1, 1], col: 0xf4d648, glow: 1 }); gb.sph(.12, 8, 6, { p: [sx * .68, 4.28, .88], s: [.4, 1.6, .7], col: 0x0c0c08 }); gb.sph(.07, 6, 5, { p: [sx * .3, 3.95, 1.6], col: 0x0c0c08 }); }
  return gb.mesh(M.char); }
// a clay pot: it breaks (smashPot in game.js), and there is sometimes something in it
export function potMesh(big) { const gb = new GB(), s = big ? 1.35 : 1, hd = propMesh(big ? 'pot1' : 'pot0', M.char, { s }); if (hd) return hd; gb.push(0, 0, 0, 0, s); gb.lathe([[0, 0], [.15, 0], [.25, .14], [.27, .3], [.18, .45], [.21, .52], [0, .5]], 9, { col: [0x9a5a34, 0xd08a52] }); gb.cyl(.274, .274, .045, 9, { p: [0, .27, 0], col: 0xf0dcb4, open: true }); gb.pop(); return gb.mesh(M.char); }
function pot(c, x, z, o = {}) { const list = c.pots = c.pots || [], ob = { kind: 'pot', x, y: o.y ?? c.hgt(x, z), z, big: o.big, make: o.make, owner: o.owner, id: o.id || `${c.id}_pot${list.length}`, ry: hash2(x * 13, z * 29, 5) * TAU }; list.push(ob); return ob; }
// the timed runs (life.js): Dapple's post stops by the roads, Aldous's buoys round Pearler's Rock (moved into deep water when the Vale is built)
export const POSTSTOPS = [[100, -10.2, 0], [-3.5, -131, 1.57], [-104, 9.5, 0]], BUOYS = [[-20, 282], [-58, 284], [-90, 314], [-58, 352], [-22, 332]];
// a chest somebody half buried and did not come back for (see life.js)
export function buriedChest() { const gb = new GB();
  gb.sph(1, 12, 5, { p: [0, -.06, 0], s: [1.15, .3, 1.0], col: [0x5a4530, 0x8a6e4a] });      // the heap it was dug out of, and never put back
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4, r = .75 + (i % 3) * .2; gb.sph(.11 + (i % 2) * .05, 6, 4, { p: [Math.sin(a) * r, .1, Math.cos(a) * r], s: [1, .7, 1], col: 0x6a5238 }); }
  gb.push(.1, -.08, 0, .3, 1.05, .32, .14); P.chest(gb); gb.pop(); return gb.mesh(M.world); }
// Loose goods: the HD model where there is one, standing on the shelf or ground. The simple shape waits in its place.
const LYING = { torch: [Math.PI / 2, .05], lantern: [0, .335] };
export function itemMesh(id) {
  if (ITEMS[id]?.charm) id = ITEMS[id].base;      // charm.js: the cup looks like any other cup
  const it = id === 'x_tincrown' ? ITEMS.a_tincrown : ITEMS[id], worn = it?.type === 'armor' && it.look?.art; if (worn) { const m = X.lyingSuit?.(it, () => plainItem(id)); if (m) return m; }
  const key = it && it.type !== 'weapon' ? goodsOf(id, it, SPELLS[it.spell]) : '', lay = LYING[id];
  const set = m => { if (!lay) return m; const g = new THREE.Group(); m.rotation.z = lay[0]; m.position.y = lay[1]; g.add(m); return g; };
  const hd = key && gearGeometry(key, TOOL); if (hd) return set(new THREE.Mesh(hd, M.char));
  const m = plainItem(id); if (key && m.isMesh) whenGear(key, () => { m.geometry = gearGeometry(key, TOOL); if (lay) { m.rotation.z = lay[0]; m.position.y += lay[1]; } m.userData.onArt?.(); }); return m;
}
const TOOL = [0xcfd8e0, 0x6c4b2b, 0xd9a441];
function plainItem(id) {
  const it = ITEMS[id], gb = new GB(); if (!it) return new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .2), M.char);
  const market=marketGeometry(id);
  if(market){const m=new THREE.Mesh(market,M.char);whenGear(id==='f_harryapple'?'apple':id.slice(2),()=>{m.geometry=marketGeometry(id);});return m;}
  if (id === 'x_ledger') {
    gb.box(.28,.068,.34,{p:[0,.035,0],col:0x573126});
    gb.box(.268,.046,.32,{p:[.009,.035,0],col:0xf3d49a});
    gb.box(.027,.078,.35,{p:[-.131,.04,0],col:0x3c2119});
    for(const z of [-.12,.12]) gb.box(.28,.004,.014,{p:[0,.071,z],col:0xd3a851});
    gb.box(.145,.004,.071,{p:[0,.071,0],col:0xf1d8a4});
    return gb.mesh(M.char,true);
  }
  if (id === 'x_tag') {
    gb.box(.19,.016,.107,{p:[0,.012,0],col:0xb18a4c});
    gb.box(.177,.002,.095,{p:[0,.021,0],col:0x88734c});
    gb.torus(.023,.005,6,16,{p:[-.107,.014,0],r:[Math.PI/2,0,0],col:0xdabc73});
    for (const x of [-.06,0,.06]) gb.box(.007,.003,.05,{p:[x,.023,0],col:0xe0be7b});
    return gb.mesh(M.char,true);
  }
  if (id === 'x_piglet') return buildBeast('pig', { s: .5, col: 0x9a6a48, belly: 0xd8b890 }).root;
  if (it.type === 'weapon') { const m = weaponMesh(it.look, M.char); m.rotation.z = Math.PI / 2; m.position.y = .04; const g = new THREE.Group(); g.add(m); return g; }
  if (it.type === 'shield') { const m = shieldMesh(it.look, M.char); m.rotation.x = -Math.PI / 2 + .2; m.position.y = .1; const g = new THREE.Group(); g.add(m); return g; }
  if (id === 'x_star') { gb.ico(.17, 1, { p: [0, .2, 0], col: 0xfff2a8 }); for (let i = 0; i < 5; i++) { const a = i * 1.2566; gb.cone(.06, .26, 4, { p: [Math.cos(a) * .2, .2, Math.sin(a) * .2], r: [0, -a, -Math.PI / 2], col: 0xffe070 }); } return gb.mesh(M.flat); }      // still warm: drawn always lit
  else if (id === 'x_bell') { gb.lathe([[.02, .66], [.15, .64], [.21, .55], [.24, .38], [.28, .2], [.37, .06], [.4, 0], [.3, .01]], 14, { col: [0x3f7a62, 0x7ab894] }); gb.torus(.07, .02, 4, 10, { p: [0, .69, 0], col: 0x3f6a52 }); }
  else if (id === 'x_windreed') { gb.cyl(.022, .026, .42, 6, { p: [0, .03, 0], r: [Math.PI / 2, 0, 0], col: [0x8a9a4a, 0xc8d488] }); for (let i = 0; i < 3; i++) gb.box(.012, .03, .03, { p: [0, .055, -.08 + i * .07], col: 0x3a3a2a }); }
  else if (id === 'x_throwstick') { gb.push(0, .04, 0); gb.box(.5, .05, .1, { p: [.2, 0, 0], col: [0x7a5230, 0x9a7048] }); gb.box(.46, .05, .1, { p: [-.04, 0, .19], r: [0, -1.25, 0], col: [0x7a5230, 0x9a7048] }); gb.pop(); }
  else if (id === 'x_barrel') { gb.push(0, 0, 0, 0, .5); gb.lathe([[.02, 0], [.36, 0], [.45, .32], [.48, .6], [.45, .88], [.36, 1.18], [.02, 1.18]], 12, { col: [0x8a5e34, 0xa8784a] }); gb.pop(); }
  else if (id === 'x_stick') { gb.cyl(.025, .03, .62, 5, { p: [0, .03, 0], r: [Math.PI / 2, 0, 0], col: [0x6a4a2a, 0x8a6a42] }); gb.cyl(.015, .02, .2, 4, { p: [.06, .03, .12], r: [Math.PI / 2, -.6, 0], col: 0x7a5a36 }); }
  else if (id === 'x_marble' || id === 'x_lostmarble') { gb.sph(.08, 9, 7, { p: [0, .08, 0], col: [0x3a7ad0, 0xb8e8ff] }); gb.sph(.03, 6, 4, { p: [.03, .12, .04], col: 0xffffff }); }
  else if (id === 'x_crowfeather') { gb.box(.05, .012, .32, { p: [0, .02, 0], r: [0, .4, 0], col: [0x1c1c24, 0x3a3a46] }); gb.box(.008, .016, .38, { p: [0, .025, -.02], r: [0, .4, 0], col: 0x8a8a90 }); }
  else if (id === 'f_duck') { gb.sph(.15, 9, 6, { p: [0, .1, 0], s: [1.05, .6, 1.4], col: [0x6c5e48, 0xa09070] }); gb.sph(.075, 8, 5, { p: [0, .1, .26], col: 0x2e7a46 }); gb.box(.06, .02, .09, { p: [0, .09, .36], col: 0xe0a830 }); }
  else if (id === 'x_goldcarp') gb.sph(.2, 9, 6, { p: [0, .1, 0], s: [.6, .7, 1.6], col: [0xd89a20, 0xffd860] });
  else if (id === 'x_snare') { gb.torus(.2, .025, 4, 10, { p: [0, .03, 0], r: [Math.PI / 2, 0, 0], col: 0x4a4a52 }); gb.cyl(.07, .07, .025, 6, { p: [0, .02, 0], col: 0x6a6a72 }); for (let i = 0; i < 8; i++) { const a = i * .785; gb.cone(.02, .07, 3, { p: [Math.cos(a) * .2, .07, Math.sin(a) * .2], col: 0x3a3a42 }); } }      // jaws up
  else if (id === 'x_flour') { P.sack(gb); gb.box(.2, .02, .16, { p: [0, .5, .2], r: [.5, 0, 0], col: 0x7a5a36 }); }      // a sack looks like a sack
  else if (id === 'f_bun') gb.sph(.1, 7, 5, { p: [0, .075, 0], s: [1, .78, 1], col: [0xc8843c, 0xf2c878] });
  else if (it.type === 'potion') { const k = it.fx?.[0]?.[0], c = k === 'heal' ? 0xe8504a : k === 'mana' ? 0x4a9ae8 : k === 'stam' ? 0x5ac85a : 0xb48cff; gb.sph(.08, 7, 6, { p: [0, .08, 0], col: c }); gb.cyl(.03, .03, .08, 5, { p: [0, .18, 0], col: 0xe8e0d0 }); gb.cyl(.035, .035, .03, 5, { p: [0, .23, 0], col: 0x8a5a2a }); }
  else if (it.type === 'book') { const c = [0xb8483a, 0x3a62a8, 0x3f8f52, 0x7a4fa0, 0xd9a441][strSeed(id) % 5]; gb.box(.26, .06, .34, { p: [0, .03, 0], col: c }); gb.box(.24, .045, .32, { p: [.012, .03, 0], col: 0xf2e8cc }); gb.box(.26, .012, .34, { p: [0, .064, 0], col: c }); }
  else if (it.type === 'food') { if (id === 'f_bread') gb.sph(.12, 7, 5, { p: [0, .07, 0], s: [1.6, .7, 1], col: [0xc88a4a, 0xe8b46c] }); else if (id === 'f_cheese') gb.cyl(.13, .13, .09, 8, { p: [0, .045, 0], col: 0xf0c040 }); else if ((id === 'f_apple' || id === 'f_harryapple')) gb.sph(.07, 7, 6, { p: [0, .07, 0], col: 0xd83a30 });
    else if (id === 'f_ale') { gb.cyl(.07, .07, .16, 7, { p: [0, .08, 0], col: 0x9a6a3c }); gb.torus(.05, .012, 4, 6, { p: [.09, .09, 0], col: 0x6a4428 }); } else if (id === 'f_jam') { gb.cyl(.07, .07, .13, 7, { p: [0, .065, 0], col: 0xb82a4a }); gb.cyl(.075, .075, .03, 7, { p: [0, .14, 0], col: 0xf0e8d8 }); }
    else if (id === 'f_turnip') { gb.sph(.08, 6, 5, { p: [0, .07, 0], col: [0xf0e8f0, 0xb070c0] }); gb.cone(.04, .12, 4, { p: [0, .19, 0], col: 0x5aa84a }); } else gb.sph(.1, 7, 5, { p: [0, .07, 0], s: [1.3, .6, 1], col: it.raw ? 0xd86a6a : 0xa86a3a }); }
  else if (it.type === 'ingr') { gb.sph(.07, 6, 5, { p: [0, .05, 0], s: [1.2, .6, 1], col: 0x6cc04a }); gb.sph(.05, 5, 4, { p: [.05, .08, .02], col: 0xd8c8a0 }); }
  else if (it.type === 'ammo') { for (let i = 0; i < 4; i++) gb.cyl(.008, .008, .6, 4, { p: [i * .025, .03, 0], r: [Math.PI / 2, 0, 0], col: 0xc8a878 }); }
  else if (id === 'gold') { for (let i = 0; i < 5; i++) gb.cyl(.045, .045, .014, 7, { p: [(i % 3) * .06 - .06, .008 + (i > 2 ? .016 : 0), (i % 2) * .05], col: 0xffcf40 }); }
  else if (id.startsWith('gem')) gb.ico(.06, 0, { p: [0, .06, 0], col: id === 'gem_garnet' ? 0xd0304a : id === 'gem_pearl' ? 0xf4f0f8 : 0xffe880, flat: 1 });
  else if (id === 'x_cup' || id === 'x_goblet') { const c = id === 'x_goblet' ? 0xe8eef4 : 0x9a9aa6; gb.cyl(.055, .035, .09, 7, { p: [0, .12, 0], col: c }); gb.cyl(.012, .012, .06, 5, { p: [0, .05, 0], col: c }); gb.cyl(.04, .045, .02, 7, { p: [0, .01, 0], col: c }); }
  else if (id === 'x_plate') gb.cyl(.13, .1, .02, 9, { p: [0, .01, 0], col: 0x9a9aa6 }); else if (id === 'x_candle') { gb.cyl(.07, .08, .02, 7, { p: [0, .01, 0], col: 0xe8eef4 }); gb.cyl(.015, .02, .2, 5, { p: [0, .11, 0], col: 0xe8eef4 }); gb.cyl(.02, .02, .1, 5, { p: [0, .26, 0], col: 0xfff6e0 }); }
  else if (it.rune) { gb.box(.16, .04, .2, { p: [0, .02, 0], col: 0x8f94a2 }); gb.box(.02, .012, .12, { p: [0, .046, 0], col: { flame: 0xff7a20, wind: 0xa0f0e0, stone: 0xd8c8a0, blood: 0xd0303a, star: 0xfff080 }[it.rune] }); }
  else if (it.key) { gb.torus(.03, .008, 4, 7, { p: [0, .01, -.05], r: [Math.PI / 2, 0, 0], col: 0xd9a441 }); gb.box(.012, .012, .1, { p: [0, .01, .02], col: 0xd9a441 }); }
  else if (id === 'lockpick') gb.box(.01, .01, .14, { p: [0, .01, 0], col: 0x9a9aa6 }); else if (id === 'x_ring') gb.torus(.025, .008, 4, 8, { p: [0, .012, 0], r: [Math.PI / 2, 0, 0], col: 0xffcf40 });
  else if (id === 'torch' || id === 'lantern' || id === 'wicklamp' || id === 'wicklamp_lit') { gb.box(.1, .14, .1, { p: [0, .08, 0], col: id === 'wicklamp' ? 0x5a5a68 : 0xffe08a }); gb.cone(.09, .05, 4, { p: [0, .17, 0], col: 0x3a3a46 }); }
  else if (it.type === 'armor') { const c = it.look.col; if (it.slot === 'head') gb.sph(.14, 8, 5, { p: [0, .08, 0], s: [1, .8, 1], col: c }); else if (it.slot === 'feet') { for (const x of [-.07, .07]) gb.box(.08, .1, .2, { p: [x, .05, 0], col: c }); } else gb.box(.4, .08, .34, { p: [0, .04, 0], col: [shade(c, .8), c] }); }
  else gb.sph(.09, 6, 5, { p: [0, .07, 0], s: [1.2, .8, 1], col: [0x9a7a52, 0xc8a878] });
  return gb.mesh(M.char, true);
}
export function placeItem(c, id, x, y, z, o = {}) { const ob = { kind: 'item', item: id, n: o.n || 1, x, y, z, r: 1.5, owner: o.owner, id: o.id || `${c.id}_i${c.objs.length}`, ry: o.ry ?? hash2(x * 31, z * 17, 3) * TAU }; c.objs.push(ob); (c.loose = c.loose || []).push(ob); return ob; }

// ---------- Halwick ----------
const TOWN = [ // key, name, x, z, yaw, opts
  ['inn', 'The Wrong Cat', -13, -19, Math.PI / 2, { w: 12, d: 9, floors: 2, wall: 0xfbe9c6, roof: 0xc8452f, sign: 0xd9a441, kind: 'inn', owner: 'marta', gable: true, hours: [5, 26] }],
  ['smithy', "Coalhand's Smithy", -27, -9, 0, { w: 9, d: 7, style: 'stone', roof: 0x4a5a78, sign: 0x5a5a68, kind: 'smithy', owner: 'hetta', hours: [7, 20] }],
  ['houseB', 'Tallow House', -27, -25, 0, { w: 8, d: 7, wall: 0xf8dcc8, roof: 0x3f7fb8, owner: 'mtallow', lock: 1 }],
  ['houseB2', "Holloway's Rooms", -10, -34, Math.PI / 2, { w: 7, d: 6, wall: 0xf4f0d0, roof: 0x5a9a4a, owner: 'bryn', lock: 1, gable: true }],
  ['watch', 'The Watch-House', 13, -20, -Math.PI / 2, { w: 11, d: 8, style: 'stone', roof: 0x3a4f8a, sign: 0x3a62a8, kind: 'watch', owner: 'watch' }],
  ['temple', 'Temple of the Four', 29, -13, 0, { w: 10, d: 13, h: 4.2, style: 'stone', roof: 0x8a3a5a, kind: 'temple', owner: 'maren', tower: true, chimney: false, gable: true, hours: [6, 21] }],
  ['houseC', 'Marsh House', 14, -35, -Math.PI / 2, { w: 7, d: 6, wall: 0xe8f0e0, roof: 0xd08a2f, owner: 'edwin', lock: 1 }],
  ['houseD', "Mott's House", 25, -28, 0, { w: 6, d: 5.5, wall: 0xf8eed6, roof: 0x8a3a5a, owner: 'mott', lock: 2, gable: true }],
  ['bank', 'Mott & Nephew, Bankers', 13, 22, -Math.PI / 2, { w: 10, d: 8, style: 'stone', floors: 1, h: 3.6, roof: 0x2f6f73, sign: 0xffcf40, kind: 'bank', owner: 'mott', hours: [8, 17] }],
  ['registrar', "The Guild Registrar's Office", 28, 9, Math.PI, { w: 9, d: 7, floors: 2, wall: 0xf0e4d0, roof: 0x4a5a78, sign: 0xb8483a, kind: 'registrar', owner: 'tally', hours: [8, 17], lock: 0 }],
  ['wenlock', "Old Wenlock's House", 29, 26, -Math.PI / 2, { w: 7, d: 6, wall: 0xfbe9c6, roof: 0x3f7fb8, owner: 'wenlock', lock: 1, gable: true }],
  ['houseE', 'Dyer House', 13, 37, -Math.PI / 2, { w: 7, d: 6, wall: 0xf8dcc8, roof: 0xc8452f, owner: 'nan', lock: 1 }],
  ['store', "Odda's General Goods", -13, 21, Math.PI / 2, { w: 10, d: 8, wall: 0xf4f0d0, roof: 0x5a9a4a, sign: 0x3f8f52, kind: 'store', owner: 'odda', hours: [8, 19] }],
  ['tanner', "Bram's Tannery", -29, 10, Math.PI, { w: 9, d: 7, style: 'log', roof: 0x8a5a34, sign: 0x8a5a34, kind: 'tanner', owner: 'bram', hours: [7, 19] }],
  ['hobb', "Hobb's Workshop", -13, 36, Math.PI / 2, { w: 7, d: 6, wall: 0xe8f0e0, roof: 0xd08a2f, kind: 'workshop', owner: 'hobb', hours: [8, 19], gable: true }],
  ['houseF', 'Weaver House', -28, 26, Math.PI / 2, { w: 7, d: 6, wall: 0xfbe9c6, roof: 0x8a3a5a, owner: 'tobin', lock: 1 }],
  ['wallside', 'Wallside House', -37, -12, 0, { w: 7, d: 6, wall: 0xf2ead8, roof: 0x4a6a9a, owner: 'nobody', lock: 3, kind: 'home', gable: true, smoke: false }],
];
function buildHalwick() {
  const R = 47, wallGB = new GB(), y0 = flat('halwick').y;
  const N = 32; for (let i = 0; i < N; i++) { const a = i / N * TAU; if (i % 8 === 0) continue;      // gaps at N, E, S, W
    const x = Math.sin(a) * R, z = Math.cos(a) * R, L = 2 * R * Math.tan(Math.PI / N) + .3; cell.gb.push(x, y0 - .4, z, a);
    great(cell.gb, 'wl_wall', g => { g.box(L, 6, 1.7, { p: [0, 3, 0], col: [0x989daa, 0xcfd3dd], tile: TILE.stone, uvS: .4 }); g.box(L + .1, .3, 2.1, { p: [0, 6.1, 0], col: 0xb4b9c6 }); for (let k = 0; k < 4; k++) g.box(L / 8, .7, .5, { p: [-L / 2 + L / 8 + k * L / 4, 6.6, .8], col: 0xc2c7d2 }); }, null, 90, { t: [0xcfd3dd] });
    cell.gb.pop(); cell.col.add({ x, z, hw: L / 2, hd: .95, yaw: a }); }
  for (const [gx, gz, ry] of [[0, -R, 0], [R, 0, -Math.PI / 2], [0, R, Math.PI], [-R, 0, Math.PI / 2]]) { wallGB.push(gx, y0 - .4, gz, ry);
    for (const s of [-1, 1]) { { const roof = gz<0?0x295575:gx>0?0x427354:gz>0?0xba4631:0x91552b, g0 = cell.gb; g0.push(gx + Math.cos(ry) * s * 5.6, y0 - .4, gz - Math.sin(ry) * s * 5.6, ry); great(g0, 'wl_tower', g => { g.cyl(2.5, 2.9, 9, 10, { p: [0, 4.5, 0], col: [0x989daa, 0xd4d8e2], tile: TILE.stone, uvS: .4 }); g.cone(3.3, 3.4, 10, { p: [0, 10.7, 0], col: roof, tile: TILE.shingle, uvS: .5 }); }, null, 110, { t: [0xd4d8e2, shade(roof, 1.25)] }); g0.pop(); } wallGB.box(.13, .98, .02, { p: [s * 5.6, 2.6, -2.77], col: 0xfff0b0, glow: 1 }); cell.col.add({ x: gx + Math.cos(ry) * s * 5.6, z: gz - Math.sin(ry) * s * 5.6, r: 2.8 }); }
    cell.gb.push(gx, y0 - .4, gz, ry); great(cell.gb, 'wl_lintel', g => { g.box(7, 2.2, 1.8, { p: [0, 6.3, 0], col: [0x989daa, 0xcfd3dd], tile: TILE.stone, uvS: .4 }); g.box(7, .5, 2.2, { p: [0, 7.6, 0], col: 0xb4b9c6 }); }, null, 110, { t: [0xcfd3dd] }); cell.gb.pop(); wallGB.box(1.6, 2.6, .08, { p: [0, 5.6, -1.0], col: [0x2f4f9a, 0x4a78d0], tile: TILE.cloth, uvS: 1, sway: .05 }); wallGB.ico(.3, 0, { p: [0, 5.9, -1.06], col: 0xffcf40, s: [1, 1, .2] });
    gate(wallGB,gz<0?0:gx>0?1:gz>0?2:3); wallGB.pop(); }
  cell.group.add(wallGB.mesh(M.world));
  for (const [key, name, x, z, yaw, o] of TOWN) building(key, name, x, z, yaw, o);
  // the square: waystone, well, stalls, benches, lamps
  stat(P.waystone, 0, -5.5, 0, 1.3); cell.objs.push({ kind: 'waystone', x: 0, y: y0, z: -5.5, r: 2.6, name: 'Halwick Waystone', id: 'halwick' });
  stat(P.well, 6.5, 6.5, .5, 1.3); cell.objs.push({ kind: 'well', x: 6.5, y: y0, z: 6.5, r: 2.4, name: 'Town Well' });
  stat(g => P.stall(g, 0xd04a3a), -8, 8.5, -.6, { hw: 1.4, hd: .7 }); stat(g => P.stall(g, 0x3f7fb8), 8.5, -8, 2.5, { hw: 1.4, hd: .7 }); stat(g => P.stall(g, 0xd9a441), -9, -7, .7, { hw: 1.4, hd: .7 });
  for (const [x, z] of [[4, 4], [-4, 4], [4, -4], [-4, -4], [0, 26], [0, -30], [26, 0], [-26, 0], [20, 20], [-20, -20]]) { const lx = x + (Math.abs(x) < 1 ? 3.6 : 0), lz = z + (Math.abs(z) < 1 ? 3.6 : 0); lamp(lx, lz, Math.atan2(-lx, -lz)); }
  stat(P.board, 7.6, -14, -Math.PI / 2, { hw: 1, hd: .2 }); cell.objs.push({ kind: 'board', x: 6.8, y: y0, z: -14, r: 2.2, name: 'Watch Notice Board' });
  stat(P.tanrack, -29, 18, 0, { hw: .9, hd: .4 }); cell.objs.push({ kind: 'station', st: 'tan', x: -29, y: y0, z: 18.8, r: 2, name: 'Tanning Rack' }); stat(P.tanrack, -32, 20, .5, { hw: .9, hd: .4 });
  stat(P.anvil, -21, -4.4, 0, .45); stat(P.forge, -33, -4.2, 0, { hw: 1, hd: .9 }); cell.objs.push({ kind: 'station', st: 'smith', x: -21, y: y0, z: -3.6, r: 2, name: 'Anvil' }, { kind: 'station', st: 'smith', x: -33, y: y0, z: -2.8, r: 2.2, name: 'Forge' });
  stat(g => { g.box(5, .2, 5, { p: [0, 3.2, 0], col: [0x8a5a34, 0xb8824a], tile: TILE.thatch, uvS: .5, r: [.12, 0, 0] }); for (const [x, z] of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]]) g.cyl(.1, .12, 3.2, 6, { p: [x, 1.6, z], col: DARKW }); P.fence(g, 4); }, 39, 9, -Math.PI / 2, 0);
  stat(P.cart, 36.5, 13, .4, { hw: .8, hd: 1.3 }); stat(g => P.crate(g), 39.5, 12, .3, .5); stat(P.barrel, 38.3, 12.8, 0, .4);
  for (const [x, z, big] of [[-9.7, 9.9], [-9.1, 10.6, 1], [10.1, -9.3], [-17.2, -18.6], [-16.5, -18.9, 1], [-30.8, 16.6], [37.2, 11.4], [7.6, 16.9], [22.6, -22.8, 1], [-19.6, 14.2], [5.2, 8.2], [4.6, 7.4, 1]]) pot(cell, x, z, { big, owner: 'town' });
  for (const [k, x, z, ry] of [['barrel', -8.5, -26.5, 0], ['barrel', -8, -25.5, 0], ['crate', -18.5, 15, .3], ['crate', -18.4, 16.2, 0], ['barrel', 18, 18, 0], ['sack', -22, -3.6, 0], ['crate', 9, 26.8, .2], ['barrel', 21.5, -24, 0]]) container(k, k, x, z, ry, { owner: 'town' });
  // the lane behind the bank (see the Marsh case)
  cell.spots.bankback = { x: 19.5, z: 22 }; cell.spots.jail = { x: 13, z: -20 }; cell.spots.square = { x: 0, z: 0 }; cell.spots.stable = { x: 38, z: 6 };
  // Mabel Thatch's bread stall on the south street, and the bench by the well where Widow Harrow keeps the town informed
  // Fair Day (every seventh day; life.js shows or hides it): bunting over the square and Ma Pruett's sweet stall
  { const fg = new GB(), FL = [0xd8483a, 0xffcf40, 0x3a62a8, 0x3f8f52, 0xf4f0e8];
    const string = (x0, z0, x1, z1, h0, h1) => { const n = Math.max(4, Math.round(Math.hypot(x1 - x0, z1 - z0) / .9)), yaw = Math.atan2(x1 - x0, z1 - z0);
      for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, y = y0 + h0 + (h1 - h0) * u - Math.sin(u * Math.PI) * .7;
        if (i < n) { const u2 = (i + 1) / n, x2 = x0 + (x1 - x0) * u2, z2 = z0 + (z1 - z0) * u2, yb = y0 + h0 + (h1 - h0) * u2 - Math.sin(u2 * Math.PI) * .7, L = Math.hypot(x2 - x, yb - y, z2 - z); fg.cyl(.012, .012, L, 3, { p: [(x + x2) / 2, (y + yb) / 2, (z + z2) / 2], r: [Math.atan2(Math.hypot(x2 - x, z2 - z), yb - y), yaw, 0], col: 0xf4f0e8 }); }
        if (i > 0 && i < n) fg.cone(.17, .36, 3, { p: [x, y - .2, z], r: [Math.PI, yaw, 0], s: [1, 1, .25], col: FL[i % FL.length], sway: .25 }); } };
    for (const [a, b] of [[[4, 4], [4, -4]], [[4, -4], [-4, -4]], [[-4, -4], [-4, 4]], [[-4, 4], [4, 4]], [[4, 4], [11, 11]], [[-4, -4], [-11, -11]], [[-4, 4], [-11, 11]], [[4, -4], [11, -11]]]) string(a[0], a[1], b[0], b[1], 3.3, Math.abs(b[0]) > 5 ? 2.7 : 3.3);
    for (const [x, z] of [[11, 11], [-11, -11], [-11, 11], [11, -11]]) { fg.cyl(.06, .08, 2.8, 5, { p: [x, y0 + 1.4, z], col: DARKW }); fg.ico(.1, 0, { p: [x, y0 + 2.85, z], col: 0xffcf40 }); }
    fg.push(-11.2, y0, 1, Math.PI / 2); P.stall(fg, 0xd8483a); for (let i = 0; i < 5; i++) { fg.sph(.08, 6, 5, { p: [-.9 + i * .45, .95, -.1], col: 0xd83a30 }); fg.cyl(.01, .01, .25, 3, { p: [-.9 + i * .45, 1.1, -.1], col: 0xe8d8b0 }); } fg.pop();
    const fair = fg.mesh(M.world); fair.visible = false; cell.group.add(fair); cell.fair = fair; }
  stat(g => P.stall(g, 0xe8c070), 7.2, 15.4, -Math.PI / 2, { hw: 1.4, hd: .7 }); for (const [dz, id] of [[-.75, 'f_bread'], [0, 'f_bun'], [.75, 'f_bread']]) placeItem(cell, id, 7.2, y0 + .86, 15.4 + dz, { owner: 'mabel' });
  stat(g => { g.box(1.9, .08, .5, { p: [0, .46, 0], col: WOOD, tile: TILE.planks, uvS: 1 }); for (const s of [-1, 1]) g.box(.1, .46, .46, { p: [s * .8, .23, 0], col: DARKW }); g.box(1.9, .46, .07, { p: [0, .84, -.24], col: WOOD, tile: TILE.planks, uvS: 1 }); for (const s of [-1, 1]) g.box(.08, .6, .08, { p: [s * .8, .76, -.24], col: DARKW }); }, 10.5, 7.2, -Math.PI / 2, { hw: .95, hd: .32, low: true });
  // two ways down to the cellars under the Wrong Cat: a hatch against the back of the inn, and the smugglers' own hatch in the grass outside the wall
  { const hatch = g => { g.box(1.9, .5, 1.6, { p: [0, .25, 0], col: STONE, tile: TILE.stone, uvS: .6 }); g.box(1.7, .1, 1.66, { p: [0, .56, .02], r: [.3, 0, 0], col: WOOD, tile: TILE.planks, uvS: .8 }); for (const s of [-1, 1]) g.box(.1, .04, 1.56, { p: [s * .5, .625, .02], r: [.3, 0, 0], col: 0x3a3a46 }); g.box(.24, .06, .1, { p: [0, .5, .62], col: 0x3a3a46 }); };
    stat(hatch, -18.4, -17, -Math.PI / 2, { hw: .95, hd: .8, low: true }); cell.objs.push({ kind: 'door', x: -19.5, y: yOf(-19.5, -17), z: -17, r: 2, to: 'cellars', name: 'Cellar Hatch', lock: 2, lockId: 'd_cellarhatch' });
    stat(hatch, -36.5, 36.5, -Math.PI / 4, { hw: .95, hd: .8, low: true }); cell.objs.push({ kind: 'door', x: -37.3, y: yOf(-37.3, 37.3), z: 37.3, r: 2.2, to: 'cellars', at: { x: -30.4, z: 6, yaw: Math.PI / 2 }, name: 'A Hatch in the Grass', lock: 3, lockId: 'd_cellarback' }); }
}
function lamp(x, z, yaw = 0, id) { stat(P.lamppost, x, z, yaw, .15); const lx = x + Math.cos(yaw) * .42, lz = z - Math.sin(yaw) * .42; const ob = { kind: 'lamp', x: lx, y: yOf(x, z) + 2.8, z: lz, r: 1.5, bx: x, bz: z, id: id || `lamp${cell.lamps.length}`, name: 'Road Lamp' }; cell.lamps.push(ob); cell.objs.push(ob); return ob; }

// ---------- Little Hollin and the countryside ----------
function buildHollin() {
  const f = flat('hollin'), cx = f.x, cz = f.z, C = (key, name, dx, dz, yaw, o) => building(key, name, cx + dx, cz + dz, yaw, { style: 'cottage', roof: 0xe4c45a, beam: 0x5a3a22, h: 2.7, ...o });
  C('mayor', "The Mayor's House", 0, -20, 0, { w: 9, d: 7, floors: 2, wall: 0xfff4dc, owner: 'pell', shut: 0xc84a3a });
  C('school', 'The Old Schoolhouse', -19, -3, Math.PI / 2, { w: 8, d: 6, wall: 0xf4ecd8, owner: 'gubbins', shut: 0x3a62a8, gable: true, kind: 'school' });
  C('cotA', 'Reed Cottage', 17, -10, -Math.PI / 2, { w: 6.5, d: 5.5, wall: 0xffeed0, owner: 'tam', lock: 1, shut: 0x3f8f52 });
  C('cotB', 'Fenner Cottage', 18, 12, -Math.PI / 2, { w: 6.5, d: 5.5, wall: 0xf8f0e0, owner: 'ada', lock: 1, shut: 0xd9a441, gable: true });
  C('cotC', 'Lowe Cottage', 0, 21, Math.PI, { w: 7, d: 5.5, wall: 0xfff4dc, owner: 'jory', lock: 1, shut: 0x7a4fa0 });
  C('cotD', 'The Widow\'s Cottage', -18, 16, Math.PI / 2, { w: 6, d: 5.5, wall: 0xe8e8e0, owner: 'nobody', lock: 2, shut: 0x5a5a68, smoke: false });
  stat(P.well, cx, cz, 0, 1.3); cell.objs.push({ kind: 'well', x: cx, y: f.y, z: cz, r: 2.4, name: 'Hollin Well' });
  stat(P.waystone, cx + 8, cz + 3, -1, 1.3); cell.objs.push({ kind: 'waystone', x: cx + 8, y: f.y, z: cz + 3, r: 2.6, name: 'Little Hollin Waystone', id: 'hollin' });
  for (const [dx, dz, L, ry] of [[-9, -12, 5, 0], [9, -14, 5, .2], [-10, 10, 4, 1.2], [10, 20, 4, 1.4]]) brk(g => P.fence(g, L), cx + dx, cz + dz, ry, { hw: L / 2, hd: .12 }, 'fence');
  lamp(cx + 5, cz - 6, 2); lamp(cx - 6, cz + 5, -1); lamp(cx + 24, cz + 1, 1.6);
  for (let i = 0; i < 6; i++) stat(PR_stamp('apple'), cx - 30 + (i % 3) * 5, cz - 22 + Math.floor(i / 3) * 6, i, .3);
  cell.spots.hollin = { x: cx, z: cz };
  // Granny Wenlow, out in the wood
  const g = flat('granny'); building('granny', "Granny Wenlow's Cottage", g.x, g.z, .9, { w: 6.5, d: 5.5, style: 'cottage', roof: 0x7aa84a, wall: 0xf0e8d0, beam: 0x4a3020, h: 2.6, owner: 'granny', kind: 'granny', shut: 0x7a4fa0 });
  paintGround(g.x + 5, g.z + 6, 3.5, 2.5, .9, 0x8a6a48); for (let i = 0; i < 8; i++) addPlant(['sunwort', 'duskcap', 'hollin', 'tuskroot'][i % 4], g.x + 3.2 + (i % 4) * 1.4, g.z + 5 + Math.floor(i / 4) * 2, 'gr' + i, 'granny');
  stat(P.cauldron, g.x + 6.5, g.z - 1, 0, .5); cell.objs.push({ kind: 'station', st: 'alch', x: g.x + 6.5, y: g.y, z: g.z - 1, r: 2, name: "Granny's Cauldron", owner: 'granny' });
}
// a tree or a stone set down on purpose, as a model near by (wildart.js, propart.js); the haycock is always to hand
const PR_plain = k => g => g.stamp(PR[k].pr, 0, 0, 0, 0, 1), PR_stamp = k => k === 'hay' ? modelled('n_hay', PR_plain(k)) : gb => gb.street ? gb.street.add('n_' + k, k === 'willow' ? { sway: .3 } : null, PR_plain(k), [], gb.M, 60) : PR_plain(k)(gb);
// the fields: a patch of standing wheat, three turnips in a row, and the ridge they are planted on
const WHEAT = modelled('n_wheats', g => { for (let I = -1; I <= 1; I++) for (let J = -1; J <= 1; J++) g.cone(.34, 1 + hash2(I, J, 5) * .35, 5, { p: [I * 1.2 + hash2(I, J, 3) * .5, .5, J * 1.2 + hash2(I, J, 4) * .5], col: [0xa8862e, 0xf2da72], sway: .1 }); }, { sway: .3, tall: 1.2 });
const TURNIPS = modelled('n_turnips', g => { for (let j = -1; j <= 1; j++) g.cone(.2, .34, 5, { p: [(hash2(1, j, 6) - .5) * .3, .3, j * 1.2 + .6], col: [0x3f8a3a, 0x8ad050], sway: .05 }); });
const ridge = g => g.box(.7, .2, 17.6, { p: [0, .07, 0], col: [0x7a5a3a, 0x9a7650] }), furrow = g => gb0(g, 'n_furrow', ridge, 45), gb0 = (g, n, was, R) => g.street ? g.street.add(n, null, was, [], g.M, R) : was(g);
function farm(key, name, fk, crop, owner, o = {}) {
  const f = flat(fk), yaw = o.yaw ?? 0; building(key, name, f.x - 9, f.z - 6, yaw, { w: 8, d: 6.5, style: o.style || 'cottage', roof: o.roof ?? 0xd8b850, wall: 0xf8eed6, h: 2.7, owner, lock: 1, shut: 0xc84a3a });
  // barn
  const gb = cell.gb, barn = new GB();
  house(barn, { w: 7, d: 6, style: 'log', roof: 0xb8482f, chimney: false, win: 0, h: 3.2, gable: true, door: 0x7a4a2a });
  const mesh = barn.mesh(M.world);
  mesh.position.set(f.x-8, f.y-.1, f.z+9);
  mesh.rotation.y = Math.PI/2;
  cell.group.add(mesh);
  (cell.barns ||= []).push({key:key+'_barn',mesh});
  cell.col.add({ x: f.x - 8, z: f.z + 9, hw: 3.3, hd: 3.8 });
  if (crop) { const px = f.x + 8, pz = f.z; paintGround(px, pz, 9, 9, 0, 0xa8825a, 1); let n = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if ((i + j * 2 + 50) % (crop === 'wheat' ? 1 : 2) === 0) addPlant(crop, px + i * 2.4 + (j % 2) * .6, pz + j * 2.4, `${key}_${n++}`, owner);
    for (let i = -3; i <= 3; i++) { const x = px + i * 2.4; stat(furrow, x, pz); }
    if (crop === 'wheat') for (let ci = -2; ci <= 2; ci++) for (let cj = -2; cj <= 2; cj++) brk(WHEAT, px + ci * 3.6, pz + cj * 3.6, (ci * 7 + cj * 3 & 3) * Math.PI / 2, 0, 'crop', { owner, give: 'i_wheat', r: 1.9 });
    else for (let i = -3; i <= 3; i++) for (let cj = -2; cj <= 2; cj++) brk(TURNIPS, px + i * 2.4, pz + cj * 3.6, 0, 0, 'crop', { owner, give: 'f_turnip', r: 1.5 });
    for (const [dx, dz, L, ry] of [[0, -10.5, 20, 0], [0, 10.5, 20, 0], [10.5, 0, 20, Math.PI / 2]]) for (let k = 0; k < L / 4; k++) { const lx = -L / 2 + 2 + k * 4; brk(g => P.fence(g, 4), px + dx + Math.cos(ry) * lx, pz + dz - Math.sin(ry) * lx, ry, { hw: 2, hd: .12 }, 'fence', { owner }); }
    brk(P.scarecrow, px + 2, pz - 2, .4, .2, 'crow', { owner }); }
  brk(PR_stamp('hay'), f.x - 2, f.z + 12, 0, 1.2, 'hay', { owner }); brk(PR_stamp('hay'), f.x - 4.6, f.z + 13.5, 1, 1.2, 'hay', { owner }); container('barrel', 'barrel', f.x - 12.5, f.z - 2, 0, { owner }); container('sack', 'sack', f.x - 4.2, f.z + 6.2, 0, { owner }); container('crate', 'crate', f.x - 4.4, f.z + 7.5, .3, { owner });
  cell.spots[key] = { x: f.x, z: f.z, px: f.x + 8, pz: f.z };
}
// a work of the Vale: its model from art/props/vale.bin near by, the plain shape until that has come and from far off (Build 16.42)
const as = (n, R, was) => g => great(g, n, was, 'vale', R);
function buildCountry() {
  farm('farmN', 'Hartley Farm', 'farmN', 'turnip', 'hartley'); farm('farmW', 'Shrine Road Farm', 'farmW', 'wheat', 'barrow', { roof: 0xc8a040 }); farm('farmW2', 'Upper Farm', 'farmW2', 'wheat', 'ysolde'); farm('farmS', 'South Pasture', 'farmS', null, 'colm', { roof: 0xb8904a });
  { const f = flat('sty'); stat(g => { for (let k = 0; k < 4; k++) { g.push(0, 0, 0, k * Math.PI / 2); g.push(-2.25, 0, 4.5); P.fence(g, 4.5); g.pop(); g.push(2.25, 0, 4.5); P.fence(g, 4.5); g.pop(); g.pop(); } }, f.x, f.z, 0, 0); paintGround(f.x, f.z, 4.5, 4.5, 0, 0x8a6a48, 1);
    for (const [x, z, y] of [[0, 4.5, 0], [0, -4.5, 0], [4.5, 0, Math.PI / 2], [-4.5, 0, Math.PI / 2]]) cell.col.add({ x: f.x + x, z: f.z + z, hw: 4.6, hd: .12, yaw: y, low: true }); cell.spots.sty = { x: f.x, z: f.z }; placeItem(cell, 'x_piglet', f.x + 1.4, hgt(f.x + 1.4, f.z - 1), f.z - 1, { owner: 'barrow', id: 'piglet' }); }
  // the mill on the Hollin, with its wheel
  { const f = flat('mill'), b = building('mill', "Haskett's Mill", f.x, f.z, -1.1, { w: 8, d: 7, floors: 2, style: 'stone', roof: 0xa8482f, owner: 'haskett', kind: 'mill' });
    const wg = new GB(); for (let i = 0; i < 8; i++) { wg.box(.14, 5.2, .14, { r: [i * Math.PI / 8, 0, 0], col: DARKW }); wg.box(1.3, .08, .6, { p: [0, Math.cos(i * Math.PI / 4) * 2.5, Math.sin(i * Math.PI / 4) * 2.5], r: [i * Math.PI / 4, 0, 0], col: WOOD }); }
    wg.torus(2.6, .09, 4, 16, { r: [0, Math.PI / 2, 0], p: [-.6, 0, 0], col: DARKW }); wg.torus(2.6, .09, 4, 16, { r: [0, Math.PI / 2, 0], p: [.6, 0, 0], col: DARKW });
    { const wheel = wg.mesh(M.world); wheel.rotation.order = 'YXZ'; wheel.position.set(f.x - 5.6, f.y + 1.6, f.z + 2.9); wheel.rotation.y = -1.1; cell.group.add(wheel); cell.millWheel = wheel; }      // its own mesh, so that it can turn
    for (let i = 0; i < 4; i++) container('sack', 'sack', f.x + 5 + (i % 2) * .8, f.z - 4 - Math.floor(i / 2) * .8, i, { owner: 'haskett' }); cell.spots.mill = { x: f.x, z: f.z }; }
  // the Shrine of the Four on the shrine road
  { const f = flat('shrine'); stat(P.altar, f.x, f.z, 0, { hw: 1, hd: .5 }); for (let i = 0; i < 4; i++) stat(g => P.statue(g, [0xd8c8a0, 0xa8d0b0, 0xc8b8e0, 0xe0b0a0][i]), f.x + Math.cos(i * TAU / 4 + .78) * 4, f.z + Math.sin(i * TAU / 4 + .78) * 4, -i * TAU / 4 + 2.3, .5);
    paintGround(f.x, f.z, 5, 5, 0, 0xcfc8ba, 0); cell.spots.shrine = { x: f.x, z: f.z }; cell.objs.push({ kind: 'shrine', x: f.x, y: f.y, z: f.z + .9, r: 2.2, name: 'Shrine of the Four' }); lamp(f.x + 5.5, f.z - 3, 2.5); }
  // the old graveyard, the crypt, and Wick's lanterns
  { const f = flat('graveyard'), y = f.y; paintGround(f.x, f.z, 20, 18, 0, 0x7a9a5a, 0, 4); let n = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = f.x - 14 + c * 5.2 + (r % 2) * 1.2, z = f.z - 12 + r * 6.4; if (Math.abs(x - f.x) < 4 && r > 1) continue; stat(g => P.headstone(g, n), x, z, Math.PI + (hash2(c, r, 5) - .5) * .3, { hw: .35, hd: .12, low: true });
      cell.objs.push({ kind: 'grave', x, y, z: z - 1, r: 1.6, id: 'grave' + n, name: ['Grave of a soldier of the last war', 'An old Hollin grave', 'A grave, name worn off', 'Grave of someone called Pell'][n % 4] }); cell.graves.push({ x, z: z - .9 }); n++; }
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; if (Math.abs(a - Math.PI) < .16) continue; const x = f.x + Math.sin(a) * 24, z = f.z + Math.cos(a) * 21; if (roadDist(x, z) < 6.5) continue; stat(g => P.fence(g, 5.4), x, z, a, { hw: 2.7, hd: .12, low: true }); }
    const gb = cell.gb; gb.push(f.x + 2, y - .1, f.z + 8, Math.PI); house(gb, { w: 6, d: 5, style: 'stone', roof: 0x5a6078, chimney: false, win: 0, h: 3.2, gable: true, door: 0x4a4a56 }); for (const s of [-1, 1]) P.statue(gb.push(s * 2.4, 0, 3.4), 0x9aa0ae), gb.pop(); gb.pop();
    cell.col.add({ x: f.x + 2, z: f.z + 8, hw: 3.2, hd: 2.7 }); cell.objs.push({ kind: 'door', x: f.x + 2, y, z: f.z + 4.6, r: 2, to: 'catacombs', name: 'The Old Crypt', lock: 2, lockId: 'd_crypt', key: 'k_crypt' });
    building('wickhut', "The Gravedigger's Hut", f.x + 19, f.z + 20, Math.PI + .5, { w: 5.5, d: 4.5, style: 'log', roof: 0x6a7a4a, h: 2.6, owner: 'wick', lock: 1 });
    lamp(f.x - 22, f.z + 2, 1.57, 'wicklamp1'); lamp(f.x + 14, f.z + 17, 2.8, 'wicklamp2'); lamp(f.x + 2, f.z - 19, 0, 'wicklamp3'); cell.spots.graveyard = { x: f.x, z: f.z };
    // the old yew (Ned keeps a spot by it), and three sacks of somebody's flour at the raiders' fire
    stat(PR_stamp('oak2'), f.x - 19, f.z - 8, 1.3, .55, 1.22); cell.objs.push({ kind: 'touch', id: 'yew', x: f.x - 19, y, z: f.z - 8, r: 2.7, name: 'The Old Yew', say: 'The bark is cold. This tree is older than any of the graves.' });
    { const x = f.x - 16.8, z = f.z - 6.6, h = hgt(x, z); cell.gb.push(x, h, z); great(cell.gb, 'k_mound', g => g.sph(.62, 8, 5, { p: [0, -.3, 0], s: [1, .4, 1], col: 0x6a5238 }), null, 40); cell.gb.pop(); cell.objs.push({ kind: 'dig', id: 'yewdig', x, y: h, z, r: 1.8, name: 'Soft Earth' }); }      // where Pip buried one for safekeeping
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + .7, r = 7 + (i * 5 % 11); addPlant('gravebloom', f.x + Math.cos(a) * r, f.z + Math.sin(a) * r * .8 - 2, 'gyb' + i); } }
  // Harron's tower on its crag
  { const f = flat('tower'), gb = new GB(); gb.push(f.x, f.y - .2, f.z, 0);
    gb.cyl(3.4, 4.2, 13, 12, { p: [0, 6.5, 0], col: [0x9196a6, 0xd0d4de], tile: TILE.stone, uvS: .4 }); gb.cyl(4.2, 3.6, 1, 12, { p: [0, 13.4, 0], col: 0xb4b9c6 }); gb.cone(4.6, 6, 12, { p: [0, 16.9, 0], col: [0x4a2f7a, 0x7a5ac0], tile: TILE.shingle, uvS: .5, def: v => { if (v.y > 2) v.x += .7; } });
    gb.box(1.7, 2.5, .4, { p: [0, 1.25, 4.0], col: DARKW }); gb.plane(1.3, 2.15, { p: [0, 1.1, 4.22], col: 0x7a5ac0, tile: TILE.door, uvFit: 1 }); for (const [a, y] of [[.9, 5], [2.4, 8.5], [4.1, 6], [5.4, 10.5]]) { gb.push(Math.sin(a) * 3.75, y, Math.cos(a) * 3.75, a); gb.box(1.0, 1.3, .2, { col: DARKW }); gb.plane(.8, 1.1, { p: [0, 0, .11], col: 0xfff0c0, tile: TILE.window, uvFit: 1, glow: 1 }); gb.pop(); }
    towerBands(gb); gb.ico(.5, 1, { p: [.7, 20.2, 0], col: 0xff9040, glow: 1 }); gb.pop(); const tm = gb.mesh(M.world); cell.group.add(tm); cell.col.add({ x: f.x, z: f.z, r: 4.1 });
    cell.spots.tower = { x: f.x, z: f.z };
    BUILDINGS.tower = { key: 'tower', name: "Harron's Tower", x: f.x, y: f.y, z: f.z, yaw: 0, w: 7, d: 7, door: { x: f.x, z: f.z + 5.4, yaw: 0 }, kind: 'tower', owner: 'corwin', mesh: tm, artY: f.y - .2 };
    cell.objs.push({ kind: 'door', x: f.x, y: f.y, z: f.z + 4.8, r: 2, to: 'in_tower', name: "Harron's Tower", b: BUILDINGS.tower, owner: 'corwin', lock: 0, lockId: 'd_tower' }); }
  // the Gilt camp in the east hills
  { const f = flat('raid'); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (Math.abs(a - 4.2) < .25) continue; const x = f.x + Math.sin(a) * 17, z = f.z + Math.cos(a) * 17; stat(as('o_palisade', 60, g => { for (let k = -2; k <= 2; k++) g.cyl(.2, .24, 3.2 + (k & 1) * .3, 5, { p: [k * .95, 1.6, 0], col: WOOD, tile: TILE.bark, uvS: .6 }), g.cone(.2, .5, 5, { p: [k * .95, 3.4 + (k & 1) * .3, 0], col: 0xb8824a }); }), x, z, a, { hw: 2.5, hd: .3 }); }
    for (const [dx, dz, ry, c] of [[-7, -5, .8, 0xb8922e], [6, -7, -.6, 0xa87a48], [8, 5, -2, 0xb8922e], [-6, 7, 2.4, 0xc8b088]]) stat(g => P.tent(g, c), f.x + dx, f.z + dz, ry, 1.9);
    stat(P.campfire, f.x, f.z, 0, .6); cell.fires.push({ x: f.x, y: f.y + .5, z: f.z }); cell.objs.push({ kind: 'station', st: 'cook', x: f.x, y: f.y, z: f.z, r: 2, name: 'Campfire' });
    for (const [dx, dz, id] of [[2.2, -2.6, 'flour1'], [-2.8, 1.8, 'flour2'], [3, 3.4, 'flour3']]) placeItem(cell, 'x_flour', f.x + dx, hgt(f.x + dx, f.z + dz) + .05, f.z + dz, { id });
    for (const [x, z] of [[58, 4.5], [-112, 17.5], [13, 118]]) clears.push({ x, z, r: 3.5 });      // where the other tinker stands
    // the post stops (red boxes on posts) and Aldous's buoys round Pearler's Rock: the timed runs in life.js go past them
    for (const [x, z, ry] of POSTSTOPS) stat(as('o_post', 45, g => { g.cyl(.07, .08, 1.1, 6, { p: [0, .55, 0], col: DARKW }); g.box(.5, .55, .4, { p: [0, 1.35, 0], col: [0xa8302a, 0xd8483a] }); g.cyl(.25, .25, .4, 10, { p: [0, 1.62, 0], r: [Math.PI / 2, 0, 0], col: 0xd8483a }); g.box(.3, .04, .02, { p: [0, 1.45, .21], col: 0x2a1a14 }); g.ico(.07, 0, { p: [0, 1.22, .21], s: [1, 1, .3], col: 0xffcf40 }); }), x, z, ry, .3);
    for (const q of BUOYS) { for (let k = 0; k < 24 && hgt(q[0], q[1]) > -1.6; k++) { const d = Math.hypot(q[0] - LAKE.x, q[1] - LAKE.z) || 1; q[0] -= (q[0] - LAKE.x) / d * 3; q[1] -= (q[1] - LAKE.z) / d * 3; }
      const gb = cell.gb; gb.push(q[0], -.08, q[1], 0); as('o_buoy', 70, gb => { gb.sph(.5, 10, 7, { p: [0, .12, 0], s: [1, .8, 1], col: [0xf4f0e8, 0xd8483a] }); gb.cyl(.035, .035, 1.3, 5, { p: [0, .9, 0], col: 0x3a3a42 }); gb.box(.42, .26, .02, { p: [.22, 1.38, 0], col: 0xffcf40, sway: .2 }); })(gb); gb.pop(); }
    // the poachers' camp in the Tuskwood, east of the Varr, and their snares through the trees
    clears.push({ x: -292, z: 4, r: 9 }); stat(g => P.tent(g, 0x5a5a3a), -295.5, 1, .6, 1.9); stat(P.campfire, -291, 5.5, 0, .6); cell.fires.push({ x: -291, y: hgt(-291, 5.5) + .5, z: 5.5 }); stat(P.tanrack, -287.5, 1.5, -.5, { hw: .9, hd: .4 });
    for (const [x, z, id] of [[-300, 15, 'snare1'], [-283, -7, 'snare2'], [-307, -9, 'snare3'], [-277, 13, 'snare4'], [-297, 24, 'snare5'], [-309, -34, 'snare6']]) placeItem(cell, 'x_snare', x, hgt(x, z) + .03, z, { id });
    // Ambrose Pellow's sure thing: three stones by the river, south of the bridge, and something under them
    { let x = -160, z = 104; while (hgt(x, z) < 1.2 && x < -110) x += 2; x += 3; clears.push({ x, z, r: 4 });
      stat(as('o_stones3', 45, g => { g.ico(.42, 0, { p: [0, .25, 0], s: [1.2, .7, 1], col: 0x8a8a92, flat: 1 }); g.ico(.3, 0, { p: [.1, .68, 0], s: [1.1, .7, 1], col: 0x9a9aa2, flat: 1 }); g.ico(.2, 0, { p: [0, 1.0, .05], col: 0xa8a8b0, flat: 1 }); }), x, z, .7, .7, 1.25);
      cell.objs.push({ kind: 'dig', id: 'amb', x: x + 1.2, y: hgt(x + 1.2, z + .4), z: z + .4, r: 1.9, name: 'Soft Earth' }); cell.spots.ambrose = { x, z }; }
    // the Meadow Stingers' nests, built (Mabel says) out of her honey
    for (const [x, z, id] of [[138, 52, 'nestA'], [160, 112, 'nestB'], [-338, 106, 'nestC']]) { clears.push({ x, z, r: 5 }); stat(as('o_nest', 45, g => { for (let i = 0; i < 4; i++) g.sph(.44 - i * .085, 9, 6, { p: [0, .24 + i * .27, 0], s: [1, .62, 1], col: i % 2 ? 0xcdbd8c : 0xa8956a }); g.sph(.1, 6, 5, { p: [0, .42, .38], s: [1, 1.25, .5], col: 0x2a2018 }); }), x, z, id === 'nestA' ? .6 : 2.2, .5);
      cell.objs.push({ kind: 'container', x, y: hgt(x, z), z, r: 1.9, cid: id, loot: 'none', name: "A Stingers' Nest", lock: 0, items: id === 'nestA' ? [['i_honey', 2], ['x_lostmarble', 1]] : [['i_honey', 2]] }); }
    container('chest', 'camp', f.x + 9.5, f.z + 6.5, -2, { lock: 2, name: "Sorrel's Strongbox", owner: 'gilt' }); container('crate', 'camp', f.x - 9, f.z - 3, 0, { owner: 'gilt' }); container('barrel', 'barrel', f.x - 8, f.z - 2, 0, { owner: 'gilt' }); cell.spots.raid = { x: f.x, z: f.z }; }
  // the Ossuary: a war ruin, sealed by the third article of the Law
  { const f = flat('ossuary'), gb = cell.gb; paintGround(f.x, f.z, 16, 16, 0, 0x9a96a8, 0, 6);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; stat(g => P.pillar(g, 3 + (i * 7 % 4), i % 3 === 0), f.x + Math.sin(a) * 15, f.z + Math.cos(a) * 15, a, .7); }
    gb.push(f.x, f.y - .1, f.z, .3); as('o_ossuary', 150, gb => { gb.cyl(7, 7.6, 1.2, 14, { p: [0, .6, 0], col: STONE, tile: TILE.crypt, uvS: .4 }); gb.box(4.5, 3.6, 5, { p: [0, 3, -1], col: [0x7d8291, 0xb4b9c6], tile: TILE.crypt, uvS: .4 }); gb.box(5.2, .6, 5.6, { p: [0, 5.0, -1], col: 0x9aa0ae });
    gb.plane(1.8, 2.6, { p: [0, 2.5, 1.53], col: 0x5a5a68, tile: TILE.door, uvFit: 1 }); gb.box(2.6, .3, .3, { p: [0, 2.6, 1.7], r: [0, 0, .5], col: 0xb8483a }); gb.box(2.6, .3, .3, { p: [0, 2.6, 1.7], r: [0, 0, -.5], col: 0xb8483a }); })(gb); gb.pop();
    // Build 12.8: the platform can be climbed (Rod: "can't jump onto the platform"). Its edge stops you only below its
    // top; its top counts as ground, laid as strips that follow the round edge; the house in the middle stays solid.
    { const top = f.y + 1.1; cell.col.add({ x: f.x, z: f.z, r: 7.3, top }); cell.col.add({ x: f.x, z: f.z - 1, hw: 2.35, hd: 2.6, yaw: 0 }); cell.plat = cell.plat || []; for (let zz = -7; zz <= 7; zz += .5) { const hw = Math.sqrt(Math.max(0, 7.45 * 7.45 - zz * zz)); if (hw > .3) cell.plat.push({ x: f.x, z: f.z + zz, hw, hd: .26, y: top }); } }
    cell.objs.push({ kind: 'door', x: f.x + .8, y: f.y + 1.2, z: f.z + 2.6, r: 6.6, to: 'ossuary', name: 'The Ossuary', lock: 5, lockId: 'd_ossuary', key: 'k_ossuary', sealed: 'ossOpened' }); cell.spots.ossuary = { x: f.x, z: f.z }; }
  // Gharro's Folly: half a tower and a lot of scaffolding
  { const f = flat('folly'), gb = cell.gb; gb.push(f.x, f.y - .2, f.z); as('o_folly', 150, gb => { gb.cyl(4.2, 4.8, 7, 12, { p: [0, 3.5, 0], col: [0xc8b88a, 0xf4e8c0], tile: TILE.stone, uvS: .4 }); gb.cyl(3.9, 4.2, 2.2, 12, { p: [0, 8.1, 0], col: 0xf4e8c0, tile: TILE.stone, uvS: .4, def: v => { if (v.y > 0) v.y -= Math.abs(Math.sin(Math.atan2(v.z, v.x) * 2.5)) * 1.6; } });
    for (let i = 0; i < 6; i++) { const a = i * 1.05; gb.cyl(.08, .08, 9, 5, { p: [Math.cos(a) * 5.4, 4.5, Math.sin(a) * 5.4], col: WOOD }); if (i < 5) gb.box(5.6, .1, 1, { p: [Math.cos(a + .52) * 5.2, 3 + (i % 2) * 3, Math.sin(a + .52) * 5.2], r: [0, -a - .52 + Math.PI / 2, 0], col: WOOD, tile: TILE.planks, uvS: 1 }); }
    gb.box(1.9, 2.6, .4, { p: [0, 1.3, 4.6], col: 0xd9a441 }); gb.plane(1.4, 2.2, { p: [0, 1.15, 4.82], col: 0xffe9a0, tile: TILE.door, uvFit: 1 }); gb.box(1.6, 3, .08, { p: [2.6, 4.6, 4.5], col: [0xd9a441, 0xffe070], tile: TILE.cloth, uvS: 1, sway: .06 });
    // the builder's deck on top, and the scaffold that reaches it
    gb.cyl(3.75, 3.75, .2, 12, { p: [0, 9.2, 0], col: WOOD, tile: TILE.planks, uvS: .6 }); gb.box(.9, .5, .6, { p: [-1.6, 9.55, -1.2], col: DARKW }); gb.box(.5, .06, .7, { p: [-1.6, 9.83, -1.2], r: [0, .3, 0], col: 0xf2ead2 }); for (const y of [1.2, 2.5, 3.8, 5.1, 6.4, 7.7, 9]) gb.box(.9, .08, .08, { p: [5.35, y, .5], r: [0, Math.PI / 2, 0], col: DARKW }); for (const z of [.08, .92]) gb.box(.09, 9.8, .09, { p: [5.35, 4.9, z], col: DARKW }); gb.box(1.7, .1, .9, { p: [4.5, 9.25, .5], col: WOOD, tile: TILE.planks, uvS: 1 }); })(gb); gb.pop();
    cell.col.add({ x: f.x, z: f.z, r: 4.9, top: f.y + 9.1 }); cell.objs.push({ kind: 'sealed', x: f.x, y: f.y, z: f.z + 5.2, r: 2.2, name: "Gharro's Folly (the door is barred from inside)", id: 'folly' }); cell.spots.folly = { x: f.x, z: f.z };
    // the deck on top can be stood on
    cell.plat.push({ x: f.x, z: f.z, hw: 3, hd: 3, y: f.y + 9.1 }); cell.spots.follytop = { x: f.x - .4, z: f.z + 1.6 }; placeItem(cell, 'x_lostmarble', f.x - 1.4, f.y + 9.14, f.z + 2.3, { id: 'marble_folly' });
    cell.objs.push({ kind: 'climb', up: 1, need: 30, x: f.x + 5.9, y: f.y, z: f.z + .5, r: 2, name: 'The scaffolding', to: { x: f.x + 2.2, z: f.z + .5, yaw: -Math.PI / 2 } }, { kind: 'climb', x: f.x + 2.7, y: f.y + 9.1, z: f.z + .5, r: 1.3, name: 'The scaffolding', to: { x: f.x + 6.9, z: f.z + .5, yaw: Math.PI / 2 } });
    stat(g => P.tent(g, 0xffe070, 1.1), f.x + 9, f.z + 6, -2.2, 2); stat(P.campfire, f.x + 5, f.z + 9, 0, .6); cell.fires.push({ x: f.x + 5, y: f.y + .5, z: f.z + 9 }); }
  // the dock on Dunmere
  { const f = flat('dock'), gb = cell.gb; gb.push(f.x, 0, f.z + 12, 0); as('o_dock', 90, gb => { gb.box(3, .25, 20, { p: [0, 1.0, 0], col: WOOD, tile: TILE.planks, uvS: .6 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) gb.cyl(.16, .18, 3.4, 6, { p: [s * 1.4, -.2, -9 + i * 3.6], col: DARKW }); })(gb); gb.pop();
    cell.plat.push({ x: f.x, z: f.z + 12, hw: 1.6, hd: 10, y: 1.12 });
    // the netmender's boat is its own mesh, because it goes where it is taken
    { const hg = new GB(); P.sailboat(hg); const sg = new GB(); P.sail(sg); const grp = new THREE.Group(), sail = sg.mesh(M.world); grp.add(hg.mesh(M.world)); sail.position.set(0, 0, .7); grp.add(sail); cell.group.add(grp);
      const home = { x: f.x + 3.6, z: f.z + 22.5, yaw: .5 }; grp.position.set(home.x, -.08, home.z); grp.rotation.y = home.yaw; cell.boat = { grp, sail, home, bob: 0, ob: { kind: 'boat', x: home.x, y: 0, z: home.z, r: 3.6, name: 'The Patience', owner: 'aldous' } }; cell.objs.push(cell.boat.ob);
      cell.noBoat = [{ x: f.x, z: f.z + 12, hw: 2.35, hd: 11 }, { x: BRIDGE.x, z: BRIDGE.z, hw: BRIDGE.len / 2 + 1, hd: BRIDGE.w / 2 + 1.6 }]; }
    building('fisher', "The Netmender's Hut", f.x - 9, f.z - 3, .6, { w: 5.5, d: 4.5, style: 'log', roof: 0x5a8a9a, h: 2.5, owner: 'aldous', lock: 1 }); container('barrel', 'barrel', f.x - 4, f.z + 1, 0, { owner: 'aldous', items: [['f_fish', 4]] }); cell.objs.push({ kind: 'fishing', x: f.x, y: 1.1, z: f.z + 21, r: 2.6, name: 'End of the Pier' }); cell.spots.dock = { x: f.x, z: f.z + 4 }; }
  // Pearler's Rock, out in Dunmere: a willow, a cold camp, a chest somebody left in a hurry, and the best fishing on the lake
  { const f = flat('islet'); stat(PR_stamp('willow'), f.x - 2.6, f.z - 2.2, 1.1, .46, 1.15); stat(PR_stamp('rock0'), f.x + 4.8, f.z + 2.6, .4, 1.1, 1.5); stat(PR_stamp('rock1'), f.x - 5.4, f.z + 3.4, 2.2, .9, 1.2); stat(PR_stamp('rock2'), f.x + 1.4, f.z - 5.8, 4.1, .8, 1.1);
    stat(g => { for (let i = 0; i < 7; i++) g.ico(.16, 0, { p: [Math.cos(i * .9) * .55, .1, Math.sin(i * .9) * .55], col: 0x8f94a2, flat: 1 }); for (let i = 0; i < 3; i++) g.cyl(.06, .07, .7, 5, { p: [0, .12, 0], r: [0, i * 1.1, 1.45], col: 0x2a2420 }); }, f.x + 1.2, f.z + .8, 0, .5);
    stat(g => P.tent(g, 0xb8a888, .8), f.x + 4.1, f.z - 2.3, -2.2, 1.3);
    container('chest', 'chest', f.x - 1.2, f.z + 3.9, 2.6, { lock: 2, key: 'k_pearler', id: 'isletchest', name: "The Pearler's Chest", items: [['gem_pearl', 3], ['gold', 45], ['x_boot', 1], ['b_chart', 1]] });
    placeItem(cell, 'k_pearler', f.x + .4, hgt(f.x + .4, f.z + 1.7) + .04, f.z + 1.7, { id: 'isletkey' });
    placeItem(cell, 'b_pearler', f.x + 2.7, hgt(f.x + 2.7, f.z - .9) + .04, f.z - .9, { id: 'isletnote' }); placeItem(cell, 'x_lostmarble', f.x - 1.6, hgt(f.x - 1.6, f.z - 1) + .04, f.z - 1, { id: 'marble_islet' });
    cell.objs.push({ kind: 'fishing', x: f.x, y: f.y, z: f.z + 8.4, r: 2.6, name: "Pearler's Rock", luck: .14, big: 1 }); cell.spots.islet = { x: f.x, z: f.z }; }
  // the bridge over the Hollin
  { const gb = cell.gb, b = BRIDGE; gb.push(b.x, b.y, b.z, Math.PI / 2 + b.yaw); as('o_bridge', 170, gb => { gb.box(b.w, 1.0, b.len + 6, { p: [0, -.52, 0], col: STONE, tile: TILE.stone, uvS: .4 }); for (const s of [-1, 1]) { gb.box(.6, 1.1, b.len + 6, { p: [s * (b.w / 2 - .1), .5, 0], col: [0x989daa, 0xcfd3dd], tile: TILE.stone, uvS: .4 }); for (const z of [-b.len / 2 - 2.6, b.len / 2 + 2.6]) gb.box(.9, 1.7, .9, { p: [s * (b.w / 2 - .1), .8, z], col: 0xc2c7d2 }); }
    for (const z of [-5, 5]) gb.box(b.w + .2, 3.4, 2.4, { p: [0, -2.6, z], col: [0x6d7282, 0x989daa], tile: TILE.stone, uvS: .4 }); })(gb); gb.pop();
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw); for (const sg of [-1, 1]) cell.col.add({ x: b.x + sg * s * (b.w / 2 - .1), z: b.z + sg * c * (b.w / 2 - .1), hw: b.len / 2 + 3, hd: .35, yaw: b.yaw, low: true }); }
  // standing stones, with something left under one
  { const f = flat('stones'); for (let i = 0; i < 7; i++) stat(PR_stamp('menhir'), f.x + Math.sin(i * .9) * 8, f.z + Math.cos(i * .9) * 8, i * .9, .6, 1 + (i % 3) * .15); container('chest', 'chestGood', f.x, f.z, .4, { lock: 3, name: 'Buried Strongbox', items: [['r_stone', 1], ['b_luck', 1]] }); cell.spots.stones = { x: f.x, z: f.z }; }
  // the made peoples at the edges of the Vale
  // the Beast-Graves: where the Varr put what they hunt, under antler and stone
  { const f = flat('beastgraves'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, r = 3.4 + (i % 2) * 1.7, x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r;
      stat(as('o_cairn', 45, g => { g.ico(.36, 0, { p: [0, .22, 0], s: [1.25, .75, 1], col: 0x8e8e96, flat: 1 }); g.ico(.24, 0, { p: [.04, .6, 0], col: 0xa2a2aa, flat: 1 }); for (const s of [-1, 1]) { g.cyl(.025, .035, .5, 4, { p: [s * .16, .98, 0], r: [0, 0, -s * .5], col: 0xf0e6d0 }); g.cyl(.018, .025, .24, 4, { p: [s * .31, 1.16, 0], r: [0, 0, -s * 1.15], col: 0xf0e6d0 }); } }), x, z, a + 1.6, .45); }
    cell.objs.push({ kind: 'touch', id: 'beastgraves', verb: 'Stand a while', x: f.x, y: f.y, z: f.z, r: 2.6, name: 'The Beast-Graves', say: 'Antler and stone. Each marker is a beast the Varr hunted, and thanked.' }); cell.spots.beastgraves = { x: f.x, z: f.z }; }
  { const f = flat('varr'); for (const [dx, dz, ry] of [[-5, -4, .9], [5, -5, -.7], [0, 7, 3]]) stat(g0 => { P.tent(g0, 0xa87a52, 1.15); as('o_tusks', 60, g => { for(const s of [-1,1]){
      g.cone(.14,1.55,5,{p:[s*.39,3.39,0],r:[0,0,-s*.6],col:0xf0e6d0});
      for(let i=0;i<(dx<0?1:dx>0?2:3);i++)g.cone(.078,.58,4,{p:[s*(.27+.16*i),3.45+.2*i,0],r:[0,0,s*.22],col:0xffe8b5});
    } })(g0); }, f.x + dx, f.z + dz, ry, 2.1);
    stat(P.campfire, f.x, f.z, 0, .6); cell.fires.push({ x: f.x, y: f.y + .5, z: f.z }); cell.objs.push({ kind: 'station', st: 'cook', x: f.x, y: f.y, z: f.z, r: 2, name: 'Campfire' }); stat(P.tanrack, f.x + 6, f.z + 3, -1, { hw: .9, hd: .4 }); cell.objs.push({ kind: 'station', st: 'tan', x: f.x + 5.4, y: f.y, z: f.z + 3.4, r: 2, name: 'Hide Rack' });
    stat(as('o_totem', 80, g => { g.cyl(.3, .4, 4.4, 7, { p: [0, 2.2, 0], col: WOOD, tile: TILE.bark, uvS: .6 }); for (let i = 0; i < 3; i++) { g.ico(.45, 0, { p: [0, 1.2 + i * 1.3, .1], col: [0xc84a3a, 0xe8c040, 0x3f8f52][i], flat: 1 }); for (const s of [-1, 1]) g.cone(.1, .9, 5, { p: [s * .6, 1.5 + i * 1.3, 0], r: [0, 0, -s * 1.1], col: 0xf0e6d0 }); } }), f.x - 2, f.z - 8, .3, .6); cell.spots.varr = { x: f.x, z: f.z }; }
  { const f = flat('grael'); stat(as('o_grael', 110, g => { g.sph(3.2, 12, 8, { p: [0, 0, 0], s: [1, .95, 1], col: [0x6a6e78, 0xa8a090], tile: TILE.stone, uvS: .4 }); for(const s of [-1,1])g.box(.42,1.63,.64,{p:[s*.79,.815,2.9],col:0x59505a});
    g.box(2.2,.43,.95,{p:[0,1.74,2.76],col:0x69646a});
    g.box(1.2, 1.5, .5, { p: [0, .8, 3.0], col: 0x1c1418 }); g.ico(.5, 0, { p: [0, .7, 2.9], col: 0xff7a20, glow: 1 }); g.cyl(.5, .7, 2.2, 8, { p: [0, 3.6, 0], col: STONE }); }), f.x, f.z - 4, 0, 3.2);
    stat(P.anvil, f.x + 5, f.z + 2, 0, .45); cell.objs.push({ kind: 'station', st: 'smith', x: f.x + 5, y: f.y, z: f.z + 2.8, r: 2, name: 'Grael Anvil' }, { kind: 'station', st: 'smith', x: f.x, y: f.y, z: f.z - .4, r: 2.2, name: 'The Kiln' }); stat(P.cart, f.x - 6, f.z + 3, 1.2, { hw: .8, hd: 1.3 }); cell.fires.push({ x: f.x, y: f.y + 1, z: f.z - 1 }); cell.spots.grael = { x: f.x, z: f.z }; }
  { const f = flat('sallow'); for (let i = 0; i < 5; i++) { const a = i * 1.26; stat(as('o_blamp', 60, g => { g.cyl(.06, .08, 3, 5, { p: [0, 1.5, 0], col: 0x5a5a68 }); g.box(.3, .4, .3, { p: [0, 3.1, 0], col: 0xa0e8ff, glow: 1 }); g.cone(.3, .2, 4, { p: [0, 3.4, 0], r: [0, Math.PI / 4, 0], col: 0x3a3a46 }); }), f.x + Math.cos(a) * 5, f.z + Math.sin(a) * 5, 0, .15); }
    stat(g => P.tent(g, 0x7a8a9a, .9), f.x, f.z - 1, 2.6, 1.7); cell.spots.sallow = { x: f.x, z: f.z }; cell.fires.push({ x: f.x, y: f.y + 2.6, z: f.z + 3, c: [.4, .8, 1] }); }
  // dens and lairs
  { const f = flat('wolfden'); for (let i = 0; i < 6; i++) stat(PR_stamp('rock' + i % 3), f.x + Math.cos(i * 1.05 + 2) * 6, f.z + Math.sin(i * 1.05 + 2) * 6, i, .95 * (2 + (i % 2)), 2 + (i % 2)); stat(PR_stamp('bones'), f.x + 1, f.z + 2, 1, 0); stat(PR_stamp('bones'), f.x - 2, f.z - 1, 3, 0); cell.spots.wolfden = { x: f.x, z: f.z }; }
  { const f = flat('bristle'); paintGround(f.x, f.z, 6, 6, 0, 0x7a6248, 1, 4); stat(PR_stamp('log'), f.x + 5, f.z, 1, 0); stat(PR_stamp('bones'), f.x - 2, f.z + 3, 2, 0); cell.spots.bristle = { x: f.x, z: f.z }; }
  { const f = flat('hollowoak'), gb = cell.gb; gb.push(f.x, f.y - .3, f.z); as('o_oak', 220, gb => { gb.lathe([[5.2, 0], [3.6, 2], [3.0, 7], [3.4, 11]], 10, { col: [0x5a3c26, 0x8a6038], tile: TILE.bark, uvS: .35 }); for (const [x, y, z, s] of [[0, 15, 0, 8], [6, 12, 2, 5.5], [-5.5, 12.5, -3, 5.8], [1, 12, 6.5, 5], [-1, 19, -1, 5]]) gb.sph(1, 10, 8, { p: [x, y, z], s: [s, s * .78, s], col: [0x2a7a3a, 0x7acb4a], tile: TILE.leaf, uvS: .3, sway: .2 });
    gb.box(2.2, 3, .6, { p: [0, 1.5, 3.9], col: 0x1c1418 }); })(gb); gb.pop(); cell.col.add({ x: f.x, z: f.z, r: 4.2 }); cell.objs.push({ kind: 'door', x: f.x, y: f.y, z: f.z + 4.6, r: 3.2, to: 'oak', web: 'oakOpen', name: 'The Hollow Oak' }); { const wg = new GB(); for (let k = 0; k < 6; k++) wg.box(.06, 3.4, .05, { p: [f.x - 1.1 + k * .44, f.y + 1.35, f.z + 4.25], r: [0, 0, (k - 2.5) * .3], col: 0xe9ecea }); for (let k = 0; k < 3; k++) wg.box(2.6, .05, .05, { p: [f.x, f.y + .6 + k * .9, f.z + 4.27], r: [0, 0, (k - 1) * .12], col: 0xe9ecea }); cell.oakWeb = wg.mesh(M.world); cell.group.add(cell.oakWeb); } cell.spots.hollowoak = { x: f.x, z: f.z }; }
  { const f = flat('mines'), gb = cell.gb; gb.push(f.x, f.y - .2, f.z, -.6); as('o_mine', 120, gb => { for (const s of [-1, 1]) gb.box(.4, 3.4, .4, { p: [s * 1.6, 1.7, 0], col: DARKW }); gb.box(4, .4, .5, { p: [0, 3.5, 0], col: DARKW }); gb.box(3, 3.2, .3, { p: [0, 1.6, -.3], col: 0x1c1418 }); for (let i = 0; i < 5; i++) gb.ico(.8, 0, { p: [-1.2 + i * .6, .5 + (i % 2) * .5, .2], col: 0x8f94a2, flat: 1 }); })(gb); gb.pop(); cell.col.add({ x: f.x, z: f.z, r: 2.4 }); { const c = Math.cos(.6), s = Math.sin(.6); for (const [u, v, r] of [[0, -3.1, 2.9], [-3.0, -1.1, 1.7], [3.1, -1.2, 1.8]]) cell.col.add({ x: f.x + u * c - v * s, z: f.z + u * s + v * c, r }); }
    cell.objs.push({ kind: 'door', x: f.x - .9, y: f.y, z: f.z + 1.3, r: 3.4, to: 'mines', name: 'The Mines under the Waste', rubble: 'minesOpen' }); for (let i = 0; i < 5; i++) addPlant(i < 3 ? 'iron' : 'silver', f.x + Math.cos(i * 1.3 + 1) * 9, f.z + Math.sin(i * 1.3 + 1) * 9, 'mine' + i); cell.spots.mines = { x: f.x, z: f.z }; }
  // the roads: lamps (the Lantern Compact's work), signposts, and the closed passes
  let li = 0; for (const rd of ROADS.slice(0, 4)) { let acc = 20; for (let i = 0; i < rd.p.length - 1; i++) { const [ax, az] = rd.p[i], [bx, bz] = rd.p[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      while (acc < L) { const x = ax + ux * acc - uz * 3.4, z = az + uz * acc + ux * 3.4; if (Math.max(Math.abs(x), Math.abs(z)) < WH - 30 && Math.hypot(x, z) > 60 && hgt(x, z) > .8) lamp(x, z, Math.atan2(uz, -ux) + Math.PI / 2 + Math.PI, 'road' + li++); acc += 44; } acc -= L; } }
  // washing out on the line in Little Hollin and at the farms, flapping in the wind
  { const gw = cell.gb, COLS = [0xf4f0e4, 0xd0402e, 0x3a6ac8, 0xf0c030, 0xe8e0c8, 0x6aa84a];
    for (const k of ['hollin', 'farmN', 'farmW', 'farmS']) { const s = cell.spots[k]; if (!s) continue;
      for (let tr = 0; tr < 40; tr++) { const a = tr * 2.1 + 1, r = 8 + (tr % 5) * 3, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r, ry = a + Math.PI / 2, dx = Math.cos(ry) * 2.2, dz = -Math.sin(ry) * 2.2;
        if (s.px !== undefined && Math.abs(x - s.px) < 12 && Math.abs(z - s.pz) < 12) continue;      // not over the crops
        if ([[x - dx, z - dz], [x, z], [x + dx, z + dz]].some(([qx, qz]) => cell.col.resolve({ x: qx, z: qz }, .7) || hgt(qx, qz) < .6 || roadDist(qx, qz) < 2.2 || slopeAt(qx, qz) > .5)) continue;
        gw.push(x, hgt(x, z), z, ry); for (const sx of [-2.2, 2.2]) gw.cyl(.05, .06, 2, 5, { p: [sx, 1, 0], col: WOOD });
        gw.box(4.4, .02, .02, { p: [0, 1.92, 0], col: 0xd8d0c0 });
        for (let i = 0; i < 5; i++) { const w = .45 + hash2(tr, i, 3) * .3, hh = .5 + hash2(i, tr, 4) * .35; gw.box(w, hh, .02, { p: [-1.7 + i * .85, 1.9 - hh / 2, 0], col: COLS[(i + tr + k.length) % COLS.length], sway: .6 }); }
        gw.pop(); for (const sx of [-2.2, 2.2]) cell.col.add({ x: x + Math.cos(ry) * sx, z: z - Math.sin(ry) * sx, r: .12, low: true }); clears.push({ x, z, r: 3.5 }); cell.spots['wash_' + k] = { x, z }; break; } } }
  for (const [x, z, ry, say] of [[-5, -150, 0, 'SOUTH, Halwick. EAST, the Old Graveyard. NORTH, the pass, which is shut.'], [-156, 26, 1, "EAST, Halwick. WEST, Little Hollin. SOUTH, Haskett's Mill."], [196, 6, 2, "WEST, Halwick. NORTH, Harron's Tower. EAST, the pass, which is shut. Somebody has added, with a knife: AND RAIDERS."], [6, 122, 0, 'NORTH, Halwick. SOUTH-WEST, Dunmere Dock. SOUTH, the pass, which is shut.'], [-218, 40, 2, 'LITTLE HOLLIN. EAST, Halwick. SOUTH-WEST, Granny Wenlow. WEST, the Varr, who do not hold with signs.'], [296, 36, 1, 'EAST, the pass, which is shut. The board that pointed south-west has been taken off with an axe.'], [-8, -232, 1, 'SOUTH, Halwick. NORTH, the pass, which is shut. NORTH-EAST: nothing. There is nothing up there. Go home.']]) { stat(P.signpost, x, z, ry, .15); cell.objs.push({ kind: 'touch', id: 'sign', verb: 'Read', x, y: hgt(x, z), z, r: 2.1, name: 'A Signpost', say }); }
  for (const [x, z, ry, nm] of [[0, -384, 0, 'north, to the Blighted Wastes'], [384, 20, -Math.PI / 2, 'east, to Saltmarrow and the coast'], [60, 384, Math.PI, 'south, to the Kilnlands'], [-384, 40, Math.PI / 2, 'west, to the Ironbark Weald']]) { const gb = cell.gb, y = yOf(x, z), c = Math.cos(ry), sn = Math.sin(ry); gb.push(x, y - .2, z, ry);      // its face, +z, looks into the Vale
    great(gb, 'wl_pale', gb => { for (let k = -5; k <= 5; k++) { if (k === 0) continue; const h = k === 1 || k === -1 ? 5.5 : 5.1 - Math.abs(k) * .25; gb.cyl(.3, .34, h, 6, { p: [k * .67 + (k > 0 ? 1.5 : -1.5), h / 2, 0], col: WOOD, tile: TILE.bark, uvS: .6 }); gb.cone(.3, .8, 6, { p: [k * .67 + (k > 0 ? 1.5 : -1.5), h + .4, 0], col: 0xb8824a }); } gb.box(5.5, .3, .3, { p: [0, 5.3, 0], col: WOOD }); }, 'wild', 110);
    const plain = gb => { gb.box(3.6, 3.85, .2, { p: [0, 1.95, 0], col: WOOD, tile: TILE.planks, uvS: .6 }); gb.box(3.96, .26, .2, { p: [0, 1.92, .3], col: 0x8a5e38 }); };
    for (const s of [-1, 1]) cell.col.add({ x: x + s * 5.45 * c, z: z - s * 5.45 * sn, hw: 3.6, hd: .6, yaw: ry });
    const shut = cell.col.add({ x, z, hw: 1.95, hd: .6, yaw: ry }), ob = { kind: 'sealed', x: x - sn * -1.2, y, z: z - c * -1.2, r: 3.4, name: `The pass ${nm} (shut: Warden's orders)`, id: 'pass' + ry }; cell.objs.push(ob);
    // the northern one stands open once the Warden has opened the gate behind it (Build 16.41: it used to stay shut, and you had to squeeze round the end of it)
    if (ry === 0) { const lf = new GB(); lf.push(1.82, 0, 0); if (!put(lf, 'wl_leaf')) plain(lf); lf.pop(); const leaf = lf.mesh(M.world), hang = new THREE.Group(); hang.add(leaf); hang.position.set(x - 1.82, y - .2, z); cell.group.add(hang); const s0 = cell.sync; cell.sync = () => { s0?.(); const open = !!S.world?.flags?.northOpen; hang.rotation.y = open ? 1.85 : 0; shut.off = open; ob.gone = open; }; }
    else great(gb, 'wl_leaf', plain, null, 110);
    gb.pop(); }
}

// ---------- insides ----------
// a room you look into from above: walls face inward, so the camera sees through the near ones
const ROOMS = {
  house: { w: 8, d: 7, floor: TILE.floorwood, wall: 0xf0e4cc }, inn: { w: 14, d: 11, floor: TILE.floorwood, wall: 0xf4e2c0 }, store: { w: 10, d: 8, floor: TILE.floorwood, wall: 0xeee8d0 }, smithy: { w: 9, d: 8, floor: TILE.flag, wall: 0xb9bfcc, stone: 1 },
  watch: { w: 12, d: 9, floor: TILE.flag, wall: 0xb4b9c6, stone: 1 }, temple: { w: 11, d: 15, floor: TILE.flag, wall: 0xe8e4f0, stone: 1, h: 5 }, bank: { w: 11, d: 10, floor: TILE.flag, wall: 0xd8dccf, stone: 1 }, registrar: { w: 10, d: 8, floor: TILE.floorwood, wall: 0xe8dcc8 },
  tanner: { w: 9, d: 7, floor: TILE.floorwood, wall: 0xc89a62, log: 1 }, workshop: { w: 9, d: 8, floor: TILE.floorwood, wall: 0xe4e8d8 }, school: { w: 9, d: 7, floor: TILE.floorwood, wall: 0xf0ead8 }, granny: { w: 7, d: 6.5, floor: TILE.floorwood, wall: 0xe8e0c8 },
  mill: { w: 9, d: 8, floor: TILE.floorwood, wall: 0xc2c7d2, stone: 1 }, tower: { w: 9, d: 9, floor: TILE.flag, wall: 0xc8c4d8, stone: 1, h: 5 },
  home: { w: 8, d: 7, floor: TILE.floorwood, wall: 0xf2e6d0 },
};
function newCell(id, name, amb) { return { id, name, outdoor: false, group: new THREE.Group(), gb: new GB(), hgt: () => 0, col: new CGrid(8), objs: [], lights: [], ents: [], spots: {}, lamps: [], fires: [], emit: [], plat: [], graves: [], amb: amb || { fog: '#151019', near: 30, far: 90 } }; }
function room(c, w, d, R) {
  const gb = c.gb, h = R.h || 3.4, wt = R.stone ? TILE.stone : R.log ? TILE.planks : TILE.plaster, wc = [shade(R.wall, .72), R.wall];
  gb.plane(w, d, { r: [-Math.PI / 2, 0, 0], col: R.floor === TILE.flag ? 0xb8bcc8 : 0xc89a62, tile: R.floor, uvS: .5 });
  gb.box(w + .7, .7, d + .7, { p: [0, -.36, 0], col: [0x15100c, R.stone ? 0x4a4c54 : 0x4a3626] }); gb.plane(w + 26, d + 26, { p: [0, -.72, 0], r: [-Math.PI / 2, 0, 0], col: 0x100d0b });      // the room stands on a slab, on a dark stage
  gb.plane(w, h, { p: [0, h / 2, -d / 2], col: wc, tile: wt, uvS: .4 }); gb.plane(w, h, { p: [0, h / 2, d / 2], r: [0, Math.PI, 0], col: wc, tile: wt, uvS: .4 });
  gb.plane(d, h, { p: [-w / 2, h / 2, 0], r: [0, Math.PI / 2, 0], col: wc, tile: wt, uvS: .4 }); gb.plane(d, h, { p: [w / 2, h / 2, 0], r: [0, -Math.PI / 2, 0], col: wc, tile: wt, uvS: .4 });
  for (const [x, z, hw, hd] of [[0, -d / 2 - .5, w / 2 + 1, .5], [0, d / 2 + .5, w / 2 + 1, .5], [-w / 2 - .5, 0, .5, d / 2 + 1], [w / 2 + .5, 0, .5, d / 2 + 1]]) c.col.add({ x, z, hw, hd, yaw: 0 });
  gb.box(w, .18, .12, { p: [0, .09, -d / 2 + .06], col: DARKW }); gb.box(.12, .18, d, { p: [-w / 2 + .06, .09, 0], col: DARKW }); gb.box(.12, .18, d, { p: [w / 2 - .06, .09, 0], col: DARKW });
  // the way out: a door in the middle of the near wall
  gb.plane(1.5, 2.3, { p: [0, 1.15, d / 2 - .03], r: [0, Math.PI, 0], col: 0xb8824a, tile: TILE.door, uvFit: 1 }); gb.plane(1.6, 1.0, { p: [0, .012, d / 2 - .55], r: [-Math.PI / 2, 0, 0], col: 0xa83a30, tile: TILE.rug, uvFit: 1 });
  for (const [x, z, ry] of [[-w * .28, -d / 2 + .02, 0], [w * .28, -d / 2 + .02, 0]]) { gb.push(x, h * .58, z, ry); gb.box(1.2, 1.2, .08, { col: DARKW }); gb.plane(.95, .95, { p: [0, 0, .05], col: 0xbfe0ff, tile: TILE.window, uvFit: 1 }); gb.pop(); }
  c.exit = { x: 0, z: d / 2 - 1.2 }; return h;
}
// Only bind geometry in the furniture batch, never the hidden shell.
function register(c,start) {
  if (c.roomBase && c.gb.count/3>start)
    (c.fixtures ||= []).push({start,end:c.gb.count/3,ob:c.objs[c.objs.length-1]});
}
function fixture(c,build) {
  const start=c.gb.count/3;
  build();
  register(c,start);
}
const fur = (c, fn, x, z, ry = 0, col = .5, y = 0) => { const start=c.gb.count/3; c.gb.push(x, y, z, ry); fn(c.gb); c.gb.pop(); if (fn === P.chair) { c.objs.push({ kind: 'seat', x: x + Math.sin(ry) * .04, y, z: z + Math.cos(ry) * .04, yaw: ry, r: 1.2, name: 'Chair' }); register(c,start); } if (col) c.col.add(typeof col === 'number' ? { x, z, r: col, low: true } : { x, z, ...col, yaw: ry, low: true }); };
const bedOb = (c, x, z, ry, owner, col, rent) => { const start=c.gb.count/3; fur(c, g => P.bed(g, col), x, z, ry, { hw: .55, hd: 1.05 }); c.objs.push({ kind: 'bed', x, y: 0, z, r: 1.8, ry, owner, rent, name: rent ? 'Rented Bed' : 'Bed' }); register(c,start); (c.beds = c.beds || []).push({ x, z, ry, owner }); };
const onTable = (c, x, z, ids, owner, y = .84) => ids.forEach((id, i) => placeItem(c, id, x + (i - (ids.length - 1) / 2) * .34, y, z + ((i * 7) % 3 - 1) * .12, { owner }));
export function buildInterior(key) {
  const home=BUILDINGS[key];
  if(home?.o?.ward){
    const c=wardRoom('in_'+key,home.name,home.o.ward,home.o.lot,'vale',home.door);
    c.b=home;c.kind='house';c.owner=home.owner;return c;
  }
  const b = BUILDINGS[key], kind = ROOMS[b.kind] ? b.kind : 'house', R = ROOMS[kind], c = newCell('in_' + key, b.name), w = R.w, d = R.d, ow = b.owner, rng = mulberry32(strSeed(key)); c.gb = new GB(); room(c, w, d, R); c.owner = ow; c.b = b; c.kind = kind;
  const hollin = ['mayor','school','cotA','cotB','cotC','cotD'].includes(key);
  // Modelled interiors keep their interactive furniture in a separate batch.
  if (hollin || ['sadmiralty', 'ssaltcellar', 'schandler', 'sforge', 'schapel', 'swrights', 'scompany', 'squiet', 'shome', 'srose', 'shouseA', 'shouseB', 'shouseC', 'shouseD', 'gullA', 'gullB', 'gullC', 'gullD', 'bramA', 'bramB', 'cragA', 'cragB', 'cragC', 'lkeeper', 'bwA', 'bwB', 'bwC', 'farmN', 'farmW', 'farmW2', 'farmS', 'mill', 'granny', 'wickhut', 'fisher', 'tower', 'watch', 'temple', 'bank', 'registrar', 'tanner', 'hobb', 'houseB', 'houseB2', 'houseC', 'houseD', 'wenlock', 'houseE', 'houseF', 'wallside'].includes(key)) {
    c.roomBase = c.gb.mesh(M.worldIn);
    c.group.add(c.roomBase);
    c.gb = new GB();
  }
  const L = -w / 2, T = -d / 2;
  const cont = (k,loot,x,z,ry,o={}) => {
    const start=c.gb.count/3, hinged=['chest','cupboard','drawers'].includes(k) && !!c.roomBase;
    const ob=container(k,loot,x,z,ry,{cell:c,owner:ow,y:0,...o,hinged});
    if (hinged && k!=='chest') buildCabinet(c,ob,ry,itemMesh,k);
    else if (hinged) buildChest(c,ob,ry,itemMesh);
    else register(c,start);
    return ob;
  };
  if (kind === 'house' || kind === 'school' || kind === 'granny') {
    fixture(c,() => { fur(c, P.hearth, 0, T + .45, 0, { hw: 1.1, hd: .45 }); c.fires.push({ x: 0, y: .8, z: T + .9 }); c.objs.push({ kind: 'station', st: 'cook', x: 0, y: 0, z: T + 1.5, r: 1.8, name: 'Hearth' }); });
    bedOb(c, L + .9, T + 1.6, 0, ow, [0x3a62a8, 0xb8483a, 0x3f8f52, 0x7a4fa0][strSeed(key) % 4]);
    if (key === 'cotD') {
      // Keep the chairs in the original action order. The table is a separate
      // precision target so it never competes with normal pickup prompts.
      const x = w*.18, z = .4, gb = new GB();
      P.table(gb);
      const mesh = gb.mesh(M.worldIn);
      mesh.position.set(x,0,z);
      c.group.add(mesh);
      c.table = {kind:'table', name:'Table', id:c.id+'/table', mesh, x,y:0,z,turn:0,r:1.8,
        home:{x,y:0,z,turn:0}, collider:c.col.add({x,z,hw:.8,hd:.45,low:true})};
      c.chairs = [-1,1].map(side => {
        const g = new GB(), cx = x + side*1.1, yaw = -side*Math.PI/2;
        P.chair(g);
        const seat = g.mesh(M.worldIn);
        seat.position.set(cx,0,z); seat.rotation.y = yaw;
        c.group.add(seat);
        const ob = {kind:'seat', id:c.id+(side<0?'/chair_left':'/chair_right'), name:'Chair',
          x:cx,y:0,z,yaw,baseYaw:yaw,r:1.2,mesh:seat,home:{x:cx,y:0,z,turn:0},turn:0,
          collider:c.col.add({x:cx,z,r:.30,low:true})};
        c.objs.push(ob);
        c.fixtures.push({mesh:seat,start:0,end:g.count/3,ob});
        return ob;
      });
      c.chair = c.chairs[0];
    } else {
      fur(c, P.table, w * .18, .4, 0, { hw: .8, hd: .45 });
      fur(c, P.chair, w * .18 - 1.1, .4, Math.PI / 2, .3);
      fur(c, P.chair, w * .18 + 1.1, .4, -Math.PI / 2, .3);
    }
    onTable(c, w * .18, .4, [['f_bread', 'x_cup', 'x_plate'], ['f_cheese', 'x_cup', 'f_apple'], ['x_plate', 'f_ale', 'x_candle']][strSeed(key) % 3], ow);
    cont('cupboard', 'cupboard', -L - .5, T + 1.6, -Math.PI / 2);
    cont('drawers', 'drawers', L + 2.4, T + .4, 0);
    cont('chest','chest',-L-.8,d/2-1,-Math.PI/2,{lock:1+(strSeed(key)%2)});
    cont('barrel', 'barrel', L + .6, d / 2 - .8, 0);
    if (kind === 'school') { for (let i = 0; i < 4; i++) fur(c, P.desk, -1.5 + (i % 2) * 3, 1 + Math.floor(i / 2) * 1.6, Math.PI, .5); fur(c, g => { g.box(2.6, 1.4, .08, { p: [0, 1.7, 0], col: 0x2a3a34 }); g.box(2.8, .1, .12, { p: [0, .98, 0], col: DARKW }); }, 2.2, T + .1, 0, 0); placeItem(c, 'b_peoples', -1.5, .84, 1, { owner: ow }); }
    if (kind === 'granny') { fixture(c,()=>{ fur(c, P.alch, -L - 1.2, 1.5, -Math.PI / 2, { hw: .8, hd: .45 }); c.objs.push({ kind: 'station', st: 'alch', x: -L - 1.9, y: 0, z: 1.5, r: 1.8, name: 'Alchemy Table', owner: ow }); }); cont('cupboard', 'alch', L + .5, 1.6, Math.PI / 2, { name: 'Herb Cupboard' }); placeItem(c, 'sb_alchemy', -L - 1.2, .86, 1.2, { owner: ow }); placeItem(c, 'p_charm', -L - 1.2, .86, 1.9, { owner: ow }); }
    if (key === 'wenlock') { fur(c, g => P.shelf(g), 1.9, T + .22, 0, { hw: .7, hd: .2 }); placeItem(c, 'b_lamp', w * .18, .84, .7, { owner: ow }); placeItem(c, 'sb_lamp', L + 2.4, .9, T + .4, { owner: ow }); }
    if (key === 'houseC') placeItem(c, 'x_ledger', w * .18, .84, .1, { owner: ow }); if (key === 'houseD') cont('chest', 'chestGood', L + 2, d / 2 - 1, Math.PI / 2, { lock: 3, name: "Mott's Strongbox", items: [['k_bank', 1]] });
    if (key === 'houseB2') { placeItem(c, 'x_dice', w * .18, .84, .7, { owner: ow }); placeItem(c, 'f_ale', w * .18 + .4, .84, .2, { owner: ow }); } if (key === 'cotD') { placeItem(c, 'x_necklace', L + 2.4, .9, T + .4, {}); placeItem(c, 'b_wars', w * .18, .84, .6, {}); placeItem(c, 'x_tag', w * .18 - .59, .826, .16, {ry:0});
      // benches Old Hobb will build in once the place is yours: there from the start, shown when paid for
      const ups = [['cotAlch', P.alch, -L - .5, .6, -Math.PI / 2, { kind: 'station', st: 'alch', x: -L - 1.3, y: 0, z: .6, r: 1.8, name: 'Alchemy Table' }], ['cotRune', P.runebench, L + .5, .7, Math.PI / 2, { kind: 'station', st: 'rune', x: L + 1.3, y: 0, z: .7, r: 1.8, name: 'Rune Bench' }]].map(([f, fn, x, z, ry, ob]) => { const g2 = new GB(); g2.push(x, 0, z, ry); fn(g2); g2.pop(); const mesh = g2.mesh(M.worldIn); mesh.visible = false; c.group.add(mesh); ob.gone = true; c.objs.push(ob); return { f, mesh, ob, col: { x, z, hw: .8, hd: .45, yaw: ry, low: true }, on: false }; });
      c.sync = () => { for (const u of ups) if (S.world.flags[u.f] && !u.on) { u.on = true; u.mesh.visible = true; u.ob.gone = false; c.col.add(u.col); } }; } }
  else if (kind === 'home') homeRoom(c, key, w, d, L, T, cont);
  else if (kind === 'inn') { fur(c, g => P.counter(g, 5), L + 3.4, T + 2.4, 0, { hw: 2.6, hd: .4 }); for (let i = 0; i < 3; i++) fur(c, P.barrel, L + 1.2 + i * 1.0, T + .6, 0, .4); cont('cupboard', 'cupboard', L + 5, T + .4, 0); onTable(c, L + 3.4, T + 2.4, ['f_ale', 'f_ale', 'x_cup', 'f_bread', 'f_pie'], ow, 1.1);
    fixture(c,()=>{ fur(c, P.hearth, w / 2 - .5, -1, -Math.PI / 2, { hw: 1.1, hd: .45 }); c.fires.push({ x: w / 2 - 1, y: .8, z: -1 }); c.objs.push({ kind: 'station', st: 'cook', x: w / 2 - 1.7, y: 0, z: -1, r: 1.8, name: 'Inn Hearth' }); });
    for (const [x, z] of [[-.5, 0], [2.6, 2.6], [-3.4, 2.6], key === 'inn' ? [.69, -3.12] : [3, -3]]) { fur(c, g => P.table(g, 1.4, 1.0), x, z, 0, { hw: .7, hd: .5 }); fur(c, P.stool, x - 1, z, 0, .25); fur(c, P.stool, x + 1, z, 0, .25); fur(c, P.stool, x, z - .9, 0, .25); onTable(c, x, z, ['x_cup', rng() < .5 ? 'f_ale' : 'x_plate'], ow); (c.seats = c.seats || []).push({ x: x - 1, z }, { x: x + 1, z }); c.objs.push({ kind: 'seat', x: x - 1, y: 0, z, yaw: Math.PI / 2, r: 1.1, name: 'Stool' }, { kind: 'seat', x: x + 1, y: 0, z, yaw: -Math.PI / 2, r: 1.1, name: 'Stool' }, { kind: 'seat', x, y: 0, z: z - .9, yaw: 0, r: 1.1, name: 'Stool' }); }
    placeItem(c, 'x_dice', -.5, .84, .3, { owner: 'bryn', id: 'bryndice' }); for (let i = 0; i < 3; i++) bedOb(c, -L - 1 - i * 1.7, T + 1.4, 0, ow, 0xb8483a, 10); cont('chest', 'chest', L + .7, T + 3.6, Math.PI / 2, { lock: 2, name: 'Innkeeper\'s Chest' }); c.spots.bar = { x: L + 3.4, z: T + 1.5 }; }
  else if (kind === 'store') { fur(c, g => P.counter(g, 4.4), 0, T + 3, 0, { hw: 2.3, hd: .4 }); c.spots.bar = { x: 0, z: T + 2 }; for (let i = 0; i < 3; i++) { fur(c, g => P.shelf(g, 1.6, false), L + 1.4 + i * 3.2, T + .25, 0, { hw: .8, hd: .2 });
      const ids = [['p_heal', 'p_mana', 'p_stam'], ['torch', 'lockpick', 'f_cheese'], ['x_candle', 'b_bestiary', 'p_night']][i]; ids.forEach((id, k) => placeItem(c, id, L + 1.0 + i * 3.2 + k * .4, .52 + (k % 2) * .6, T + .3, { owner: ow })); }
    onTable(c, 0, T + 3, ['f_bread', 'f_apple', 'lantern', 'sb_speech'], ow, 1.1);
    // Keep the original lockbox, stock containers and bed in both art modes.
    if (key === 'store' || key === 'schandler') {
      c.roomBase = c.gb.mesh(M.worldIn);
      c.group.add(c.roomBase);
      c.gb = new GB();
    }
    cont('chest', 'chestGood', -L - .8, T + 1.2, -Math.PI / 2, { lock: 3, name: "Odda's Lockbox" }); for (const [x, z] of [[L + .7, -.55], [L + .7, .55], [-L - .7, 2.4]]) cont(rng() < .5 ? 'crate' : 'barrel', rng() < .5 ? 'crate' : 'barrel', x, z, 0); cont('sack', 'sack', -L - .8, 3.3, 0); bedOb(c, L + .9, d / 2 - 1.5, 0, ow, 0xd9a441); }
  else if (kind === 'smithy') { fur(c, P.forge, L + 1.4, T + 1.2, 0, { hw: 1, hd: .8 }); c.fires.push({ x: L + 1.4, y: 1.1, z: T + 1.2 });
    fur(c, g => P.counter(g, 3), 1.5, 1.5, 0, { hw: 1.6, hd: .4 });
    // The interactive station, rack, bed and containers keep their game meshes.
    if (key === 'smithy') {
      c.roomBase = c.gb.mesh(M.worldIn);
      c.group.add(c.roomBase);
      c.gb = new GB();
    }
    fixture(c,()=>{ fur(c, P.anvil, L + 3.6, T + 2.4, .4, .45); c.objs.push({ kind: 'station', st: 'smith', x: L + 3.6, y: 0, z: T + 3.2, r: 1.9, name: 'Anvil', owner: ow }); });
    fur(c, P.rack, -L - 1.4, T + .3, 0, { hw: .9, hd: .2 }); ['w_sword_iron', 'w_axe_iron', 'w_mace_iron'].forEach((id, i) => placeItem(c, id, -L - 2 + i * .6, 1.0, T + .5, { owner: ow, ry: 0 })); c.spots.bar = { x: 1.5, z: .6 };
    onTable(c, 1.5, 1.5, ['w_dagger_iron', 'a_helm_iron', 'sb_smith'], ow, 1.1); cont('chest', 'smith', -L - .8, -1.65, -Math.PI / 2, { lock: 2, name: 'Smith\'s Chest' }); cont('crate', 'smith', L + .7, 2.8, 0); cont('barrel', 'crate', L + .7, 1.6, 0); bedOb(c, -L - .9, d / 2 - 1.5, 0, ow, 0x5a5a68); }
  else if (kind === 'watch') { fur(c, P.desk, L + 2, T + 1.5, 0, { hw: .8, hd: .45 }); fur(c, P.chair, L + 2, T + .7, 0, .3); c.spots.bar = { x: L + 2, z: T + .7 }; onTable(c, L + 2, T + 1.5, ['b_gilt', 'x_quill'], 'watch');
    fur(c, P.rack, 0, T + .3, 0, { hw: .9, hd: .2 }); ['w_sword_iron', 'w_spear_iron', 'sh_watch'].forEach((id, i) => placeItem(c, id, -.6 + i * .6, i===1 ? 1.34 : 1.0, T + (i===1 ? .66 : .5), { owner: 'watch', ry:i===1 ? Math.PI : undefined }));
    // the cells
    fur(c, g => P.bars(g, 4), -L - 2, -.5, 0, { hw: 2, hd: .1 }); fur(c, g => P.bars(g, 3.8), -L - 4, T + 2.2, Math.PI / 2, { hw: 1.9, hd: .1 }); fur(c, g => P.bed(g, 0x8a8a8a), -L - .8, T + 1.4, 0, { hw: .55, hd: 1.05 }); c.spots.cell = { x: -L - 1.8, z: T + 2.4 }; c.spots.cellOut = { x: -L - 2, z: 1 };
    c.objs.push({ kind: 'celldoor', x: -L - 2, y: 0, z: -.5, r: 1.6, name: 'Cell Door', lock: 3, lockId: 'd_cell', key: 'k_jail' });
    cont('chest', 'chest', L + 2.65, d / 2 - 1.2, Math.PI / 2, { lock: 3, name: 'Evidence Chest', id: 'evidence', key: 'k_jail' }); cont('drawers', 'drawers', L + 3.6, T + .4, 0, { items: [['k_jail', 1]], lock: 2 }); bedOb(c, L + .8, .6, 0, 'watch', 0x3a62a8); bedOb(c, L + .8, 2.9, 0, 'watch', 0x3a62a8); }
  else if (kind === 'temple') { fixture(c,()=>{ fur(c, P.altar, 0, T + 1.6, 0, { hw: 1, hd: .5 }); c.objs.push({ kind: 'shrine', x: 0, y: 0, z: T + 2.6, r: 2, name: 'Altar of the Four' }); }); for (let i = 0; i < 4; i++) fur(c, g => P.statue(g, [0xd8c8a0, 0xa8d0b0, 0xc8b8e0, 0xe0b0a0][i]), (i % 2 ? 1 : -1) * (w / 2 - .8), T + 1.5 + Math.floor(i / 2) * 4.5, (i % 2 ? -1 : 1) * Math.PI / 2, .5);
    for (let r = 0; r < 4; r++) for (const s of [-1, 1]) fur(c, P.pew, s * 2.4, -1 + r * 1.7, Math.PI, { hw: 1.1, hd: .3 }); onTable(c, 0, T + 1.6, ['x_goblet', 'b_law', 'x_candle'], ow, 1.12); cont('chest', 'chest', -L - 2.12, T + 1.12, -Math.PI / 2, { lock: 2, name: 'Alms Box', items: [['gold', 60]] });
    bedOb(c, L + .8, d / 2 - 1.5, 0, ow, 0x8a3a5a); cont('cupboard', 'cupboard', L + .5, d / 2 - 3.6, Math.PI / 2, { items: [['f_jam', 3]] }); fur(c, g => P.shelf(g), -L - .3, d / 2 - 3, -Math.PI / 2, { hw: .7, hd: .2 }); placeItem(c, 'sb_lamp', -L - .6, 1.1, d / 2 - 3, { owner: ow }); }
  else if (kind === 'bank') { fur(c, g => P.counter(g, 6), 0, 1, 0, { hw: 3.1, hd: .4 }); fur(c, g => P.bars(g, 6), 0, 1, 0, 0, 1.0); c.spots.bar = { x: 1.5, z: .1 }; c.spots.clerk = { x: -1.5, z: .1 }; onTable(c, -1.5, 1, ['x_ledger', 'x_inkwell', 'x_quill'], ow, 1.1);
    fur(c, P.desk, L + 1.4, T + 3.2, Math.PI / 2, { hw: .45, hd: .8 }); placeItem(c, 'x_ledger', L + 1.4, .86, T + 3.2, { owner: ow });
    // the vault
    fur(c, g => P.bars(g, 5), -L - 2.5, T + 3, 0, { hw: 2.5, hd: .1 }); fur(c, g => P.bars(g, 3), -L - 5, T + 1.5, Math.PI / 2, { hw: 1.5, hd: .1 }); c.objs.push({ kind: 'celldoor', x: -L - 2.5, y: 0, z: T + 3, r: 1.7, name: 'Vault Gate', lock: 5, lockId: 'd_vault', key: 'k_bank', owner: ow });
    cont('chest', 'vault', -L - 1, T + 1, 0, { lock: 4, name: 'Vault Chest', key: 'k_bank' }); cont('chest', 'vault', -L - 2.6, T + 1, 0, { lock: 4, name: 'Vault Chest', key: 'k_bank' }); cont('chest', 'chestGood', -L - 4.1, T + 1, 0, { lock: 3, name: 'Deposit Box', key: 'k_bank', items: [['b_luck', 1]] }); }
  else if (kind === 'registrar') { for (const [x, z] of [[-2, -1], [2.2, -1]]) { fur(c, P.desk, x, z, 0, { hw: .8, hd: .45 }); fur(c, P.chair, x, z - .8, 0, .3); } c.spots.bar = { x: -2, z: -1.8 }; c.spots.clerk = { x: 2.2, z: -1.8 }; onTable(c, -2, -1, ['x_inkwell', 'x_quill', 'x_ledger'], ow); onTable(c, 2.2, -1, ['x_ledger', 'x_quill'], ow);
    for (let i = 0; i < 3; i++) fur(c, g => P.shelf(g), L + 1.2 + i * 1.6, T + .22, 0, { hw: .7, hd: .2 }); cont('drawers', 'drawers', -L - .5, T + 1.5, -Math.PI / 2, { lock: 3, name: "Tally's Locked Desk", key: 'k_registrar', items: [['x_ledger2', 1], ['bonecoin', 4], ['gold', 34]] }); cont('chest', 'chest', -L - .8, 2.4, -Math.PI / 2, { lock: 2 }); placeItem(c, 'b_law', L + 1.2, 1.1, T + .5, { owner: ow }); }
  else if (kind === 'tanner' || kind === 'workshop') { fur(c, g => P.counter(g, 3), 0, .5, 0, { hw: 1.6, hd: .4 }); c.spots.bar = { x: 0, z: -.4 }; onTable(c, 0, .5, kind === 'tanner' ? ['a_cap', 'a_gloves', 'm_leather'] : ['x_cup', 'lockpick', 'p_heal'], ow, 1.1); bedOb(c, -L - .9, T + 1.5, 0, ow, 0x8a5a34);
    fixture(c,()=>{ fur(c, P.hearth, L + 1.5, T + .45, 0, { hw: 1.1, hd: .45 }); c.fires.push({ x: L + 1.5, y: .8, z: T + .9 }); c.objs.push({ kind: 'station', st: 'cook', x: L + 1.5, y: 0, z: T + 1.5, r: 1.8, name: 'Hearth' }); }); cont('chest', kind === 'tanner' ? 'crate' : 'chest', -L - .8, 2.4, -Math.PI / 2, { lock: 1 }); cont('crate', 'crate', L + .7, 2.6, 0); cont('barrel', 'barrel', L + .7, 1.4, 0);
    if (kind === 'workshop') { fixture(c,()=>{ fur(c, P.anvil, 2.6, T + 1.4, 0, .45); c.objs.push({ kind: 'station', st: 'smith', x: 2.6, y: 0, z: T + 2.2, r: 1.8, name: 'Hobb\'s Anvil' }); }); fixture(c,()=>{ fur(c, P.alch, L + 3.8, T + .6, 0, { hw: .8, hd: .45 }); c.objs.push({ kind: 'station', st: 'alch', x: L + 3.8, y: 0, z: T + 1.4, r: 1.8, name: 'Hobb\'s Alchemy Bench' }); });
      fixture(c,()=>{ fur(c, P.runebench, -L - 1, .2, -Math.PI / 2, { hw: .8, hd: .45 }); c.objs.push({ kind: 'station', st: 'rune', x: -L - 1.8, y: 0, z: .2, r: 1.8, name: 'Rune Bench' }); }); } else { fixture(c,()=>{ fur(c, P.tanrack, 1.95, T + .9, 0, { hw: .9, hd: .4 }); c.objs.push({ kind: 'station', st: 'tan', x: 1.95, y: 0, z: T + 1.7, r: 1.8, name: 'Tanning Rack' }); }); } }
  else if (kind === 'mill') { fur(c, g => { g.cyl(1.3, 1.3, .5, 14, { p: [0, .6, 0], col: STONE, tile: TILE.rock, uvS: .5 }); g.cyl(1.1, 1.1, .4, 14, { p: [0, 1.1, 0], col: 0xc2c7d2 }); g.cyl(.12, .12, 3, 6, { p: [0, 1.8, 0], col: DARKW }); g.cyl(1.5, 1.6, .35, 14, { p: [0, .18, 0], col: DARKW }); }, 0, -.6, 0, 1.5);
    for (let i = 0; i < 5; i++) cont('sack', 'sack', L + .8 + (i % 2) * .8, T + .8 + Math.floor(i / 2) * .9, i); bedOb(c, -L - .9, T + 1.5, 0, ow, 0xd8e8f0); placeItem(c, 'f_ghostloaf', -L - 2.4, .1, 1, { owner: ow }); placeItem(c, 'f_ghostloaf', -L - 2.0, .1, 1.3, { owner: ow }); c.spots.bar = { x: 2, z: 1.2 };
    fixture(c,()=>{ fur(c, g => { g.box(1.4, .06, 1.2, { p: [0, .03, 0], col: DARKW, tile: TILE.planks, uvS: .6 }); g.box(.5, .07, .07, { p: [.3, .08, .4], col: 0x3a3a40 }); }, L + 1.4, d / 2 - 1.6, 0, 0);      // a trapdoor down to the race
    c.objs.push({ kind: 'door', x: L + 1.4, y: 0, z: d / 2 - 1.6, r: 1.3, to: 'millrace', name: 'A Trapdoor' }); }); }
  else if (kind === 'tower') { for (let i = 0; i < 4; i++) fur(c, g => P.shelf(g), L + 1 + i * 1.7, T + .22, 0, { hw: .7, hd: .2 }); fixture(c,()=>{ fur(c, P.alch, -L - 1.2, T + 2.2, -Math.PI / 2, { hw: .8, hd: .45 }); c.objs.push({ kind: 'station', st: 'alch', x: -L - 2, y: 0, z: T + 2.2, r: 1.8, name: 'Alchemy Table', owner: ow }); });
    fixture(c,()=>{ fur(c, P.runebench, -L - 1.2, .6, -Math.PI / 2, { hw: .8, hd: .45 }); c.objs.push({ kind: 'station', st: 'rune', x: -L - 2, y: 0, z: .6, r: 1.8, name: 'Rune Bench', owner: ow }); }); bedOb(c, L + .9, 2.6, 0, ow, 0x5a3a8a); fur(c, P.hearth, L + .5, -.6, Math.PI / 2, { hw: 1.1, hd: .45 }); c.fires.push({ x: L + 1, y: .8, z: -.6 });
    fur(c, P.table, 1, 1.6, 0, { hw: .8, hd: .45 }); fur(c, P.chair, 1, 2.4, Math.PI, .3); onTable(c, 1, 1.6, ['b_socks', 'x_sock', 'x_sock', 'sb_elem'], ow); cont('drawers', 'drawers', -L - .5, 2.6, -Math.PI / 2, { name: 'Sock Drawer', items: [['x_sock', 38]] }); cont('chest', 'chestGood', -L - .8, d / 2 - 1, -Math.PI / 2, { lock: 4, name: "Harron's Chest", items: [['r_flame', 1], ['r_wind', 1]] }); c.spots.bar = { x: 1, z: 2.4 }; }
  if (kind === 'inn') laterGB(c, 'innRoom', M.worldIn, g => { g.push(1, 0, T + .6, 0); P.chest(g, 0x3a62a8); g.pop(); }, [{ kind: 'container', x: 1, y: 0, z: T + .6, r: 1.7, cid: 'home_inn', name: 'Your Chest', lock: 0 }], [{ x: 1, z: T + .6, r: .55, low: true }]);
  if (c.ups) { const s0 = c.sync; c.sync = () => { s0?.(); syncUps(c); }; }
  if (kind === 'house' || kind === 'school' || kind === 'granny') { pot(c, L + 1.55, d / 2 - .6, { owner: ow }); pot(c, -L - 2.1, d / 2 - .55, { owner: ow, big: 1 }); }
  const originalRoom = c.gb.mesh(M.worldIn);
  c.group.add(originalRoom);
  // Keep fixture triangle ranges separate from the movable tabletop.
  if (c.roomBase) c.fixtureMesh=originalRoom;
  if (c.roomBase && ['house','granny','school','home'].includes(kind))
    c.tableSurface = {fixtureMesh:originalRoom, mesh:c.table?.mesh || originalRoom, x:w*.18, z:.4, y:.82, hw:.8, hd:.45};
  if (key === 'inn') c.roomBase = originalRoom;
  if (c.roomBase && key!=='store' && !c.tableSurface) c.display=new Map();
  c.gb = null; c.spots.in = { x: 0, z: d / 2 - 1.6 }; c.objs.push({ kind: 'door', x: 0, y: 0, z: d / 2 - .4, r: 1.7, to: 'vale', out: b.door, name: 'Leave' });
  for (const o of c.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); o.mesh.rotation.y = o.ry; c.group.add(o.mesh); }
  return c;
}

// what goes on the walls and into the corners of the places below (dungeonart.js). `lamps`: the squares whose north-east corner is taken; the pots have the north-west ones
function under(c, gb, rows, cols, at, px, pz, kind, W, H, lamps, easy, hung) { return dressGrid(c, gb, { rows, cols, at, px, pz, kind, W, H, sconces: lamps, hung, taken: (i, j, sx, sz) => sz < 0 && (sx > 0 ? lamps.has(i + ',' + j) : !easy) }); }
const coffin = g => { if (put(g, 'f_coffin', { s: [.95, .9, .98], t: [0xb4b9c6] })) return; g.box(1.0, .7, 2.2, { p: [0, .35, 0], col: STONE, tile: TILE.crypt, uvS: .7 }); g.box(1.1, .12, 2.3, { p: [0, .76, 0], col: 0xb4b9c6 }); };
// ---------- the Mines under the Waste: tunnels on a 4 m grid ('#' is rock; letters mark what is there) ----------
const MINE = ['####################', '#E..#######i########', '#...#####...########', '##.######.#.####s.##', '##.#####..#.####..##', '##......o.#......###', '####.####.####.#####', '####.####....#.#####', '#r...####.##.#.....#', '#..m.#....##.###.#.#', '#....#.##.##...#.#c#', '######.##.####.#.###', '######....####...###', '#########.##########', '######......G..e.e##', '######............##', '####################'];
export function buildMines() {
  const c = newCell('mines', 'The Mines under the Waste', { fog: '#0b0908', near: 17, far: 52, sun: [.86, .74, .6], shade: [.33, .28, .27] }), gb = c.gb = new GB(), S4 = 4, rows = MINE.length, cols = MINE[0].length, rough = []; c.dungeon = true; c.mobs = [];
  const at = (i, j) => (MINE[j] || '')[i] || '#', floor = (i, j) => at(i, j) !== '#', px = i => (i - cols / 2) * S4 + 2, pz = j => (j - rows / 2) * S4 + 2, f = flat('mines'), W = [0x4a4038, 0x9a8a78];
  const ore = (kind, x, z, id) => { const m = plantMesh(kind); m.position.set(x, 0, z); m.rotation.y = x * 7.3; m.scale.setScalar(1.3); c.group.add(m); c.objs.push({ kind: 'plant', plant: { kind, mesh: m }, x, y: 0, z, r: 2.2, id }); c.col.add({ x, z, r: .6, low: true }); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = px(i), z = pz(j), ch = at(i, j);
    if (!floor(i, j)) { let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (floor(i + a, j + b)) near = true; if (near) c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 }); continue; }
    gb.plane(S4, S4, { p: [x, 0, z], r: [-Math.PI / 2, 0, 0], col: 0xa89880, tile: TILE.cave, uvS: .5 });
    if (!floor(i, j - 1) && !floor(i - 1, j) && hash2(i, j, 71) < .6) { pot(c, x - 1.45, z - 1.45); if (hash2(i, j, 72) < .4) pot(c, x - .8, z - 1.5, { big: 1 }); }      // pots keep to the corners
    for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (!floor(i + a, j + b)) rough.push([x + a * 2, z + b * 2, a, b, i, j]);
    if ((i * 3 + j * 5) % 4 === 0 && !put(gb, 'm_prop', { p: [x, 0, z], ry: !floor(i, j - 1) && !floor(i, j + 1) && (floor(i - 1, j) || floor(i + 1, j)) ? Math.PI / 2 : 0 })) { for (const s of [-1, 1]) gb.box(.22, 3.3, .22, { p: [x + s * 1.78, 1.65, z], col: DARKW }); gb.box(3.9, .24, .26, { p: [x, 3.3, z], col: DARKW }); }
    if (ch === 'E') { c.spots.in = { x, z: z + 1 }; gb.push(x, 0, z - 1.9); if (!put(gb, 'd_up', { p: [0, 0, -.1], t: [W[1]] })) { gb.box(2, 2.7, .2, { p: [0, 1.35, 0], col: DARKW }); gb.plane(1.5, 2.3, { p: [0, 1.15, .12], col: 0xcfe4f4, glow: 1 }); } gb.pop(); c.objs.push({ kind: 'door', x, y: 0, z: z - 1.2, r: 1.8, to: 'vale', out: { x: f.x - 2.4, z: f.z + 3.4, yaw: -.6 }, name: 'Up to the Waste' }); c.fires.push({ x, y: 2.2, z: z - 1, c: [.7, .85, 1], day: 1 }); }
    if (ch === 'i') { ore('iron', x - 1, z - 1.2, 'mi_i1'); ore('iron', x + 1.1, z - 1, 'mi_i2'); ore('copper', x, z + 1.2, 'mi_c1'); }
    if (ch === 's') { ore('silver', x + 1, z - 1.2, 'mi_s1'); ore('silver', x - .8, z + 1.1, 'mi_s2'); ore('iron', x + 4.6, z + 3, 'mi_i3'); }
    if (ch === 'e') { ore('ember', x, z - 1.2, 'mi_e' + i); c.fires.push({ x, y: .6, z: z - 1.2, c: [1, .45, .15] }); }
    if (ch === 'o') c.mobs.push({ mob: 'spider', x, z }, { mob: 'spider', x: x + 1.5, z: z + 1 }, { mob: 'spider', x: x - 1.5, z: z - 1 });
    if (ch === 'r') { for (let k = 0; k < 3; k++) c.mobs.push({ mob: 'rat', x: x + k, z: z + k * .8 }); container('crate', 'crate', x - .9, z - 1.2, .3, { cell: c, y: 0 }); }
    if (ch === 'm') { c.mobs.push({ mob: 'risen', x, z }, { mob: 'risen', x: x - 3, z: z + 3 }); placeItem(c, 't_pick', x + 1, .05, z + 1, {}); placeItem(c, 'b_tally', x - 1, .05, z - .5, {}); fur(c, P.cart, x + 2.5, z - 2, .4, .9); }
    if (ch === 'c') container('chest', 'chestGood', x, z + .9, Math.PI, { cell: c, y: 0, lock: 3, name: "The Paymaster's Chest", id: 'minechest', items: [['gold', 140], ['g_kiln', 2], ['gem_garnet', 2], ['sb_smith', 1]] });
    if (ch === 'G') { c.mobs.push({ mob: 'foreman', x, z: z + 2 }); for (const s of [-1, 1]) fur(c, g => { if (!put(g, 'm_pier')) P.pillar(g, 3.6); }, x + s * 7, z + 2, 0, .9); }
  }
  gb.plane(cols * S4 + 60, rows * S4 + 60, { p: [0, -.06, 0], r: [-Math.PI / 2, 0, 0], col: 0x3a322c, tile: TILE.cave, uvS: .25 }); const lamps = new Set();
  for (const [i, j] of [[2, 2], [9, 5], [4, 8], [12, 8], [15, 5], [9, 12], [10, 14], [16, 12], [17, 8], [6, 9]]) if (floor(i, j)) { const x = px(i), z = pz(j); lamps.add(i + ',' + j); if (!torch(gb, x + 1.7, z - 1.7)) { gb.box(.1, .4, .1, { p: [x + 1.7, 2.1, z - 1.7], col: DARKW }); gb.ico(.13, 0, { p: [x + 1.7, 2.4, z - 1.7], col: 0xffb040, glow: 1 }); } c.fires.push({ x: x + 1.6, y: 2.4, z: z - 1.6 }); }
  c.mobs.push({ mob: 'skeleton', x: px(9), z: pz(9) }, { mob: 'rat', x: px(13), z: pz(10) }, { mob: 'rat', x: px(15), z: pz(8) }, { mob: 'spider', x: px(16), z: pz(4) }, { mob: 'risen', x: px(7), z: pz(12) });
  { const hung = new Set([...lamps].map(k => k + ',0,-1')); under(c, gb, rows, cols, at, px, pz, 'mine', [0x4a4038, 0x9a8a78], 4.2, lamps, 0, hung); roughWalls(gb, 'mine', rough, at, hung, W, 4.2); }
  c.group.add(gb.mesh(M.worldIn)); c.gb = null; for (const o of c.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); c.group.add(o.mesh); }
  return c;
}
// ---------- the Hollow Oak: a spider den under the biggest tree in the Tuskwood, and what they carried down into it ----------
const OAKMAP = ['################', '#E..#####k.o####', '#...#####...####', '##.######.######', '##.....o..###k.#', '##.###.##.###..#', '#k.###.##......#', '#..###.#####.###', '####...#####.###', '####.#.###.....#', '#P...#.###..W..#', '#....#.....k...#', '################'];
export function buildOak() {
  const c = newCell('oak', 'The Hollow Oak', { fog: '#0a0c08', near: 17, far: 50, sun: [.78, .8, .62], shade: [.3, .32, .27] }), gb = c.gb = new GB(), S4 = 4, rows = OAKMAP.length, cols = OAKMAP[0].length, rough = []; c.dungeon = true; c.mobs = [];
  const at = (i, j) => (OAKMAP[j] || '')[i] || '#', floor = (i, j) => at(i, j) !== '#', px = i => (i - cols / 2) * S4 + 2, pz = j => (j - rows / 2) * S4 + 2, f = flat('hollowoak'), W = [0x3c2a1c, 0x8a6038], SILK = 0xe9ecea;
  const grow = (kind, x, z, id) => { const m = plantMesh(kind); m.position.set(x, 0, z); m.rotation.y = x * 5.1; m.scale.setScalar(1.25); c.group.add(m); c.objs.push({ kind: 'plant', plant: { kind, mesh: m }, x, y: 0, z, r: 1.8, id }); };
  // a web on the floor, seen from above: spokes and two rings
  const web = (x, z, s) => { gb.push(x, .03, z, x * .7); for (let k = 0; k < 4; k++) gb.box(s * 2, .02, .05, { p: [0, 0, 0], r: [0, k * Math.PI / 4, 0], col: SILK }); for (const r of [.45, .85]) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; gb.box(r * s * .8, .02, .04, { p: [Math.cos(a) * r * s * .96, 0, Math.sin(a) * r * s * .96], r: [0, -a + Math.PI / 2, 0], col: SILK }); } gb.pop(); };
  const cocoon = (g, big) => { if (big) { g.sph(.8, 8, 6, { p: [0, .7, 0], s: [1.9, .9, 1], col: SILK }); for (const x of [-.8, 0, .8]) g.cyl(.74, .74, .06, 8, { p: [x, .7, 0], r: [0, 0, Math.PI / 2], s: [1, 1, .98], col: 0xc4cbc8 }); g.box(.3, .16, .16, { p: [1.62, .22, .3], col: 0x3a2a20 }); }
    else { g.sph(.52, 8, 6, { p: [0, .8, 0], s: [1, 1.55, 1], col: SILK }); for (const [y, r] of [[.42, .43], [.8, .54], [1.18, .44]]) g.cyl(r, r, .05, 8, { p: [0, y, 0], col: 0xc4cbc8 }); } };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = px(i), z = pz(j), ch = at(i, j);
    if (!floor(i, j)) { let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (floor(i + a, j + b)) near = true; if (near) c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 }); continue; }
    gb.plane(S4, S4, { p: [x, 0, z], r: [-Math.PI / 2, 0, 0], col: 0x8a7658, tile: TILE.cave, uvS: .5 });
    for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (!floor(i + a, j + b)) rough.push([x + a * 2, z + b * 2, a, b, i, j]);
    if ((i * 5 + j * 3) % 4 === 0) gb.cyl(.2, .28, 4.6, 6, { p: [x, 3.0, z], r: [0, (i + j) * .9, Math.PI / 2 + .12], col: 0x5a3c26, tile: TILE.bark, uvS: .5 });      // a root overhead
    if ((i * 7 + j * 11) % 5 === 0) web(x + ((i % 3) - 1) * .8, z + ((j % 3) - 1) * .8, 1.1 + (i % 2) * .5);
    if (ch === 'E') { c.spots.in = { x, z: z + 1 }; gb.push(x, 0, z - 1.9); if (!put(gb, 'd_up', { p: [0, 0, -.1], t: [W[1]], lit: 0xc8f0a0 })) { gb.box(2.2, 2.9, .2, { p: [0, 1.45, 0], col: 0x2a1c12 }); gb.plane(1.6, 2.5, { p: [0, 1.25, .12], col: 0xd8f0c0, glow: 1 }); } gb.pop(); c.objs.push({ kind: 'door', x, y: 0, z: z - 1.2, r: 1.8, to: 'vale', out: { x: f.x + .5, z: f.z + 8.5, yaw: Math.PI }, name: 'Out into the Tuskwood' }); c.fires.push({ x, y: 2.2, z: z - 1, c: [.75, .9, .6], day: 1 }); }
    if (ch === 'o') { for (const [a, b] of [[0, 0], [1.5, 1], [-1.4, -1]]) c.mobs.push({ mob: 'spider', x: x + a, z: z + b }); web(x, z, 1.9); }
    if (ch === 'k') { fur(c, g => cocoon(g, false), x - .6, z - .9, i * 1.3, .55); c.objs.push({ kind: 'container', x: x - .6, y: 0, z: z - .9, r: 1.9, cid: `oak_cocoon_${i}_${j}`, loot: 'cocoon', name: 'Cocoon', lock: 0 }); c.mobs.push({ mob: 'spider', x: x + 1, z: z + .8 }); web(x + .4, z + .3, 1.5); }
    if (ch === 'P') { fur(c, g => cocoon(g, true), x + .4, z + .6, .5, { hw: 1.5, hd: .8 }); c.objs.push({ kind: 'container', x: x + .4, y: 0, z: z + .6, r: 2.4, cid: 'oakpony', loot: 'none', name: 'A Pony-Sized Cocoon', lock: 0, id: 'oakpony', items: [['l_hetta', 1], ['l_pell', 1], ['l_granny', 1], ['l_corwin', 1], ['l_ilse', 1], ['gold', 25]] }); c.mobs.push({ mob: 'spider', x: x + 4, z: z + 3 }, { mob: 'spider', x: x + 7, z: z + 1 }); web(x + 3, z + 3, 2.2); }
    if (ch === 'W') { c.mobs.push({ mob: 'bigspider', x, z: z + 1.5 }); web(x, z + 1.5, 3.4);
      fur(c, g => { g.cyl(.9, 1.15, .7, 10, { p: [0, .35, 0], col: [0x5a3c26, 0x8a6038], tile: TILE.bark, uvS: .5 }); g.cyl(.86, .86, .06, 10, { p: [0, .73, 0], col: 0xd8c090 }); g.cyl(.5, .5, .07, 10, { p: [0, .74, 0], col: 0xb89a68 }); g.ico(.13, 0, { p: [0, 1.9, 0], col: 0x9cf080, glow: 1 }); }, x + 4, z - 2.6, 0, .95);
      placeItem(c, 'w_staff_oak', x + 4, .8, z - 2.6, {}).r = 2.3; c.fires.push({ x: x + 4, y: 1.9, z: z - 2.6, c: [.5, .95, .5], day: 1 }); }
  }
  gb.plane(cols * S4 + 60, rows * S4 + 60, { p: [0, -.06, 0], r: [-Math.PI / 2, 0, 0], col: 0x241a12, tile: TILE.cave, uvS: .25 });
  for (const [i, j, k] of [[3, 2, 'duskcap'], [5, 4, 'moonmoss'], [10, 2, 'duskcap'], [14, 5, 'moonmoss'], [2, 7, 'duskcap'], [5, 8, 'moonmoss'], [3, 11, 'duskcap'], [8, 11, 'moonmoss'], [13, 9, 'duskcap'], [11, 6, 'moonmoss']]) if (floor(i, j)) { const x = px(i) + 1.2, z = pz(j) - 1.2; grow(k, x, z, `oak_${k}_${i}_${j}`); if (k === 'moonmoss') c.fires.push({ x, y: .5, z, c: [.35, .8, .6], day: 1 }); }
  c.mobs.push({ mob: 'spider', x: px(6), z: pz(6) }, { mob: 'spider', x: px(12), z: pz(7) }, { mob: 'spider', x: px(12) + 1, z: pz(8) }, { mob: 'spider', x: px(9), z: pz(11) }, { mob: 'spider', x: px(8), z: pz(11) + 1 });
  { const hung = new Set(); under(c, gb, rows, cols, at, px, pz, 'oak', W, 4.2, new Set([[3, 2], [5, 4], [10, 2], [14, 5], [2, 7], [5, 8], [3, 11], [8, 11], [13, 9], [11, 6]].map(String)), 1, hung); roughWalls(gb, 'bark', rough, at, hung, W, 4.2); }
  c.group.add(gb.mesh(M.worldIn)); c.gb = null; for (const o of c.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); c.group.add(o.mesh); }
  return c;
}
// ---------- the Ossuary: the war ruin the third article sealed, and what has gone on inside it since ----------
const OSS = ['########################', '#E...#########.....#####', '#....#.......#..c..#####', '#....#.#####.#.....#####', '##.###.#...#.###.#######', '##.....#.a.#.....#######', '######.#...#.###########', '######.##.##.#....######', '#......##.##.#.MM.######', '#.cc...##.##...MM.######', '#......##.#####...######', '####.####.#####.########', '####.####.......########', '####.##########.########', '#....#######......######', '#.w..#######..B...######', '#....#######......######', '############......######', '########################'];
export function buildOssuary() {
  const c = newCell('ossuary', 'The Ossuary', { fog: '#08090c', near: 18, far: 54, sun: [.7, .68, .66], shade: [.29, .28, .33] }), gb = c.gb = new GB(), S4 = 4, rows = OSS.length, cols = OSS[0].length; c.dungeon = true; c.mobs = [];
  const at = (i, j) => (OSS[j] || '')[i] || '#', floor = (i, j) => at(i, j) !== '#', px = i => (i - cols / 2) * S4 + 2, pz = j => (j - rows / 2) * S4 + 2, W = [0x4c4846, 0x9a948c], BONE = [0xcfc6a8, 0xf2ecd6]; let press = false;
  gb.plane(cols * S4 + 60, rows * S4 + 60, { p: [0, -.06, 0], r: [-Math.PI / 2, 0, 0], col: 0x2c2e3a, tile: TILE.crypt, uvS: .25 });
  // a wall with its shelf of the dead: bones stacked like cordwood, a skull here and there
  const wall = (x, z, ry, k) => { gb.push(x, 0, z, ry); gb.plane(S4, 4.4, { p: [0, 2.2, 0], col: W, tile: TILE.crypt, uvS: .4 }); if (stand(c, k % 5 === 2 ? 'w_loculi' : 'w_bones', { p: [x, 0, z], ry, t: [0x9a948c] })) return void gb.pop(); gb.box(S4, 1.5, .3, { p: [0, 1.25, .15], col: BONE }); for (let q = 0; q < 6; q++) gb.cyl(.07, .07, .34, 5, { p: [-1.7 + q * .68, .8 + (q % 2) * .5, .22], r: [Math.PI / 2, 0, 0], col: 0xe2d9bc }); for (let q = 0; q < 3; q++) if ((k + q) % 2) { const sx = -1.3 + q * 1.3; gb.sph(.27, 8, 6, { p: [sx, 2.2, .26], s: [1, 1.1, .95], col: 0xfaf5e4 }); for (const e of [-1, 1]) gb.box(.09, .1, .06, { p: [sx + e * .1, 2.22, .5], col: 0x1c1a22 }); } gb.pop(); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = px(i), z = pz(j), ch = at(i, j);
    if (!floor(i, j)) { let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (floor(i + a, j + b)) near = true; if (near) c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 }); continue; }
    gb.plane(S4, S4, { p: [x, 0, z], r: [-Math.PI / 2, 0, 0], col: 0x8c877e, tile: TILE.flag, uvS: .5 });
    if (!floor(i, j - 1) && !floor(i - 1, j) && hash2(i, j, 71) < .6) { pot(c, x - 1.45, z - 1.45); if (hash2(i, j, 72) < .4) pot(c, x - .8, z - 1.5, { big: 1 }); }      // pots keep to the corners
    if (!floor(i, j - 1)) wall(x, z - 2, 0, i + j); if (!floor(i, j + 1)) wall(x, z + 2, Math.PI, i + j + 1); if (!floor(i - 1, j)) wall(x - 2, z, Math.PI / 2, i + j); if (!floor(i + 1, j)) wall(x + 2, z, -Math.PI / 2, i + j + 1);
    if (ch === 'E') { c.spots.in = { x: x + 1, z: z + 1.5 }; gb.push(x, 0, z - 1.9); if (!put(gb, 'd_exit', { p: [0, 0, -.1], t: [W[1]] })) { gb.box(2, 2.8, .2, { p: [0, 1.4, 0], col: DARKW }); gb.plane(1.5, 2.4, { p: [0, 1.2, .12], col: 0x8a8a96, tile: TILE.door, uvFit: 1 }); } gb.pop(); c.objs.push({ kind: 'door', x, y: 0, z: z - 1.2, r: 1.8, to: 'vale', name: 'Out to the Waste' }); }
    if (ch === 'c') { fur(c, coffin, x, z - .6, 0, { hw: .55, hd: 1.15 }); c.objs.push({ kind: 'container', x, y: 0, z: z + .9, r: 1.9, cid: `oss_coffin_${i}_${j}`, loot: 'coffin', name: 'Stone Coffin', lock: 0 }); c.mobs.push({ mob: (i + j) % 2 ? 'skeleton' : 'risen', x: x + 1.3, z: z + 1.2 }); }
    if (ch === 'a') { c.mobs.push({ mob: 'skelarcher', x: x - 1.5, z }, { mob: 'skelarcher', x: x + 1.5, z: z - 1 }); container('chest', 'chest', x, z - 3.2, 0, { cell: c, y: 0, lock: 2 }); }
    if (ch === 'M') { c.mobs.push({ mob: (i + j) % 2 ? 'cultist' : 'chanter', x: x + (i % 2 ? 1.2 : -1.2), z: z + (j % 2 ? 1.2 : -1.2), sing: 1 });
      if (!press) { press = true; fur(c, g => { g.box(2.2, .5, 1.6, { p: [0, .25, 0], col: STONE, tile: TILE.stone, uvS: .6 }); for (const s of [-1, 1]) g.box(.26, 2.6, .26, { p: [s * .9, 1.55, 0], col: DARKW }); g.box(2.3, .3, .5, { p: [0, 2.85, 0], col: DARKW }); g.cyl(.12, .12, 1.5, 8, { p: [0, 2.0, 0], col: 0xb9c2ca }); g.cyl(.42, .42, .22, 10, { p: [0, 1.2, 0], col: 0x8a8f9c }); g.box(1.6, .1, .1, { p: [0, 2.7, 0], r: [0, .5, 0], col: 0xb9c2ca }); for (let k = 0; k < 9; k++) g.cyl(.1, .1, .03, 8, { p: [-.7 + (k % 3) * .22, .52 + Math.floor(k / 3) * .03, .5], col: 0xf2ecd6 }); }, x + 2, z + 2, 0, { hw: 1.2, hd: .9 });
        c.fires.push({ x: x + 2, y: 1.6, z: z + 2, c: [.5, .9, .8] }); container('crate', 'crate', x + 5.2, z - 1.2, .3, { cell: c, y: 0, name: 'Crate of Bone Coins', id: 'osscoins', items: [['bonecoin', 40]] }); } }
    if (ch === 'w') { c.mobs.push({ mob: 'wraith', x, z }, { mob: 'wraith', x: x + 4, z: z + 3 }); container('chest', 'chestGood', x - 1.2, z + 4.6, Math.PI, { cell: c, y: 0, lock: 4, name: 'The Reliquary', id: 'osschest', items: [['b_rewind', 1], ['w_sword_silver', 1], ['r_star', 1], ['gold', 180], ['gem_star', 1]] }); }
    if (ch === 'B') { c.mobs.push({ mob: 'bonewright', x, z }, { mob: 'skeleton', x: x - 5, z: z + 3 }, { mob: 'skeleton', x: x + 6, z: z + 3 }, { mob: 'skelarcher', x: x + 7, z: z - 2 }); for (const [sx, sz] of [[-5, -3], [9, -3], [-5, 9], [9, 9]]) fur(c, g => P.pillar(g, 3.6), x + sx, z + sz, 0, .6);
      fur(c, P.altar, x + 2, z - 3.4, 0, { hw: 1, hd: .5 }); placeItem(c, 'x_die', x + 1.6, 1.14, z - 3.4, {}); placeItem(c, 'b_tithe', x + 2.5, 1.14, z - 3.4, {}); c.fires.push({ x: x + 2, y: 1.7, z: z - 3.4, c: [.5, .9, .8] }); }
  }
  const lamps = new Set(); for (const [i, j] of [[2, 2], [9, 2], [16, 2], [6, 5], [14, 5], [3, 9], [9, 9], [12, 8], [16, 9], [12, 12], [2, 15], [14, 15], [16, 16], [4, 12]]) if (floor(i, j)) { const x = px(i), z = pz(j); lamps.add(i + ',' + j); if (!torch(gb, x + 1.7, z - 1.7, 0x9af0d0)) { gb.box(.12, .5, .12, { p: [x + 1.7, 2.2, z - 1.7], col: DARKW }); gb.ico(.14, 0, { p: [x + 1.7, 2.55, z - 1.7], col: 0xb8f0d8, glow: 1 }); } c.fires.push({ x: x + 1.6, y: 2.5, z: z - 1.6, c: [.42, .56, .46] }); }
  c.mobs.push({ mob: 'skeleton', x: px(4), z: pz(5) }, { mob: 'skeleton', x: px(9), z: pz(2) }, { mob: 'risen', x: px(12), z: pz(7) }, { mob: 'skeleton', x: px(12), z: pz(12) }, { mob: 'skelarcher', x: px(15), z: pz(12) }, { mob: 'risen', x: px(4), z: pz(12) });
  under(c, gb, rows, cols, at, px, pz, 'ossuary', W, 4.4, lamps);
  c.group.add(gb.mesh(M.worldIn)); c.gb = null; for (const o of c.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); c.group.add(o.mesh); }
  return c;
}
// ---------- the Mill Race: under Haskett's Mill, where the Hollin runs to the wheel. Rats, spiders, the drowned dead, and Little Wat ----------
const RACE = ['###############', '#E...##########', '#....##.....s.#', '##.####.#####.#', '##.wwwwww...#.#', '##.#####w##.#.#', '#r..#.d.w.d...#', '#...#...w######', '##.##.c.wwwwL.#', '##..d...####W.#', '###############'];
export function buildRace() {
  const c = newCell('millrace', 'The Mill Race', { fog: '#050b0e', near: 13, far: 44, sun: [.6, .7, .76], shade: [.2, .25, .3] }), gb = c.gb = new GB(), S4 = 4, rows = RACE.length, cols = RACE[0].length; c.dungeon = true; c.mobs = [];
  const at = (i, j) => (RACE[j] || '')[i] || '#', floor = (i, j) => at(i, j) !== '#', px = i => (i - cols / 2) * S4 + 2, pz = j => (j - rows / 2) * S4 + 2, W = [0x2e3836, 0x5e6c66];      // wet stone, green at the foot
  const lamps = new Set(), lamp = (x, z) => { if (!torch(gb, x, z, 0x9ad8ff)) { gb.box(.1, .4, .1, { p: [x, 2.1, z], col: DARKW }); gb.ico(.13, 0, { p: [x, 2.4, z], col: 0x9ad8ff, glow: 1 }); } c.fires.push({ x, y: 2.4, z, c: [.6, .85, 1] }); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = px(i), z = pz(j), ch = at(i, j);
    if (!floor(i, j)) { let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (floor(i + a, j + b)) near = true; if (near) c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 }); continue; }
    gb.plane(S4, S4, { p: [x, 0, z], r: [-Math.PI / 2, 0, 0], col: 0x66706a, tile: TILE.flag, uvS: .5 });
    if (!floor(i, j - 1) && !floor(i - 1, j) && ch === '.' && hash2(i, j, 81) < .5) pot(c, x - 1.45, z - 1.45);
    if (!floor(i, j - 1)) gb.plane(S4, 4.2, { p: [x, 2.1, z - 2], col: W, tile: TILE.stone, uvS: .4 }); if (!floor(i, j + 1)) gb.plane(S4, 4.2, { p: [x, 2.1, z + 2], r: [0, Math.PI, 0], col: W, tile: TILE.stone, uvS: .4 });
    if (!floor(i - 1, j)) gb.plane(S4, 4.2, { p: [x - 2, 2.1, z], r: [0, Math.PI / 2, 0], col: W, tile: TILE.stone, uvS: .4 }); if (!floor(i + 1, j)) gb.plane(S4, 4.2, { p: [x + 2, 2.1, z], r: [0, -Math.PI / 2, 0], col: W, tile: TILE.stone, uvS: .4 });
    if (ch === 'w') { gb.plane(S4, S4, { p: [x, .06, z], r: [-Math.PI / 2, 0, 0], col: [0x2a6a8a, 0x3f8aa8] }); for (let k = 0; k < 2; k++) gb.box(.5 + hash2(i, j + k, 9) * .6, .02, .08, { p: [x - 1 + hash2(i, j, k) * 2, .09, z - 1.2 + k * 1.6], col: 0xd8f0f8 }); }      // the race, and a little foam on it
    if (ch === 'E') { c.spots.in = { x, z: z + 1 }; gb.push(x, 0, z - 1.9); for (const s of [-1, 1]) gb.box(.12, 3.6, .12, { p: [s * .4, 1.8, .2], col: DARKW }); for (let k = 0; k < 7; k++) gb.box(.8, .07, .07, { p: [0, .3 + k * .45, .2], col: DARKW }); gb.pop();      // a ladder up into the mill
      const R = ROOMS.mill; c.objs.push({ kind: 'door', x, y: 0, z: z - 1.2, r: 1.8, to: 'in_mill', at: { x: -R.w / 2 + 2.6, z: R.d / 2 - 1.6, yaw: Math.PI }, back: BUILDINGS.mill?.door, name: 'Up into the mill' }); }
    if (ch === 'r') { for (let k = 0; k < 3; k++) c.mobs.push({ mob: 'rat', x: x + k * .9, z: z + k * .6 }); container('sack', 'sack', x - 1, z - 1.3, .4, { cell: c, y: 0 }); }
    if (ch === 's') c.mobs.push({ mob: 'spider', x, z }, { mob: 'spider', x: x - 1.6, z: z + .9 });
    if (ch === 'd') c.mobs.push({ mob: 'drowned', x, z });
    if (ch === 'c') container('chest', 'chest', x, z - 1.2, 0, { cell: c, y: 0, lock: 2, name: "The Apprentice's Box", id: 'watbox', items: [['gold', 45], ['x_marble', 1], ['f_ghostloaf', 1]] });
    if (ch === 'L') { gb.push(x + 1.6, 0, z); for (const s of [-1, 1]) gb.box(.3, 2.8, .3, { p: [0, 1.4, s * 1.3], col: DARKW }); gb.box(.3, .3, 3, { p: [0, 2.8, 0], col: DARKW }); gb.box(.16, 1.6, 2.4, { p: [0, .8, 0], col: [0x4e3a28, 0x7a5a3a] }); gb.box(.08, .9, .08, { p: [-.4, 2.2, .5], r: [0, 0, .5], col: 0x3a3a40 }); gb.pop();      // the sluice: oak and iron, swollen shut
      c.objs.push({ kind: 'touch', id: 'sluice', verb: 'Heave', x: x + .6, y: 0, z, r: 1.9, name: 'The Sluice', say: 'Oak and iron, swollen shut, and the water behind it.' }); c.col.add({ x: x + 1.6, z, hw: .3, hd: 1.5, yaw: 0 }); c.spots.sluice = { x, z }; }
  }
  gb.plane(cols * S4 + 60, rows * S4 + 60, { p: [0, -.06, 0], r: [-Math.PI / 2, 0, 0], col: 0x1c2426, tile: TILE.cave, uvS: .25 });
  for (const [i, j] of [[2, 2], [2, 5], [2, 7], [6, 7], [10, 6], [13, 4], [9, 2], [3, 9], [13, 8]]) if (floor(i, j)) { lamps.add(i + ',' + j); lamp(px(i) + 1.7, pz(j) - 1.7); }
  under(c, gb, rows, cols, at, px, pz, 'race', W, 4.2, lamps);
  c.group.add(gb.mesh(M.worldIn)); c.gb = null; for (const o of c.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); c.group.add(o.mesh); }
  return c;
}
// ---------- the Smugglers' Cellars: under the Wrong Cat and on under the wall. Mags's market, Big Odd's door, and a rat with ideas ----------
const CELLAR = ['###################', '#E..#####.....#####', '#...#####..M..#####', '##.######.....#####', '##.######O#########', '##....r...#####..##', '######.########.c##', '######.....s....###', '######.#####.######', '#T...ww#####.######', '#....ww#####.######', '############.######', '#########......####', '#########..K...####', '#########......####', '###################'];
export function buildCellars() {
  const c = newCell('cellars', "The Smugglers' Cellars", { fog: '#0c0a08', near: 17, far: 52, sun: [.9, .78, .62], shade: [.34, .29, .28] }), gb = c.gb = new GB(), S4 = 4, rows = CELLAR.length, cols = CELLAR[0].length; c.dungeon = true; c.mobs = [];
  const at = (i, j) => (CELLAR[j] || '')[i] || '#', floor = (i, j) => at(i, j) !== '#', px = i => (i - cols / 2) * S4 + 2, pz = j => (j - rows / 2) * S4 + 2, W = [0x5a4638, 0xb08a66], own = 'mags';
  const lamps = new Set(), lamp = (x, z) => { if (!torch(gb, x, z)) { gb.box(.1, .4, .1, { p: [x, 2.1, z], col: DARKW }); gb.ico(.13, 0, { p: [x, 2.4, z], col: 0xffb040, glow: 1 }); } c.fires.push({ x, y: 2.4, z }); };
  const casks = (x, z, n) => { for (let k = 0; k < n; k++) fur(c, P.barrel, x + (k % 2) * .8, z + Math.floor(k / 2) * .8, k, .38); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = px(i), z = pz(j), ch = at(i, j);
    if (!floor(i, j)) { let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (floor(i + a, j + b)) near = true; if (near) c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 }); continue; }
    gb.plane(S4, S4, { p: [x, 0, z], r: [-Math.PI / 2, 0, 0], col: 0xa89684, tile: TILE.flag, uvS: .5 });
    if (!floor(i, j - 1) && !floor(i - 1, j) && hash2(i, j, 71) < .6) { pot(c, x - 1.45, z - 1.45); if (hash2(i, j, 72) < .4) pot(c, x - .8, z - 1.5, { big: 1 }); }      // pots keep to the corners
    if (!floor(i, j - 1)) gb.plane(S4, 4.2, { p: [x, 2.1, z - 2], col: W, tile: TILE.stone, uvS: .4 }); if (!floor(i, j + 1)) gb.plane(S4, 4.2, { p: [x, 2.1, z + 2], r: [0, Math.PI, 0], col: W, tile: TILE.stone, uvS: .4 });
    if (!floor(i - 1, j)) gb.plane(S4, 4.2, { p: [x - 2, 2.1, z], r: [0, Math.PI / 2, 0], col: W, tile: TILE.stone, uvS: .4 }); if (!floor(i + 1, j)) gb.plane(S4, 4.2, { p: [x + 2, 2.1, z], r: [0, -Math.PI / 2, 0], col: W, tile: TILE.stone, uvS: .4 });
    if ((i + j) % 2 === 0 && ch === '.') {      // props and a beam, in the passages only (a frame standing in the middle of a room looks like a gallows)
      if (!floor(i - 1, j) && !floor(i + 1, j)) { if (!put(gb, 'm_prop', { p: [x, 0, z] })) { for (const s of [-1, 1]) gb.box(.24, 3.3, .24, { p: [x + s * 1.78, 1.65, z], col: DARKW }); gb.box(3.9, .26, .28, { p: [x, 3.3, z], col: DARKW }); } }
      else if (!floor(i, j - 1) && !floor(i, j + 1) && !put(gb, 'm_prop', { p: [x, 0, z], ry: Math.PI / 2 })) { for (const s of [-1, 1]) gb.box(.24, 3.3, .24, { p: [x, 1.65, z + s * 1.78], col: DARKW }); gb.box(.28, .26, 3.9, { p: [x, 3.3, z], col: DARKW }); } }
    if (ch === 'w') (c.pool0 = c.pool0 || []).push([x, z]);      // the flooded store
    if (ch === 'E') { c.spots.in = { x, z: z + 1 }; gb.push(x, 0, z - 1.9); if (!put(gb, 'd_up', { p: [0, 0, -.1], t: [W[1]] })) { gb.box(2, 2.7, .2, { p: [0, 1.35, 0], col: DARKW }); gb.plane(1.5, 2.3, { p: [0, 1.15, .12], col: 0xcfe4f4, glow: 1 }); for (let k = 0; k < 4; k++) gb.box(1.6, .22, .4, { p: [0, .11 + k * .22, .5 + (3 - k) * .4], col: STONE }); } gb.pop();
      c.objs.push({ kind: 'door', x, y: 0, z: z - 1.2, r: 1.8, to: 'vale', out: { x: -20.6, z: -17, yaw: -Math.PI / 2 }, name: 'Up to the yard' }); c.fires.push({ x, y: 2.2, z: z - 1, c: [.7, .85, 1], day: 1 }); casks(x + 9, z + 2.6, 3); container('crate', 'crate', x + 3.2, z - 1.2, .3, { cell: c, y: 0 }); }
    if (ch === 'T') { gb.push(x - 1.9, 0, z, Math.PI / 2); if (!put(gb, 'd_exit', { p: [0, 0, -.1], t: [W[1]] })) { gb.box(2, 2.5, .2, { p: [0, 1.25, 0], col: DARKW }); gb.plane(1.5, 2.1, { p: [0, 1.05, .12], col: 0x8a7a66, tile: TILE.door, uvFit: 1 }); } gb.pop();
      c.objs.push({ kind: 'door', x: x - 1.2, y: 0, z, r: 1.8, to: 'vale', out: { x: -38.4, z: 38.4, yaw: -Math.PI / 4 }, opens: 'd_cellarback', name: 'Out under the wall' }); c.mobs.push({ mob: 'spider', x: x + 5, z: z + 3 }, { mob: 'spider', x: x + 8, z: z + 1 }); fur(c, P.cart, x + 6.5, z + 5, .3, .9); container('sack', 'sack', x + 3, z + 5.2, 0, { cell: c, y: 0 }); }
    if (ch === 'O') { fur(c, g => P.bars(g, 4), x, z + 1.6, 0, { hw: 2, hd: .1 }); c.objs.push({ kind: 'celldoor', x, y: 0, z: z + 1.6, r: 1.7, name: "Big Odd's Gate", lock: 4, lockId: 'd_cellar', key: 'k_cellar' }); }
    if (ch === 'M') {       // the market: Mags behind her counter, two stalls, and more barrels than a town this size should need
      fur(c, g => P.counter(g, 4.4), x, z - 3.5, 0, { hw: 2.3, hd: .4 }); for (const s of [-1, 1]) fur(c, g => P.shelf(g, 1.6, false), x + s * 2.4, z - 5.78, 0, { hw: .8, hd: .2 });
      fur(c, g => P.stall(g, 0x6a4a8a), x - 7.3, z + .6, Math.PI / 2, { hw: 1.5, hd: .7 }); fur(c, g => P.stall(g, 0x8a3a3a), x + 7.3, z + .6, -Math.PI / 2, { hw: 1.5, hd: .7 });
      placeItem(c, 'x_goblet', x - 7.3, .86, z + .1, { owner: own }); placeItem(c, 'x_candle', x - 7.3, .86, z + 1.2, { owner: own }); placeItem(c, 'x_necklace', x + 7.3, .86, z, { owner: own }); placeItem(c, 'x_plate', x + 7.3, .86, z + 1.1, { owner: own }); placeItem(c, 'f_cheese', x - .9, 1.1, z - 3.5, { owner: own });
      container('chest', 'chestGood', x + 1.7, z - 5.2, 0, { cell: c, y: 0, owner: own, lock: 4, name: "Mags's Strongbox", id: 'magsbox', items: [['gold', 160]] }); container('crate', 'crate', x + 7.4, z + 4.6, .3, { cell: c, y: 0, owner: own }); container('crate', 'crate', x + 6.4, z + 5.3, 1.1, { cell: c, y: 0, owner: own }); container('sack', 'sack', x - 9.2, z + 2.6, 0, { cell: c, y: 0, owner: own });
      casks(x - 7.5, z - 5.2, 4); casks(x + 6.2, z - 5.3, 3); for (const [a, b] of [[-9.6, -5.6], [9.6, -5.6], [-9.6, 5.6], [9.6, 5.6], [0, 5.7]]) lamp(x + a, z + b); }
    if (ch === 'r') { for (let k = 0; k < 3; k++) c.mobs.push({ mob: 'rat', x: x + k, z: z + k * .7 }); container('crate', 'crate', x - .9, z - 1.3, .3, { cell: c, y: 0 }); }
    if (ch === 's') { c.mobs.push({ mob: 'spider', x, z }, { mob: 'spider', x: x + 1.6, z: z + .8 }); casks(x - 1.2, z - 1.4, 2); }
    if (ch === 'c') { container('chest', 'chest', x + .9, z + .8, -Math.PI / 2, { cell: c, y: 0, lock: 2 }); container('sack', 'sack', x - .8, z + 1.2, 0, { cell: c, y: 0 }); casks(x - 4.6, z - 5.3, 2); }
    if (ch === 'K') { c.mobs.push({ mob: 'ratking', x, z: z + 1 }); for (const [a, b] of [[-5, -2], [5, -2], [-6, 3], [6, 3], [0, -3]]) c.mobs.push({ mob: 'rat', x: x + a, z: z + b });
      fur(c, g => { g.sph(1, 9, 5, { p: [0, .12, 0], s: [1.9, .34, 1.6], col: [0x8a7448, 0xc8ae6c], tile: TILE.thatch, uvS: .6 }); for (let k = 0; k < 5; k++) g.cyl(.3, .3, .16, 8, { p: [Math.cos(k * 1.3) * 1.1, .42 + (k % 2) * .1, Math.sin(k * 1.3) * .9], r: [.3, k, 0], col: 0xf0d060 }); }, x + 3, z + 3.8, 0, 0);
      container('chest', 'chest', x + 5.4, z + 4.9, Math.PI, { cell: c, y: 0, name: "The Rat King's Hoard", id: 'rathoard', items: [['x_sticks', 1], ['f_cheese', 6], ['gold', 60], ['x_goblet', 1], ['x_lostmarble', 1]] }); }
  }
  gb.plane(cols * S4 + 60, rows * S4 + 60, { p: [0, -.06, 0], r: [-Math.PI / 2, 0, 0], col: 0x2c241e, tile: TILE.cave, uvS: .25 });
  for (const [i, j] of [[2, 2], [2, 4], [5, 5], [8, 5], [6, 7], [10, 7], [14, 7], [15, 5], [3, 9], [12, 9], [12, 11], [10, 12], [13, 14]]) if (floor(i, j)) { lamps.add(i + ',' + j); lamp(px(i) + 1.7, pz(j) - 1.7); }
  if (c.pool0) { const m = poolWater(c.pool0, (a, b) => at(Math.round((a - 2) / S4 + cols / 2), Math.round((b - 2) / S4 + rows / 2)) === 'w', { deep: WATER.mine[0], shallow: WATER.mine[1], rock: (a, b) => at(Math.round((a - 2) / S4 + cols / 2), Math.round((b - 2) / S4 + rows / 2)) === '#' }); m.renderOrder = 2; c.group.add(m); }
  under(c, gb, rows, cols, (i, j) => { const k = at(i, j); return k === '.' && i > 9 && i < 15 && j < 5 ? 'M' : k; }, px, pz, 'cellar', W, 4.2, lamps);
  c.mobs.push({ mob: 'rat', x: px(8), z: pz(7) }, { mob: 'rat', x: px(13), z: pz(7) + 1 }, { mob: 'rat', x: px(12), z: pz(10) }, { mob: 'spider', x: px(15), z: pz(5) });
  c.group.add(gb.mesh(M.worldIn)); c.gb = null; for (const o of c.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); c.group.add(o.mesh); }
  return c;
}
// ---------- the Choir Catacombs: floor cells on a 4 m grid, walls wherever floor meets rock ----------
const CAT = ['....##########..........', '....#E.......#..........', '....#........#..........', '....####.#####..........', '.......#.#..............', '.#######.########.......', '.#.c..c..c..c...#.......', '.#..............#####...', '.#.c..c..c..c.......#...', '.#######.########.#.#...', '.......#.#......#.#.#...', '.....###.###....#.#.#...', '.....#.....#..###.#.###.', '.....#..A..#..#.......#.',
  '.....#.....#..#...D...#.', '.....###.###..#.......#.', '.......#.#....####.####.', '.......#.#.......#.#....', '.......#.########..#....', '.......#...........#....', '.......#############....', '........................'];
export function buildCatacombs() {
  const c = newCell('catacombs', 'The Choir Catacombs', { fog: '#07080e', near: 17, far: 50, sun: [.62, .68, .86], shade: [.24, .25, .37] }), gb = c.gb = new GB(), S4 = 4, rows = CAT.length, cols = CAT[0].length, open = new Set(), floor = (i, j) => open.has(j * 64 + i);
  const px = i => (i - cols / 2) * S4 + 2, pz = j => (j - rows / 2) * S4 + 2; c.mobs = []; c.dungeon = true;
  { const q = []; for (let j = 0; j < rows; j++) { const i = CAT[j].indexOf('E'); if (i >= 0) q.push([i, j]); } while (q.length) { const [i, j] = q.pop(); if (i < 0 || j < 0 || i >= cols || j >= rows || open.has(j * 64 + i) || CAT[j][i] === '#') continue; open.add(j * 64 + i); q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = px(i), z = pz(j), ch = CAT[j][i];
    if (!floor(i, j)) { if (floor(i + 1, j) || floor(i - 1, j) || floor(i, j + 1) || floor(i, j - 1) || floor(i + 1, j + 1) || floor(i - 1, j - 1) || floor(i + 1, j - 1) || floor(i - 1, j + 1)) c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 }); continue; }
    gb.plane(S4, S4, { p: [x, 0, z], r: [-Math.PI / 2, 0, 0], col: 0xb0b4c0, tile: TILE.flag, uvS: .5 });
    if (!floor(i, j - 1) && !floor(i - 1, j) && hash2(i, j, 71) < .6) { pot(c, x - 1.45, z - 1.45); if (hash2(i, j, 72) < .4) pot(c, x - .8, z - 1.5, { big: 1 }); }      // pots keep to the corners
    const W = [0x5a5e6e, 0xa2a7b8];
    if (!floor(i, j - 1)) gb.plane(S4, 4.4, { p: [x, 2.2, z - 2], col: W, tile: TILE.crypt, uvS: .4 }); if (!floor(i, j + 1)) gb.plane(S4, 4.4, { p: [x, 2.2, z + 2], r: [0, Math.PI, 0], col: W, tile: TILE.crypt, uvS: .4 });
    if (!floor(i - 1, j)) gb.plane(S4, 4.4, { p: [x - 2, 2.2, z], r: [0, Math.PI / 2, 0], col: W, tile: TILE.crypt, uvS: .4 }); if (!floor(i + 1, j)) gb.plane(S4, 4.4, { p: [x + 2, 2.2, z], r: [0, -Math.PI / 2, 0], col: W, tile: TILE.crypt, uvS: .4 });
    if (ch === 'E') { c.spots.in = { x, z: z + 1 }; c.exit = { x, z }; gb.push(x, 0, z - 1.9); if (!put(gb, 'd_exit', { p: [0, 0, -.1], t: [0xa2a7b8] })) { gb.box(1.8, 2.6, .2, { p: [0, 1.3, 0], col: DARKW }); gb.plane(1.4, 2.2, { p: [0, 1.1, .12], col: 0x8a8a96, tile: TILE.door, uvFit: 1 }); } gb.pop(); c.objs.push({ kind: 'door', x, y: 0, z: z - 1.2, r: 1.8, to: 'vale', out: { x: 24, z: -124.6, yaw: Math.PI }, name: 'Up to the Graveyard' }); }
    if (ch === 'c') { fur(c, coffin, x, z - .6, 0, { hw: .55, hd: 1.15 }); c.objs.push({ kind: 'container', x, y: 0, z: z + .9, r: 1.9, cid: `cat_coffin_${i}_${j}`, loot: 'coffin', name: 'Stone Coffin', lock: 0 }); if ((i + j) % 2) c.mobs.push({ mob: i % 3 ? 'skeleton' : 'risen', x: x + 1.2, z: z + 1 }); }
    if (ch === 'A') { fur(c, P.altar, x, z, 0, { hw: 1, hd: .5 }); c.mobs.push({ mob: 'chanter', x: x - 2.5, z: z + 1.5, sing: 1 }, { mob: 'cultist', x: x + 2.5, z: z + 1.5, sing: 1 }, { mob: 'cultist', x, z: z + 3, sing: 1 }); placeItem(c, 'b_hymn', x, 1.14, z, {}); c.fires.push({ x, y: 1.6, z, c: [.5, .9, .8] }); }
    if (ch === 'D') { c.mobs.push({ mob: 'deacon', x, z }, { mob: 'skelarcher', x: x - 5, z: z - 2 }, { mob: 'skeleton', x: x + 5, z: z - 2 }); for (const s of [-1, 1]) fur(c, g => P.pillar(g, 3.4), x + s * 6, z + 3, 0, .6); fur(c, P.altar, x, z - 3.5, 0, { hw: 1, hd: .5 }); c.fires.push({ x, y: 1.6, z: z - 3.5, c: [.5, .9, .8] });
      container('chest', 'chestGood', x + 6.5, z - 3.2, -.6, { cell: c, y: 0, lock: 3, key: 'k_deacon', name: "The Deacon's Coffer", id: 'deaconchest', items: [['x_map_choir', 1], ['bonecoin', 30], ['r_blood', 1], ['wicklamp', 2]] }); } }
  gb.plane(cols * S4 + 60, rows * S4 + 60, { p: [0, -.06, 0], r: [-Math.PI / 2, 0, 0], col: 0x30323e, tile: TILE.crypt, uvS: .25 });
  // a few fixed extras: urns, torches on the walls, the odd patrol
  const lamps = new Set(); for (const [i, j] of [[6, 1], [11, 2], [8, 4], [3, 7], [14, 7], [8, 10], [8, 17], [12, 19], [18, 18], [18, 10], [20, 7]]) if (floor(i, j)) { const x = px(i), z = pz(j); lamps.add(i + ',' + j); if (!torch(gb, x + 1.7, z - 1.7)) { gb.box(.12, .5, .12, { p: [x + 1.7, 2.2, z - 1.7], col: DARKW }); gb.ico(.14, 0, { p: [x + 1.7, 2.55, z - 1.7], col: 0xffb040, glow: 1 }); } c.fires.push({ x: x + 1.6, y: 2.5, z: z - 1.6 }); }
  for (const [i, j, loot] of [[12, 1, 'urn'], [5, 2, 'urn'], [15, 6, 'urn'], [2, 8, 'chest'], [9, 19, 'urn'], [17, 13, 'urn'], [19, 12, 'urn']]) if (floor(i, j)) { const x = px(i) + 1.2, z = pz(j) - 1.2; if (loot === 'urn') { lamps.add(i + ',' + j); fur(c, g => put(g, 'd_urn') || g.lathe([[0, 0], [.2, 0], [.34, .35], [.26, .7], [.14, .78], [.2, .86], [0, .86]], 8, { col: [0x6a5a4a, 0xa8947a] }), x, z, 0, .35); c.objs.push({ kind: 'container', x, y: 0, z, r: 1.6, cid: `cat_urn_${i}_${j}`, loot: 'urn', name: 'Burial Urn' }); } else container('chest', 'chest', x, z, .5, { cell: c, y: 0, lock: 2 }); }
  c.mobs.push({ mob: 'risen', x: px(8), z: pz(4) }, { mob: 'skeleton', x: px(8), z: pz(10) }, { mob: 'skeleton', x: px(13), z: pz(19) }, { mob: 'risen', x: px(18), z: pz(17) }, { mob: 'spider', x: px(10), z: pz(2) }, { mob: 'spider', x: px(11), z: pz(1) });
  under(c, gb, rows, cols, (i, j) => floor(i, j) ? CAT[j][i] : '#', px, pz, 'dead', [0x5a5e6e, 0xa2a7b8], 4.4, lamps);
  c.group.add(gb.mesh(M.worldIn)); c.gb = null; for (const o of c.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); c.group.add(o.mesh); }
  return c;
}

// ---------- build the outdoors ----------
// a house of your own (Wallside, or the one Old Hobb builds on your field): hearth, bed, table, your chest; the fittings Hobb sells are there from the start, shown once paid for
function homeRoom(c, key, w, d, L, T, cont) {
  fur(c, P.hearth, 0, T + .45, 0, { hw: 1.1, hd: .45 }); c.fires.push({ x: 0, y: .8, z: T + .9 }); c.objs.push({ kind: 'station', st: 'cook', x: 0, y: 0, z: T + 1.5, r: 1.8, name: 'Hearth' });
  bedOb(c, L + .9, T + 1.6, 0, undefined, key === 'plothall' ? 0x3f8f52 : 0x3a62a8); fur(c, P.table, w * .18, .4, 0, { hw: .8, hd: .45 }); fur(c, P.chair, w * .18 - 1.1, .4, Math.PI / 2, .3); fur(c, P.chair, w * .18 + 1.1, .4, -Math.PI / 2, .3);
  onTable(c, w * .18, .4, ['x_candle', 'x_cup'], undefined);
  cont('chest', null, -L - .8, d / 2 - 1, -Math.PI / 2, { id: 'home_' + key, name: 'Your Chest', owner: undefined }); cont('drawers', null, L + 2.4, T + .4, 0, { id: 'home_' + key + '_d', name: 'Your Drawers', owner: undefined });
  const ups = key === 'wallside' ? [['wallsideAlch', P.alch, -L - .5, .6, -Math.PI / 2, { kind: 'station', st: 'alch', x: -L - 1.3, y: 0, z: .6, r: 1.8, name: 'Alchemy Table' }], ['wallsideRune', P.runebench, L + .5, .7, Math.PI / 2, { kind: 'station', st: 'rune', x: L + 1.3, y: 0, z: .7, r: 1.8, name: 'Rune Bench' }],
      ['wallsideBox', P.chest, L + .8, d / 2 - 1, Math.PI / 2, { kind: 'container', x: L + .8, y: 0, z: d / 2 - 1, r: 1.7, cid: 'home_wallside_box', name: 'Strongbox', lock: 0 }]]
    : key !== 'plothall' ? [] : [['plotKitchen', P.hearth, -L - .45, -.9, -Math.PI / 2, { kind: 'station', st: 'cook', x: -L - 1.5, y: 0, z: -.9, r: 1.8, name: 'Kitchen Range' }], ['plotKitchen', P.cupboard, L + .5, .7, Math.PI / 2, { kind: 'container', x: L + .5, y: 0, z: .7, r: 1.7, cid: 'home_larder', name: 'Larder', lock: 0 }],
      /* Build 14.8: furniture you make and put in yourself */ ['plotShelf', P.shelf, L + .3, -1.8, Math.PI / 2, null], ['plotRack', P.rack, -L - .4, 1.9, -Math.PI / 2, null], ['plotBench', P.desk, L + .6, d / 2 - 1.2, Math.PI / 2, { kind: 'station', st: 'carp', fam: ['carp', 'smith', 'jewel', 'tailor', 'fletch'], x: L + 1.4, y: 0, z: d / 2 - 1.2, r: 1.8, name: 'Your Workbench' }],
      ['plotLoom', P.rack, -L - .5, -2.8, -Math.PI / 2, { kind: 'station', st: 'tailor', fam: ['tailor', 'tan', 'fletch'], x: -L - 1.3, y: 0, z: -2.8, r: 1.8, name: 'Your Loom' }], ['plotBox', P.chest, w * .18, d / 2 - .9, Math.PI, { kind: 'container', x: w * .18, y: 0, z: d / 2 - .9, r: 1.7, cid: 'home_plot_box', name: 'Your Strongbox', lock: 0 }]];
  for (const [f, fn, x, z, ry, ob] of ups) laterGB(c, f, M.worldIn, g => { g.push(x, 0, z, ry); fn(g); g.pop(); }, ob ? [ob] : [], [fn === P.hearth ? { x, z, hw: 1.1, hd: .45, yaw: ry, low: true } : fn === P.chest ? { x, z, r: .55, low: true } : { x, z, hw: .8, hd: .45, yaw: ry, low: true }]);
}
// things that exist from the start and show once a flag is set: meshes hidden, objects gone, colliders off
function later(c, f, meshes, obs = [], cols = []) { for (const m of meshes) m.visible = false; for (const o of obs) o.gone = true; for (const k of cols) k.off = true; (c.ups = c.ups || []).push({ f, meshes, obs, cols, on: false }); }
function laterGB(c, f, mat, draw, obs = [], cols = []) { const g = new GB(); draw(g); const m = g.mesh(mat); c.group.add(m); for (const o of obs) c.objs.push(o); for (const k of cols) c.col.add(k); later(c, f, [m], obs, cols); }
export function syncUps(c) { for (const u of c.ups || []) { const on = !!S.world?.flags?.[u.f]; if (on === u.on) continue; u.on = on; for (const m of u.meshes) m.visible = on; for (const o of u.obs) o.gone = !on; for (const k of u.cols) k.off = !on; } }
// ---------- the field above the mill road: Mott sells it, Old Hobb builds on it (homes.js) ----------
export const PLOT = { x: -120, z: 90 };
function buildPlot() {
  const px = PLOT.x, pz = PLOT.z, c = cell, Y = (x, z) => yOf(px + x, pz + z), at = (g, x, z, yaw, fn) => { g.push(px + x, Y(x, z) - .04, pz + z, yaw); fn(g); g.pop(); };
  stat(P.signpost, px + 5, pz + 3, -.5, .15); c.objs.push({ kind: 'touch', id: 'plotsign', x: px + 5, y: Y(5, 3), z: pz + 3, r: 2, name: 'A Board on a Stake', verb: 'Read', act: o => X.plotSign?.(o) });
  // bought: stakes and string round the edge, and a ring of stones for a fire
  laterGB(c, 'plotOwned', M.world, g => { const pts = [[-12, -10], [12, -10], [12, 11], [-12, 11]];
    for (let i = 0; i < 4; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % 4], L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 4);
      for (let k = 0; k < n; k++) at(g, x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n, 0, g2 => g2.cyl(.04, .05, .8, 4, { p: [0, .4, 0], col: 0xb8824a }));
      at(g, (x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0), g2 => g2.box(.025, .025, L, { p: [0, .7, 0], col: 0xf0e8d0 })); }
    at(g, -4, 3, 0, P.campfire); });
  // the house
  { const n0 = c.group.children.length, k0 = c.col.all.length, o0 = c.objs.length;
    building('plothall', 'Your House', px, pz - 4, 0, { w: 8, d: 6.5, style: 'cottage', wall: 0xfff0d8, roof: 0x9a5a34, beam: 0x5a3a22, h: 2.8, owner: 'nobody', kind: 'home', smoke: false, gable: true, shut: 0x3f8f52 });
    later(c, 'plotHall', c.group.children.slice(n0), c.objs.slice(o0), c.col.all.slice(k0)); }
  // the workshop: a roof on posts over an anvil, an alchemy table and a rune bench
  const posts = (ox, oz) => [[-2.4, -2], [2.4, -2], [-2.4, 2], [2.4, 2]].map(([x, z]) => ({ x: px + ox + x, z: pz + oz + z, r: .15 }));
  laterGB(c, 'plotWork', M.world, g => { at(g, 10, -4, 0, g2 => { for (const [x, z] of [[-2.4, -2], [2.4, -2], [-2.4, 2], [2.4, 2]]) g2.cyl(.1, .12, 2.7, 6, { p: [x, 1.35, z], col: DARKW });
      g2.box(5.4, .16, 4.6, { p: [0, 2.75, 0], r: [.1, 0, 0], col: [0x8a5a34, 0xb8824a], tile: TILE.thatch, uvS: .5 }); g2.box(5, .06, 4.2, { p: [0, .03, 0], col: WOOD, tile: TILE.planks, uvS: .6 }); });
    at(g, 8.6, -5, 0, P.anvil); at(g, 11, -5.5, 0, P.alch); at(g, 12, -3, -Math.PI / 2, P.runebench); },
    [{ kind: 'station', st: 'smith', x: px + 8.6, y: Y(8.6, -4), z: pz - 4.1, r: 1.8, name: 'Your Anvil' }, { kind: 'station', st: 'alch', x: px + 11, y: Y(11, -4.6), z: pz - 4.6, r: 1.8, name: 'Your Alchemy Table' }, { kind: 'station', st: 'rune', x: px + 11.1, y: Y(11.1, -3), z: pz - 3, r: 1.6, name: 'Your Rune Bench' }],
    [{ x: px + 8.6, z: pz - 5, r: .45, low: true }, { x: px + 11, z: pz - 5.5, hw: .8, hd: .45, yaw: 0, low: true }, { x: px + 12, z: pz - 3, hw: .8, hd: .45, yaw: -Math.PI / 2, low: true }, ...posts(10, -4)]);
  // the stall: three sides and a roof, a trough and a bale
  laterGB(c, 'plotStable', M.world, g => { at(g, -10, -4, 0, g2 => { for (const [x, z] of [[-2.2, -2], [2.2, -2], [-2.2, 2], [2.2, 2]]) g2.cyl(.1, .12, 2.6, 6, { p: [x, 1.3, z], col: DARKW });
      g2.box(5, .16, 4.6, { p: [0, 2.7, 0], r: [-.12, 0, 0], col: [0x6a4628, 0x8a5a34], tile: TILE.planks, uvS: .5 }); g2.box(4.4, 1.1, .12, { p: [0, .55, -2], col: WOOD, tile: TILE.planks, uvS: .8 }); for (const s of [-1, 1]) g2.box(.12, 1.1, 4, { p: [s * 2.2, .55, 0], col: WOOD, tile: TILE.planks, uvS: .8 });
      g2.box(1.6, .4, .5, { p: [-1, .2, -1.5], col: [0x4a3020, 0x6a4628] }); g2.box(1.5, .06, .4, { p: [-1, .38, -1.5], col: 0x5a8ab8 }); g2.box(.9, .5, .6, { p: [1.3, .25, -1.4], col: [0xb8983a, 0xe4c45a] }); }); },
    [{ kind: 'touch', id: 'plotstall', x: px - 10, y: Y(-10, -2.6), z: pz - 2.6, r: 2.2, name: 'The Stall', verb: 'Look', act: o => X.plotStall?.(o) }],
    [{ x: px - 10, z: pz - 6, hw: 2.3, hd: .12, yaw: 0 }, { x: px - 12.2, z: pz - 4, hw: .12, hd: 2.1, yaw: 0 }, { x: px - 7.8, z: pz - 4, hw: .12, hd: 2.1, yaw: 0 }]);
  // the herb garden: three raised beds and a fence, herbs that grow back
  laterGB(c, 'plotGarden', M.world, g => { for (let i = 0; i < 3; i++) at(g, -3 + i * 3, 7, 0, g2 => { g2.box(1.6, .18, 3.4, { p: [0, .09, 0], col: [0x3a2618, 0x5a3a22] }); for (const s of [-1, 1]) g2.box(.08, .26, 3.5, { p: [s * .82, .13, 0], col: WOOD }); });
    at(g, 0, 10.4, 0, g2 => P.fence(g2, 9.2)); for (const s of [-1, 1]) at(g, s * 4.6, 7, Math.PI / 2, g2 => P.fence(g2, 6.8)); },
    [], [{ x: px, z: pz + 10.4, hw: 4.6, hd: .1, yaw: 0, low: true }, { x: px - 4.6, z: pz + 7, hw: .1, hd: 3.4, yaw: 0, low: true }, { x: px + 4.6, z: pz + 7, hw: .1, hd: 3.4, yaw: 0, low: true }]);
  const GK = ['sunwort', 'duskcap', 'hollin', 'tuskroot', 'sunwort', 'hollin'];
  for (let i = 0; i < 9; i++) addPlant(GK[i % GK.length], px - 3 + (i % 3) * 3, pz + 5.9 + Math.floor(i / 3) * 1.1, 'plotg' + i);
  { const s0 = c.sync; c.sync = () => { s0?.(); syncUps(c); }; }
}
// other modules (the north) build into the same map: they push a builder here and get the helpers below
export const EXTRA = [];
// what the rooms of the far towns are put together from (cityrooms.js)
export const ROOMKIT = { newCell, room, fur, bedOb, onTable, container, placeItem, get P() { return P; } };
export const PH = { building: (...a) => building(...a), brk: (...a) => brk(...a), stat: (...a) => stat(...a), container: (...a) => container(...a), placeItem: (...a) => placeItem(...a), lamp: (...a) => lamp(...a), pot: (...a) => pot(...a), later: (...a) => later(...a), laterGB: (...a) => laterGB(...a), get P() { return P; }, get TILE() { return TILE; }, DARKW, WOOD, STONE, flat: k => flat(k), yOf: (x, z) => yOf(x, z), GB, get M() { return M; }, shade: (...a) => shade(...a) };
export function buildPlaces(vale) {
  cell = vale; cell.gb = new GB(); const street = cell.gb.street = new Street(); cell.spots = {}; cell.lamps = []; cell.fires = []; cell.emit = []; cell.plat = []; cell.graves = [];
  buildHalwick(); buildHollin(); buildCountry(); buildPlot(); for (const f of EXTRA) f(cell);
  lanes(flat,paintGround);districts(building);forgeCourt(cell.gb);
  cell.group.add(cell.gb.mesh(M.world)); cell.gb = null; street.raise(cell, M.world);
  // lamp flames: small always-lit meshes that game.js shows or hides
  const fg = new THREE.IcosahedronGeometry(.15, 0), fm = toonMat({ vc: false, tint: 0xffdc7a, band: -1, soft: .01, lit: 1 }); for (const l of cell.lamps) { l.flame = new THREE.Mesh(fg, fm); l.flame.position.set(l.x, l.y, l.z); l.flame.visible = false; cell.group.add(l.flame); }
  for (const o of cell.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); o.mesh.rotation.y = o.ry; cell.group.add(o.mesh); }      // things lying about outdoors
  const base = cell.hgt; cell.hgt = (x, z) => { let h = base(x, z); for (const p of cell.plat) if (p.r ? (x - p.x) * (x - p.x) + (z - p.z) * (z - p.z) < p.r * p.r : Math.abs(x - p.x) < p.hw && Math.abs(z - p.z) < p.hd) h = Math.max(h, p.y); return h; };      // a floor above the ground: a block, or a round one if it has r
}

// Furnished neighborhood rooms. No free loot, new merchants, beds for rent
// or quest flags. Far Lands exits use the originating map even on reload.
export function wardRoom(id,name,region,lot,to,out){
  const c=newCell(id,name), w=8,d=7;
  const stone=/cragholm|itzala|moontemple|dead|empire|fire|machine|godbones|peaks|jungle/.test(region);
  const cool=/moontemple|frost|dream|sky|fen|under|dead/.test(region);
  const color=cool?0x48679e:stone?0xa44d33:0x286459;
  room(c,w,d,{stone,wall:cool?0xc6cce1:stone?0xc8b59c:0xe6ccaa,floor:stone?TILE.flag:TILE.floorwood});
  const s=lot%2?-1:1;
  c.gb.box(2.65,.025,3.2,{p:[0,.02,.21],col:color});
  for(const a of [-1,1])c.gb.box(.09,.028,3.2,{p:[a*1.18,.024,.21],col:0xe2b46a});
  const type=lot%5;
  if(type===0||type===2){
    fur(c,P.counter,0,-1.06,0,{hw:1.5,hd:.35});
    for(const a of [-1,1])fur(c,P.shelf,a*1.76,-3.18,0,{hw:.72,hd:.24});
    fur(c,type===0?P.crate:P.chair,s*2.89,.34,0,.45);
  }else{
    fur(c,P.hearth,0,-3,0,{hw:1.1,hd:.45});
    c.fires.push({x:0,y:.8,z:-2.6});
    fur(c,P.table,s*1.95,-.37,0,{hw:.8,hd:.45});
    fur(c,P.chair,s*1.95,.58,Math.PI,.34);
    if(type===3)fur(c,P.shelf,-s*2.42,-3.16,0,{hw:.72,hd:.24});
    else fur(c,g=>P.bed(g,color),-s*2.88,-1.79,0,{hw:.56,hd:1.05});
  }
  c.group.add(c.gb.mesh(M.worldIn));c.gb=null;
  c.spots.in={x:0,z:d/2-1.6};
  c.objs.push({kind:'door',name:'Leave',x:0,y:0,z:d/2-.4,r:1.7,to,out,at:out,returnStreet:true});
  return c;
}
