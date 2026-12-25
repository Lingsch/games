// Saloon window signs and saddle stamps for the frontier joker set.
// Leave the bottom fifth to the label and use wide outlines at phone size.
const ink='#251a21', cream='#ffedbd', brass='#f5b13a', rust='#b94827', red='#d52c28',
  green='#187477', steel='#9bb3bb', sky='#7ddfc9', navy='#233448', oak='#8b4126', wine='#832638';
const star=(a,c=brass)=>a.p('M0 -26L7 -9L26 -8L12 4L16 21L0 12L-16 21L-12 4L-26 -8L-7 -9Z',c,1.3);
const gleam=a=>a.p('M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z',cream,.65);
const twice=(a,fn)=>{a.at(0,0,1,0,fn).at(0,0,1,0,fn,true);};
const word=(a,s,y=0,n=27,c=cream)=>{
  const b=a.c;
  b.save();
  b.textAlign='center'; b.textBaseline='middle'; b.font='900 '+n+'px Lintel,Georgia,serif';
  b.fillStyle=c;b.fillText(s,0,y,48);b.restore();
};
const boards=(a,c=oak)=>{
  a.r(-30,-20,60,40,c,1.6,null,4);
  for(const x of [-25,25])for(const y of [-15,15])a.o(x,y,1.6,brass,.5);
  a.p('M-20 -17H20M-20 17H20',null,.75,cream);
};
const sun=(a,c=brass)=>{
  for(let i=0;i<12;i++)a.at(0,0,1,30*i,b=>b.p('M-5 -17L0 -30L5 -17Z',c,.85));
  a.o(0,0,19,c,1.15).arc(0,0,14,200,284,1.15,cream);
};
const seal=(a,c=brass,core=red)=>{
  a.o(0,0,27,c,1.5).o(0,0,21,core,.95);
  for(let i=0;i<10;i++) a.at(0,0,1,36*i,b=>b.o(0,-24,1.25,cream,0));
};
const coin=a=>{seal(a,brass,rust);word(a,'$',1,32);};
const bolt=a=>a.p('M2 -29L-18 4H-4L-12 29L20 -8H7L19 -29Z',brass,1.4).p('M3 -23L-8 -5H-4L7 -23Z',cream,0);
const range=(a,c=green)=>{
  a.p('M-34 21L-11 -19L-3 -6L12 -28L35 21Z',c,1.4)
    .p('M-20 -4L-11 -19L-3 -6L-9 -8L-14 -4ZM1 -12L12 -28L23 -6L12 -13L7 -7Z',cream,.95)
    .p('M-13 18L2 -4M12 -4L21 12',null,1.05,ink);
};
const pasture=a=>{
  a.p('M-34 25L-23 14L-20 -8L-10 -11L-6 4L4 9L11 5L14 -19L25 -19L29 8L35 25Z',rust,1.1)
    .p('M-17 -5L-15 7M18 -14V6M23 -7V8',null,1.05,brass);
};
const pennant=(a,c=red)=>{
  a.p('M-16 -27Q-1 -32 21 -16L-16 0Z',c,1.3).at(-4,-16,.26,0,b=>star(b,cream));
  a.r(-20,-28,5,57,oak,1.2).o(-17,-29,4,brass,1.1);
};
const plume=(a,c=green)=>{
  a.p('M-3 19Q-18 2 -10 -19Q-4 -27 1 -31Q21 -16 12 -5L6 -1L11 -1L8 8Z',c,1.25)
    .p('M-11 -15L7 -21L12 -12L-11 -7Z',cream,.7).p('M-4 28L2 -22',null,1.5,ink);
};
const rod=(a,c=oak)=>a.r(-4,-28,8,56,c,1.2,null,3).r(-1,-21,2,37,cream,0);
const axe=a=>{rod(a);a.p('M-11 -24Q4 -19 19 -25Q24 -16 19 -5Q4 -14 -11 -9Z',steel,1.2).p('M15 -23Q20 -15 15 -7',null,1,cream);};
const tree=a=>a.r(-3,2,6,27,oak).p('M0 -30L-13 -10H-7L-18 3H-10L-22 18H22L10 3H18L7 -10H13Z',green,1.2).p('M0 -21L-5 -12M-3 -3L-9 3M-6 9L-13 15',null,1,sky);
const post=a=>a.p('M-7 24V-19L0 -29L7 -19V24Z',oak,1.25).p('M-3 -13V13',null,1,brass);
const eyed=(a,c=sky)=>a.p('M-32 0Q0 -32 32 0Q0 32 -32 0Z',cream,1.3).o(0,0,13,c,1.1).o(0,0,7,ink,0).o(4,-3,2.6,cream,0);
const drop=(a,c=sky)=>a.p('M0 -30Q-35 2 -19 19Q0 39 19 19Q35 2 0 -30Z',c,1.6).arc(0,5,16,100,176,1.8,cream);
const bottle=(a,c=green)=>{
  a.r(-6,-32,12,8,oak).p('M-8 -25H8V-14L16 -5V25Q16 29 9 29H-9Q-16 29 -16 25V-5L-8 -14Z',c,1.35)
    .r(-10,-27,20,6,brass,.9).r(-16,0,32,20,cream,.9).p('M-9 -6L-4 -12',null,1,cream);
};
const bar=(a,c=oak)=>a.r(-30,-6,60,12,c,1.2,null,2).o(-25,0,1.8,steel,.6).o(25,0,1.8,steel,.6);
const rope=a=>a.p('M-30 -21L-21 -27L24 -22L30 -11L24 16L6 29L-16 23L-27 9Z',red,1.5)
  .p('M-22 -14L-7 10L17 1M-25 -6L-10 17L13 9',null,.85,cream).at(7,-11,.7,0,gleam);
const mask=a=>{
  a.p('M-32 -14Q0 -6 32 -14L23 8Q8 15 0 8Q-8 15 -23 8Z',navy,1.3);
  twice(a,b=>b.e(14,0,9,4,cream,.8,ink,-12));
};
const spark=a=>a.p('M-4 0L0 -13L5 -5L15 -11L9 1L18 10L0 6L-10 13L-9 4L-17 -2Z',brass,1);
const shoe=a=>{
  a.p('M-21 -26H-10Q-27 15 0 17Q27 15 10 -26H21Q45 29 0 29Q-45 29 -21 -26Z',brass,1.5);
  twice(a,b=>b.o(19,-13,2,ink,0).o(21,1,2,ink,0).o(16,15,2,ink,0));
};
const pistons=a=>a.r(-7,-26,14,52,red,1,null,3).r(-4,-21,3,42,rust,0);
const tin=a=>a.r(-22,-13,44,32,green,1.4,null,8).r(-26,-17,52,8,steel,1.15,null,3).arc(0,-2,24,0,180,1.15,ink);
const bust=a=>a.p('M-7 14Q-29 6 -18 -12Q0 -29 18 -12Q29 6 7 14L6 25H-6Z',cream,1.2)
  .o(-9,0,5,ink,0).o(9,0,5,ink,0).p('M0 6L-3 13H3ZM-3 19V23M2 19V23',ink,.85);
const ground=(a,c=green)=>a.p('M-31 22L-34 -3Q0 -16 34 -3L31 22L0 30Z',c,1.2);
const waist=a=>a.p('M-26 -25H26L21 15L0 28L-21 15Z',navy,1.3).p('M-26 -25L-20 -7H20L26 -25Z',green,1.1)
  .o(0,-11,3,brass,.8).p('M-17 -3L-14 10L0 19L14 10L17 -3',null,1,cream);

export const frontier={
  checkers:a=>{
    a.at(0,0,1,12,b=>{b.r(-28,-28,56,56,brass,1.3,null,3);
      for(let i=0;i<4;i++)for(let j=0;j<4;j++)b.r(-24+i*12,-24+j*12,12,12,(i+j)%2?red:ink,0);
      b.o(6,6,5,cream,.7).o(-6,18,5,cream,.7);
    });
  },
  bandana:a=>a.at(0,0,1,-14,rope),
  brush:a=>{
    a.o(0,0,25,brass,1.2);
    for(let i=0;i<8;i++)a.at(0,0,1,i*41,b=>b.p('M-19 -20Q22 -26 19 21M-22 11Q-15 -28 26 -2',null,.9,oak));
    a.p('M-29 29H30M-34 23H-16M24 17H35',null,1,cream);
  },
  cattlepass:a=>{range(a);a.p('M-20 25L9 12L-5 7L8 0',null,2.2,cream);},
  hoe:a=>{shoe(a);a.at(0,-9,.38,0,b=>star(b,red));},
  crown:a=>a.p('M-24 19L-31 -18L-13 -7L0 -27L13 -7L31 -18L24 19Z',brass,1.25)
    .r(-25,12,50,10,red,1.15).p('M0 -12L6 -3L0 6L-6 -3Z',green).o(0,17,3,cream,.5),
  duel:a=>{seal(a,steel,navy);bolt(a);},
  lookout:a=>{a.at(0,0,1,0,eyed);twice(a,b=>b.p('M8 -19L18 -30M17 -13L30 -20',null,1.5,brass));},
  bull:a=>{
    twice(a,b=>b.p('M4 -3Q28 -2 33 -26Q35 -4 20 6L7 9Z',cream,1.4));
    a.p('M0 -18Q18 -16 16 0L9 23L0 30L-9 23L-16 0Q-18 -16 0 -18Z',oak,1.2);
    twice(a,b=>b.p('M3 3L12 -3L9 6Z',ink,.6));
    a.e(0,19,12,8,cream,1).o(-5,19,2,ink,0).o(5,19,2,ink,0);
  },
  twenty:a=>a.at(0,0,1,-8,b=>{boards(b,green);word(b,'20');}),
  acesup:a=>{
    twice(a,b=>b.p('M4 -25H20L12 26H0Z',steel,1.1).o(12,-21,12,ink,1.05,steel).o(12,-21,7,navy,.8,cream));
    a.r(-15,9,30,14,oak,1.1,null,3).o(0,16,3,brass,.8);
  },
  sunrise:a=>{a.at(0,-3,.97,0,b=>sun(b));ground(a);a.p('M-21 7H21M-12 14H8',null,1.2,sky);},
  embers:a=>{
    a.at(0,21,.95,15,b=>bar(b)).at(0,21,.95,-15,b=>bar(b));
    a.p('M-14 12Q-27 0 -15 -18L-11 -9L0 -32L9 -5L16 -13Q27 7 14 12Z',red,1.2)
      .p('M-6 12L-1 -9L8 12Z',brass,.7);
  },
  bullseye:a=>{
    for(let i=0;i<5;i++)a.o(0,0,29-i*6,i%2?cream:red,i?0:1.5);
    a.p('M0 0L27 -29',null,2.2,ink).p('M15 -16L19 -31L29 -35L26 -21Z',green,1);
  },
  dust:a=>{pasture(a);a.p('M-5 32Q27 21 -6 18Q-27 13 2 9M-24 26H-13M10 13H26',null,1.5,cream);},
  cuff:a=>{a.at(0,0,.93,18,b=>{b.r(-22,-26,44,52,navy,1.2).r(-25,1,50,24,cream,1.3,null,2)
    .o(14,13,7,brass,1).o(14,13,3,red,0).p('M-14 -20V-5M-8 -18V-7',null,.85,sky);});},
  bridge:a=>a.p('M-33 17V-9Q0 -27 33 -9V17H22Q0 -15 -22 17Z',oak,1.4)
    .p('M-24 21Q-12 15 0 21T24 21M-18 28Q-6 22 6 28T23 28',null,2,sky),
  openrange:a=>{a.at(-15,0,.96,0,post).at(20,0,.96,0,post).at(-2,-5,.96,-15,b=>bar(b));},
  fort:a=>{
    for(let i=0;i<5;i++)a.at(i*11-22,5,i===0||i===4?1:.8,0,post);
    a.at(0,9,.9,0,b=>bar(b)).at(8,-17,.65,0,b=>pennant(b));
  },
  sawmill:a=>{
    for(let i=0;i<12;i++)a.at(0,0,1,i*30,b=>b.p('M-8 -18L-7 -31L5 -20Z',steel,.95));
    a.o(0,0,21,steel,1).o(0,0,9,brass,1.2).o(0,0,4,ink,0);
  },
  tripod:a=>{
    twice(a,b=>b.at(10,7,1,-24,c=>rod(c)));a.at(0,9,.96,0,b=>rod(b)).r(-20,-25,40,23,navy,1.4,null,4)
      .o(0,-14,13,brass,1).o(0,-14,9,green,.95).o(3,-17,3,cream,0);
  },
  reflection:a=>{a.at(0,-12,.62,0,b=>range(b));a.at(0,14,.62,180,b=>range(b,steel));a.p('M-29 0H29',null,2.2,sky);},
  weathervane:a=>{
    a.at(0,1,1,0,b=>rod(b)).p('M-30 -2L-16 -15V-7H14L27 -16V12L14 4H-16V11Z',brass,1.2)
      .o(0,-25,5,red,1.2).o(0,-1,4,red,1.1);
  },
  rebound:a=>{
    a.p('M-29 -13H11Q27 -12 18 -26M-34 0H21Q40 0 32 -14M-22 14H10Q22 14 14 26',null,4.7,ink)
      .p('M-29 -13H11Q27 -12 18 -26M-34 0H21Q40 0 32 -14M-22 14H10Q22 14 14 26',null,2.6,cream);
  },
  coinpurse:a=>{a.at(-8,7,.84,0,waist).at(13,-11,.63,0,coin);},
  drawbridge:a=>{
    twice(a,b=>b.at(22,2,.8,0,post));
    a.at(0,8,.98,0,b=>bar(b)).at(0,-4,.62,0,coin);
  },
  soup:a=>{tin(a);twice(a,b=>b.p('M8 -17Q15 -22 9 -32',null,1.7,cream));},
  quickchange:a=>{a.at(-7,-6,.88,0,mask).at(7,11,.88,0,mask);},
  whistle:a=>{a.r(-22,-20,11,39,brass,1.2).r(-28,15,58,11,steel,1.2,null,3).r(-25,-26,17,7,ink)
    .p('M-2 -19H17M-6 -10H30M-3 0H19',null,2.3,cream);},
  prairie:a=>{for(let i=-2;i<=2;i++)a.at(i*7,1+Math.abs(i)*4,.9,i*18,b=>plume(b,i%2?green:brass));},
  feather:a=>a.at(0,0,1.1,29,b=>plume(b,green)).at(-20,-20,.8,0,gleam),
  cliff:a=>{
    a.p('M-31 -27H9L-1 -16L-7 -14L-12 28H-31Z',rust,1.2)
      .p('M-24 -20V14M-18 -18V-6',null,1,brass).at(14,12,.73,150,bolt);
  },
  signal:a=>a.at(0,0,1,5,b=>pennant(b)).at(18,-6,.74,-5,b=>pennant(b,green)),
  lastdrop:a=>{drop(a);a.at(22,-19,.86,0,gleam);},
  wink:a=>{a.at(0,0,1,-15,b=>eyed(b,brass));a.at(14,-24,.86,0,gleam);},
  hush:a=>{a.at(0,11,.85,0,coin).at(0,-10,1,0,mask);},
  pan:a=>{a.at(-8,-8,.56,0,coin).at(12,-11,.49,0,coin)
    .p('M-32 -3H32L19 18H-20Z',steel,1.4).r(-34,-7,68,8,navy,1.2,null,3).at(22,-28,.74,0,gleam);},
  forge:a=>a.p('M-33 -13H30Q31 -2 8 3L7 14L21 18V25H-22V18L-10 13V3Q-28 2 -33 -13Z',steel,1.3)
    .r(-16,-17,45,6,navy,1.05).at(-17,-25,.83,0,spark),
  brand:a=>a.at(0,0,.95,25,b=>{b.at(0,5,1,0,c=>rod(c,steel)).o(0,-13,19,ink,1.3).at(0,-13,.66,0,c=>star(c,red));}),
  mountains:a=>{a.at(-12,-15,.64,0,b=>sun(b,red));range(a,navy);},
  blackboard:a=>{boards(a,navy);a.p('M-18 10V-9M-12 10V-9M-6 10V-9M0 10V-9M-21 -8L4 8M10 10V-9M16 10V-9',null,1.6,cream);},
  canteen:a=>a.r(-8,-29,16,13,steel).o(0,3,25,green,1.4).r(-11,-30,22,6,oak,1.05,null,2).at(0,4,.56,0,b=>drop(b)),
  shackles:a=>a.at(0,0,.92,-32,b=>{
    twice(b,c=>c.o(16,0,15,steel,1.3).o(16,0,9,navy,1));
    b.r(-11,-4,22,8,cream,1.1,null,3);
  }),
  boots:a=>a.at(0,0,1,15,b=>{
    b.p('M-21 -26H5V3Q29 7 29 18L25 23H-23Z',oak,1.25).r(-24,-28,31,9,rust,1.1)
      .p('M-22 17H28M-18 -10L1 -6M-18 -5L1 -1M-18 1L1 5',null,1.1,cream);
  }),
  bluff:a=>{seal(a,brass,green);mask(a);},
  awning:a=>{
    a.r(-25,-14,50,37,oak,1.2).r(-19,-4,20,16,navy,.9).r(6,-4,13,27,green,1.1);
    for(let i=0;i<5;i++)a.r(i*12-30,-23,12,23,i%2?cream:red,.85,null,3);
  },
  wrench:a=>a.at(0,0,1,34,b=>{
    b.p('M-8 -7Q-24 -22 -6 -32V-19H6V-32Q24 -22 8 -7L7 23Q0 33 -7 23Z',steel,1.3)
      .o(0,20,3,navy,.95).p('M-3 -8V12',null,.9,cream);
  }),
  talltimber:a=>a.at(-14,6,.78,0,tree).at(15,9,.7,0,tree).at(0,0,1,0,tree),
  satchel:a=>{waist(a);a.p('M-11 -25Q0 -40 11 -25',null,2.8,oak).at(0,4,.35,0,b=>star(b));},
  whiskey:a=>a.at(0,0,1,8,b=>{bottle(b,rust);b.at(0,10,.33,0,bolt);}),
  ribbons:a=>a.p('M-14 -7L-23 31L-10 25L-4 32L1 -9L5 32L14 23L25 29L14 -11Z',navy,1.1)
    .at(0,-11,.83,0,b=>seal(b,brass,green)).at(0,-11,.51,0,b=>star(b,cream)),
  track:a=>{
    for(let i=0;i<6;i++)a.at(0,-24+10*i,.51+i*.1,0,b=>bar(b));
    twice(a,b=>b.p('M15 -32L24 32',null,4.1,ink).p('M15 -32L24 32',null,2.4,steel));
  },
  press:a=>{
    a.r(-26,-22,52,49,oak,1.2,null,2).r(-21,-17,42,37,cream,.95).r(-26,-27,52,10,ink,1.05);
    word(a,'21',1,23,red);a.p('M-14 14H13M-14 -12H14',null,.95,oak);
  },
  tonic:a=>a.at(0,0,1,-9,b=>{bottle(b);b.at(0,8,.45,0,bust);}),
  shortcut:a=>{a.at(0,7,.83,0,post);a.p('M-32 -22H15V-30L33 -13L15 3V-4H-32Z',brass,1.15).p('M-23 -13H17',null,1.3,oak);},
  carpenter:a=>a.at(0,0,1,-32,axe).at(0,0,1,32,axe,true),
  auction:a=>a.at(-1,4,.94,45,b=>{
    b.at(0,3,1,0,c=>rod(c)).r(-20,-26,40,21,oak,1.2,null,4);
    twice(b,c=>c.r(11,-29,10,27,brass,1,null,3));
  }).r(0,22,33,8,oak,1.1,null,2),
  windmill:a=>{
    a.at(0,5,.88,0,post);
    for(let i=0;i<8;i++)a.at(0,-5,1,i*45,b=>b.p('M0 0L-4 -26L10 -24Z',i%2?steel:cream,.84));
    a.o(0,-5,6,red,1);
  },
  lightning:a=>a.at(0,0,1,10,bolt).at(19,8,.63,0,gleam).at(-20,-15,.86,0,gleam),
  revolver:a=>{a.at(0,0,1,0,b=>sun(b));a.p('M0 -12V0L-7 -5',null,2.1,ink);},
  border:a=>{
    twice(a,b=>b.at(16,4,.98,0,post));
    a.at(0,-6,1,-8,b=>bar(b,red)).at(0,8,1,8,b=>bar(b,cream));
  },
  fuse:a=>a.o(-3,6,22,navy,1.4).r(-10,-20,14,9,steel,1.1).p('M-4 -19Q3 -30 14 -20',null,2,ink)
    .at(15,-20,.8,0,spark).arc(-3,6,14,181,239,1.1,cream),
  sundown:a=>{
    a.at(0,-3,.92,0,b=>sun(b,red));ground(a,navy);
    a.p('M-22 5H22M-19 11H19M-12 17H12',null,1.05,brass);
  },
  posterboy:a=>a.at(0,0,1,0,b=>star(b)).at(0,-2,.58,0,mask),
  stage:a=>{
    a.r(-28,-26,56,52,navy,1.2);
    twice(a,b=>b.p('M0 -26Q1 -11 21 4L8 26H28V-26Z',wine,1.1).r(19,1,10,5,brass,.6));
    a.at(0,3,.58,0,b=>star(b));
  },
  forty:a=>{seal(a,brass,navy);word(a,'49',1,24);},
  echo:a=>{
    a.at(-17,0,.51,0,b=>pennant(b,green));
    for(let i=0;i<3;i++)a.arc(-17,0,19+11*i,-46,46,1.8,i%2?navy:cream);
  },
  dynamite:a=>a.at(0,4,.85,-22,b=>{
    for(let i=-1;i<=1;i++)b.at(i*14,0,1,0,pistons);
    b.r(-22,-9,44,15,ink,1).p('M2 -26Q7 -39 20 -32',null,2.1,ink).at(21,-32,.82,0,spark);
    word(b,'TNT',-1,13);
  }),
  totem:a=>{
    a.at(0,4,.9,0,post);
    a.p('M-26 -26H26V0L0 12L-26 0Z',green,1.2).at(0,-8,.53,0,b=>star(b));
    twice(a,b=>b.o(19,-20,2,cream,.6));
  },
  redemption:a=>{a.at(0,0,.92,0,bust);a.e(0,-26,17,5,null,1.6,brass).at(21,-17,.74,0,gleam);},
};
