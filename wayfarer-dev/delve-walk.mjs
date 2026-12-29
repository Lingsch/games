// Harness only. Rasterise the actual cell, including props which aren't in the
// map letters. Keep an extra border so the search can never wrap around a row.
const cache = new WeakMap();
const {floor, ceil, round, abs, max, min, sqrt, hypot} = Math;

function field(c, scale) {
  const {cols, rows, px, pz, at} = c.grid, dv = c.dv || {};
  const solids = c.col.all, holes = (dv.crumble || []).map(t => +!!t.gone).join('');
  const fields = cache.get(c) || [], old = fields[scale];
  if (old && old.scale === scale && old.rev === dv.revision && old.holes === holes &&
      old.state.length === solids.length &&
      old.state.every(([x,z,off,yaw], k) => solids[k].x === x && solids[k].z === z && !!solids[k].off === off && solids[k].yaw === yaw)) return old;
  const unit = 4 * scale, w = cols * unit + 1, h = rows * unit + 1;
  const x0 = px(0)-2, z0 = pz(0)-2;
  const index = (x,z) => round((z-z0)*scale)*w + round((x-x0)*scale);
  const point = k => ({x:x0 + k%w/scale, z:z0 + floor(k/w)/scale});
  const clear = new Float32Array(w*h), risk = new Float32Array(w*h);
  // A closed portcullis is only .8 m thick, not the width of its map square.
  for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) if (at(i,j) !== '#') {
    let k = j*unit*w + i*unit;
    for (let b=0;b<unit;b++,k+=w) clear.fill(2,k,k+unit);
  }
  function stamp(t, rx, rz, apply) {
    const a=max(0,ceil((t.x-rx-x0)*scale)), b=min(w-1,floor((t.x+rx-x0)*scale));
    const u=max(0,ceil((t.z-rz-z0)*scale)), v=min(h-1,floor((t.z+rz-z0)*scale));
    for (let j=u;j<=v;j++) for (let i=a;i<=b;i++) {
      const k=j*w+i;
      if (clear[k]>0) apply(k,x0+i/scale-t.x,z0+j/scale-t.z);
    }
  }
  for (const t of solids) {
    if (t.off || t.top < .25) continue;
    const box=t.hw !== undefined, co=t.c ?? Math.cos(t.yaw||0), si=t.s ?? Math.sin(t.yaw||0);
    const reach=(t.R ?? (box ? hypot(t.hw,t.hd) : t.r))+1.5;
    stamp(t,reach,reach,(k,x,z)=>{
      const a=box ? max(0,abs(x*co-z*si)-t.hw) : x;
      const b=box ? max(0,abs(x*si+z*co)-t.hd) : z;
      clear[k]=min(clear[k],sqrt(a*a+b*b)-(box ? 0 : t.r));
    });
  }
  function danger(t, x, z, cost) {
    stamp(t,x,z,k=>{ risk[k]=max(risk[k],cost); if (cost===Infinity) clear[k]=0; });
  }
  for(const t of dv.spikes||[]) danger(t,2.12,2.12,9);
  for(const t of dv.darts||[]) danger(t,1.47,1.47,7);
  for(const t of dv.blades||[]) danger(t,t.hz?3.1:1.42,t.hz?1.42:3.1,8);
  for(const t of dv.crumble||[]) danger(t,2.1,2.1,t.gone?Infinity:12);
  const out={scale,rev:dv.revision,holes,state:solids.map(t=>[t.x,t.z,!!t.off,t.yaw]),w,index,point,clear,risk};
  fields[scale]=out; cache.set(c,fields);
  return out;
}

function search(c,p,o,range,scale) {
  const {w,index,point,clear,risk}=field(c,scale), radius=p.r || .36;
  const n=clear.length, start=index(p.x,p.z), goal=index(o.x,o.z);
  const prev=new Int32Array(n).fill(-1), dist=new Float64Array(n).fill(Infinity), closed=new Uint8Array(n);
  const heap=[];
  const h=k=>hypot(k%w-goal%w,floor(k/w)-floor(goal/w));
  const push=k=>{
    const f=dist[k]+h(k)*1.06;
    let j=heap.length;
    while(j>0) {const a=(j-1)>>1; if(heap[a].f<=f) break; heap[j]=heap[a];j=a;}
    heap[j]={k,f};
  };
  const pop=()=>{
    const first=heap[0], end=heap.pop();
    if (heap.length) {
      let j=0;
      for (;;) {
        let b=2*j+1;
        if (b>=heap.length) break;
        if (b+1<heap.length && heap[b+1].f<heap[b].f) b++;
        if (heap[b].f>=end.f) break;
        heap[j]=heap[b]; j=b;
      }
      heap[j]=end;
    }
    return first.k;
  };
  // Use a small reserve for steering error. Short tests at the beginning
  // can also escape a resting position tangent to a wall.
  function line(a,b,margin,maxRisk=0) {
    const dx=b.x-a.x,dz=b.z-a.z, steps=max(1,ceil(hypot(dx,dz)*5));
    const probe={};
    for (let i=1;i<=steps;i++) {
      probe.x=a.x+dx*i/steps; probe.z=a.z+dz*i/steps;
      const k=index(probe.x,probe.z);
      if (risk[k]===Infinity || risk[k]>maxRisk) return false;
      const r=radius+min(margin,i*.06);
      if(clear[k] < r+.71/scale && c.col.resolve(probe,r,0)) return false;
      if(clear[k]===0 && risk[k]===0 && !c.dv?.floor?.(a.x+dx*i/steps,a.z+dz*i/steps)) return false;
    }
    return true;
  }
  const offsets=[-1,1,-w,w,-w-1,-w+1,w-1,w+1];
  dist[start]=0;push(start);
  let last=-1, finish;
  while(heap.length) {
    const k=pop();
    if(closed[k]) continue;
    closed[k]=1;
    if (h(k)<=range*scale+1 && clear[k]>radius) {
      const a=point(k), d=hypot(a.x-o.x,a.z-o.z);
      if(d<=range && (!c.col.blocked || !c.col.blocked(a.x,a.z,o.x,o.z))) {last=k;break;}
      // Precision stops (e.g. lining up with a push block) need not be
      // multiples of a lattice step. Sweep the remaining fraction as well.
      if (range < .71/scale && d<=.78/scale && line(k===start?p:a,o,0,risk[k])) {
        last=k; finish={x:o.x,z:o.z}; break;
      }
    }
    for(let j=0;j<8;j++) {
      const d=offsets[j], b=k+d;
      if(closed[b] || !(clear[b]>radius+.005)) continue;
      if(j>=4 && (clear[k+Math.sign(d)*w]<=radius || clear[b-Math.sign(d)*w]<=radius)) continue;
      const cost=dist[k]+(j<4?1:Math.SQRT2)*(1+risk[b]+3*max(0,.92-clear[b])**2);
      if(cost>=dist[b]) continue;
      if((k===start || min(clear[k],clear[b])<radius+.73/scale) &&
         !line(k===start?p:point(k),point(b),0,Infinity)) continue;
      prev[b]=k;dist[b]=cost;push(b);
    }
  }
  if(last<0) return null;
  const chain=[];
  for(let k=last;k!==start;k=prev[k]) chain.push(point(k));
  chain.reverse();
  if(finish) chain.push(finish);
  if(!chain.length) return [point(start)];
  // Pull the path taut only across clear, hazard-free ground. Keep a cushion
  // where there is room and preserve narrow A* edges where there isn't.
  const result=[];
  let a=p;
  for(let i=0;i<chain.length;) {
    let j=i;
    const allowed=risk[index(chain[i].x,chain[i].z)];
    for(let b=i+1;b<chain.length;b++){
      if(!line(a,chain[b],.23,allowed)) break;
      if(allowed && !risk[index(chain[b].x,chain[b].z)]) { j=b; break; }
      j=b;
    }
    result.push(a=chain[j]);i=j+1;
  }
  return result;
}

export function planPath(c,p,o,range=1.35) {
  if(hypot(p.x-o.x,p.z-o.z)<=range) return [];
  return search(c,p,o,range,2) ?? search(c,p,o,range,4);
}
