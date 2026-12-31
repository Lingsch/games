import {start,step,choose} from '../game/run.js';
for(const seed of [41,29,371])for(const kind of ['mags','bruno'])for(let f=0;f<3;f++){
let r=start(kind,seed);for(let i=0;i<5500;i++){const t=r.time;step(r,f===0?{}:{x:Math.cos(t*.75),z:-Math.sin(t*.75),jump:f===2&&i%100===40,slide:f===2&&(i%100===72||i%100===28)});choose(r,0);if(r.phase!=='live')break;}
console.log(seed,kind,['idle','run','attack'][f],r.phase,r.level,r.hp,r.kills,r.pins,r.slams,Math.floor(r.time))}
