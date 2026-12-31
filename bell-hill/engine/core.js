// Simulation time never depends on display refresh rate.
export const STEP=1/60;
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const mix=(a,b,u)=>a+(b-a)*u;
export function rng(seed){
  let state=seed>>>0;
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
}
export function clock(step,frame){
  let acc=0;
  return dt=>{
    acc+=clamp(dt,0,0.18);
    while(acc+1e-10>=STEP){step(STEP);acc-=STEP}
    frame(clamp(acc/STEP,0,1),dt);
  };
}
// Reuse spatial buckets. The grid indexes previous positions for a single tick.
export class Grid{
  constructor(cell=2){this.cell=cell;this.cells=new Map()}
  key(x,z){return x*65536+z}
  build(items){
    for(const b of this.cells.values())b.length=0;
    for(const e of items){
      const k=this.key(Math.floor(e.x/this.cell),Math.floor(e.z/this.cell));
      if(!this.cells.has(k))this.cells.set(k,[]);
      this.cells.get(k).push(e);
    }
  }
  visit(x,z,r,fn){
    const c=this.cell,ex=Math.floor((x+r)/c),ez=Math.floor((z+r)/c);
    for(let i=Math.floor((x-r)/c);i<=ex;i++)for(let j=Math.floor((z-r)/c);j<=ez;j++){
      const a=this.cells.get(this.key(i,j));if(a)for(const e of a)fn(e);
    }
  }
}
export function previous(e){e.px=e.x;e.py=e.y;e.pz=e.z;return e}
export function record(){
  const key='bellhill.brawl.v1';
  let data={mags:0,bruno:0,sound:true};
  try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
  return {data,save(next){Object.assign(data,next);try{localStorage.setItem(key,JSON.stringify(data))}catch{}}};
}
