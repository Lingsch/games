// Artwork for the Farm Stand. Each print lives inside the existing card frame.
// The motifs work at shop size as well as on the smaller inventory shelf.
import { C, rng, shade } from './kit.js';
import { farmBust } from './farm-portraits.js';

const cream='#fff1cc', red='#c53629', gold='#f6b832', dark='#6f3925', leaf='#559338', grass='#a5c84d', blue='#3780a2', steel='#8ea6ab';
const mirror = (a,fn)=>{for(const f of [false,true]) a.at(0,0,1,0,fn,f);};
const star = (a,c=cream)=>a.p('M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z',c,0);
function bramble(a){
  a.l('0,21 0,-24',1.8,dark);
  for(let i=0;i<4;i++) mirror(a,b=>b.at(0,5-8*i,1-i*.06,0,c=>c.s('0,1! 2,-8 12,-14! 10,-4',gold,.7)));
  a.e(0,-31,4,8,cream,.8);
}
function boards(a,c) {
  for(let i=-2;i<=2;i++) {
    a.r(-34,i*11-5.5,68,11,i%2?c:shade(c,.1),.7,null,2);
    a.at(-27,i*11,1,0,b=>b.o(0,0,1.6,dark,0).o(54,0,1.6,dark,0).l('8,1 20,0 38,1',.5,shade(c,-.15)));
  }
}
function can(a,c) {
  a.s('-23,-20! -19,23 0,29 19,23 23,-20!',c,1.2);
  a.p('M9 -18 L19 -17 L16 21 Q11 25 5 24Z','#2a14163b',0);
  a.l('-17,-11 -14,15',2,cream);
  a.e(0,-20,24,7,cream).e(0,-20,20,4,shade(c,-.3),.6);
  a.o(-19,-7,3,steel,.65).o(19,-7,3,steel,.65);
  a.p('M-19 -7 Q-8 24 19 -7',null,2).p('M-19 -7 Q-8 24 19 -7',null,.8,steel);
}
function egg(a){
  a.s('-12,0 -5,-19 4,-21 13,-3 10,10 0,14 -11,9',cream,1);
  a.l('-8,-4 -5,-12',1.7,C.white);
}
function wheel(a) {
  a.o(0,0,12,coal).o(0,0,8.2,gold,.7).o(0,0,3,dark,.6);
  for(let k=0;k<6;k++)a.at(0,0,1,k*60,b=>b.l('0,-8 0,-4',.85));
}
const coal='#353037';
const art={
  rosette(a){
    mirror(a,b=>b.p('M0 -5L10 -6L20 29L9 25L4 33Z',red,1.1));
    for(let i=0;i<14;i++)a.at(0,-9,1,360*i/14,b=>b.e(0,-17,6.4,9,red,1));
    a.o(0,-9,16,gold,1).o(0,-9,12,cream,.8);
    a.at(0,-9,1.1,0,b=>star(b,red));
  },
  quilt(a){
    a.r(-26,-25,52,52,blue,1.3,null,3);
    for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)a.at(x*15,y*15,1,0,b=>{
      b.r(-7.5,-7.5,15,15,cream,.65).p('M-7 0L0 -7L7 0L0 7Z',(x+y)%2?gold:red,.75);
    });
    for(let i=-2;i<3;i++)a.at(i*10,26,1,0,b=>b.l('0,0 0,5',2.5,dark));
  },
  stove(a){
    mirror(a,b=>b.r(13,19,5,10,coal));
    a.r(7,-33,9,25,coal).r(5,-35,13,5,steel);
    a.r(-24,-15,48,37,coal,1.4,null,4).r(-27,-19,54,6,steel,1.2,null,2);
    a.r(-16,-9,32,24,steel,1,null,3).r(-13,-7,26,20,red,1,null,2);
    a.p('M-9 12Q-13 4 -7 -2L-4 4L2 -6L6 4L10 0L11 12Z',gold,0);
    a.l('0,-7 0,12',2.1).o(20,3,2.1,gold,.6);
  },
  whistle(a){
    a.p('M-19 9Q-48 -17 -10 -28Q27 -32 9 -4',null,3,red);
    a.o(-13,5,16,gold,1.2).r(-4,-11,31,16,gold,1.2,null,3);
    a.r(23,-12,6,18,steel,1,null,1).o(-13,5,10,'#b66a31',.9);
    a.r(-1,-10,10,5,coal,.6).arc(-13,5,13,160,263,2,cream);
    mirror(a,b=>b.l('20,11 26,21',2.2,dark));
  },
  spurs(a){
    a.p('M-8 -28C-47 -6 -27 23 7 1L21 11L17 17L5 13C-24 37 -58 -3 -8 -28Z',steel,1.3);
    a.p('M-22 -10Q-38 13 -12 11',null,2,cream);
    a.o(-9,-26,4,gold);
    a.at(18,14,1,12,b=>{
      for(let i=0;i<8;i++)b.at(0,0,1,45*i,c=>c.p('M-5 0L0 -16L5 0Z',gold,.8));
      b.o(0,0,8,gold,.8).o(0,0,4,steel,1);
    });
  },
  yoke(a) {
    mirror(a,b=>{
      b.p('M6 -22V7C6 31 29 31 29 7V-22',null,6);
      b.p('M6 -22V7C6 31 29 31 29 7V-22',null,3.5,gold);
      b.r(3,-23,6,9,steel,1,null,2).r(26,-23,6,9,steel,1,null,2);
    });
    a.p('M-34 -15H34V-3Q18 -10 8 0H-8Q-18 -10 -34 -3Z',C.woman,1.4);
    a.l('-28,-11 9,-11 19,-9',1,cream).r(-5,-17,10,19,dark,1,null,2);
    a.o(0,7,7.5,steel,1).o(0,7,4,cream,.8);
    mirror(a,b=>b.o(27,-10,1.7,coal,.75));
  },
  fork(a) {
    a.at(0,0,1,32,b=>{
      b.r(-3,-8,6,45,C.woman,1.25,null,2).l('-1,2 -1,29',1,cream);
      b.r(-4,-8,8,11,steel,1,null,1);
      for (const x of [-13,0,13]) {
        b.p('M0 -5Q'+x+' -7 '+x+' -17V-33',null,4);
        b.p('M0 -5Q'+x+' -7 '+x+' -17V-33',null,2,steel);
        b.at(x,-32,1,0,c=>c.p('M-1.8 0L0 -7L1.8 0Z',steel,.7));
      }
    });
    a.at(14,-18,1,32,b=>{
      b.r(-17,-4,34,12,gold,.85,null,2).l('-14,-1 13,-1',1,cream);
      for(const x of [-10,10])b.at(x,0,1,0,d=>d.l('0,-4 0,8',1.3,dark));
    });
  },
  hay(a) {
    a.s('-32,-19! 18,-23! 33,-14! 33,18! -17,24! -32,15!',gold,1.25);
    a.p('M-32 -19L-17 -10L33 -14L18 -23Z',cream,.9);
    a.p('M-32 -19L-17 -10V24L-32 15Z','#dc8122',.9);
    for(let i=-2;i<=2;i++) a.at(0,5+i*5,1,0,b=>b.l('-29,-6 -19,0',1,C.golddk).l('-13,0 3,-2 13,-1 29,-4',.9,i%2?C.ochre:cream));
    for(const x of [-6,21]) a.at(x,0,1,0,b=>b.p('M-14 -20L1 -12V22',null,2.8).p('M-14 -20L1 -12V22',null,1.1,dark));
  },
  clover(a) {
    a.l('0,-1 5,17 20,31',4.7).l('0,-1 5,17 20,31',2.3,leaf);
    for(let k=0;k<4;k++)a.at(-2,-4,1,k*90+18,b=>b.s('0,0! -15,-19 -10,-28 0,-24! 11,-28 15,-19',k%2?leaf:'#4bac68',1.2).l('-7,-14 0,-10! 7,-14',1.25,grass));
    a.o(-2,-4,4,gold);
  },
  shovel(a) {
    a.at(0,0,1,33,b=>{
      b.r(-3,-25,6,47,C.woman);
      b.s('-12,-37! 12,-37! 8,-25 0,-21 -8,-25',red).r(-7,-34,14,6,cream,.8,null,2);
      b.s('-16,10! -5,10! -4,4! 4,4! 5,10! 16,10! 14,26 0,38! -14,26',steel,1.15);
      b.p('M-10 14L0 10V32L-8 24Z',cream,0).l('0,9 0,26',.9);
    });
  },
  corn(a) {
    a.at(0,0,1,19,b=>{
      b.e(0,-5,17,31,gold);
      for(let i=-3;i<=3;i++){
        const n=Math.abs(i)>2?1:2;
        for(let k=-n;k<=n;k++)b.r(6*k-3,-8+i*7,6,7,(k+i)%3 ? '#ffce36' : '#fee987',.55,null,2);
      }
      b.s('-3,28 0,4 27,-23! 20,8 11,27',grass).s('2,33 -16,22 -26,-15! -6,2 7,24',leaf);
      b.l('-19,-4 -8,12 0,25',1.1,grass).l('17,-6 6,15',.85,leaf);
    });
  },
  apple(a){
    a.s('0,-17 -14,-21 -25,-10 -21,12 -11,26 1,24 13,26 25,9 25,-13 14,-22',red,1.3);
    a.l('-16,6 -18,-4 -12,-12',2.7,'#ffc583').l('0,-13 0,-23 -7,-33',3).l('0,-13 0,-23 -7,-33',1.3,dark);
    a.s('0,-23! 12,-36 26,-33! 14,-23',leaf).l('0,-23 18,-31',.8,grass);
  },
  milk(a){
    a.s('-15,-31! 15,-31! 15,-19 24,-8 24,25 15,30 -15,30 -24,25 -24,-8 -15,-19',steel,1.25);
    a.r(-19,-34,38,7,cream,1,null,3).r(-24,-8,48,29,cream);
    a.l('-11,-23 -17,-13',1.7,cream).l('-15,25 14,25',1.35,cream);
    a.s('0,-4! 7,9 0,16 -7,9',blue);
    mirror(a,b=>b.p('M20 -13C34 -16 34 -1 24 5',null,2.5).p('M20 -13C34 -16 34 -1 24 5',null,1,cream));
  },
  bell(a) {
    a.o(0,-27,8,gold,1.2).o(0,-27,3,dark,.9);
    a.s('-27,20 -20,2 -16,-16 0,-23 16,-16 20,2 27,20',gold,1.3);
    a.l('-22,10 0,6 22,10',1.3,dark).l('-13,1 -11,-10 -5,-16',2,cream);
    a.e(0,20,27,7,cream).e(0,20,22,4,dark,.75).o(0,24,7,gold);
    mirror(a,b=>b.l('27,0 36,-5',1.7).l('24,-8 30,-15',1.55));
  },
  lantern(a) {
    a.arc(0,-24,12,158,382,2.4);
    a.r(-17,-17,34,42,'#ffca54',1.2,null,8);
    mirror(a,b=>b.s('11,-19 19,-17 24,13 19,23 13,21 16,9',red));
    a.s('0,-14! 10,2 9,15 0,19 -8,16 -9,6 -4,1!', '#fff4c6',.7,C.carnelian);
    a.s('-22,-16 -15,-22 -10,-28 10,-28 15,-22 22,-16',red,1.15).r(-23,21,46,9,red,1,null,3);
    a.l('-18,24 14,24',1,C.rose);
  },
  barn(a){
    a.r(-28,-10,56,38,red,1.2);
    for(let i=-3;i<=3;i++) a.at(i*8,0,1,0,b=>b.l('0,-9 0,26',.7,C.brick));
    a.p('M-28 -10L-20 -23L0 -32L20 -23L28 -10Z',red,.6);
    a.p('M-33 -8L-22 -25L0 -35L22 -25L33 -8',null,4).p('M-33 -8L-22 -25L0 -35L22 -25L33 -8',null,2,cream);
    a.r(-5,-24,10,9,coal,.8,cream).r(-14,-3,28,31,C.brick,1.5,cream);
    a.p('M-13 -2L13 27M13 -2L-13 27',null,1.9,cream);
    a.l('-31,29 30,29',1.9);
  },
  windmill(a){
    a.p('M-6 -11L-19 35H19L6 -11Z',cream,1.1).r(-5,21,10,14,dark).r(-3,8,6,7,blue);
    a.s('-12,-10! 0,-26! 12,-10!',red);
    for(let i=0;i<4;i++) a.at(0,-9,1,i*90+45,b=>{
      b.l('0,0 0,-34',1.9);
      b.r(0,-34,10,23,gold,.9);
      b.p('M0 -28H10M0 -22H10M0 -16H10',null,.65);
    });
    a.o(0,-9,6,red).o(0,-9,2.5,cream,.6);
  },
  wheat(a){ for(const x of [-1,1,0])a.at(0,9,1,x*33,bramble); a.r(-10,10,20,7,red,1,null,2);},
  boot(a){
    a.at(-4,1,1,12,b=>{
      b.s('-19,-30! 8,-30! 5,0 26,11 26,22 -19,22!',leaf,1.25);
      b.r(-22,-33,33,9,gold,1,null,2).r(-21,20,50,7,dark,1,null,2);
      b.l('-12,-18 -12,-2',1.8,grass);
      for(let i=0;i<5;i++) b.r(i*10-20,27,7,3,coal,.6);
    });
  },
  spider(a){
    for(let i=0;i<7;i++)a.at(0,0,1,i*360/7,b=>b.l('0,0 0,-43',.65,cream).p('M0 -29 Q8 -17 23 -18 M0 -39 Q13 -24 31 -24',null,.7,cream));
    mirror(a,b=>{
      for (let i=0;i<4;i++) b.at(0,0,1,33*i-50,c=>c.l('8,0 22,-7! 30,1',2.1));
    });
    a.e(0,-5,14,17,coal).o(0,10,11,coal);
    a.p('M-7 -13 H7 L-6 2 H6Z',red,0);
    mirror(a,b=>b.o(4,9,3.2,cream,0).o(4,10,1.7,coal,0));
  },
  ribbon(a) {
    mirror(a,b=>b.p('M0 0L16 4L25 34L14 29L8 36Z',red));
    for(let i=0;i<12;i++)a.at(0,-7,1,i*30,b=>b.r(-6,-27,12,16,blue,.8,null,3));
    a.o(0,-7,20,gold).o(0,-7,15,cream,.65);
    a.p('M-7 -12L0 -18H4V0H9V5H-8V0H-3V-10L-7 -7Z',red,.6);
  },
  coin(a){
    a.o(0,0,27,C.golddk,1.3).o(-1,-3,26,'#ffce50',.85).o(-1,-3,21,gold,.65,dark);
    a.at(-1,0,.59,0,bramble);a.arc(-1,-3,23,195,251,1.45,cream);
  },
  lock(a){
    a.p('M-14 -2 V-16A14 14 0 0 1 14 -16V-2',null,6.4).p('M-14 -2 V-16A14 14 0 0 1 14 -16V-2',null,4.2,steel);
    a.r(-24,-8,48,38,gold,1.3,null,5).r(-19,-4,38,29,C.ochre,.6,null,4);
    a.o(0,7,6,coal).p('M-2 10 L-5 21 H5 L2 10',coal,.8);
  },
  shoe(a){
    a.p('M-23 -28 C-52 46 52 46 23 -28 L10 -24 C35 23 -35 23 -10 -24Z',steel,1.3);
    mirror(a,b=>{
      b.r(9,-28,17,6,cream,.9,null,1.5);
      for(const [x,y] of [[20,-14],[22,-3],[21,8],[14,18],[5,22]]) b.o(x,y,1.5,coal,0);
    });
  },
  bucket(a){can(a,steel);},
  paint(a){can(a,red);a.s('-18,-20 16,-20 13,-15 9,-16 6,-4 2,-16 -4,-15 -10,-9 -12,-17',red,.6);},
  worm(a){can(a,blue);a.p('M0 -19 C-4 -38 15 -20 13 -37',null,5.3).p('M0 -19 C-4 -38 15 -20 13 -37',null,3.5,C.rose).o(13,-37,4,C.rose,.6).o(15,-38,1,C.ink,0);},
  eggs(a){
    a.e(0,5,33,23,steel,1.2).e(0,0,33,23,cream,.95);
    a.s('-25,2 -19,-11 -4,-10 13,-15 26,-3 18,10 8,12 -10,15',C.white,.65,C.stone);
    mirror(a,b=>b.o(10,0,8,gold,.7).o(8,-3,2,cream,0));
  },
  fence(a){
    mirror(a,b=>b.p('M15 32V-24L22 -32L29 -24V32Z',cream));
    for(const y of [-10,10])a.at(0,y,1,0,b=>b.r(-35,-6,70,12,C.woman,.9).o(22,0,2,dark,0).o(-22,0,2,dark,0).l('-12,-1 13,-2',.65,C.pale));
  },
  plank(a){boards(a,C.woman);a.e(0,2,13,8,dark,.7).e(0,2,7,4,coal,.65);},
  wagon(a){
    a.at(0,-14,.76,-7,art.hay);
    a.r(-29,-6,58,22,red).l('-27,1 27,1',.65,cream).l('-27,8 27,8',.65,cream);
    mirror(a,b=>{b.r(19,-9,5,25,C.woman,.8); b.at(18,19,1,0,wheel);});
  },
  fish(a){
    a.s('-9,0 -32,-16! -29,0! -32,16!',C.turq);
    a.s('-19,0 3,-15 22,-11 34,0! 19,12 3,15',blue,1.2);
    a.s('-5,-14 6,-23! 12,-14',C.turq).l('11,-11 8,0 13,11',.85);
    a.o(21,-2,5,cream,.7).o(23,-2,2.4,C.ink,0);
    for(let i=0;i<3;i++)a.arc(i*6-11,0,5,-56,56,.9,C.aqua);
    a.o(30,-15,3,C.aqua,.6).o(20,-25,4,C.aqua,.6);
  },
  grain(a) {
    a.s('-9,-20 -17,-34! -4,-32 11,-36! 9,-20 22,2 24,24 -1,29 -25,22 -22,-2',C.sand,1.2);
    a.l('-25,15 -2,19 24,14',2.2,red).l('-11,-20 11,-20',2.7,dark); a.at(0,4,.47,0,bramble);
  },
  crate(a) {
    for (const i of [-1,0,1]) a.at(18*i,-9,.8,i*20,egg);
    a.r(-29,-4,58,30,C.ochre).r(-31,-7,62,7,C.woman).r(-31,22,62,7,C.woman);
    a.l('-25,10 25,10',.8).l('-20,25 21,-2',5.5).l('-20,25 21,-2',3.9,C.woman);
  },
  pants(a) {
    a.p('M-18 -33H-10V-20H10V-33H18V-11L26 -6L21 31H4L0 6L-4 31H-21L-26 -6L-18 -11Z',blue,1.2);
    a.r(-9,-10,18,10,'#2a617e',.65,cream,2).l('-20,21 -5,21',1,cream).l('20,21 5,21',1,cream);
    mirror(a,b=>b.o(14,-15,2.5,gold,.75));
  },
};

// A second set of prints for the supplies and permanent upgrades.
Object.assign(art,{
  egg,
  bolt(a) {
    art.fence(a);
    a.p('M0 -33L-14 4H-2L-8 33L14 -6H4L17 -33Z',gold,1.05);
  },
  ticketTag(a){
    a.at(0,1,1,-18,b=>b.p('M-21 30V-6L-9 -18V-30H9V-18L21 -6V30Z',gold,1.3).o(0,-23,4,coal,.9).p('M-7 -7H9V-3L-2 20H-10L2 -1H-7Z',dark,.7));
  },
  saddle(a){
    a.s('-32,0 -24,-19 -8,-20 9,-12 21,-23! 28,2 14,20 -16,15',dark,1.2);
    a.s('-27,-15 -18,-24 -10,-17 13,-12 24,-23 26,-11 9,-3 -8,-6 -21,-12',C.woman,1.05);
    a.r(-19,-10,6,35,C.ochre,.8).r(-24,17,16,12,steel,.8,null,3).r(-20,20,8,5,dark,0);
    a.l('-6,10 10,14 21,4',.85,cream);
  },
  ice(a){
    a.p('M-32 -2L-6 -25L32 -11V6L6 27L-32 15Z',steel,1.1);
    a.p('M-32 -2L-6 -25L32 -11L6 11Z',C.sky,1.1);
    a.p('M6 11V27M-16 -15L-2 -9L-7 -5L7 0L4 10L-1 16L2 23',null,1,blue);
    a.l('-15,7 -4,10',1.4,cream).l('11,11 27,-2',1,cream);
  },
  stall(a){
    a.r(-25,-8,50,36,cream,1).r(-21,-3,42,17,dark,.8);
    for (const i of [-1,0,1]) a.at(i*13,9,.24,0,i===0 ? art.berries : art.apple);
    a.r(-30,15,60,6,C.woman,.9);
    for (let i=-2;i<=2;i++) a.at(i*12,-17,1,0,b=>b.s('-6,-10! 6,-10! 6,10 0,14 -6,10',i%2?cream:red,.9));
    a.l('-25,28 26,28',1.1);
  },
  loose(a){
    for(const x of [-20,0,20])a.at(x,0,1,x===0?13:0,b=>b.r(-9,-26,18,52,x===0?C.ochre:C.woman,.85,null,1).o(0,-21,1.9,dark,0).o(0,21,1.9,dark,0).l('-4,-12 0,5 -2,16',.65,C.pale));
  },
  gavel(a){
    a.r(-30,16,60,9,C.woman,1,null,3);
    a.at(3,-6,1,-24,b=>b.r(-15,-4,45,8,C.ochre,1,null,2).r(-22,-19,17,37,dark,1,null,2).r(-25,-20,23,7,C.woman,.8,null,2).r(-25,11,23,7,C.woman,.8,null,2).r(-22,-5,17,10,gold,.65));
  },
  nest(a) {
    for (const x of [-1,0,1]) a.at(15*x,-5,.73,x*23,egg);
    a.s('-32,1! 0,7 32,1! 22,20 0,26 -22,20',C.ochre);
    for(let i=-1;i<=1;i++)a.at(0,12+4*i,.93-i*.12,i*15,b=>b.l('-30,0 0,4 30,0',2.1,dark).l('-30,0 0,4 30,0',.85,gold));
  },
  stink(a){
    egg(a);
    a.p('M-11 -4L-4 -8L-3 -2L5 -7L6 -3L12 -5',null,.85);
    for(const x of [-1,0,1])a.at(x*7,-21,.6,0,b=>b.l('0,0 3,-8 -3,-16 2,-24',1.6,leaf));
  },
  silo(a){
    a.p('M-21 29V-14 A21 21 0 0 1 21 -14V29Z',steel,1.15);
    a.p('M-23 -13A23 23 0 0 1 23 -13Z',red,1.1);
    for(let i=0;i<4;i++)a.at(0,-6+i*10,1,0,b=>b.l('-21,0 0,3 21,0',.8));
    a.r(-7,12,14,17,dark,.8).l('-15,-10 -15,24',1.3,cream);
  },
  lavender(a){
    for(const i of [-1,0,1])a.at(0,21,1,25*i,b=>{
      b.l('0,5 0,-49',1.6,leaf);
      for(let k=0;k<5;k++) b.e(k%2?3:-2,-27-k*6,4,6,k%2?C.violet:C.lilac,.65);
    });
    a.r(-9,10,18,7,red,.7,null,2);
  },
  biscuit(a) {
    for(const [x,y] of [[-12,11],[12,14],[0,-7]])a.at(x,y,.86,0,b=>{
      b.r(-21,-5,42,18,C.ochre,.85,null,6);
      b.e(0,-6,21,11,'#ffcf75',.95);
      for(const i of [-1,0,1]) b.o(i*10,i?-8:-3,2,dark,0);
      b.l('-20,2 -3,9 19,3',1.3,cream);
    });
  },
  fire(a){
    a.s('-16,15 -26,0 -19,-23! -12,-8 0,-36! 12,-3 19,-22! 24,5 16,15',red,1.1);
    a.s('-10,11 -12,-3! -5,2 2,-20! 11,3 8,13',gold,.7);
    for(const i of [-1,0,1])a.at(i*16,17,1,i*10,b=>b.s('-10,-4! -2,-11! 10,-4! 7,8! -8,8!',coal,.85).l('-5,-4 1,-6 5,-2',1.1,C.carnelian));
  },
  mirror(a){
    a.r(-4,-29,8,21,steel).r(-32,-18,64,37,coal,1,null,5).r(-27,-14,54,28,C.sky,.75,null,3);
    a.p('M-26 1Q-14 -6 0 4Q14 1 26 -2V13H-26Z',leaf,0);
    a.p('M-8 13 L-14 13 L0 3 L15 13 H7L0 5Z',C.pale,0);
    a.l('-17,-11 -24,-3',1.8,cream).l('-10,-11 -18,-3',.8,cream);
  },
  belt(a){
    a.r(-34,-15,68,16,dark,1,null,2).r(-18,-6,43,27,C.woman,1,null,4);
    a.r(-9,-10,8,29,steel,.85,null,2).r(-17,-23,19,14,coal,.8,null,3);
    a.r(7,-25,5,36,C.sand,.8).r(5,-28,9,14,red,.8,null,2);
    a.r(-18,1,43,23,C.man,1,null,3).l('2,2 2,23',.85,cream);
    a.r(-32,-13,11,12,gold);
  },
  diamond(a){
    a.p('M0 -33L23 0L0 33L-23 0Z',red,1.25).p('M0 -25L16 0L0 25L-16 0Z',gold,.85);
    a.p('M0 -18L11 0L0 18L-11 0Z',red,.7);
  },
  tooth(a){
    a.s('-17,-4 -22,-24 -12,-28 0,-24 14,-28 23,-18 17,2 9,27 0,10 -10,29',gold,1.25);
    a.l('-14,-8 -14,-17 -8,-21',1.7,cream);a.at(22,-16,1,0,star);
  },
  cup(a){
    mirror(a,b=>b.p('M14 -21 C36 -34 33 -4 14 -4',null,4).p('M14 -21 C36 -34 33 -4 14 -4',null,2.3,gold));
    a.s('-18,-27! 18,-27! 16,-4 4,10 11,21! -11,21! -4,10 -16,-4',gold,1.15).r(-19,21,38,9,dark,.85,null,2);
    a.at(0,-12,.8,0,star);
  },
  logs(a){
    mirror(a,b=>b.at(0,0,1,31,c=>c.r(-30,-8,60,16,C.man,1,null,4).e(-26,0,6,8,C.woman,.8).l('-12,-3 18,-4',.7,dark)));
  },
  hat(a){
    a.s('-24,5! -16,-19 -4,-20 6,-16 14,-20 25,9!',C.ochre);
    a.s('-23,0! 0,5 24,0! 25,11! -24,11!',red);
    a.s('-36,1 0,9 36,1 30,13 0,20 -30,13',gold);
    a.l('-28,9 0,15 28,9',.75,cream);
  },
  berries(a){
    a.s('-1,3 -5,-24 19,-36! 19,-16',leaf).l('15,-29 0,-3',1,grass);
    for (const [x,y] of [[-10,-7],[13,2],[-6,13]]) a.at(x,y,1,0,b=>b.o(0,0,15,'#4553aa',1.2).p('M5 -8L9 -1L3 2L0 -3Z','#322952',.6).arc(0,0,11,168,245,1.7,C.sky));
  },
  shears(a){
    mirror(a,b=>b.at(0,0,1,-23,c=>{
      c.s('-2,4! -6,-13 2,-34! 5,-13 3,4!',steel,1.1);
      c.l('0,3 0,16',3.6).l('0,3 0,16',1.8,red);
      c.e(0,22,9,12,red,.95).e(0,22,4.5,7,cream,.8);
    })); a.o(0,0,5.5,gold,.8).l('-2,0 2,0',1);
  },
  pea(a){
    a.at(0,0,1,39,b=>{
      b.s('-4,-33! 15,-9 11,17 -5,37! -15,13 -12,-15',leaf);
      for(const i of [-1,0,1])b.o(0,i*16,9,grass,.7).o(-3,i*16-3,2.5,cream,0);
      b.s('-5,34! 9,8 -4,-31! 12,-17 13,12',leaf,.7);
    });
  },
  honey(a){
    for (const [x,y] of [[-12,-11],[12,-11],[0,10]]) a.at(x,y,1,0,b=>b.p('M0 -14L12 -7V7L0 14L-12 7V-7Z',gold,.85).p('M-8 4 V-4L0 -9',null,1.5,cream));
    a.s('10,15 14,29 8,31 6,21',C.ochre,.8);
  },
  sauce(a){
    a.r(-9,-34,18,9,coal,1,null,2).s('-7,-25! -7,-14 -17,-4 -17,29 17,29 17,-4 7,-14 7,-25!',red,1.2);
    a.r(-17,0,34,24,cream,.7);
    a.s('-10,20! 0,13 3,7 9,8 5,16',red,.7).l('6,8 3,4',1.6,leaf);
  },
  sprout(a){
    a.s('0,-2! -18,-6 -29,-25! -7,-20',leaf).s('0,-2! 10,-24 31,-26! 23,-7',grass);
    a.l('-20,-20 0,-2! 20,-19',.9,cream).l('0,-2 0,21',3).l('0,-2 0,21',1.3,leaf);
    a.s('-33,23! -23,13 -11,14 1,8 19,15 29,23!',dark).o(-10,17,2,C.woman,0).o(13,16,3,C.woman,0);
  },
  dandelion(a){
    a.l('-6,31 0,21 -3,-7',2.6).l('-6,31 0,21 -3,-7',1,leaf);
    for(let i=0;i<12;i++)a.at(-3,-8,1,i*30,b=>b.l('0,0 0,-20',.85).o(0,-23,5,cream,.7));
    a.o(-3,-8,9,gold,.7);
  },
  frost(a){
    for(let i=0;i<6;i++)a.at(0,0,1,i*60,b=>{
      const d='M0 0V-31M-8 -24L0 -16L8 -24';
      b.p(d,null,4.6,blue).p(d,null,2.35,cream);
    });
    a.o(0,0,5.6,C.aqua,.8,blue);
  },
  cherry(a) {
    a.s('1,-21! -13,-16 -27,-28! -12,-31',leaf);
    mirror(a,b=>b.l('15,6 13,-10 0,-25',2.6).l('15,6 13,-10 0,-25',1.1,dark).o(14,12,14,red).arc(14,12,10,184,247,1.55,cream));
  },
  flower(a){
    for(let i=0;i<12;i++)a.at(0,0,1,i*30,b=>b.e(0,-19,6,13,gold,.7));
    a.o(0,0,17,dark);
    for(let i=0;i<8;i++)a.at(0,0,1,i*45,b=>b.o(0,-10,2.3,C.ochre,.5));
  },
  moon(a){
    a.o(0,0,25,'#ffdb89').o(9,-1,6,C.sand,0).o(12,9,3,C.sand,0).o(-5,-12,5,C.sand,0);
    a.at(-18,21,.6,-15,art.wheat);
  },
  stone(a){
    for(const i of [-1,0,1]) for(const j of [-1,0,1])a.r(-28+18*(j+1)+(i?0:6),i*14-7,18,14,(i+j)%2 ? steel : C.stone,.8,null,2);
  },
  book(a) {
    a.r(-23,-26,46,56,dark,1.1,null,4).r(-20,-21,43,48,cream,.7,null,3);
    a.r(-23,-30,46,51,leaf,1,null,3).l('-14,-29 -14,20',.7).r(-8,-22,24,29,cream,.8);
    a.at(4,-4,.34,0,bramble);
  },
  ticket(a,c=gold){
    a.at(0,0,1,-19,b=>{
      b.p('M-30 -17H30V-6Q20 0 30 6V17H-30V6Q-20 0 -30 -6Z',c,1.1);
      b.r(-19,-12,38,24,cream,.85,null,2).l('-12,-9 -12,9',.8).l('12,-9 12,9',.8);
      star(b,red);
    });
  },
  wheel(a){a.at(0,0,2.4,0,wheel);},
  tire(a){a.o(0,0,28,coal); for(let i=0;i<15;i++)a.at(0,0,1,24*i,b=>b.r(-4,-31,8,7,coal,.65)); a.at(0,0,1.56,0,wheel);},
  tractor(a) {
    a.r(-21,-23,22,25,'#8dc1c4',1.15,null,2).r(-25,-28,29,6,red,1,null,2);
    a.r(18,-17,4,18,coal).r(16,-20,8,6,steel).r(-26,-5,57,21,red,1.15,null,4);
    a.r(14,0,11,10,steel,.8,null,2).l('19,1 19,8',.85);
    a.at(-18,13,1.45,0,wheel).at(21,17,.9,0,wheel);
  },
  scales(a) {
    a.l('0,-17 0,25',4.3).l('0,-17 0,25',2.5,gold).r(-19,22,38,7,C.ochre,1,null,2);
    a.l('-23,-18 23,-18',3.6).l('-23,-18 23,-18',1.65,gold).o(0,-18,5,red);
    mirror(a,b=>b.p('M9 7L21 -17L33 7',null,.9).s('8,5! 34,5! 29,13 14,13',gold));
  },
});

const pictures = {
  barnstormer:'barnstormer', blue_ox:'blue_ox', wool_spinner:'wool_spinner', silo_king:'silo_king', molly_mule:'molly_mule',
  rosette:'rosette', quilt:'quilt', whistle:'whistle', spurs:'spurs', hotplate:'stove',
  s_lavender:'lavender', s_feral:'clover', s_auctioneer:'gavel', s_crows:'crow',
  calf_yoke:'yoke', pitchfork:'fork',
  bean_counter:'book', stray_dog:'dog', limestone_block:'hay', heart_scarab:'hen', bright_faience:'diamond', digging_stick:'shovel', lotus_pond:'clover',
  plain_speaker:'wheat', twin_sisters:'eggs', whole_loaf:'pig', watered_beer:'crate', white_linen:'goose', bold_painter:'paint', guard_goose:'userhat',
  baited_hook:'worm', fish_story:'fish', the_weaver:'spider', sealed_ledger:'book', final_breath:'wagon',
  straight_face:'roma', kind_eyes:'merit', nervous_laugh:'hori', loud_mouth:'rooster', quiet_room:'barn', burnt_incense:'lavender',
  infamous:'stink', old_reputation:'kawit', silver_tongue:'fox', clay_seal:'lock', scapegoat:'goat', sworn_witness:'paneb', loose_floor_stone:'loose',
  bribe_purse:'coin', swift_sandals:'boot', loud_relative:'fortytwo', crack_in_the_wall:'plank', careful_count:'senu', truth_feather:'khety',
  mirror_behind_them:'mirror', palm_reader:'sheep', crocodile_tears:'nosey', fine_collector:'egg', night_porter:'huya', borrowed_rings:'ticket',
  honest_merchant:'crate', gold_tooth:'tooth', buried_savings:'nest', forked_tongue:'sauce', temple_oath:'iti', two_faced:'holstein',
  balanced_heart:'scales', first_impression:'nefer', clean_record:'pants', kindling:'logs', cold_hands:'frost', tall_stack:'silo',
  hungry_goat:'sennedjem', light_pack:'saddle', deep_sleeves:'pants', sleight_of_hand:'whiteteeth', card_up_the_sleeve:'flower', extra_finger:'hat',
  thin_excuse:'ice', last_cards:'wheat', overloaded_donkey:'meru', heavy_bag:'grain', doorstop:'lock', sore_loser:'horse', crowd_pleaser:'ribbon',
  street_argument:'sabu', false_friend:'fence', small_talk:'pea', name_dropper:'ram', odd_one_out:'blacksheep', pair_of_oxen:'bull',
  one_voice:'duck', bald_faced:'baki', stammer:'sabu', choir_of_frogs:'frog', old_witness:'doorkeeper', repeated_oath:'windmill',
  salted_wound:'stone', practiced_liar:'pashed', fishing_cat:'tamit', old_magistrate:'dog', temple_dues:'corn', candle_end:'lantern',
  fresh_bread:'biscuit', cheap_perfume:'skunk', throwing_sticks:'shoe', court_gossip:'ribbon', loose_count:'hen', close_enough:'sprout',
  fine_print:'book', scarlet_ink:'ticketTag', reed_case:'belt', short_memory:'bunefer', ox_cart:'wagon', linen_bond:'bolt', milk_jar:'milk',
  oil_wick:'fire', brass_bell:'bell', river_delta:'tiaa', empty_net:'barn', gamblers_teeth:'hori', scroll_rack:'cup',
  mimic_ibis:'kenna', old_echo:'barn', maat:'kawit', set:'henut', anubis:'iti', apep:'swallower', medjed:'cat',
  s_lapis:'berries', s_carnelian:'sauce', s_malachite:'pea', s_alabaster:'egg', s_basalt:'stone', s_gold:'honey', s_iron:'shoe', s_natron:'dandelion',
  s_rising:'sprout', s_sinking:'frost', s_becoming:'apple', s_forgetting:'shears', s_south:'cherry', s_east:'diamond', s_north:'shovel',
  s_west:'clover', s_names:'moon', s_voices:'sprout', s_purse:'coin', s_market:'stall', s_company:'hat', s_again:'eggs', s_shine:'ribbon',
  s_mouth:'hen', s_hearts:'dog', s_away:'shovel',
  c_thin:'mouse', c_jewels:'ribbon', c_twin:'cow', c_oneface:'sheep', c_onesuit:'corn', c_grave:'tractor', c_ennead:'book',
  c_soul:'fox', c_guest:'bell', c_crypt:'egg', c_ink:'shears', c_royal:'wagon',
  loop1:'stall', loop2:'barn', scales1:'ticket', scales2:'book', scarab1:'wheel', scarab2:'tire', case1:'grain', case2:'grain',
  djed1:'bell', djed2:'gavel', knot1:'bucket', knot2:'lock', plume1:'ticket', plume2:'ticket', eye1:'rooster', eye2:'windmill',
  cat1:'tamit', cat2:'bunefer', ear1:'rabbit', ear2:'dog'
};

const inks = ['#b33e2c','#29625d','#336182','#633b71','#d0802a','#697c31','#963852'];
const paper = ['#ffd997','#8cd2bc','#9acedb','#daaecc','#e9c693','#c6d886','#efa78b'];
function gingham(a,ink){
  for(const y of [-58,50]){
    a.r(-46,y,92,13,cream,0);
    for(let k=0;k<2;k++) for(let n=0;n<15;n++) a.r(-46+n*6.5,y+k*6.5,6.6,6.6,(n+k)%2?shade(ink,.49):k===0?ink:cream,0);
    a.l('-46,'+(y===50?50:-45)+' 46,'+(y===50?50:-45),.85);
  }
}
function rays(a,ink) {
  for(let i=0;i<16;i++) a.at(0,0,1,i*22.5,b=>b.p('M0 0L-10 -98H10Z',ink,0));
}
function field(a,tone,night) {
  a.o(-26,-33,14,night ? cream : '#ffe1a0',0);
  a.s('16,-35 26,-40 37,-36 47,-36 58,-28 -1,-28!',night?'#fdf5e740':'#fffbe891',0);
  a.p('M-50 18 Q-2 -2 50 16 V70H-50Z',night?'#413750':'#91ac52',.7);
  a.p('M-50 23 Q15 10 50 28 V70H-50Z',night?'#211c31':'#5f8337',.7);
  for(const y of [32,43]) a.r(-46,y,92,5,tone,.8);
  mirror(a,b=>b.r(30,25,8,35,tone,.85).o(34,34,1.5,dark,0));
}
function label(a,ink,o) {
  const text=o.name?.split(',')[0];
  if(!text)return;
  const c=a.c;
  c.save();
  c.fillStyle=ink;c.fillRect(-46,42,92,22);
  a.l('-46,42 46,42',1).l('-46,44 46,44',.75,gold);
  c.fillStyle=cream;c.font='900 11px Lintel, sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText(text,0,53,81);
  c.restore();
}
// Tractor Cards use the same move IDs as the level rewards in older saves.
// The axle line is shared so the implements and front wheels meet the field.
const tractors = {
  truth:    ['#62aa21','#fbd54c','#73b6d0', 1],
  twin:     ['#b92f25','#f5e9c7','#fbbe75', 0],
  whole:    ['#c44123','#ffde75','#85cdb9', 1],
  half:     ['#e99a1b','#efe8c1','#9daccf', 0],
  white:    ['#3176b9','#f1f2ed','#81b6ce',-1],
  bold:     ['#ec281b','#ffe4ae','#f89a62',-1],
  whopper:  ['#174f65','#ffac27','#e8a073', 0],
  catch:    ['#f5b225','#cf5223','#85b7da',-1],
  bait:     ['#168576','#ffd66a','#efb2a0', 1],
  web:      ['#7c4480','#fff2bc','#77b9c3', 1],
  proof:    ['#3666a6','#f7b34c','#add998', 1],
  cuckoo:   ['#227c81','#f2e5b2','#edc980', 1],
  hayride:  ['#91303c','#f7ba41','#91ccea', 1],
  gatecrash:['#195746','#f8c350','#f4976a', 1],
  lastword: ['#f07d24','#ffe7ae','#25325c', 0],
};
function tire(a,hub) {
  a.o(0,0,14.4,'#403e42',1.2);
  for(let i=0;i<12;i++)a.at(0,0,1,i*30,b=>b.p('M-4 -12L-2 -16H3L5 -12',coal,.85));
  a.o(0,0,11.7,'#26222a',.65).o(0,0,9.6,hub,.95).o(0,0,4.3,shade(hub,-.3),.65);
  a.arc(0,0,7.4,195,295,.9,cream).o(0,0,1.8,steel,.48);
  for(let i=0;i<5;i++)a.at(0,0,1,72*i,b=>b.o(0,-6,1,coal,0));
}
function implement(a,key,body) {
  a.r(-47,8,27,4,coal,.95);
  if(key==='truth') {
    a.l('-46,10 -46,20',2.5);
    a.p('M-55 9Q-44 10 -38 16Q-42 25 -61 24Q-52 19 -55 9Z',steel);
    a.p('M-58 23Q-44 19 -41 15',null,1,cream);
  } else if(key==='whole') {
    a.p('M-62 5H-53V-7Q-33 -13 -34 9V16H-62Z',body);
    a.r(-63,0,17,11,gold,.9,null,2).l('-58,0 -58,11',.9,dark);
    a.at(-46,17,.45,0,wheel);
  } else if(key==='bait') {
    a.p('M-61 -3H-35L-42 10H-55Z',gold).r(-63,-7,28,5,body,.95,null,1);
    for(let i=0;i<3;i++)a.at(-58+i*7,10,1,0,b=>b.l('2,0 -1,10',1.8).o(-1,10,3.3,steel,.7));
  } else if(key==='web') {
    a.l('-54,-8 -40,11',2.1);
    for(let x=-57;x<=-41;x+=5)a.at(x,0,1,0,b=>b.p('M0 2L-2 18Q-3 23 -6 20',null,1.25));
    a.r(-59,0,22,5,gold,.9);
  } else if(key==='cuckoo') {
    a.r(-61,-14,25,24,C.woman,1.2).p('M-64 -13L-49 -26L-33 -13Z',red);
    a.o(-49,-5,5,coal,.8).l('-61,3 -37,3',1,dark);
    for(const x of [-55,-48])a.at(x,4,.29,0,egg);
    a.at(-49,15,.59,0,wheel);
  } else if(key==='hayride') {
    for(const [x,y] of [[-55,-2],[-42,-2],[-49,-12]])a.at(x,y,1,0,b=>{
      b.r(-7,-5,14,10,gold,.75,null,2).l('-4,-2 4,-2',.8,cream);
      for(const x of [-3,3])b.at(x,0,1,0,c=>c.l('0,-5 0,5',.7,dark));
    });
    a.r(-64,3,31,8,body,1,null,2).l('-62,6 -36,6',.9,cream);
    for(const x of [-57,-40])a.at(x,15,.61,0,wheel);
  } else if(key==='gatecrash') {
    a.r(-65,-19,31,25,cream,1.1).l('-63,-17 -36,4',2.4,dark).l('-64,3 -35,-17',2.4,dark);
    for(const x of [-64,-36])a.at(x,0,1,0,b=>b.r(-2,-23,4,32,body,.9));
    a.r(-67,5,34,6,red,.8,null,2).at(-50,15,.66,0,wheel);
  } else if(key==='proof') {
    a.r(-57,0,21,22,steel,1,null,3).r(-56,4,18,4,cream,0);
    a.e(-55,11,7,11,coal,1).e(-55,11,4,7,gold,.8);
    a.l('-55,11 -45,-3 -33,-3 -21,11',1.7);
  }
}
function machine(a,key,body,hub,tool) {
  const night=key==='lastword', big=key==='whopper';
  if(tool===1)implement(a,key,body);
  if(key==='twin')a.at(-25,5,1,0,b=>tire(b,hub));
  if(key==='whole'||key==='web'||night)a.o(-19,-32,3.6,'#ff991e');
  // Glass cab, steering wheel, roof and exhaust.
  a.p('M-26 3L-24 -26H-3L5 1Z',night?'#ffcc61':'#92d6eb',1.4);
  a.p('M-22 -23H-14L-22 -11ZM-12 -23H-8L-19 -6H-22Z','#ffffffa0',0);
  a.l('-8,-25 -5,0',1.2).r(-29,-30,32,6,body,1.2,null,2).l('-25,-28 -2,-28',.75,cream);
  a.l('-4,1 -8,-9',1.6).l('-11,-7 -5,-11',1.5);
  for(const x of big?[9,17]:[13])a.at(x,0,1,0,b=>{
    b.r(-2,-23,4,22,coal).r(-3,-20,6,11,steel,.85,null,1).l('0,-23 3,-25',1.8);
  });
  a.r(-28,2,58,11,coal,1,null,3);
  a.p('M-32 4V-7L-25 -10H-7L1 -9H25Q31 -9 31 0V9H-31Z',body,1.35);
  a.l('2,-6 24,-6',1,hub).r(2,1,12,5,coal,.65,null,1);
  for(const x of [5,8,11])a.l(x+',2 '+x+',5',.6,steel);
  a.r(26,-4,5,12,coal,.85,null,1).o(29,-4,3,'#fff6ae',.85);
  a.p('M-32 -3 Q-13 -23 1 0 L-3 3 Q-14 -14 -30 3Z',body);
  if(key==='half'){
    a.p('M-32 22Q-45 20 -37 8L-23 -3Q-11 -10 -4 1L4 11Q8 22 -4 22Z',coal,1.5);
    for(const x of [-31,-18,-5])a.at(x,13,.51,0,wheel);
    for(let x=-32;x<1;x+=6)a.l(x+',20 '+(x+2)+',22',1.1,steel);
  } else a.at(-16,5,1.02,0,b=>tire(b,hub));
  if(key==='bold'||key==='white'){
    a.l('20,10 43,15',4).l('20,10 43,15',2,steel);
    a.p('M39 -4L52 -4Q45 13 60 21H40Q35 9 39 -4Z',key==='white'?red:body,1.15);
    a.l('41,18 55,18',1.4,cream);
  }
  a.at(21,big?8:11,big ? .87 : .68,0,b=>tire(b,hub));
  if(key==='catch'){
    a.p('M-2 8L18 -16H39L39 -10H20L4 11Z',body).o(2,7,2.2,steel,.8);
    a.l('39,-23 39,-5 58,-5',2.1);
    a.r(40,-23,18,16,gold,1,null,2).l('46,-23 46,-8',.85,dark).l('54,-23 54,-8',.85,dark);
  }
  if(night){
    a.p('M28 -3L70 -21V15Z M3 -26L68 -39V-13Z','#ffec984f',0);
    for(const [x,y] of [[2,-26],[29,-3]])a.o(x,y,4,'#fff5b3',1).at(x,y,.7,0,b=>star(b,C.white));
  }
}
function tractorCard(a,o,key){
  const [body,hub,sky,tool]=tractors[key], night=key==='lastword', snow=key==='white';
  const mirror=['web','twin','proof','bold','half','cuckoo'].includes(key);
  a.r(-50,-65,100,135,sky,0);
  a.at(0,0,1,0,b=>{
    b.o(24,-35,14,night||snow?cream:'#ffe47b',0);
    if(night) {
      b.o(19,-39,12,sky,0);
      for(const [x,y] of [[-30,-38],[-8,-49],[13,-19],[-40,-15],[5,-34]])b.at(x,y,.46,0,t=>star(t));
    } else {
      b.p('M-51 -37Q-43 -46 -34 -43Q-23 -54 -12 -43Q-3 -44 0 -37Z M11 -22Q15 -29 27 -27Q40 -34 50 -23Z','#fff9e4bf',0);
      b.p('M-6 -32Q-2 -33 0 -30Q2 -34 6 -34M4 -42Q7 -43 9 -41Q10 -44 14 -44',null,.85);
    }
    b.p('M-50 6Q-22 -12 4 1Q31 -11 50 -8V32H-50Z',night?'#41457b':snow?'#c8e5ed':'#729345',.75);
    b.p('M-50 8Q-4 -3 50 14V48H-50Z',night?'#282441':snow?'#f6faf6':'#e4ae51',.8);
    for(let i=-3;i<=3;i++)b.p('M0 8L'+(i*23-6)+' 45H'+(i*23+6)+'Z',night?'#613e60':snow?'#abcddc':'#b55b29',0);
    b.e(0,23,41,5,'#31192370',0);
    const scale=tool ? .84 : 1.08;
    b.at(tool*10,22-22*scale,scale,0,t=>machine(t,key,body,hub,tool));
  },mirror);
  label(a,'#1c4050',o);
}

const pairs = new Set(['c_twin','pair_of_oxen','s_voices','case2','s_alabaster','s_company']);
const bosses = new Set(['maat','set','anubis','apep','medjed','barnstormer','blue_ox','wool_spinner','silo_king','molly_mule']);
export function farmGood(a,kind,o) {
  const id=o.id || 'g_'+o.combo, seed=rng(id);
  if(kind==='god')return tractorCard(a,o,o.combo || id.slice(2));
  const index=Math.floor(seed()*inks.length),ink=inks[index], bg=paper[index];
  const motif = pictures[id] || 'flower', draw=art[motif];
  const cursed=kind==='curse', charm=kind==='amulet', fancy=bosses.has(id), upgraded=charm&&id.endsWith('2');
  const cloth=kind==='spell', plain=kind==='joker'&&!fancy, pair=pairs.has(id);
  const night=['night_porter','old_echo','oil_wick','candle_end','s_names'].includes(id);
  const ground = cursed?'#341f3b':fancy?'#285879':charm?upgraded?'#905122':'#226762':night?'#2c325e':bg;
  a.r(-55,-72,110,144,ground,0);
  if ((plain&&!draw) || (night&&!cloth)) field(a,cream,night);
  if (plain&&draw&&!night) {
    if(seed()>.5)rays(a,'#fff4cc4d');
    else for(let i=-3;i<=3;i++)a.r(-55,-66+(i+3)*20,110,10,'#fff4cc42',0);
    a.o(0,-1,39,'#fff3cfac',1,ink);
  }
  if (cloth) {
    a.r(-45,-55,90,110,cream,0);
    for(let k=-6;k<=6;k++)a.r(-46,7*k,92,1,'#e4caa8',0);
    a.o(0,-1,38,bg,.85,ink).o(0,-1,35,night?'#33305d':cream,.6,ink);
  }
  if (cursed || fancy || charm) {
    rays(a,cursed?'#772f47':fancy?'#36789c':'#fff5cb20');
    a.o(0,-1,39,cursed?'#bc5c51':charm?bg:'#f3b644',1.4);
    a.o(0,-1,35,cursed?'#773a4b':charm?cream:'#ffda7d',.8);
    mirror(a,b=>{b.at(32,-42,.68,0,star);b.at(39,-29,.37,0,star);});
  }
  if (cursed) {
    for(const x of [-28,0,28]) a.at(x,-49,1,0,b=>b.p('M-6 -7L6 5M6 -7L-6 5',null,1.8,cream));
  }
  if(draw){
    const p = b=>{
      if(motif==='ticket')art.ticket(b,id==='plume2'?gold:id==='scales1'?leaf:blue);
      else draw(b);
    };
    a.e(0,30,29,5,'#2716202e',0);
    if (pair) mirror(a,b=>b.at(17,-1,motif==='egg' ? 1.32 : .65,12,p));
    else {
      const rot = ['barn','wagon','fence','tractor','scales','windmill'].includes(motif)?0:Math.round(seed()*20-10);
      const size=motif==='egg'?1.73:motif==='stink'?1.25:fancy?1.08:1;
      a.at(0,-1,size,rot,p);
      if(id==='fine_collector') a.at(15,14,.54,0,art.coin);
      if(id==='s_shine' || id==='s_feral') a.at(21,-23,.95,0,b=>star(b,gold));
      if(id==='s_auctioneer') a.at(-16,20,.55,0,art.coin);
      if(id==='s_lavender') a.at(16,-19,.6,0,b=>star(b,blue));
      if(id==='doorstop') a.at(-14,10,.5,-22,art.fence);
    }
  } else {
    const mood = {mouth: id==='straight_face'?'flat':cursed?'grim':seed()<.5?'smile':'flat',
      brow: cursed?1:0, look:seed()*1.1-.4 };
    const bust=b=>farmBust(b,motif,mood);
    if (pair) mirror(a,b=>b.at(19,1,.49,9,bust));
    else a.at(0,fancy?4:5,fancy ? .79 : .86,0,bust,seed()<.5);
  }
  if(plain||cloth)gingham(a,ink);
  if(fancy || upgraded) {
    for(let i=-1;i<=1;i++)a.at(i*12,-48+Math.abs(i)*3,.48,0,b=>star(b,cream));
  }
  if (o.name) label(a,cursed?'#451f32':fancy?'#1f3c60':charm?upgraded?'#80411c':'#1b584f':shade(ink,-.28),o);
}
