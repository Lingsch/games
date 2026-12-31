import {start,step,choose} from '../game/run.js';
for(const seed of [41,29,371])for(const kind of ['mags','bruno'])for(let f=0;f<3;f++){
 const r=start(kind,seed,'brawl');
 for(let i=0;i<21600;i++){
   const t=r.time;
   step(r,f===0?{}:{x:Math.cos(t*.75),z:-Math.sin(t*.75),jump:f===2&&i%100===40,slide:f===2&&(i%100===72||i%100===28)});
   choose(r,0);
   if(r.phase!=='live')break;
 }
 console.log(seed,kind,['idle','run','slam'][f],r.phase,Math.floor(r.time),r.kills,'KOs',r.level,'levels',r.hp,'HP',r.boss?.hp?.toFixed(0)??'-','boss HP',JSON.stringify(r.perks));
}
