import {civic} from './civic.js';
import {relief,paving,plinth,triangle} from './relief.js';
// Wayfarer: Far Lands you can walk into (Build 8.1). A far land is its own place: its own ground, made from the world
// seed and its square on the planet, so it is the same every visit. Ways on stand at the far edge of each of the four
// lands (open once any one of them is settled). Walk off the edge of a far land and the next one loads. In each land:
// country made from the zone's biomes, a town from its settlement mix, a board, a waystone, named people, the wild
// places, the deep place, and the zone's quest line, playable from the first word to the last fight.
// Still to come: dungeons you go down into (the deep place is fought at its door for now), villages with people in,
// fronts that move, societies to found, ships and dragons.
import * as THREE from './three.js';
import { G, S, X, dayOf, TAU, smooth } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { V } from './vfx.js';
import { M } from './toon.js';
import { TILE } from './atlas.js';
import { GB, shade } from './geo.js';
import { CGrid, env, clears, NOGRASS } from './world.js';
import { MOBS } from './data.js';
import { EXTRA, wardRoom } from './places.js';
import { Q } from './quests.js';
import { DONE, fallen } from './lands.js';
import { card, bind, open, close } from './ui.js';
import * as F from './farscript.js';
import { seedOf, sizeOf } from './far.js';
const { QD } = Q;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);
// what a kind of country is made of, from its colours and what grows there: [open earth, woodland floor, which earth]. Earths from 8 up keep the country's own colour: 9 leaves, 10 soil, 11 sand (and snow), 12 dried clay, 13 cinders and bare stone
const SOILS = [[/snow|\bice|glacier|aurora|drift|frozen|cloud top|sheets|silk/, 11], [/sand|dune|desert|salt|beach|strand|\bcay|wadi|wash|shallows|tid(e|al)|lagoon|cove|pearl|oasis|cactus|sheet/, 11], [/red |canyon|mesa|hoodoo|painted|rust|spice|cliff dwell|stony reg|tar pit|caravan|ant-hill|blood|mud-brick|bog-iron|slaughter|wallow|comb hills|wax/, 12],
  [/rock|\bash|glass|obsidian|lava|cinder|scree|reef|shingle|battlefield|necropolis|bone|scrap|pipe|gear|flats|stalag|fossil|street|courts?\b|corridor|sprawl|vent|geyser|crater|skull|spine|peat|cave|vault|hall|amphitheatre|colossus|high pass|ridge|boulder|crag|cliff|quarry|gravel|islet|avenue|road|quarter|works|temple row|stairs|mole|hand|marrow|tooth|grotto|sulphur|brass|forge|scree|roost|spire|anvil|marble|\bdark\b|oil|table land|deep|slag|sea shore|crystal/, 13]];
function soilOf(b) { const a = hx(b.lo), z = hx(b.hi), r = (a[0] + z[0]) / 2, g = (a[1] + z[1]) / 2, l = (a[2] + z[2]) / 2, wood = { pine: .5, oak: .3, giant: .8, bamboo: .6, shroom: .7, palm: .15, dead: .35 }[b.grows] || 0, green = g > r * 1.03 && g > l * 1.05;
  if (!green) for (const [t, k] of SOILS) if (t.test(b.name)) return [k === 11 || k === 13 ? 1 : .95, 0, k]; return [green ? .04 : .10, wood, 10]; }
const FS = () => S.world.far || (S.world.far = { lands: {} });
const LS = id => FS().lands[id] || (FS().lands[id] = { q: 0, ph: 0, found: dayOf() });
const HALF = { small: 92, middling: 124, big: 156, vast: 196 }, STEP = 4;
const AMP = { peaks: 15, canyon: 10, giant: 9, fire: 7, sky: 9, under: 6, frost: 6, elder: 5, jungle: 5, dead: 4, empire: 4, machine: 4, bright: 6, storm: 6, isles: 4, sands: 5, fen: 2, river: 2.5, plains: 2.5, shire: 3, market: 2, dream: 8, godbones: 11, hive: 5 };
const FOES = { frost: ['wolf', 'risen', 'bear'], storm: ['pirate', 'drowned', 'crab'], isles: ['pirate', 'crab', 'merrow'], plains: ['wolf', 'bandit', 'banditbow'], sands: ['bandit', 'skeleton', 'scorpion'], canyon: ['goldthug', 'coyote', 'scorpion'], jungle: ['jaguar', 'jungleape', 'walkingtree'], river: ['bandit', 'drowned', 'skeleton'], fen: ['risen', 'drowned', 'spider'], peaks: ['wolf', 'bear', 'golem'], fire: ['ashhound', 'magmaling', 'firewisp'], sky: ['wraith', 'banditbow', 'skeleton'], elder: ['sapling', 'wolf', 'cultist'], dead: ['risen', 'skeleton', 'wraith'], machine: ['listener', 'golem', 'goldthug'], under: ['spider', 'rat', 'risen'], shire: ['cultist', 'boar', 'bandit'], empire: ['skeleton', 'bandit', 'giltshield'], giant: ['bear', 'boar', 'golem'], bright: ['pirate', 'merrow', 'siren'], market: ['bandit', 'banditbow', 'giltshield'], dream: ['wraith', 'cultist', 'spider'], godbones: ['skeleton', 'cultist', 'bear'], hive: ['stinger', 'spider', 'bear'] };
const TALK = { meet: 1, choose: 1, after: 1 }, COUNT = { scout: 0, spy: 0, parley: 0, fetch: 3, hunt: 5, rescue: 4, steal: 3, escort: 3, defend: 6, delve: 6, boss: 4, ask: 0 };
const hx = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
const h2 = (x, z, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s | 0, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vn = (x, z, s) => { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return (h2(ix, iz, s) * (1 - u) + h2(ix + 1, iz, s) * u) * (1 - v) + (h2(ix, iz + 1, s) * (1 - u) + h2(ix + 1, iz + 1, s) * u) * v; };
export const landOfCell = c => c?.far || null;
const trunkOf = kind => kind === 'giant' ? .9 : kind === 'thorn' || kind === 'reed' || kind === 'crystal' ? 0 : kind === 'none' ? .7 : .3;
function plant(g, kind, x, y, z, r) { const s = .8 + r() * .7, a = r() * TAU, k = GROW[kind] && kind !== 'none' ? 1 : .7 + r() * .6; if (g.street) { g.push(x, y, z, a, s * k); grow(g, kind, sprout); g.pop(); } return trunkOf(kind); }
// one of each, standing at nought: how it looks from far off, or where the models have not come
function sprout(g, kind) {
  if (kind === 'pine') { g.cyl(.14, .2, 1.6, 5, { p: [0, .8, 0], col: 0x5a4030 }); g.cone(1.1, 2.4, 6, { p: [0, 2.4, 0], col: [0x2a5a38, 0x5a9a60] }); g.cone(.8, 1.8, 6, { p: [0, 3.6, 0], col: [0x2a5a38, 0x6aa870] }); }
  else if (kind === 'oak') { g.cyl(.2, .28, 1.8, 6, { p: [0, .9, 0], col: 0x5a4028 }); g.ico(1.5, 1, { p: [0, 3, 0], s: [1.1, .9, 1.1], col: [0x3a7a30, 0x80c060] }); }
  else if (kind === 'palm') { g.cyl(.12, .18, 3.4, 5, { p: [0, 1.7, 0], r: [.12, 0, 0], col: 0x8a6a40 }); for (let i = 0; i < 5; i++) g.box(.3, .05, 1.8, { p: [Math.sin(i * 1.26) * .8, 3.4, Math.cos(i * 1.26) * .8 + .2], r: [-.5, i * 1.26, 0], col: [0x3a8a38, 0x80d060] }); }
  else if (kind === 'cactus') { g.cyl(.22, .26, 2.2, 6, { p: [0, 1.1, 0], col: [0x3a7a40, 0x70b068] }); g.cyl(.13, .13, .9, 5, { p: [.45, 1.5, 0], col: 0x4a8a50 }); g.cyl(.13, .13, .7, 5, { p: [-.42, 1.2, 0], col: 0x4a8a50 }); }
  else if (kind === 'shroom') { g.cyl(.2, .3, 2, 6, { p: [0, 1, 0], col: 0xe8dcc8 }); g.sph(1.3, 8, 5, { p: [0, 2.1, 0], s: [1, .45, 1], col: [0x8a5ab0, 0xd0a0f0], glow: 1 }); }
  else if (kind === 'crystal') { for (let i = 0; i < 3; i++) g.cone(.3, 1.6 + i * .5, 4, { p: [(i - 1) * .4, .8 + i * .25, (i % 2) * .3], r: [(i - 1) * .25, i, 0], col: [0x60b0d0, 0xd0f8ff], glow: 1 }); }
  else if (kind === 'dead') { g.cyl(.12, .22, 2.6, 5, { p: [0, 1.3, 0], col: 0x4a4038 }); g.cyl(.05, .08, 1.2, 4, { p: [.4, 2.2, 0], r: [0, 0, -.9], col: 0x4a4038 }); g.cyl(.05, .08, 1, 4, { p: [-.35, 1.9, .1], r: [0, 0, .8], col: 0x4a4038 }); }
  else if (kind === 'bamboo') { for (let i = 0; i < 4; i++) g.cyl(.06, .07, 3.6 + i * .4, 5, { p: [Math.sin(i * 1.7) * .4, 1.8 + i * .2, Math.cos(i * 1.7) * .4], col: [0x5a9a40, 0xa0d070] }); }
  else if (kind === 'reed') { for (let i = 0; i < 5; i++) g.cyl(.03, .04, 1.3, 4, { p: [Math.sin(i * 1.3) * .35, .65, Math.cos(i * 1.3) * .35], col: [0x6a8a40, 0xb0c070] }); }
  else if (kind === 'ice') { g.cone(.5, 2.4, 5, { p: [0, 1.2, 0], col: [0x90c8e0, 0xf0fcff] }); g.cone(.3, 1.4, 5, { p: [.5, .7, .2], r: [0, 0, -.3], col: [0x90c8e0, 0xf0fcff] }); }
  else if (kind === 'giant') { g.cyl(.6, .85, 6, 8, { p: [0, 3, 0], col: [0x4a3020, 0x7a5030] }); g.ico(3.2, 1, { p: [0, 8, 0], s: [1.2, .8, 1.2], col: [0x2a5a28, 0x60a050] }); }
  else if (kind === 'gear') { g.torus(1.1, .22, 5, 12, { p: [0, .9, 0], r: [.3, 0, .2], col: [0x7a5a28, 0xd0a850] }); g.cyl(.2, .2, 1.6, 6, { p: [0, .8, 0], col: 0x5a4a38 }); }
  else if (kind === 'thorn') { g.ico(.8, 0, { p: [0, .5, 0], s: [1.2, .7, 1.2], col: [0x4a5a30, 0x8a9a58] }); }
  else { g.ico(1, 0, { p: [0, .35, 0], s: [1.2, .7, 1], col: [0x6a665c, 0xa8a498] }); } }
// each zone builds its own way: [house style, fog and sky tint]
import { regional, shelter, crown } from './regional.js';
import {plans} from './streets.js';
import { GROW, grow, house, piece, trim } from './farart.js';
import { Street, great, put } from './propart.js';
const rooms=['Counting House','Lodge','Exchange','Reading Room','House'];
function streets(g,L,hgt){
  const path=paving(g,hgt);
  const {roads,color}=plans[L.zone];
  const deck=['isles','fen','sky','storm'].includes(L.zone);
  path.tile=deck?TILE.planks:TILE.flag;
  const main=plans[L.zone].width;
  const edge=shade(color,.57);
  if(L.zone==='isles'){
    for(let i=-7;i<=7;i++)path(0,i,0,15.96,.95,i%2?0xb78256:0xbd8b59,.063);
    for(let i=1;i<94;i++){
      const a=i*2.4,r=12+23*h2(i,7,9),x=Math.sin(a)*r,z=Math.cos(a)*r;
      if(hgt(x,z)<4.07)path(x,z,0,.53+h2(i,1,9),.1,0x95d5cc,.017);
    }
  }
  if(L.zone==='river')for(const side of [-1,1]){
    path(side*5,0,0,3.35,96,0x317888,.013);
    for(const s of [-1,1])path(side*5+s*1.66,0,0,.25,96,0x9d8e7a,.025);
    for(const z of [-21,0,6,20])for(let i=-3;i<=3;i++)
      path(5*side+i*.56,z,0,.55,3.45,i%2?0x8b4731:0xb35f3d,.1-.006*Math.abs(i));
  }
  if(L.zone==='market')for(const side of [-1,1])for(let j=0;j<4;j++){
    const x=side*(11+j*2.8),top=hgt(x,0)+4.22;
    for(const z of [-4.12,4.12]){
      const bottom=hgt(x,z);
      g.box(.1,top-bottom,.1,{p:[x,(top+bottom)/2,z],col:0x725032});
    }
    g.box(.1,.1,8.5,{p:[x,top,0],col:0x725032});
    for(let i=0;i<7;i++){
      const z=i*1.12-3.66;
      g.poly([[x,top,z],[x,top,z+1.09],[x+.43,top-.85,z+.55]],{ds:1,col:[0xf2bc41,0xb74427,0x318d81][(i+j)%3]});
    }
  }
  const seen=new Set();
  for(const line of roads)for(let i=1;i<line.length;i++){
    const width=line===roads[0]?main:Math.min(3.25,main);
    const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z);
    const key=[[x,z],[u,v]].map(p=>p.join(',')).sort().join('|');
    if(seen.has(key))continue;
    seen.add(key);
    const midX=(x+u)/2,midZ=(z+v)/2,angle=Math.atan2(u-x,v-z);
    path(midX,midZ,angle,width,len+.46,color);
    if(deck){
      const n=Math.ceil(len/1.12);
      for(let k=0;k<n;k++){
        const t=(k+.5)/n;
        path(x+(u-x)*t,z+(v-z)*t,angle,width+.18,len/n-.064,shade(color,k%2?.89:1.1),.068);
      }
    }
    if(!['elder','shire','plains','fen'].includes(L.zone))for(const s of [-1,1]){
      const l=s*width*.47;
      path(midX+l*Math.cos(angle),midZ-l*Math.sin(angle),angle,.14,len+.13,edge,.079);
    }
    // Cross courses mark the climbs. They follow the continuous walking
    // surface, so the player camera never bounces between individual treads.
    if(!deck){
      const n=Math.ceil(len/.74);
      for(let k=0;k<n;k++){
        const a=x+(u-x)*(k+.5)/n,b=z+(v-z)*(k+.5)/n;
        const slope=Math.abs(hgt(a+.5*Math.sin(angle),b+.5*Math.cos(angle))-hgt(a-.5*Math.sin(angle),b-.5*Math.cos(angle)));
        if(slope>.23)path(a,b,angle,width-.36,.14,shade(color,.52),.056);
      }
    }
    if(i<line.length-1)path(u,v,angle,width,width,color,.083);
  }
}
function address(L,i){
  const [x,z,yaw]=plans[L.zone].lots[i];
  const big=i===5||(i===8&&L.places.cities>0);
  const w=big?6.1:4.4,style=LOOK[L.zone][0];
  const reach=w*({mound:.62,round:.55,yurt:.52,brass:.5,comb:.5}[style]||.4)+1.1;
  const at={x:x+Math.sin(yaw)*reach,z:z+Math.cos(yaw)*reach,yaw};
  const name=cap(L.town)+' · '+rooms[i%5]+' '+(1+Math.floor(i/5));
  return {x,z,yaw,big,at,name};
}
function districtRoom(id){
  const m=/^ward_(\d+)_(\d+)_(\d+)$/.exec(id);
  if(!m||+m[3]>=30)return null;
  const L=F.landAt(seedOf(),+m[1],+m[2],sizeOf()),i=+m[3],b=address(L,i);
  return wardRoom(id,b.name,L.zone,i,'far_'+m[1]+'_'+m[2],b.at);
}
const LOOK = { frost: ['long', '#c8d8e8'], storm: ['boat', '#a8b8c4'], isles: ['stilt', '#b8e0e8'], plains: ['yurt', '#d8d8b0'], sands: ['cube', '#e8d8b0'], canyon: ['adobe', '#e8c8a0'], jungle: ['step', '#a8c8a0'], river: ['pagoda', '#c8d8c0'], fen: ['stilt', '#98a898'], peaks: ['stonehut', '#c0c8d8'], fire: ['round', '#c89880'], sky: ['balloon', '#d8e8ff'], elder: ['mound', '#8890b0'], dead: ['crypt', '#a0a0a8'], machine: ['brass', '#c0b8a0'], under: ['cap', '#5a5078'], shire: ['cottage', '#c8e0d0'], empire: ['marble', '#d8d0c0'], giant: ['tree', '#b8d0b8'], bright: ['cube', '#c8e0f0'], market: ['cottage', '#d0c8b8'], dream: ['balloon', '#c8b8e8'], godbones: ['long', '#d8d0c0'], hive: ['comb', '#e8d8a0'] };
function ridge(g,width,depth,y,rise,color,wall) {
  const w=width/2,d=depth/2;
  for(const a of [-1,1]){
    g.poly([[-w,y,a*d],[w,y,a*d],[0,y+rise,a*d]],{col:wall,ds:1});
    g.box(Math.hypot(w,rise)+.14,.16,depth+.18,{p:[a*w/2,y+rise/2,0],r:[0,0,-a*Math.atan2(rise,w)],col:color});
  }
}
// A house: the model of that land's own (farart.js), and on the tallest roofs of the town what can be seen from far off (regional.js).
function hut(g, x, y, z, yaw, wall, roof, big, style = 'hut', zone, village, index) { const w = big ? 6.1 : 4.4, h = big ? 4.15 : village?2.6:2.6+[.94,.14,.48,0,.27][index%5], sort = village ? 5 : index % 5; g.push(x, y, z, yaw);
  house(g, zone, { wall, roof, wide: w / 4.4, tall: h / 2.9, sort, was: shell, args: [style, wall, roof, zone, !!village, sort] });
  if(!village)crown(g,zone,index,w,h,roof,true); if (!village && index === 5) for (const s of [-1, 1]) piece(g, 'fl_standard', [roof], pole, s * (w * .5 - .25), -.1, w * .4 + 1.15, 0, 1, 120, { t: [0xffffff, shade(roof, 1.15)] }); g.pop(); return { x, z, hw: w / 2 + (style === 'long' ? 1 : 0), hd: w * .4, yaw }; }
function shell(g, style, wall, roof, zone, village, index) { const w = 4.4, h = 2.9, big = false; const door = (zz, hh = 1.8) => g.box(1, hh, .12, { p: [0, hh / 2, zz], col: 0x3a2418 });
  if (style === 'yurt') { g.cyl(w * .5, w * .52, h * .7, 10, { p: [0, h * .35, 0], col: [0xd8d0b8, 0xf0ece0] }); g.cone(w * .56, h * .7, 10, { p: [0, h * 1.05, 0], col: [roof, 0xe8e0c8] }); g.torus(w * .51, .07, 4, 12, { p: [0, h * .5, 0], r: [Math.PI / 2, 0, 0], col: roof }); door(w * .5 + .02, 1.5); }
  else if (style === 'stilt') { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.cyl(.12, .14, 1.6, 5, { p: [a * w * .4, .8, b * w * .3], col: 0x4a3828 }); g.box(w, h * .8, w * .8, { p: [0, 1.6 + h * .4, 0], col: [wall, 0xffffff & (wall + 0x141414)] }); g.cone(w * .85, 1.8, 4, { p: [0, 1.6 + h * .8 + .9, 0], r: [0, Math.PI / 4, 0], col: [0x8a7a48, 0xc8b878] }); g.box(1, .1, 1.8, { p: [0, 1.0, w * .4 + .8], r: [.5, 0, 0], col: 0x5a4028 }); }
  else if (style === 'adobe') { g.box(w, h, w * .8, { p: [0, h / 2, 0], col: [0xb87a4a, 0xe8b888] }); g.box(w * .7, h * .7, w * .6, { p: [w * .1, h + h * .35, -.2], col: [0xc08858, 0xf0c898] }); for (let i = 0; i < 4; i++) g.cyl(.07, .07, .8, 4, { p: [-w * .4 + i * w * .26, h * .86, w * .4 + .3], r: [Math.PI / 2, 0, 0], col: 0x4a3020 }); door(w * .4 + .02); }
  else if (style === 'long') { g.box(w * 1.3, h * .7, w * .7, { p: [0, h * .35, 0], col: [0x5a4030, 0x8a6a48] }); ridge(g,w*1.38,w*.8,h*.7,w*.47,0xe9f1ff,0x785739); door(w * .35 + .02, 1.6); g.cone(.2, 1.2, 4, { p: [w * .66, h * 1.25, 0], r: [0, 0, -.5], col: 0xe8e0d0 }); }
  else if (style === 'pagoda') { g.box(w, h, w * .8, { p: [0, h / 2, 0], col: [wall, 0xffffff] }); g.cone(w * .95, .9, 4, { p: [0, h + .45, 0], r: [0, Math.PI / 4, 0], col: roof }); if (big) { g.box(w * .6, h * .6, w * .5, { p: [0, h + 1.1, 0], col: [wall, 0xffffff] }); g.cone(w * .65, .8, 4, { p: [0, h + 1.1 + h * .3 + .4, 0], r: [0, Math.PI / 4, 0], col: roof }); } for (const sx of [-1, 1]) g.cyl(.1, .1, h, 5, { p: [sx * w * .42, h / 2, w * .42], col: 0x8a2a1a }); door(w * .4 + .02); }
  else if (style === 'round') { g.cyl(w * .5, w * .54, h * .9, 8, { p: [0, h * .45, 0], col: [0x18181c, 0x3a3a44] }); g.cyl(w * .6, w * .56, .5, 8, { p: [0, h * .9 + .25, 0], col: [0x24242a, 0x50505c] }); g.cyl(w * .56, w * .56, .1, 10, { p: [0, .06, 0], col: 0xff7a1a, glow: 2 }); door(w * .52, 1.6); }
  else if (style === 'step') { for (let i = 0; i < 3; i++) g.box(w * (1 - i * .22), h * .45, w * .8 * (1 - i * .22), { p: [0, h * .22 + i * h * .45, 0], col: [0x7a8a70, 0xb0b8a0] }); g.box(w * .3, h * .4, w * .3, { p: [0, h * 1.55, 0], col: [0xa85a3a, 0xd8906a] }); door(w * .4 + .02, 1.5); }
  else if (style === 'tree') { g.cyl(w * .32, w * .42, h * 2.2, 8, { p: [0, h * 1.1, 0], col: [0x4a3020, 0x7a5030] }); g.ico(w * .9, 1, { p: [0, h * 2.6, 0], s: [1.1, .8, 1.1], col: [0x2a5a28, 0x60a050] }); g.cyl(w * .5, w * .5, .15, 8, { p: [0, h * 1.2, 0], col: 0x6a4a2a }); door(w * .4, 1.5); g.sph(.14, 5, 4, { p: [.6, 1.9, w * .4], col: 0xffd070, glow: 2 }); }
  else if (style === 'crypt') { g.box(w, h * .9, w * .8, { p: [0, h * .45, 0], col: [0x5a5a64, 0x9a9aa8] }); ridge(g,w*1.08,w*.9,h*.9,w*.38,0x4a4a54,0x868691); for (const sx of [-1, 1]) g.cyl(.16, .18, h * .9, 6, { p: [sx * w * .3, h * .45, w * .42], col: 0xb0b0b8 }); door(w * .4 + .02); g.sph(.1, 5, 4, { p: [0, 2.1, w * .42], col: 0x9affc0, glow: 2 }); }
  else if (style === 'brass') { g.cyl(w * .48, w * .5, h, 8, { p: [0, h / 2, 0], col: [0x7a5a28, 0xd0a850] }); g.sph(w * .5, 8, 5, { p: [0, h, 0], s: [1, .5, 1], col: [0x8a6a30, 0xe0b860] }); g.cyl(.2, .2, 1.6, 6, { p: [w * .25, h + 1, 0], col: 0x4a4038 }); g.torus(.9, .16, 5, 10, { p: [-w * .5, h * .6, 0], r: [0, Math.PI / 2, 0], col: [0x5a4a30, 0xb09058] }); door(w * .5, 1.6); }
  else if (style === 'cap') { g.cyl(w * .3, w * .38, h, 8, { p: [0, h / 2, 0], col: [0xd8d0c0, 0xf8f0e0] }); g.sph(w * .75, 10, 6, { p: [0, h * 1.05, 0], s: [1, .5, 1], col: [0x7a4aa0, 0xd0a0f0], glow: 1 }); door(w * .36, 1.5); g.sph(.12, 5, 4, { p: [.5, 1.3, w * .36], col: 0x80ffd0, glow: 2 }); }
  else if (style === 'cottage') { g.box(w, h * .85, w * .8, { p: [0, h * .42, 0], col: [0xe8e0c8, 0xffffff] }); for (const sx of [-.5, 0, .5]) g.box(.1, h * .85, .06, { p: [sx * w * .9, h * .42, w * .4 + .02], col: 0x4a3020 }); ridge(g,w*1.14,w*.95,h*.85,w*.4,zone==="market"?roof:0xc69c48,0xefe5c9); g.box(.5, 1.2, .5, { p: [w * .3, h * 1.5, 0], col: 0x8a5a48 }); door(w * .4 + .03); }
  else if (style === 'marble') { g.box(w, .3, w * .8, { p: [0, .15, 0], col: 0xe8e4d8 }); g.box(w * .8, h, w * .6, { p: [0, .3 + h / 2, 0], col: [0xd8d4c8, 0xffffff] }); for (let i = 0; i < 4; i++) g.cyl(.17, .19, h, 8, { p: [-w * .4 + i * w * .267, .3 + h / 2, w * .37], col: [0xe0dcd0, 0xffffff] }); ridge(g,w*.98,w*.92,h+.3,w*.23,roof,0xe8e0d0); door(w * .3 + .02); }
  else if (style === 'stonehut') { g.box(w, h * .9, w * .8, { p: [0, h * .45, 0], col: [0x6a6a70, 0xa8a8b0] }); g.box(w * 1.1, .25, w * .9, { p: [0, h * .9 + .12, 0], r: [.12, 0, 0], col: [0x3a3a44, 0x6a6a78] }); for (let i = 0; i < 5; i++) g.box(.3, .4, .02, { p: [-w * .4 + i * w * .2, h + .9 - Math.abs(i - 2) * .12, w * .4], col: [0xb8281e, 0xe8a61c, 0x3a6ab0, 0x3a8a3a, 0xffffff][i] }); g.cyl(.02, .02, w, 3, { p: [0, h + 1, w * .4], r: [0, 0, Math.PI / 2], col: 0xd8d0c0 }); door(w * .4 + .02, 1.6); }
  else if (style === 'balloon') { g.box(w * .8, h * .8, w * .7, { p: [0, h * .4, 0], col: [0xd8d0c0, 0xffffff] }); g.cone(w * .6, 1, 4, { p: [0, h * .8 + .5, 0], r: [0, Math.PI / 4, 0], col: roof }); g.cyl(.03, .03, 3, 3, { p: [0, h + 2.3, 0], col: 0xd8d0c0 }); g.sph(1.5, 8, 6, { p: [0, h + 4.9, 0], s: [1, 1.2, 1], col: [roof, 0xffe8c0] }); door(w * .35 + .02, 1.6); }
  else if (style === 'boat') { g.cyl(w * .42, w * .42, w * 1.4, 8, { p: [0, w * .1, 0], r: [0, 0, Math.PI / 2], s: [1, 1, .6], col: [0x4a3828, 0x7a6048] }); g.box(w * 1.4, .16, .2, { p: [0, w * .5, 0], col: 0x3a2a1c }); g.box(.9, 1.5, .1, { p: [0, .75, w * .26], col: 0x2a1c12 }); g.cyl(.12, .12, 1.2, 5, { p: [w * .4, w * .5 + .6, 0], col: 0x4a4038 }); }
  else if (style === 'mound') { g.sph(w * .62, 10, 6, { p: [0, 0, 0], s: [1, .62, 1], col: [0x4a8a40, 0x90c870] }); g.cyl(.75, .75, .14, 12, { p: [0, .9, w * .55], r: [Math.PI / 2, 0, 0], col: [0x8a3a2a, 0xc86a48] }); g.sph(.07, 5, 4, { p: [.2, .9, w * .55 + .1], col: 0xe8c040, glow: 1 }); g.cyl(.2, .24, 1, 6, { p: [w * .25, w * .38, -.3], col: 0x8a5a48 }); }
  else if (style === 'cube') { g.box(w, h, w * .8, { p: [0, h / 2, 0], col: [0xf0f0e8, 0xffffff] }); g.sph(w * .28, 8, 5, { p: [w * .15, h, 0], s: [1, .8, 1], col: [0x2a6ab0, 0x60a8e8] }); g.box(1, 1.8, .12, { p: [0, .9, w * .4 + .02], col: 0x2a6ab0 }); g.box(.7, .7, .1, { p: [w * .3, h * .6, w * .4 + .02], col: 0x2a6ab0 }); }
  else if (style === 'comb') { g.cyl(w * .5, w * .5, h * 1.2, 6, { p: [0, h * .6, 0], col: [0xc89830, 0xf0d070] }); g.cone(w * .56, 1.2, 6, { p: [0, h * 1.2 + .6, 0], col: [0xa87820, 0xd8b050] }); for (let i = 0; i < 3; i++) g.cyl(.4, .4, .06, 6, { p: [Math.sin(i * 2.1 + 1) * w * .44, h * (.5 + i * .25), Math.cos(i * 2.1 + 1) * w * .44], r: [Math.PI / 2, 0, i * 2.1 + 1], col: 0x4a3010 }); door(w * .45, 1.5); }
  else { g.box(w, h, w * .8, { p: [0, h / 2, 0], col: [wall, 0xffffff & (wall + 0x181818)] }); g.cone(w * .82, big ? 2.6 : 1.9, 4, { p: [0, h + (big ? 1.3 : .95), 0], r: [0, Math.PI / 4, 0], col: roof }); door(w * .4 + .02); }
  regional(g,zone,w,h,village,index,roof); }
const pole = (g, col) => { g.cyl(.07, .09, 7, 6, { p: [0, 3.5, 0], col: 0x5a4028 }); g.box(1, 3.6, .05, { p: [0, 4.7, .15], col }); };
const camp = (g, col, k) => { g.push(0, 0, 0, 0, k / .66); shelter(g, 0, 0, 0, 0, col, 0); g.pop(); };
const cairn = g => { g.ico(.6, 0, { p: [0, .3, 0], col: 0x7a766c }); g.ico(.42, 0, { p: [0, .85, 0], col: 0x8a867c }); g.ico(.28, 0, { p: [0, 1.25, 0], col: 0x9a968c }); g.cyl(.06, .06, 1.6, 4, { p: [1.2, .8, 0], col: 0x5a4028 }); g.box(1, .5, .06, { p: [1.2, 1.5, 0], col: 0xc8b088 }); };
const gate = g => { g.box(7, 5, 2, { p: [0, 2.5, -1], col: [0x2a2a30, 0x5a5a64] }); g.box(2.6, 3.4, .3, { p: [0, 1.7, .1], col: 0x08080c }); for (const sx of [-1.8, 1.8]) g.cyl(.3, .36, 4.4, 6, { p: [sx, 2.2, .4], col: 0x4a4a54 }); g.ico(.3, 0, { p: [0, 4.2, .3], col: 0xff9040, glow: 2 }); };
function build(id) { const m = /^far_(\d+)_(\d+)$/.exec(id); if (!m) return null; const L = F.landAt(seedOf(), +m[1], +m[2], sizeOf()), half = HALF[L.size], n = half * 2 / STEP + 1, sd = (L.seed ^ (L.gx * 7349 + L.gy * 9151)) | 0, r = F.rng(sd), amp = AMP[L.zone] || 5;
  const radius=plans[L.zone].radius, fine=4*Math.ceil((radius+18)/4);
  const H = new Float32Array(n * n), B = new Uint8Array(n * n), bio = L.biomes, at = (i, j) => H[Math.max(0, Math.min(n - 1, j)) * n + Math.max(0, Math.min(n - 1, i))];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -half + i * STEP, z = -half + j * STEP, d = Math.hypot(x, z); let h = (vn(x / 46, z / 46, sd) * .6 + vn(x / 19, z / 19, sd + 1) * .3 + vn(x / 7, z / 7, sd + 2) * .1) * amp * 2 - amp * .4; const k = Math.min(1, Math.max(0, (d - radius) / 17)); h = 2 + (h - 2) * k * k; H[j * n + i] = Math.max(.6, h + 2); B[j * n + i] = Math.min(bio.length - 1, Math.floor(vn(x / 70 + 9, z / 70 + 5, sd + 5) * bio.length * .999)); }
  const base = (x, z) => { const fx = Math.max(0, Math.min(n - 1.001, (x + half) / STEP)), fz = Math.max(0, Math.min(n - 1.001, (z + half) / STEP)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j; return triangle(at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1),u,v); };
  const hgt=relief(L,base,address);
  const bAt = (x, z) => B[Math.max(0, Math.min(n - 1, Math.round((z + half) / STEP))) * n + Math.max(0, Math.min(n - 1, Math.round((x + half) / STEP)))];
  const c = { id, name: cap(L.name), outdoor: false, far: L, land: 'far', group: new THREE.Group(), hgt, col: new CGrid(16), objs: [], lights: [], ents: [], spots: {}, lamps: [], fires: [], emit: [], mobs: [], half, amb: { fog: '#b8c8d4', near: 70, far: 230, sun: [1, .96, .86], shade: [.5, .52, .62] } };
  const g = new GB(), look = LOOK[L.zone] || ['hut', '#b8c8d4']; g.street = new Street(); X.farArtReady?.(L.zone); c.amb.fog = look[1]; if (L.zone === 'under') { c.amb.sun = [.6, .55, .8]; c.amb.shade = [.25, .22, .4]; c.dark = 1; } else if (L.zone === 'dead') { c.amb.sun = [.8, .8, .85]; c.amb.shade = [.4, .42, .48]; } else if (L.zone === 'fire') { c.amb.sun = [1, .8, .65]; c.amb.shade = [.5, .36, .36]; }
  function tidal(x,z,out){
    if(L.zone!=='isles')return;
    const d=Math.hypot(x,z)+3*Math.sin(x*.23+z*.17);
    const wet=Math.min(1,Math.max(0,(radius-d)/8)),wave=h2(x,z,21)*.09;
    out.r+=(.052-out.r)*wet;
    out.g+=(.45+wave-out.g)*wet;
    out.b+=(.51+wave-out.b)*wet;
  }
  // the ground: one mesh, laid like the Vale's own (glsl.js, GROUND). Each kind of country says what it is made of, and slopes, streets and the sea do the rest
  { const pos=[];
    for(let z=-half;z<half;z+=STEP)for(let x=-half;x<half;x+=STEP){
      const size=x>=-fine&&x<fine&&z>=-fine&&z<fine?2:STEP;
      for(let a=x;a<x+STEP;a+=size)for(let b=z;b<z+STEP;b+=size){
        const u=a+size,v=b+size;
        const p=[a,hgt(a,b),b],q=[a,hgt(a,v),v],r=[u,hgt(u,b),b],s=[u,hgt(u,v),v];
        pos.push(...p,...q,...r,...r,...q,...s);
      }
    }
    const lo = bio.map(b => hx(b.lo)), hi = bio.map(b => hx(b.hi)), soils = bio.map(soilOf), out = new THREE.Color(), pc = hx(plans[L.zone].color), dirt = [pc[0] * .5 + .31, pc[1] * .5 + .27, pc[2] * .5 + .21];
    // what lies at a place: [paved, trodden, bare rock, open earth, woodland, kind of earth], and its colour in `out`
    const soil = (x, z, y = hgt(x, z)) => { const k = bAt(x, z), s = soils[k], q = Math.min(1, Math.max(0, (y - 1.5) / (amp * 1.6))) * .8 + h2(x, z, 3) * .2, d = Math.hypot(x, z), town = d < 30 ? 1 - d / 30 : 0; let earth = s[0], wood = s[1], kind = s[2]; out.setRGB(lo[k][0] + (hi[k][0] - lo[k][0]) * q, lo[k][1] + (hi[k][1] - lo[k][1]) * q, lo[k][2] + (hi[k][2] - lo[k][2]) * q); tidal(x, z, out); if (kind === 11 && out.r > .62 && out.b > .74) out.multiplyScalar(1.16);      // snow is white
      if (L.zone === 'isles' && d < radius + 3) { if (y > 4.25) { out.setRGB(.36, .54, .26); earth = 0; } else { earth = 1; wood = 0; kind = 11; } } const steep = Math.max(Math.abs(hgt(x + 1, z) - hgt(x - 1, z)), Math.abs(hgt(x, z + 1) - hgt(x, z - 1))) / 2, rock = d < radius + 3 ? Math.min(.9, Math.max(0, (steep - .28) * 1.88)) : smooth((steep - .58) / .3); if (d < radius + 3) out.multiplyScalar(Math.min(1, .86 + .016 * y));
      return [0, L.zone === 'isles' ? 0 : Math.min(.92, town * 1.5), rock, earth, wood, kind]; };
    c.soil = soil; const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Uint8Array(N * 3), dc = new Uint8Array(N * 3), w0 = new Uint8Array(N * 4), w1 = new Uint8Array(N * 4), seen = new Map(), u8 = v => Math.max(0, Math.min(255, v * 255 + .5 | 0));
    for (let i = 0; i < N; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], key = x * 4096 + z; let k = seen.get(key); if (k === undefined) { seen.set(key, i); const w = soil(x, z, y), nx = hgt(x - 1, z) - hgt(x + 1, z), nz = hgt(x, z - 1) - hgt(x, z + 1), l = Math.hypot(nx, 2, nz); nor[i * 3] = nx / l; nor[i * 3 + 1] = 2 / l; nor[i * 3 + 2] = nz / l; col[i * 3] = u8(out.r); col[i * 3 + 1] = u8(out.g); col[i * 3 + 2] = u8(out.b); for (let q = 0; q < 3; q++) dc[i * 3 + q] = u8(dirt[q]); for (let q = 0; q < 4; q++) w0[i * 4 + q] = u8(w[q]); w1[i * 4] = u8(w[4]); w1[i * 4 + 1] = w[5]; }
      else { for (let q = 0; q < 3; q++) { nor[i * 3 + q] = nor[k * 3 + q]; col[i * 3 + q] = col[k * 3 + q]; dc[i * 3 + q] = dc[k * 3 + q]; } for (let q = 0; q < 4; q++) { w0[i * 4 + q] = w0[k * 4 + q]; w1[i * 4 + q] = w1[k * 4 + q]; } } }
    const geo = new THREE.BufferGeometry(), A = (n, a, k, u) => geo.setAttribute(n, new THREE.BufferAttribute(a, k, u)); A('position', new Float32Array(pos), 3); A('normal', nor, 3); A('color', col, 3, true); A('aDirt', dc, 3, true); A('aW0', w0, 4, true); A('aW1', w1, 4); A('aRut', new Int8Array(N * 2), 2, true); c.group.add(new THREE.Mesh(geo, M.terrain));
    c.gcol = (x, z, out) => { const k = bAt(x, z), q = Math.min(1, Math.max(0, (hgt(x, z) - 1.5) / (amp * 1.6))) * .8 + h2(x, z, 3) * .2; out.setRGB(lo[k][0] + (hi[k][0] - lo[k][0]) * q, lo[k][1] + (hi[k][1] - lo[k][1]) * q, lo[k][2] + (hi[k][2] - lo[k][2]) * q); tidal(x,z,out); return k; }; }      // the ground's colour at a point, for what grows on it (farsky.js)
  // what grows
  const nProp = Math.round(half * half / 55); for (let i = 0; i < nProp; i++) { const x = (r() * 2 - 1) * (half - 4), z = (r() * 2 - 1) * (half - 4); if (Math.hypot(x, z) < 36) continue; const b = bio[bAt(x, z)], kind = r() < .72 ? b.grows : 'none', edge = Math.hypot(x,z)<radius+2;
    // Keep the original generator stream for quest sites beyond the town.
    const cr = plant(edge?new GB():g, kind, x, hgt(x, z), z, r); if (cr&&!edge) { c.col.add({ x, z, r: cr, low: true }); if (cr >= .25) (c.hooks = c.hooks || []).push({ x, z, y: hgt(x, z), top: 3.6, tree: true }); } }
  streets(g,L,hgt);
  const path=paving(g,hgt);path.tile=['isles','fen','sky','storm'].includes(L.zone)?TILE.planks:TILE.flag;
  const pal = [[0xe8dcc0, 0x8a3a2a], [0xd0c8b0, 0x3a5a7a], [0xc8b090, 0x5a3a20], [0xe0e0d8, 0x2a2a30], [0xb89868, 0x7a2a1a], [0xd8d0c0, 0x3a6a3a]][(h2(L.gx, L.gy, 9) * 6) | 0], P = L.places;
  for(let i=0;i<30;i++){
    const {x,z,yaw,big,at,name}=address(L,i);
    const v=i%5,roof=shade([pal[1],0x944936,0x276169,0x97662c,0x49455a][(v+L.gx)%5],.88+.09*(v%4));
    const wall=shade(pal[0],.8+.06*(v%4));
    const w=big?6.1:4.4,sn=Math.sin(yaw),cs=Math.cos(yaw),front=Math.hypot(at.x-x,at.z-z)-.88;
    const y=hgt(x+sn*front,z+cs*front)+.075;
    plinth(g,L.zone,x,z,yaw,w*(look[0]==='long'?1.29:1),w*.81,y,hgt);
    c.col.add(hut(g,x,y,z,yaw,wall,roof,big,look[0],L.zone,false,i));
    path(x+sn*3.61,z+cs*3.61,yaw,1.96,5.22,shade(plans[L.zone].color,.96),.043);
    if(L.zone==='isles')for(let j=0;j<7;j++){
      const d=1.88+j*.57;
      path(x+sn*d,z+cs*d,yaw,2.04,.53,j%2?0xb57947:0x895534,.073);
    }
    c.objs.push({kind:'door',name,x:at.x,z:at.z,y:hgt(at.x,at.z),r:1.76,to:'ward_'+L.gx+'_'+L.gy+'_'+i});
  }
  g.push(0,hgt(0,-1.5),-1.5); piece(g,'c_'+L.zone,[L.zone],civic,0,0,0,0,1,170); g.pop(); c.col.add({ x: 0, z: -1.5, r: 1.6 });
  // villages and camps out in the country
  const spots = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * .5, d = Math.max(radius+13,half * (.5 + r() * .28)), x = Math.sin(a) * d, z = Math.cos(a) * d; spots.push({ x, z, name: L.wilds[i] }); }
  const homes = []; let vi = 0; for (let k = 0; k < Math.min(3, P.villages); k++, vi++) { const s = spots[vi % 5]; homes.push({ i: vi % 5, type: 'village' }); for (let i = 0; i < 3; i++) { const a = i * 2.1, x = s.x + Math.sin(a) * 7, z = s.z + Math.cos(a) * 7; c.col.add(hut(g, x, hgt(x, z), z, a + Math.PI, pal[0], pal[1], false, look[0], L.zone, true, i)); } }
  for (let k = 0; k < Math.min(3, P.camps); k++, vi++) { const s = spots[vi % 5]; homes.push({ i: vi % 5, type: 'camp' }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1, x = s.x + Math.sin(a) * 5, z = s.z + Math.cos(a) * 5; piece(g,'tent',[pal[1],.66+.05*i],camp,x,hgt(x,z),z,a+Math.PI,1,60); } piece(g,'campfire',[],b=>b.ico(.3,0,{p:[0,.1,0],col:0x4a4038}),s.x,hgt(s.x,s.z),s.z); c.fires.push({ x: s.x, y: hgt(s.x, s.z) + .5, z: s.z }); }
  // wild places: a cairn and a sign at each; the sixth is the deep place
  spots.forEach((s, i) => { const y = hgt(s.x, s.z); if (i < 5) { piece(g, 'fl_cairn', [], cairn, s.x + 2.5, y, s.z, 0, 1, 60); c.objs.push({ kind: 'touch', id: `${id}_sign${i}`, x: s.x + 3.7, y, z: s.z, r: 2.2, name: cap(s.name), verb: 'Read the sign', act: () => X.toast?.(F.signOf(L, i), 'quest') }); }
    else { piece(g, 'fl_deep', [], gate, s.x, y, s.z, 0, 1, 110); c.col.add({ x: s.x, z: s.z - 1, hw: 3.5, hd: 1, yaw: 0 }); c.fires.push({ x: s.x, y: y + 4.2, z: s.z + .3 }); const dk = X.farDeepKey?.(L); if (dk) c.objs.push({ kind: 'door', id: `${id}_deep`, x: s.x, y, z: s.z + 1.4, r: 2.6, to: dk, back: { x: s.x, z: s.z + 4, yaw: 0 }, name: cap(L.dungeon.name) }); else c.objs.push({ kind: 'touch', id: `${id}_deep`, x: s.x, y, z: s.z + 1.4, r: 2.6, name: cap(L.dungeon.name), verb: 'Look in', act: () => X.toast?.(`${cap(L.dungeon.name)}: ${L.dungeon.odd}.`, 'quest') }); } });
  c.far.spots = spots; c.far.homes = homes; c.sprout = sprout; trim(c, g, L, plans[L.zone], hgt, address);
  // a few graves west of the square, a book on a stand, and something on the road at each wild place nobody lives at
  for (let i = 0; i < 3; i++) { const x = -27 - i * 2.2, z = -24 + (i % 2) * 1.5, y = hgt(x, z); piece(g, 'headstone', [i], b => b.box(.8, 1.1, .2, { p: [0, .55, 0], col: [0x7a7a80, 0xb0b0b8] }), x, y, z, .2 * i); c.objs.push({ kind: 'touch', id: `${id}_grave${i}`, x, y, z: z + .7, r: 1.8, name: 'A Grave', verb: 'Read', act: () => X.say?.('A Grave', [F.graveOf(L, i)]) || X.toast?.(F.graveOf(L, i), 'quest') }); }
  { const x = 10, z = -10, y = hgt(x, z); piece(g, 'fl_book', [], b => { b.cyl(.1, .14, 1.1, 5, { p: [0, .55, 0], col: 0x5a4028 }); b.box(.8, .08, .6, { p: [0, 1.15, 0], r: [.35, 0, 0], col: 0x6a4a2a }); b.box(.6, .06, .44, { p: [0, 1.22, .02], r: [.35, 0, 0], col: 0xf0e8d0 }); }, x, y, z); c.objs.push({ kind: 'touch', id: id + '_book', x, y, z: z + .8, r: 1.9, name: 'A Book on a Stand', verb: 'Read', act: () => { const bk = F.bookOf(L, L.gx * 3 + L.gy + dayOf()), k = card({ title: esc(bk.name), cls: 'sm', body: `<p>${esc(bk.text)}</p><div class="rows" style="margin-top:8px"><div class="row" data-a="x"><span class="n">Close it</span></div></div>` }); bind(k, { x: () => close() }); open(k, { name: 'farbook' }); } }); }
  for (let i = 0; i < 5; i++) { if (homes.some(h => h.i === i)) continue; const sp = spots[i], x = sp.x - 3, z = sp.z + 3, y = hgt(x, z); piece(g, 'crate', [.62], b => b.box(.5, .5, .5, { p: [0, .25, 0], col: [0x8a6a40, 0xc8a870] }), x, y, z, .6); piece(g, 'sack', [], b => b.ico(.3, 0, { p: [0, .25, 0], col: 0xb89868 }), x + .62, hgt(x + .62, z + .1), z + .1, 1.1); c.objs.push({ kind: 'touch', id: `${id}_road${i}`, x, y, z, r: 2.2, name: 'Something by the Road', verb: 'Look', act: () => roadLook(c, i) }); }
  // board and waystone in the square
  { const y = hgt(4, 6); piece(g, 'board', [], b => { b.cyl(.08, .08, 2, 5, { p: [-.8, 1, 0], col: 0x5a4028 }); b.cyl(.08, .08, 2, 5, { p: [.8, 1, 0], col: 0x5a4028 }); b.box(2, 1.2, .1, { p: [0, 1.5, 0], col: [0x8a6a40, 0xc8a870] }); for (let i = 0; i < 4; i++) b.box(.4, .5, .02, { p: [-.6 + i * .4, 1.5 + (i % 2) * .15, .07], col: 0xf0e8d0 }); }, 4, y, 6, 0, 1, 60); c.objs.push({ kind: 'touch', id: id + '_board', x: 4, y, z: 6.8, r: 2.2, name: `Notices of ${L.town}`, verb: 'Read', act: () => boardCard(L) }); }
  { const y = hgt(-5, 5); piece(g, 'fl_way', [], b => { b.cyl(.5, .7, 2.4, 6, { p: [0, 1.2, 0], col: [0x6a7080, 0xb0b8c8] }); b.ico(.32, 0, { p: [0, 2.8, 0], col: 0x7affc8, glow: 2 }); }, -5, y, 5, 0, 1, 80); c.col.add({ x: -5, z: 5, r: .7 }); c.objs.push({ kind: 'touch', id: id + '_way', x: -5, y, z: 6, r: 2.4, name: `${L.town} Waystone`, verb: 'Touch', act: () => wayCard() }); }
  g.street.raise(c, M.worldIn); c.group.add(g.mesh(M.worldIn)); c.spots.in = { x: 0, z: 10, yaw: Math.PI };
  c.sync = () => people(c); return c; }
{ const b0 = X.buildCell; X.buildCell = id => districtRoom(id) || (/^far_\d+_\d+$/.test(id) ? build(id) : null) || b0?.(id) || null; }
// ---------- people: the ruler and five named townsfolk, each with something to say ----------
const foesOf = L => { const own = X.farPool?.(L); return own ? [...own, ...(FOES[L.zone] || ['bandit']).slice(0, 1)] : FOES[L.zone] || ['bandit']; };
function people(c) { const L = c.far; if (c.folk?.length && c.folk.every(o => G.ents.includes(o.ent))) return;       // the game calls sync more than once; only people an empty square
  c.entered = (c.entered || 0) + 1; c.camOk = 0; c.wave = null; c.jw = null; c.folk = []; const mk = MOBS.traveller ? 'traveller' : null; if (!mk) return;
  const add = (name, title, x, z, i) => { const e = Gm.spawnMob(mk, x, z, { r: 2, resident:[L,i], seed: L.gx * 31 + L.gy * 17 + i }); e.name = name; e.farWho = i; e.hp = e.hpMax = 400; const ob = { kind: 'touch', id: `${c.id}_p${i}`, x: e.x, y: e.y, z: e.z, r: 2.3, name, verb: 'Talk', title, act: () => talk(c, i), ent: e }; c.objs.push(ob); c.folk.push(ob); };
  c.objs = c.objs.filter(o => !o.ent); add(`${L.ruler.title} ${L.ruler.name}`, 'rules here', 0, -7.5, -1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .6; add(L.folkNames[i].name, L.folkNames[i].trade, Math.sin(a) * 9, Math.cos(a) * 9, i); }
  // villagers and campers out in the country
  (L.homes || []).forEach((h, k) => { const sp = L.spots[h.i], f = L.folkNames[5 + (k % 5)], e = Gm.spawnMob(mk, sp.x + 2, sp.z + 2, { r: 3, resident:[L,100+k], seed: L.gx * 13 + L.gy * 7 + 50 + k }); e.name = f.name; e.hp = e.hpMax = 300; e.farWho = 100 + k; const ob = { kind: 'touch', id: `${c.id}_v${k}`, x: e.x, y: e.y, z: e.z, r: 2.3, name: f.name, verb: 'Talk', ent: e, act: () => chat(c, k % 5) }; c.objs.push(ob); c.folk.push(ob); });
  // what is going on in town today, once a day
  { const s = LS(c.id), d = dayOf(); if (s.evDay !== d && !G.cell?.rav) { s.evDay = d; const ev = F.eventOf(L, d); setTimeout(() => X.toast?.(`${ev.what} ${ev.todo}`, 'quest'), 2500); } } }
// someone met at a village or camp: who they are, what they do, and what they have heard
function chat(c, k) { const L = c.far, P = F.personOf(L, 5 + k), s = LS(c.id), body = `<p>${esc(P.greet)}</p>${P.lines.map(t => `<p>${esc(t)}</p>`).join('')}<p class="dim">${esc(F.barkOf(L, s.done ? 'saved' : c.rav?.state === 'afraid' ? 'afraid' : 'whole', k + dayOf()))}</p><p class="dim">${esc(F.rumourOf(L, k + 3))}</p><div class="rows" style="margin-top:8px">${X.farTalk ? '<div class="row" data-a="say"><span class="n">Say something.</span></div>' : ''}${X.farAsk ? '<div class="row" data-a="ask"><span class="n">Ask about a place.</span></div>' : ''}<div class="row" data-a="x"><span class="n">Goodbye.</span></div></div>`, kc = card({ title: esc(P.name), sub: esc(cap(P.trade)), cls: 'sm', body }); bind(kc, { x: () => close(), ask: () => X.farAsk?.(c, 5 + k), say: () => X.farTalk?.(c, 5 + k) }); open(kc, { name: 'farchat' }); X.sfx?.('ui'); }
function roadLook(c, i) { const L = c.far, s = LS(c.id), m = F.roadMeet(L, i), p = G.player; s.road = s.road || {}; const first = !s.road[i]; s.road[i] = dayOf(); X.toast?.(`${m.see} ${m.more}`, 'quest');
  if (!first) return; if (m.kind === 'fight' || m.kind === 'ambush') { const pool = foesOf(L).filter(k => MOBS[k]); for (let j = 0; j < 3; j++) { const a = j * 2.1, e = Gm.spawnMob(pool[j % pool.length] || 'bandit', p.x + Math.sin(a) * 7, p.z + Math.cos(a) * 7, {}); e.hostilePC = true; e.ai.tgt = p; e.hp = e.hpMax = Math.round(e.hpMax * (1 + L.level * .04)); e.dmgK = 1 + L.level * .03; e.lvl = L.level; } X.sfx?.('alarm'); }
  else if (m.kind === 'shrine') { p.hp = Math.min(R.maxHp(), p.hp + 40); p.mp = R.maxMp(); X.sfx?.('quest'); }
  else { const coin = 5 + ((L.level * (i + 2)) % 18); S.gold += coin; X.sfx?.('coin'); } S.stats.farRoad = (S.stats.farRoad || 0) + 1; }
const quest = L => F.questLine(L, F.rumourOf(F.landAt(L.seed, L.gx + (L.dir === 'west' ? -1 : L.dir === 'east' ? 1 : 0), L.gy + (L.dir === 'north' ? -1 : L.dir === 'south' ? 1 : 0), sizeOf()), 1));
const giverOf = (L, st) => { if (st.who === `${L.ruler.title} ${L.ruler.name}`) return -1; const i = L.folkNames.slice(0, 5).findIndex(f => f.name === st.who); return i < 0 ? (st.stage / 10) % 5 : i; };
const placeOf = (L, q, st) => st.kind === 'delve' || st.kind === 'boss' ? 5 : st.kind === 'defend' ? -1 : (q * 2 + L.gx + L.gy) % 5;
function talk(c, i) { if (X.farShun?.(c, i)) return; const L = c.far, s = LS(c.id), Qn = quest(L), st = Qn.steps[s.q], who = i < 0 ? { name: `${L.ruler.title} ${L.ruler.name}`, trade: 'ruler' } : L.folkNames[i], P = i < 0 ? null : F.personOf(L, i); let body = '', acts = {};
  const mine = st && !s.done && giverOf(L, st) === i; if (!mine && i >= 0) { const j = jobsOf(c).find(j => j.giver === i && jobState(c, j.k) < 3); if (j) return jobTalk(c, j); }
  if (mine && s.ph === 0) { body = `<p class="dim">${esc(st.text)}</p>${st.say.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px"><div class="row" data-a="yes"><span class="n">${TALK[st.kind] ? 'Very well.' : 'I will see to it.'}</span></div><div class="row" data-a="no"><span class="n">Not now.</span></div></div>`;
    acts.yes = () => { close(); if (TALK[st.kind]) advance(c, Qn, st); else { s.ph = 1; s.n = 0; const pi = placeOf(L, s.q, st); X.toast?.(pi < 0 ? `Stand ready in ${L.town}.` : `To ${pi === 5 ? L.dungeon.name : L.far?.spots?.[pi]?.name || c.far.spots[pi].name}.`, 'quest'); } sync(c); }; }
  else if (mine && s.ph === 2) { body = `${st.done.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px"><div class="row" data-a="yes"><span class="n">Good.</span></div></div>`; acts.yes = () => { close(); advance(c, Qn, st); }; }
  else if (mine) { body = `<p>${esc(st.kind === 'defend' ? 'They are coming. Stay in the square.' : 'It is not done yet. ' + st.text)}</p>`; }
  else if (i < 0) body = `<p>${esc(s.done ? `${L.town} stands because of you. Sit. Eat.` : cap(F.fill(L.ruler.desc, L, F.rng(1))) + '.')}</p><p class="dim">${esc(s.done ? '' : 'What ' + L.ruler.name + ' wants: ' + F.fill(L.ruler.wants, L, F.rng(1)) + '.')}</p>`;
  else body = `<p>${esc(P.greet)}</p>${P.lines.map(t => `<p>${esc(t)}</p>`).join('')}<p class="dim">${esc(F.barkOf(L, s.done ? 'saved' : 'afraid', i + dayOf()))}</p>`;
  if (!mine || s.ph !== 0) { body += `<div class="rows" style="margin-top:8px">${X.farTalk ? '<div class="row" data-a="say"><span class="n">Say something.</span></div>' : ''}${X.farAsk ? '<div class="row" data-a="ask"><span class="n">Ask about a place.</span></div>' : ''}${i >= 0 && i === X.farSells?.(L) ? '<div class="row" data-a="shop"><span class="n">See what is made here.</span></div>' : ''}<div class="row" data-a="no"><span class="n">Goodbye.</span></div></div>`; acts.ask = () => X.farAsk?.(c, i); acts.say = () => X.farTalk?.(c, i); acts.shop = () => X.farTrade?.(c, i, () => talk(c, i)); } acts.no = () => close();
  const k = card({ title: esc(who.name), sub: esc(i < 0 ? `of ${L.town}` : cap(who.trade)), cls: 'sm', body }); bind(k, acts); open(k, { name: 'fartalk' }); X.sfx?.('ui'); }
function advance(c, Qn, st) { const L = c.far, s = LS(c.id), pay = Math.round((20 + L.level * 3) * (st.kind === 'boss' ? 3 : st.kind === 'after' ? 2 : 1)); S.gold += pay; X.sfx?.('coin'); R.gain('speech', 2); s.q++; s.ph = 0; s.n = 0;
  if (s.q >= Qn.steps.length) { s.done = dayOf(); S.stats.farSaved = (S.stats.farSaved || 0) + 1; X.toast?.(`${cap(L.name)} is settled. ${pay} coin. The ways on are open.`, 'quest'); R.journal(`I settled ${L.name}: ${Qn.name}. ${Qn.twist}`); X.farGift?.(L); } else X.toast?.(`${pay} coin. ${Qn.steps[s.q].text}`, 'quest'); sync(c); }
// small jobs: up to four people in the square have one each. Same shape as a quest step: hear it, go and do it, come back
const JN = { hunt: 4, defend: 4, fetch: 2, rescue: 3, steal: 2, escort: 2, spy: 0, scout: 0, parley: 0, carry: 0 };
function jobsOf(c) { if (c.jobs) return c.jobs; const L = c.far, J = F.sideJobs(L, 4), used = new Set(); c.jobs = J.map((j, k) => { let i = L.folkNames.slice(0, 5).findIndex(f => f.name === j.who); if (i < 0 || used.has(i)) i = [0, 1, 2, 3, 4].find(x => !used.has(x)); used.add(i); return { ...j, who: L.folkNames[i].name, giver: i, k, place: (k * 2 + 1 + L.gx) % 5 }; }); return c.jobs; }
const jobState = (c, k) => { const s = LS(c.id); s.jobs = s.jobs || {}; return s.jobs[k] || 0; };
function jobTalk(c, j) { const L = c.far, s = LS(c.id), stt = jobState(c, j.k); let body, acts = { no: () => close() };
  if (stt === 0) { body = `<p class="dim">${esc(j.text)}</p>${j.say.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px"><div class="row" data-a="yes"><span class="n">I will do it.</span></div><div class="row" data-a="no"><span class="n">Not now.</span></div></div>`; acts.yes = () => { close(); s.jobs[j.k] = 1; X.toast?.(`${j.name}: to ${c.far.spots[j.place].name}.`, 'quest'); }; }
  else if (stt === 1) body = `<p>Not done yet. ${esc(j.text)} The place is ${esc(c.far.spots[j.place].name)}.</p><div class="rows" style="margin-top:8px"><div class="row" data-a="no"><span class="n">Goodbye.</span></div></div>`;
  else { body = `${j.done.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px"><div class="row" data-a="yes"><span class="n">Good.</span></div></div>`; acts.yes = () => { close(); s.jobs[j.k] = 3; const pay = 15 + L.level * 2; S.gold += pay; X.sfx?.('coin'); S.stats.farJobs = (S.stats.farJobs || 0) + 1; X.toast?.(`${j.name}: done. ${pay} coin.`, 'quest'); }; }
  const k = card({ title: esc(j.who), sub: esc(j.name), cls: 'sm', body }); bind(k, acts); open(k, { name: 'farjob' }); X.sfx?.('ui'); }
function jobTick(c) { const L = c.far, p = G.player; for (const j of jobsOf(c)) { if (jobState(c, j.k) !== 1) continue; const at = c.far.spots[j.place]; if (!c.jw || c.jw.k !== j.k) { if (c.jw || Math.hypot(p.x - at.x, p.z - at.z) > 12 || c.wave) continue; const n = JN[j.kind] ?? 2, pool = foesOf(L).filter(k => MOBS[k]), ents = []; for (let i = 0; i < n; i++) { const a = i / Math.max(1, n) * TAU + 1, e = Gm.spawnMob(pool[(i + 1) % pool.length] || 'bandit', at.x + Math.sin(a) * 5, at.z + Math.cos(a) * 5, {}); e.hostilePC = true; e.ai.tgt = p; e.hp = e.hpMax = Math.round(e.hpMax * (1 + L.level * .04)); e.dmgK = 1 + L.level * .03; e.lvl = L.level; ents.push(e); } c.jw = { k: j.k, ents }; if (n) X.sfx?.('alarm'); continue; }
    if (c.jw.ents.every(e => e.dead)) { c.jw = null; LS(c.id).jobs[j.k] = 2; X.toast?.(`${j.name}: done here. Back to ${j.who}.`, 'quest'); X.sfx?.('quest'); } } }
// the quest as the journal and the line under the compass see it
function sync(c) { const L = c.far, s = LS(c.id), Qn = quest(L), qid = 'fq_' + L.gx + '_' + L.gy; QD[qid] = { name: `${Qn.name} (${L.town})`, stages: { 100: `I settled ${L.name}.` }, mark: () => { const cc = G.cell; if (!cc || cc.id !== c.id) return null; const st = Qn.steps[s.q]; if (!st) return null; if (s.ph === 1) { const pi = placeOf(L, s.q, st); return pi < 0 ? { x: 0, z: 0 } : cc.far.spots[pi]; } const gi = giverOf(L, st), ob = (cc.folk || []).find(o => o.ent.farWho === gi); return ob ? { x: ob.x, z: ob.z } : { x: 0, z: 0 }; } };
  Qn.steps.forEach((st, i) => { QD[qid].stages[(i + 1) * 10] = st.text; }); const v = s.done ? 100 : (s.q + 1) * 10; S.quests[qid] = S.quests[qid] || { st: 0, day: dayOf() }; S.quests[qid].st = v; if (!s.done) S.track = qid; }
function fieldTick(c, dt) { const L = c.far, s = LS(c.id); if (s.done || s.ph !== 1) return; const Qn = quest(L), st = Qn.steps[s.q], p = G.player; if (!st) return; const pi = placeOf(L, s.q, st), at = pi < 0 ? { x: 0, z: 14 } : c.far.spots[pi], d = Math.hypot(p.x - at.x, p.z - at.z);
  if (X.farDeepKey && (st.kind === 'delve' || st.kind === 'boss')) { if (st.kind === 'delve' ? s.deepSeen : s.bossDead) { s.ph = 2; X.toast?.(st.kind === 'boss' ? `${cap(L.threat.boss)} is dead. ${L.town} should hear it.` : `I have seen the heart of ${L.dungeon.name}. Back to ${st.who}.`, 'quest'); X.sfx?.('quest'); } return; }
  if (!c.wave) { if (d > 16) return; const n = COUNT[st.kind] ?? 3, pool = foesOf(L).filter(k => MOBS[k]), ents = []; const k = 1 + L.level * .05;
    for (let i = 0; i < n; i++) { const a = i / Math.max(1, n) * TAU, e = Gm.spawnMob(pool[i % pool.length] || 'bandit', at.x + Math.sin(a) * 6, at.z + Math.cos(a) * 6 + (pi === 5 ? 6 : 0), {}); e.hostilePC = true; e.ai.tgt = p; e.name = cap(String(st.foes || L.threat.foes[i % 3]).replace(/s$/, '')); e.hp = e.hpMax = Math.round(e.hpMax * k); e.lvl = L.level; e.dmgK = 1 + L.level * .035; ents.push(e); }
    if (st.kind === 'boss') { const b = Gm.spawnMob(X.farMaster?.(L) || (MOBS.sorrel ? 'sorrel' : pool[0]), at.x, at.z + 9, {}); b.hostilePC = true; b.ai.tgt = p; b.name = cap(L.threat.boss); b.hp = b.hpMax = Math.round(260 * k * 1.6); b.lvl = L.level + 3; b.dmgK = 1 + L.level * .04; b.farBoss = 1; { const pz = X.farPrize?.(L); if (pz) (b.loot = b.loot || []).push([pz, 1]); } ents.push(b); }
    c.wave = { ents, q: s.q }; if (n) { X.toast?.(st.kind === 'boss' ? `${cap(L.threat.boss)}.` : `${cap(st.foes || L.threat.foes[0])}.`, 'warn'); X.sfx?.('alarm'); } return; }
  if (c.wave.q !== s.q) { c.wave = null; return; }
  if (c.wave.ents.every(e => e.dead)) { c.wave = null; const boss = st.kind === 'boss'; s.ph = 2; X.toast?.(boss ? `${cap(L.threat.boss)} is down. ${L.town} should hear it.` : `Done here. Back to ${st.who}.`, 'quest'); X.sfx?.('quest'); if (st.want) R.addItem?.('gold', 0); } }
// ---------- board, waystone, travel ----------
function boardCard(L) { const k = card({ title: `Notices of ${esc(L.town)}`, cls: 'sm', body: F.noticesOf(L, 5, dayOf()).map(t => `<p>${esc(t)}</p>`).join('') + `<p class="dim" style="margin-top:8px">${esc(F.eventOf(L, dayOf()).what)}</p><div class="rows" style="margin-top:8px"><div class="row" data-a="x"><span class="n">Step back</span></div></div>` }); bind(k, { x: () => close() }); open(k, { name: 'farboard' }); }
const HOME = { north: 'saltquay', west: 'redmesa', south: 'throne', east: 'hydrashore' };
const GATE = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
function fade(text, fn) { const f = document.getElementById('fade'); if (f) { f.textContent = text; f.classList.remove('out'); } setTimeout(() => { try { fn(); } finally { setTimeout(() => f?.classList.add('out'), 350); } }, 60); }
X.farGo = (gx, gy, from) => { const n = F.SIZES[sizeOf()]; gx = ((gx % n) + n) % n; gy = ((gy % n) + n) % n; if (!gx && !gy) return X.farHome(from || 'north'); const L = F.landAt(seedOf(), gx, gy, sizeOf()), _art = X.farArtReady?.(L.zone), id = L.id, half = HALF[L.size], e = half - 9, at = from === 'east' ? { x: -e, z: 0, yaw: Math.PI / 2 } : from === 'west' ? { x: e, z: 0, yaw: -Math.PI / 2 } : from === 'south' ? { x: 0, z: -e, yaw: 0 } : from === 'north' ? { x: 0, z: e, yaw: Math.PI } : { x: 0, z: 10, yaw: Math.PI };
  const first = !FS().lands[id]; fade(`${cap(L.name)}`, () => { const hs = G.cells.vale?.spots[HOME[L.dir === 'far' ? 'north' : L.dir]] || { x: 0, z: 20 }; Gm.enterCell(id, { ...at, back: { x: hs.x, z: hs.z + 6, yaw: 0 } }); const c = G.cell; G.camPitch = .32; LS(id); FS().cur = id; sync(c); R.save?.();
    X.toast?.(first ? `${cap(L.name)}, in ${L.zoneName}. ${cap(L.folk)}; chief town ${L.town}. About level ${L.level}${L.spike ? ', and deadly' : ''}.` : cap(L.name), 'quest'); if (first) { S.stats.farFound = (S.stats.farFound || 0) + 1; R.journal(`I came to ${L.name}: ${L.look}. ${F.rumourOf(L, 2)}`); X.hint?.('farland', 'A far land', 'The town is in the middle. Talk to the ruler first. The line under the compass follows this land\'s story. Walk off any edge to go on to the next land; the waystone takes you home.'); } }); return true; };
X.farHome = dir => { const s = G.cells.vale?.spots[HOME[dir] || 'saltquay'] || { x: 0, z: 20 }; fade('The four lands', () => { Gm.enterCell('vale', { x: s.x, z: s.z + 7, yaw: 0 }); FS().cur = null; R.save?.(); }); return true; };
function wayCard() { const c = G.cell, found = Object.keys(FS().lands).filter(id => id !== c.id); let b = `<div class="rows"><div class="row" data-a="home"><span class="n">Home: the four lands<small>Back to the way on you left by</small></span></div>`; for (const id of found.slice(0, 14)) { const m = /^far_(\d+)_(\d+)$/.exec(id), L = F.landAt(seedOf(), +m[1], +m[2], sizeOf()); b += `<div class="row" data-a="go" data-id="${m[1]},${m[2]}"><span class="n">${esc(cap(L.name))}<small>${esc(L.town)} · ${FS().lands[id].done ? 'settled' : 'unsettled'}</small></span></div>`; } b += `<div class="row" data-a="x"><span class="n">Stay</span></div></div>`;
  const k = card({ title: 'Waystone', sub: 'Places you have stood', cls: 'sm', body: b }); bind(k, { home: () => { close(); X.farHome(c.far.dir === 'far' ? 'north' : c.far.dir); }, go: d => { close(); const [x, y] = d.id.split(',').map(Number); X.farGo(x, y); }, x: () => close() }); open(k, { name: 'farway' }); }
export const farOpen = () => Object.keys(DONE).some(k => DONE[k]() || fallen(k)) || !!S.cheats?.used || !!FS().open;
EXTRA.push(cell => { if (!cell.outdoor) return; for (const dir in HOME) { const s = cell.spots[HOME[dir]]; if (!s) continue; const x = s.x + 4, z = s.z + 9, y = cell.hgt(x, z); if (y < .4) continue; cell.gb.push(x, y, z); great(cell.gb, 'wl_wayon', g => { for (const sx of [-1.9, 1.9]) { g.cyl(.4, .6, 3.4, 6, { p: [sx, 1.7, 0], col: [0x6a7080, 0xb0b8c8] }); g.cyl(.22, .4, 2.6, 6, { p: [sx * .74, 4.5, 0], r: [0, 0, sx > 0 ? .42 : -.42], col: [0x6a7080, 0xb0b8c8] }); } g.cyl(3.2, 3.2, .12, 16, { p: [0, .06, 0], col: 0xb0b8c8 }); g.ico(.4, 0, { p: [0, 6.1, 0], col: 0x7affc8, glow: 2 }); }, 'wild', 120); cell.gb.pop(); for (const s of [-1, 1]) cell.col.add({ x: x + s * 2.0, z, r: .7 }); clears.push({ x, z, r: 7 }); NOGRASS.push([x, z, 3.3]);
    // arms of light turn in it once the way is open
    { const g = new GB(); if (!put(g, 'wl_veil')) g.torus(1.4, .07, 4, 20, { col: 0x7affc8, glow: 2 }); const v = g.mesh(M.world); v.position.set(x, y + 2.75, z); v.visible = false; cell.group.add(v); (cell.veils = cell.veils || []).push(v); }
    cell.objs.push({ kind: 'touch', id: 'wayon_' + dir, x, y, z, r: 3, name: `The Way On, ${dir}`, verb: 'Go on', act: () => { if (!farOpen()) { X.toast?.('Nobody goes on from here yet. Settle one of the four lands first, one way or the other.', 'quest'); return; } const [dx, dy] = GATE[dir]; X.farGo(dx, dy, dir); } }); } });
{ const t0 = X.questTick; let tO = 0, on = false; X.questTick = dt => { t0?.(dt); const V = G.cell?.veils, p = G.player; if (!V || !p) return; if ((tO -= dt) < 0) { tO = 1; on = farOpen(); } for (const v of V) { v.visible = on && Math.hypot(v.position.x - p.x, v.position.z - p.z) < 160; if (v.visible) { v.rotation.z -= dt * .55; const k = 1 + .05 * Math.sin(performance.now() / 700); v.scale.set(k, k, 1); } } }; }
// ---------- every frame in a far land: sky, folk, the field part of the quest, the edges ----------
{ const t0 = X.questTick; let tE = 0; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; if (!c?.far || !p) return; if (env.sky) { env.sky.visible = !c.dark; if (env.clouds) env.clouds.visible = !c.dark; }
  for (const o of c.folk || []) { o.x = o.ent.x; o.z = o.ent.z; o.y = o.ent.y; if (o.ent.dead && !o.gone) { o.gone = 1; o.r = 0; } }
  if (!c.camOk) { c.camOk = 1; G.camPitch = .34; } fieldTick(c, dt); if ((tE -= dt) > 0 || G.menu || p.dead) return; tE = .4; jobTick(c); const h = c.half - 3, L = c.far; let dx = 0, dy = 0, from = null; if (p.x > h) { dx = 1; from = 'east'; } else if (p.x < -h) { dx = -1; from = 'west'; } else if (p.z > h) { dy = 1; from = 'south'; } else if (p.z < -h) { dy = -1; from = 'north'; } if (!from) return;
  if (G.threat || G.combatT > 0) { p.x = Math.max(-h, Math.min(h, p.x)); p.z = Math.max(-h, Math.min(h, p.z)); X.toast?.('Not with something after you.', 'warn', 'faredge'); return; } X.farGo(L.gx + dx, L.gy + dy, from); }; }
X.farQuestAt = c => { const L = c.far, s = LS(c.id), st = quest(L).steps[s.q]; return st ? placeOf(L, s.q, st) : null; };
X.farLandTest = { build, FS, LS, talk, advance, quest, fieldTick, sync, HOME, farOpen, jobsOf, jobState, chat, roadLook };
