// The painted frontier behind the menu and on the card backs.
import { canvas, mural, shade, Brush } from './kit.js';
import { SUIT } from './props.js';
const gold='#e6ad44',dark='#291b18',bone='#ffedbd';
const backs={
  lotus:['High Noon','#872c25','star'],eye:['Red Rock','#af532f','sun'],scarab:['Black Jack','#204843','S'],
  reeds:['High Plains','#406848','sun'],waves:['Ferry','#205d80','wheel'],feathers:['Heartland','#92435a','H'],
  pyramids:['The Mine','#693a2e','D'],sun:['Sundown','#d37a34','sun'],moon:['Night Watch','#424871','star'],
  cobra:['Cactus Jack','#326151','C'],night:['Midnight','#292633','moon'],jackal:['Red Wheel','#803627','wheel'],
  cat:['Prairie Moon','#2f706e','moon'],falcon:['Aces High','#2b2c38','S'],bees:['Honeycomb','#97611d','D'],
  ankh:['High Stakes','#77261f','S'],djed:['Brass Star','#70412c','star'],crocodile:['Moss Creek','#194b37','wheel'],
  ibis:['Fortune','#805581','C'],boat:['River Queen','#255883','H'],flames:['Cinder','#a9411c','moon'],
  lioness:['Pride','#823644','sun'],serpent:['Sidewinder','#48643a','D'],gold:['Gold Rush','#b87716','star']
};
export const backName=id=>backs[id]?.[0];
function star(a,tint=gold){
  a.s(Array.from({length:12},(_,i)=>{const t=(i-3)*Math.PI/6,r=i%2?15:30;return [Math.cos(t)*r,Math.sin(t)*r].join(',')+'!'}).join(' '),tint,1.6,dark);
  for(let i=0;i<6;i++)a.at(0,0,1,60*i,b=>{b.o(0,-29,2.6,tint,1.1,dark);b.l('0,-23 0,-17',1,bone)});
  a.o(0,0,12,'#633421',1.5,dark);a.o(0,0,9.5,tint,1.2,bone);
  a.at(0,.4,.105,0,b=>b.p(SUIT.S,dark,0));
}
function crest(a,symbol,col){
  a.o(0,0,34,dark,1.3,bone);a.o(0,0,31,shade(col,-.28),1,gold);
  if(symbol==='star') return star(a);
  if(SUIT[symbol])a.at(0,0,.32,0,b=>b.p(SUIT[symbol],bone,1));
  if(symbol==='moon'){a.o(0,0,21,gold,1);a.o(8,-5,17,shade(col,-.28),0);a.at(10,-6,.24,0,star);}
  if(symbol==='wheel'||symbol==='sun'){
    for(let i=0;i<12;i++)a.at(0,0,1,i*30,b=>b.l('0,-25 0,-4',2,gold));
    if(symbol==='wheel')a.o(0,0,23,null,4,bone);
    a.o(0,0,symbol==='sun'?15:7,gold,1.3,dark);
  }
}
export function westBack(id){
  const key=id.replace(/^west-/,''), [,col,sym]=backs[key]||backs.lotus;
  const index=Object.keys(backs).indexOf(key);
  return [col, a=>{
    for(let i=-140;i<110;i+=12){
      a.l(i+',0 '+(i+140)+',140',1,shade(col,.17));
      a.l((100-i)+',0 '+(-40-i)+',140',1,shade(col,.17));
    }
    for(let y=0;y<13;y++)for(let i=0;i<8;i++)a.o(12*i,12*y,1.3,shade(col,-.42),0);
    for(let i=0;i<2;i++)a.at(50,i?118:22,1,i*180,b=>{
      b.l('-37,-8 -21,-6 0,6 21,-6 37,-8',1.7,gold);
      b.at(0,-2,.093,0,c=>c.p(SUIT[['S','H','C','D'][index%4]],bone,0));
    });
  },a=>a.at(50,70,1,0,b=>crest(b,sym,col))];
}
export function badgeArt(w,n=1,state=''){
  const c=canvas(w*3,w*3.36),x=c.getContext('2d'),a=new Brush(x);
  c.style.width=w+'px';c.style.height=w*1.12+'px';
  a.at(c.width/2,c.height/2,c.width/68,0,b=>star(b,state==='locked'?'#786555':['#eee4be','#91b979','#c46b3d','#9cbbc7','#b98ec1','#8e9baf',gold,'#b13532'][n-1]));
  return c;
}
export function westHall(w,h,px,small=false) {
  const c=canvas(w*px,h*px),x=c.getContext('2d');x.scale(px,px);
  const y=h*(small?.53:.44),k=Math.min(w/115,h/91);
  const sky=x.createLinearGradient(0,0,0,h);
  for(const [p,col] of [[0,small?'#a33728':'#352132'],[.26,'#b74831'],[.49,'#f2ac56'],[.7,'#7c321f'],[1,'#281615']])sky.addColorStop(p,col);
  x.fillStyle=sky;x.fillRect(0,0,w,h);
  mural(x,w,h,px,'prairie',a=>{
    const U=small?k:Math.min(w,h)/170;
    a.o(.67*w,y-9*U,23*U,'#ffd77d',0);
    for(let i=0;i<6;i++)a.r(w*.35,y+(i*3-7)*U,.65*w,(.7+i*.13)*U,'#f49d50',0);
    for(let i=0;i<2;i++)a.at(i?w:0,y,w/180,0,b=>{
      b.s('0,24! 0,-15! 10,-15! 16,-34! 31,-34! 35,-23! 46,-22! 51,-9! 58,-9! 65,1! 112,9! 125,22!',i?'#a54629':'#873229',0);
    },i===1);
    a.s('0,'+y+'! '+w*.52+','+(y+9*U)+' '+w+','+(y-2*U)+'! '+w+','+h+'! 0,'+h+'!','#5c2924',0);
    for(const f of [0,1])a.at(f?w*.93:w*.06,y+10*U,f?.87*U:1.13*U,0,b=>{
      b.s('-2,2! -2,-14 -9,-15 -10,-26 -6,-26 -6,-19 -2,-19 -2,-36 3,-36 3,-21 7,-21 7,-30 11,-30 11,-17 3,-17 3,2!','#382025',0);
    },!!f);
    if(small) {
      for(let i=0;i<2;i++)a.at(w/2+(i?11:-11)*k,y-8*k,.7*k,i?16:-17,b=>{
        b.r(-26,-34,52,68,bone,2.7,dark,4);
        b.at(0,1,.22,0,d=>d.p(SUIT[i?'H':'S'],i?'#a82d22':dark,0));
        b.c.fillStyle=i?'#a82d22':dark;b.c.font='900 16px Lintel';b.c.fillText(i?'K':'A',-22,-16);
      });
      a.at(w/2,y+4*k,.57*k,8,star);
    }else{
      for(const f of [0,1])a.at(f?w:0,0,1,0,b=>{
        const m=Math.min(w*.07,h*.075);
        b.r(0,0,m,h,'#331d1c',2);b.r(m*.12,0,m*.37,h,'#562c20',2);b.r(m*.55,0,m*.06,h,'#854428',0);
        for(let i=0;i<6;i++)b.o(.33*m,(i+.4)*h/6,m*.08,'#c7823c',1);
      },!!f);
      for(let i=0;i<10;i++)a.r(0,h*(.68+i*.034),w,h*.034,i%2?'#43221c':'#39201a',1,'#2a1817');
      a.e(w*.5,h*1.08,w*.85,h*.36,'#193f38',8,'#723f29');a.e(w*.5,h*1.08,w*.85-8,h*.36-7,null,2,gold);
    }
  },{wear:.38,grain:.38});
  return c;
}
