// Royal portraits. Share the mural figures’ profile drawing with the game table.
import { C, rng, shade } from './kit.js';
import { head } from './people.js';
import { B } from './beasts.js';
import { P } from './props.js';

// Hairstyle or mask, headdress, attribute, pigment family, then individual traits.
const court = {
  royal_census: 'bob feather scroll blue old goat',
  jackal_pup: '@jackal - bone sand',
  mud_brick: 'wrap - bricks clay full grin',
  carnelian_bead: 'long lotus bead rose earrings',
  gold_ring: 'curls band ring jade front full',
  obsidian_flake: 'sidelock - blade night scar grim',
  papyrus_stem: 'bob reeds papyrus leaf',
  twin_fish: 'wrap band fish blue earrings',
  barley_loaf: 'curls band loaf sand front grin',
  tally_stick: 'fringe - tally red old goat',
  coiled_asp: '@serpent disc ring jade',
  wedding_cup: 'long cone cup rose grin earrings',
  capsized_boat: 'shaved - boat blue stubble gasp',
  stone_stair: 'nemes white pyramid clay false',
  grain_basket: 'bob band basket leaf front grin',
  quick_sparrow: 'sidelock band sparrow sand grin',
  patient_fisherman: 'wrap - fish jade full old',
  odd_sandal: 'curls - sandal rose goat grim',
  paired_oars: 'wrap band oar blue front stubble',
  royal_granary: 'nemes reeds barley leaf false',
  falcons_eye: '@falcon blue wedjat red',
  sleepy_cat: '@cat - moon night sleep',
  rowers_drum: 'long plumes drum blue front',
  rope_maker: 'fringe band rope sand old full',
  night_watchman: 'shaved helm lamp night stubble',
  spear_bearer: 'curls helm spear red scar grim',
  war_chariot: 'nemes blue wheel sand scar',
  young_soldier: 'sidelock - shield jade front',
  lady_of_the_house: 'long house knot rose earrings',
  old_king: 'nemes double crook night false old',
  first_stone: 'shaved - obelisk clay full',
  barred_gate: '@bull - shield red grim',
  side_door: 'bob key hand blue grin',
  hostage_taker: 'mane band rope red front scar full',
  tax_scribe: 'shaved band scroll jade goat grim',
  tomb_robber: 'none hood coins night grin stubble',
  beggars_bowl: 'fringe - cup clay old full grim',
  salt_trader: 'wrap - sack sand old front',
  pawned_necklace: 'long band necklace rose grim earrings',
  court_jeweler: 'bob cone ring jade front',
  gold_weigher: 'nemes scales coins night goat',
  temple_tithe: 'shaved disc ankh red old',
  echoing_hall: 'bob lotus harp clay gasp',
  mirror_lake: 'long moon mirror blue front',
  small_drum: 'mane plumes drum red full grin',
  funeral_song: 'long band harp night sleep earrings',
  held_breath: '@frog - fish jade',
  cold_stare: 'nemes moon wedjat blue front ice grim',
  water_clock: 'fringe - clock blue full old',
  undertow: '@hippo reeds waves jade gasp',
  turned_to_stone: '@lioness uraeus obelisk sand stone',
  heavy_air: 'curls feather cloud rose stubble',
  blue_lotus: 'long lotus lotus night front',
  stung_hand: 'long scorpion hand red earrings',
  scarab_swarm: 'shaved band scarab jade front scar',
  cobra_basket: 'wrap - cobra leaf goat',
  shadow_clock: 'bob disc moon night old',
  linen_wrapping: 'wrap - bandage rose front',
  second_heart: 'long cone heartjar leaf earrings',
  reed_boat: 'curls reeds boat blue grin',
  ember_bowl: 'scarab flame brazier red front',
  burnt_offering: 'shaved flame altar night scar',
  pickpocket: '@mouse - coins sand',
  face_thief: 'none hood mask rose grim',
  double_crown: 'nemes double crook red front false',
  embalmer: '@jackal - canopic night',
  grave_digger: 'none hood hoe leaf full old',
  full_storehouse: 'curls band sack sand stubble',
  river_stones: 'sidelock - pebbles blue grin',
  scribes_palette: 'bob band palette clay front',
  unfinished_pyramid: 'shaved - pyramid blue old goat',
  rising_nile: 'long reeds waves blue front',
  shedding_snake: '@serpent - ankh leaf gasp',
  royal_tally: 'nemes white mace red false',
  fed_crocodile: '@crocodile plumes bone leaf gasp',
  melting_wax: 'wrap - candle night grim',
  date_cluster: 'long band dates leaf grin',
  ripe_fig: 'curls lotus fig rose front',
  cheap_wine: 'wrap - jar red full gasp',
  knucklebones: '@hyena - bone clay',
  last_throw: 'bob - sticks night scar grin',
  black_land: 'shaved band barley leaf front onyx',
  red_land: 'wrap - spear red front',
  crowded_table: 'bob cone cup rose earrings grin',
  empty_chairs: '@set - was night',
  balanced_scales: 'bob feather scales sand front goat',
  four_corners: 'wrap band knot jade old goat',
  wide_net: 'curls - net jade full',
  broken_stair: '@hare - stair sand',
  smudged_ink: 'sidelock band ink night front',
  crooked_sum: 'mane - tally rose full grin',
  palace_gossip: 'long lotus ear sand gasp',
  carved_triad: 'shaved band mask red old full',
  flood_marker: 'wrap - tally blue front goat',
  hand_mirror: 'long horns mirror rose earrings',
  moon_calendar: 'nemes moon star night old',
  river_heron: '@ibis - lotus blue',
  raised_palm: 'curls band hand jade grin',
  glyph_cutter: 'bob - blade red front scar',
  ink_rubbing: 'sidelock - scroll leaf earrings',
  flood_priest: '@ram atef djed blue',
  night_lamp: 'bob band lamp night front',
  ferryman: 'none hood oar night old goat',
  mirror_bank: '@serpent band mirror blue',
  paved_court: 'curls band bricks jade old',
  vault_key: 'bob key ankh red full',
  market_scales: 'wrap band scales sand front full grin',
  twin_horizons: '@lioness - sun clay twins',
  your_own_shadow: 'nemes band mask night front onyx',
  first_memory: 'long feather scarab jade sleep',
  osiris: 'nemes atef crook leaf front green false',
  ra: '@falcon disc ankh red',
  thoth: '@ibis moon scroll blue',
  nut: 'long star sun night front sky',
  maat_scales: 'long feather scales rose earrings',
  ptah: 'shaved cap djed jade front green false',
  neith: 'long red bow clay earrings',
  khonsu: '@falcon moon was night',
  atum: 'nemes double sun sand false',
  isis: 'long horns knot blue front',
};

// Backdrop, halo, faience, enamel.
const pigments = {
  sand: ['#ad5725','#ffe5a2','#185973','#55c3b4'],
  blue: ['#185083','#9ae4e9','#164782','#da4739'],
  red: ['#802043','#ffa04a','#75202c','#ff6830'],
  leaf: ['#196150','#e4d876','#205953','#94bd4a'],
  rose: ['#733661','#ffb299','#763956','#ed5e66'],
  clay: ['#9b4031','#ffd184','#99402c','#3ca39b'],
  jade: ['#146469','#8ee3bd','#20415d','#18b7a6'],
  night: ['#171c43','#8871be','#222748','#7e6eb9'],
};
const gold = '#f7bd43', light = '#fff0ac', ink = '#211827';
const trims = { C: '#ecc786', U: '#70f1cc', R: '#ff7457', L: '#ffe77e' };

function sparkle(a, x, y, s) {
  a.at(x, y, s, 0, q => q.p('M0-6L1-1 4 0 1 1 0 6-1 1-4 0-1-1Z', light, 0));
}

function niche(a, [bg, sun, cloth, accent], rank, r) {
  const divine = rank === 'L';
  const sky = a.c.createLinearGradient(0, -58, 0, 40);
  sky.addColorStop(0, divine ? '#161434' : bg);
  sky.addColorStop(1, divine ? bg : shade(sun, -.06));
  a.r(-50, -70, 100, 140, sky, 0);
  a.at(0, -12, 1, 0, b => {
    for (let i = 0; i < 24; i++) b.at(0, 0, 1, i * 15, q =>
      q.p('M0 0L-4-78H4Z', divine ? '#ffc84a66' : '#fffbd623', 0));
    b.o(0, 0, 34, divine ? gold : sun, .9, cloth);
    b.o(0, 0, 32, divine ? accent : 'none', .75, light);
    if (divine || rank === 'R') {
      for (let i = 0; i < 36; i++) b.at(0, 0, 1, i * 10, q =>
        q.p('M-1-36L0-39 1-36 0-35Z', light, 0));
    }
  });
  for (let i = 0; i < (divine ? 25 : 7); i++) sparkle(a, (r() < .5 ? -1 : 1) * (23 + r() * 17), r() * 69 - 57, .25 + r() * .55);
  for (const flip of [0, 1]) a.at(0, 0, 1, 0, b => {
    b.p('M-50 35L-28-3-10 31Z', shade(bg, -.18), .65);
    b.p('M-28-3L-25 25-10 31Z', bg, .45);
    b.p('M-32 4L-28-3-24 4Z', gold, .45);
  }, flip);
}

function border(a, rank, cloth, accent) {
  const gem = trims[rank];
  for (const flip of [0, 1]) a.at(0, 0, 1, 0, b => {
    b.r(41,-66,5,130,ink,0);
    for (let i=0;i<14;i++) b.r(42,-62+i*8,2.8,6.8,[gold,cloth,gem,accent][i%4],0);
    b.r(40.5,-65,1,127,gold,0);
    b.p('M0-65H45V-55L33-57 24-61H0Z',cloth,.85);
    for (let i=0;i<6;i++) b.p(`M${8+5*i}-64l4 0 3 ${4+i*.84} -5-1Z`,i%2 ? gem : gold,.55);
    b.p('M32-65H46V-49L40-55Z',gold,.8);
    b.p('M37-63H44V-56Z',gem,.6);
  },flip);
  a.e(0,-62,7,4,ink,.7,gold);
  a.e(0,-62,4,2.6,gem,0);
}

function collar(a, cloth, accent, rank) {
  a.p('M-49 56Q-43 26-29 21L-9 13H9L29 21Q43 26 49 56Z',cloth,1.5);
  for (const flip of [0,1]) a.at(0,0,1,0,b=>{
    b.p('M22 18L33 23Q38 27 44 44H35Z',accent,1);
    b.l('26,21 33,35 36,46',1.3,gold);
  },flip);
  for (const [w,c] of [[34,gold],[31,cloth],[26,accent],[22,gold],[18,cloth],[14,gold]]) {
    a.p(`M${-w} 18a${w} ${w*.8} 0 0 0 ${2*w} 0L9 12H-9Z`,c,.8);
  }
  for(let i=0;i<15;i++) {
    const t = Math.PI*(i+.5)/15;
    a.o(28*Math.cos(t),18+22*Math.sin(t),1.2,i%2 ? gold : trims[rank],0);
  }
}

// En face portraits have their own wig, headdress, inlaid eyes and beard.
function frontal(a, hair, crown, skin, cloth, accent, has, r, pose) {
  const idle = pose === 'idle', react = pose === 'react';
  const deep = shade(skin,-.34), gleam = shade(skin,.3);
  const wig = hair === 'wrap' ? '#f8e2b7' : hair === 'nemes' ? cloth : '#251e31';
  const long = ['long','nemes'].includes(hair);
  const cap = hair === 'shaved' ? '#126f9f' : wig;
  const width = 16.5+3.9*r();
  const twins = fn => { for(const f of [false,true]) a.at(0,0,1,0,fn,f); };
  if(hair === 'scarab') {
    a.at(0,-30,.69,0,b=>P.flame(b));
    a.at(0,-2,.69,0,b=>B.scarab(b,{c:'#18659c',wings:1}));
    twins(b=>{
      if(idle) b.p('M3-13Q7-10 11-14',null,1.4,gold);
      else b.e(7,-13,4,react?3.2:2.3,light,.9,null,-18).o(7,-13,1.6,ink,0);
    });
    return;
  }

  a.e(0,-6,22,23,cap,1.4);
  if(long || hair === 'bob' || hair === 'mane') twins(b=>{
    const y = long ? 44 : 21;
    b.p(`M5-27Q24-26 24-3L29 ${y}H12L9-8Z`,wig,1.3);
    for(let i=0;i<4;i++) b.l(`${12+3*i},-19 ${16+3.8*i},${y-1}`,.6,shade(wig,.28));
    if(hair==='nemes') for(let i=0;i<9;i++) b.l(`12,${i*6-8} ${23+i*.6},${i*6-8}`,1.9,gold);
    b.r(12,y-4,17,4,gold,.7);
  });
  twins(b=>b.e(18,3,4,6,skin,1).o(19,9,3.1,gold,.8).o(19,9,1.5,accent,0));

  a.at(0,0,1,0,b=>{
    b.c.scale(width/18,1);
    const face = '0,-24 15,-18 18,0 15,14 6,23 -4,23 -15,14 -18,0 -15,-18';
    b.s(face,skin,1.35);
    b.clip(face,q=>{
      q.p('M8-23Q22 10 3 24L29 28V-20Z',deep,0);
      q.p('M-18 4L-9 9-12 13-18 12Z',gleam,0);
    });
    if(has('full')) {
      b.s('-17,6 -8,14 0,11 9,14 17,6 13,23 0,31 -13,23',has('old')?C.stone:ink,1);
      for(let x=-8;x<=8;x+=4)b.l(`${x},19 ${x*.75},${27-Math.abs(x)*.6}`,.6,C.grey);
    }
  });
  const gaze = r()*2-1, tilt = has('grim') ? -1.9 : r()*3 - 1.3;
  const brow = has('onyx') || has('sky') ? gold : ink;
  twins(b=>{
    if(idle) {
      b.p('M2 0Q8 4 14 0L18-3',null,1.7,brow);
      b.l('2,-6 10,-7 16,-6',1.9,brow);
    } else if(react) {
      b.p('M2 0Q7-9 14-2L18-5 14 0Q8 7 2 0Z',C.white,.95);
      b.o(8+gaze*.6,-.8,3.2,ink,0).o(7+gaze*.6,-2,1.1,light,0);
      b.p('M2 0Q7-9 14-2L18-5',null,1.6,brow);
      b.l(`2,${-8-tilt} 10,-11 16,${-8+tilt}`,1.9,brow);
    } else {
      b.p('M2 0 Q7-7 14-2L18-4 14 0Q8 6 2 0Z',C.white,.95);
      b.o(8+gaze,-.4,2.9,ink,0).o(7.1+gaze,-1.5,.85,light,0);
      b.p('M2 0 Q7-7 14-2L18-4',null,1.6,brow);
      b.l(`2,${-7-tilt} 10,-9 16,${-7+tilt}`,1.9,brow);
    }
    if(has('old')) {
      b.l('6,5 11,5 14,3',.75,deep).l('7,10 10,14 10,17',.74,deep);
      b.l('2,-11 10,-12',.6,deep);
    }
    if(has('ice'))b.p('M6 4L10 3 9 12Z',C.lapis,.65);
    if(has('onyx'))b.p('M4 3L13 2 6 9Z',gold,0);
    if(has('stubble'))for(let i=0;i<5;i++)b.l(`${7+i*1.6},${18-i*1.7} ${7+i*1.6},${19-i*1.7}`,.8,deep);
  });
  if(has('scar'))a.l('-14,-11 -10,9',1.3,gleam);
  a.p('M0 0L-3 8 0 9 3 8',deep,.6,ink);
  a.l('-1,2 -2,7',.8,gleam);
  a.s('-6,14! -2,12 0,13 2,12 6,14! 0,17',has('onyx') ? gold : '#bb4939',.55);
  if(react && has('grin')) {
    a.p('M-7 12Q0 15 7 12Q0 23-7 12Z',ink,.7);
    a.l('-5,13.5 0,14.5 5,13.5',1.4,C.white);
  } else if(react && !has('grim')) {
    a.l(has('scar') || has('old') ? '-6,14 0,14.5 7,11' : '-7,12 0,15 7,12',1.1);
  } else a.l(has('grin')?'-7,12 0,15 7,12':'-6,14 0,14.5 6,14',.9);
  if(has('false') || has('goat')){
    a.p('M-4 21H4L3 35 0 39-3 35Z',cloth,.9);
    for(let y=24;y<35;y+=3)a.l(`-3,${y} 0,${y+1.5} 3,${y}`,.55,gold);
  }
  if(hair === 'curls' || hair==='mane') {
    for(let i=-5;i<6;i++)a.o(i*3.9,-24+i*i*.54,4.5,wig,.8);
  } else if(hair==='wrap') {
    a.s('-22,-9 -23,-25 -11,-32 9,-29 22,-23 21,-9 2,-15',wig,1.3);
    a.l('-22,-24 0,-25 20,-15',.7,C.golddk);
    a.l('-22,-14 -8,-23 6,-29',.85,C.golddk);
  }
  if(crown==='horns') {
    twins(b=>b.p('M3-24Q21-36 12-51Q29-35 10-22Z',gold,1));
    a.o(0,-38,11,'#ed4625',1.1).o(0,-38,8,'none',.85,gold);
  } else if(crown==='double' || crown==='atef') {
    a.s('-13,-18 -8,-35 -6,-50 0,-55 6,-50 8,-35 13,-18',C.lime,1.25);
    if(crown==='double'){
      a.p('M-16-18L-19-48H-14L-10-32H15L16-18Z',C.red,1.1);
      a.l('-6,-32 7,-37 12,-46 6,-46 8,-42',1.4,ink);
    } else twins(b=>b.at(14,-36,.31,13,q=>P.feather(q,{c:C.turq})));
  } else if(crown==='moon') {
    a.o(0,-38,11,C.lime,1);
    a.p('M-17-41Q0-16 17-41Q12-24 0-24Q-12-24-17-41Z',gold,1);
  } else if(crown==='plumes') {
    twins(b=>b.at(7,-35,.4,5,q=>P.feather(q,{c:accent})));
  } else if(crown==='lotus') a.at(0,-25,.52,0,b=>P.lotus(b,{stem:0}));
  else if(crown==='star') a.at(0,-32,.45,0,b=>P.star(b,{c:light}));
  else if(crown==='reeds') a.at(0,-34,.43,0,b=>P.papyrus(b));
  else if(crown==='feather') a.at(0,-35,.43,18,b=>P.feather(b));
  if(crown==='cap') a.p('M-21-10Q-24-30 0-30Q24-30 21-10Q0-19-21-10Z',cap,1.1);
  a.p('M-22-18Q0-24 22-18V-13Q0-18-22-13Z',gold,.9);
  a.l('-18,-17 0,-19 18,-17',.9,cloth);
  if(hair==='sidelock'){
    a.s('-17,-18 -23,-17 -24,-3 -20,17 -25,27 -16,23 -17,-3',ink);
    for(let y=-13;y<18;y+=6)a.l(`-23,${y} -17,${y+1}`,1,accent);
  }
  if(hair==='bob'){
    for(let i=-3;i<=3;i++)a.p(`M${i*5-2}-16l2 5 2-5Z`,ink,.7);
  }
  if(has('grin') && !react)a.l('-4,14.5 0,15 4,14.5',1.3,C.lime);
  if(crown==='-' || hair==='wrap')a.o(0,-19,4.2,accent,.8).o(0,-19,2,gold,0);
  else a.p('M0-26L5-20 0-12-5-20Z',accent,.9);
  sparkle(a,-1,-20,.48);
  if(has('sky'))for(const [x,y] of [[-10,7],[10,7],[0,-10],[-20,-2],[20,-2]])sparkle(a,x,y,.52);
}

function attribute(a, id, icon, cloth, skin) {
  const staff = ['was','crook','oar','spear','mace','hoe','djed'].includes(icon);
  if(staff) {
    const shorter = icon==='djed' || icon==='hoe';
    if(icon==='crook') {
      a.at(26,10,.58,-2,q=>P.crook(q),true);
    } else if(icon==='oar') {
      a.at(30,7,.61,182,q=>P.oar(q));
    } else if(icon==='was') {
      a.at(29,6,.58,0,q=>P.was(q));
    } else {
      a.at(icon==='hoe'?21:29,shorter?21:11,shorter ? .43 : .67,0,q=>P[icon](q));
    }
    a.s('17,42 21,30 22,22 29,23 30,29 26,43',skin,1);
    for(let i=0;i<3;i++)a.e(26,23+i*3.3,5,2,skin,.7);
    a.p('M19 32L29 35 28 41 16 38Z',gold,.9);
    return;
  }
  // Small attributes are set into a gold-rimmed cartouche on the shoulder.
  a.at(25,25,1,0,b=>{
    const ground = ['ink','harp','blade','scarab','sun','bow','canopic','jar','knot','tally','coins','dates','wedjat','waves','bricks','boat','papyrus'].includes(icon)?'#fce79d':cloth;
    b.o(0,0,15.8,gold,1.25).o(0,0,13.8,ground,.85).arc(0,0,14.8,201,280,1,light);
    b.at(0,0,['scales','boat','bricks','net','scroll','waves','wedjat','stair','ink'].includes(icon) ? .26 : .31,
      id==='capsized_boat' ? 168 : 0,q=>{
        const lw=q.lw;
        q.lw=.81;
        if(icon==='altar')q.at(0,-22,.52,0,t=>P.flame(t));
        if(id==='twin_fish')q.at(0,-17,.8,0,t=>B.fish(t),true);
        q.at(0,id==='twin_fish'?17:0,id==='twin_fish' ? .8 : 1,0,t=>
          (P[icon]||B[icon])(t,{fill:gold,mast:icon==='boat',step:id==='stone_stair',broken:id==='broken_stair',tilt:id==='market_scales'?-9:0,
            c:icon==='hand'?skin:icon==='lotus'?C.sky:icon==='fish'?C.aqua:undefined}));
        q.lw=lw;
      });
    sparkle(b,-10,-10,.73);
  });
}

export function portrait(a, o) {
  const [style, crown, icon, palette, ...traits] = court[o.id].split(' ');
  const has = name => traits.includes(name);
  const idle = o.pose === 'idle', react = o.pose === 'react';
  const nod = idle ? 1.25 : react ? -2.25 : 0;
  const turn = idle ? 3 : react ? -5 : 0;
  const beast = style.startsWith('@') ? style.slice(1) : null;
  const r = rng(o.id);
  const rank = o.r || 'C';
  const colors = pigments[palette];
  const [, , cloth, accent] = colors;
  const skin = has('onyx') ? '#473454' : has('green') ? '#61b493' : has('sky') ? '#55449d' : has('ice') ? '#7ec7db'
    : ['#af5531','#dd9052','#9b4529','#d57b40','#f0ae6d','#83402e'][Math.floor(r()*6)];
  const fur = {
    jackal: o.id==='embalmer' ? '#232138' : '#bd6d36',
    lioness: has('stone') ? C.stone : '#e99a38',
    serpent: o.id==='mirror_bank'? C.sky : C.green,
    ibis: o.id==='thoth'? C.black : '#657b99',
    falcon: o.id==='ra' ? C.red : cloth,
  }[beast];
  const lw = a.lw;
  a.lw = 1.3;
  niche(a, colors, rank, r);
  a.at(0,0,1,0,b=>{
    b.p('M-11-4H11L14 22Q0 32-14 22Z',beast?fur || cloth:skin,1.15);
    collar(b,cloth,accent,rank);
    if(has('front')) {
      const high = ['double','atef','horns','plumes','flame','moon','reeds','feather','star'].includes(crown);
      b.at(0,(high?-7:-11)+nod,high ? .9 : 1,turn*.7,q=>frontal(q,style,crown,skin,cloth,accent,has,r,o.pose));
    } else {
      const hair = beast ? (beast==='serpent'?'none':'long') : style;
      const headdress = crown==='-' ? undefined : crown;
      const old=has('old');
      const details = {
        beast, hair, skin, c:fur, crown:headdress, crownc:crown==='hood'?cloth:gold,
        hairc:old && hair!=='nemes' && hair!=='wrap' ? '#ad9f8e' : beast || ['nemes','wrap'].includes(hair)?cloth:C.black,
        tips:gold, earring: has('earrings') ? gold : undefined,
        old: old?2:0, beard:['goat','full','false'].find(has), beardc:old?C.stone:ink,
        scar:has('scar'), stubble:has('stubble'), iris:rank==='L'?gold:cloth,
        chin:r()*8-4, nose:r()*12-4, hook:r()*7-3, droop:r()*5-2,
        jowl:r()*10-2, brow:1.6+r()*1.35, lip:r()*4-1,
      };
      const mood = {
        mouth:has('gasp')?'gape':has('grin')?'smile':has('grim')?'grim':'flat',
        eye: has('sleep') ? .12 : .75+r()*.46, brow:has('grim')?1:r()*2-1, look:r()*1.6-.7,
      };
      // Keep the original random draws above so tilts remain relative to the base portrait.
      if(idle) {
        mood.eye = has('sleep') ? .55 : .08;
        mood.look = -.55;
        mood.brow *= .3;
        if(has('gasp')) mood.mouth = 'flat';
      } else if(react) {
        mood.eye = 1.26;
        mood.look = .58;
        mood.brow = has('grim') ? 1 : has('grin') ? -.85 : .45;
        mood.mouth = has('grim') ? 'grim' : beast || has('grin') ? 'talk' : 'smile';
      }
      if(has('twins')) {
        for(const side of [-1,1]) b.at(side*12,-10+nod,.41,turn*side,q=>head(q,details,mood),side<0);
        b.o(0,-38,10,C.red,1).o(0,-38,8,null,1,gold);
      } else {
        const tall = ['reeds','white','red','feather','double','atef','plumes','house','flame','horns'].includes(crown)||beast==='hare';
        const mid = ['moon','key','disc','blue','scales','scorpion','cone'].includes(crown)||['cat','jackal','set','bull'].includes(beast);
        const scale = tall ? .427 : mid ? .48 : beast ? .515 : .59;
        const y = (tall?-3:mid?-7:-14) + (tall && react ? -1 : nod);
        const x = beast==='crocodile'?-11:beast==='ibis'?-8:beast?-5:-3;
        b.at(x,y,scale,r()*13-7+turn,q=>{
          head(q,details,mood);
          if(has('sleep') && !beast && !idle && !react)q.l('-1,-7 11,-3 23,-7',1.55);
          if(crown==='hood'){
            q.l('-51,64 -52,17 -46,-16 -28,-38 5,-48',1.35,shade(cloth,.38));
            q.l('-41,64 -38,27 -31,7',.9,shade(cloth,.28));
          }
          if(crown==='disc' && rank==='L'){
            q.o(-14,-78,19,null,1.1,gold);
            q.o(-14,-78,7,gold,.75);
          }
        });
        if(!beast){
          // Let the lower rim of the beaded collar overlap the neck.
          b.clip(new Path2D('M-40 19Q-3 35 40 19V55H-40Z'),q=>collar(q,cloth,accent,rank));
          b.p('M-33 21Q-3 33 33 21',null,1.2,ink);
        }
        if(!beast && ['nemes','long','bob'].includes(hair) && !headdress)
          b.at(x,y,.6,turn,q=>q.o(-31,-36,5,gold,.75));
      }
    }
    b.at(0,0,1,0,q=>attribute(q,o.id,icon,cloth,skin),o.id==='ferryman');
  },r()<.47);
  border(a,rank,cloth,accent);
  a.lw=lw;
}
