// Heights are in world units. The city mesh, movement sampler and paved
// surfaces all use the same two triangles in each 2 by 2 cell.
import {shade} from './geo.js';
const clamp=t=>Math.max(0,Math.min(1,t));
const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const shelf=(t,levels)=>levels.reduce((h,[a,b,v])=>h+v*ramp(t,a,b),0);
export function profile(k,x,z){
  const r=Math.hypot(x,z),u=-z+.3*x,v=x+.23*z;
  const peak=(a,b,w)=>Math.max(0,1-Math.hypot(x-a,z-b)/w);
  switch(k){
    case 'frost':return shelf(-z,[[4,14,4],[19,27,5]])+1.6*peak(-22,17,17);
    case 'storm':return shelf(-z-.51*x,[[-9,5,3],[8,19,5],[22,32,4]]);
    case 'isles':return 4.8*peak(-19,-21,17)+3.8*peak(20,14,16)+2.7*peak(-18,24,13);
    case 'plains':return 1.8+2*Math.sin(x*.115+z*.044)+2.6*peak(8,-27,18);
    case 'sands':return shelf(Math.max(Math.abs(x),Math.abs(z)),[[6,15,3],[21,31,3]])+3*peak(-22,-17,16);
    case 'canyon':return shelf(-z,[[-22,-12,4],[-5,6,5],[12,22,6]])+1.6*Math.sin(.12*x);
    case 'jungle':return shelf(-z-.34*Math.abs(x),[[-18,-10,3],[-6,3,4],[8,18,6]]);
    case 'river':return shelf(Math.abs(x),[[7,16,3.4],[19,29,4.6]]);
    case 'fen':return 3.5*peak(17,-17,20)+3*peak(-17,13,17)+1.5*peak(20,24,18);
    case 'peaks':return shelf(u,[[-25,-14,5],[-8,4,5],[9,20,6]])+3*peak(-12,-25,14);
    case 'fire':return shelf(r,[[7,17,5],[22,32,5]])+1.6*Math.cos(x*.12);
    case 'sky':return 3+6*peak(-18,3,20)+8*peak(10,-21,22)+5*peak(19,17,18);
    case 'elder':return 1+5*peak(-15,-17,23)+4*peak(4,24,19)+3*peak(24,-4,16);
    case 'dead':return shelf(-z,[[-17,-6,2],[9,17,5]])+1.7*ramp(-x,13,26);
    case 'machine':return shelf(Math.abs(v),[[8,17,4],[22,30,3]])+2*ramp(-z,10,21);
    case 'under':return shelf(34-r,[[1,13,5],[16,27,5]])+1.5*Math.cos(Math.atan2(z,x)*2)*ramp(r,5,15);
    case 'shire':return 2.6+2.1*Math.cos(x*.115+z*.055)+1.7*Math.cos(z*.16);
    case 'empire':return shelf(-x-z,[[-19,-6,3],[7,23,5]])+2*peak(0,0,11);
    case 'giant':return 8*peak(-18,0,20)+10*peak(11,-17,22)+6*peak(11,17,19);
    case 'bright':return shelf(-z,[[-15,-4,4],[3,12,4],[16,25,4]])+.08*Math.abs(x);
    case 'market':return shelf(Math.abs(z),[[5,14,2.5],[18,28,3.5]])+2*ramp(-x,12,24);
    case 'dream':return 4+3.4*Math.sin(x*.13)*Math.cos(z*.09)+4*peak(0,-27,16);
    case 'godbones':return shelf(31-Math.abs(x),[[3,12,4],[17,27,4]])+2*Math.cos(z*.135);
    case 'hive':return shelf(34-r,[[2,11,4],[16,26,5]])+2.6*peak(12,18,11);
    default:return 0;
  }
}
export function triangle(a,b,c,d,u,v,flip=false){
  if(flip)return u<v?a+(d-c)*u+(c-a)*v:a+(b-a)*u+(d-b)*v;
  return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
}
// Build only a local fine grid. Midpoints at its outer edge stay on the
// original coarse mesh, including at the edge of the smallest world.
// Build 17.0: the town is the seed's own (cityplan.js): its slopes, its lots of
// every size, its gates and squares, and the water it stands on (carve).
export function relief(P,base,carve=(x,z,y)=>y){
  const radius=P.radius,R=4*Math.ceil((radius+18)/4),n=R+1,H=new Float32Array(n*n),level=P.level;
  const pad=(x,z,yaw,hw,hd,at,y)=>({x,z,at,cs:Math.cos(yaw),sn:Math.sin(yaw),hw,hd,y:y??level(at.x,at.z),reach:Math.hypot(hw,hd)+3});
  const pads=P.lots.map(b=>pad(b.x,b.z,b.yaw,b.hw+.2,b.hd+.2,b.at)),doors=pads.slice();
  if(P.guild)pads.push(pad(P.guild.x,P.guild.z,P.guild.yaw,4.8,3.8,P.guild.at));
  for(const g of P.gates)pads.push(pad(g.x,g.z,g.yaw??Math.atan2(g.x,g.z),5.4,3,g));
  for(const q of P.squares)if(q.kind!=='main')pads.push(pad(q.x,q.z,0,q.r,q.r,q));
  for(const q of P.circles)pads.push(pad(q.x,q.z,0,3.6,3.6,q));
  const flat=P.P0-1,mid=level(0,0);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=2*i-R,z=2*j-R,r=Math.hypot(x,z),idx=i+n*j;
    let h=level(x,z),best=0,terrace=h;
    if(r<radius+4)for(const p of pads){
      const dx=x-p.x,dz=z-p.z;
      if(Math.abs(dx)>p.reach||Math.abs(dz)>p.reach)continue;
      const dist=Math.max(Math.abs(dx*p.cs-dz*p.sn)-p.hw,Math.abs(dz*p.cs+dx*p.sn)-p.hd);
      const t=Math.max(1-ramp(dist,-.2,2.2),1-ramp(Math.hypot(x-p.at.x,z-p.at.z),.95,2.9));
      if(t>best){best=t;terrace=p.y;}
    }
    h+=(terrace-h)*best;
    h+=(mid-h)*(1-ramp(r,flat,flat+5));
    const edge=r>=R-1||Math.abs(x)===R||Math.abs(z)===R;
    H[idx]=base(x,z)+h*(1-ramp(r,radius,R-1));
    if(!edge)H[idx]=carve(x,z,H[idx]);
  }
  // Ease abrupt transitions between immediate neighbors. Never move the seam.
  for(let pass=0;pass<8;pass++)for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
    const a=i+j*n;
    if(Math.hypot(i-R/2,j-R/2)>radius/2+2||P.wetAt?.(2*i-R,2*j-R))continue;
    for(const b of [a+1,a+n,a-1,a-n]){
      const v=H[a]-H[b],t=.5*Math.sign(v)*Math.max(0,Math.abs(v)-1.42);
      H[a]-=t;H[b]+=t;
    }
  }
  // Relax the actual triangular interpolation at the outer landing and
  // sill together. Never move a lot or rotate the door to solve a grade.
  function weights(x,z){
    const a=(x+R)/2,b=(z+R)/2,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,k=j*n+i;
    return u+v<=1?[[k,1-u-v],[k+1,u],[k+n,v]]:[[k+n+1,u+v-1],[k+1,1-v],[k+n,1-u]];
  }
  for(let pass=0;pass<5;pass++)for(const p of doors){
    const diff=new Map();
    for(const [i,t] of weights(p.at.x,p.at.z))diff.set(i,t);
    for(const [i,t] of weights(p.at.x-.88*p.sn,p.at.z-.88*p.cs))diff.set(i,(diff.get(i)||0)-t);
    let gap=0,norm=0;
    for(const [i,t] of diff){gap+=H[i]*t;norm+=t*t;}
    const adjust=Math.sign(gap)*Math.max(0,Math.abs(gap)-.18)/Math.max(norm,.001);
    for(const [i,t] of diff){
      const floor=Math.max(H[i-1],H[i+1],H[i-n],H[i+n])-1.55;
      const ceil=Math.min(H[i-1],H[i+1],H[i-n],H[i+n])+1.55;
      H[i]=Math.max(floor,Math.min(ceil,H[i]-adjust*t));
    }
  }
  return (x,z)=>{
    if(Math.abs(x)>=R||Math.abs(z)>=R)return base(x,z);
    const a=(x+R)*.5,b=(z+R)*.5,i=Math.floor(a),j=Math.floor(b),k=i+j*n;
    return triangle(H[k],H[k+1],H[k+n],H[k+n+1],a-i,b-j);
  };
}
// Embed short sides into the hillside. Keep walls upright and give the
// doorway the local street height even on a sloping site.
export function plinth(g,k,x,z,yaw,w,d,y,ground){
  const dry=['isles','fen','sky','storm'].includes(k),c=dry?0x774e35:0x756758;
  const cs=Math.cos(yaw),sn=Math.sin(yaw);
  let low=y;
  for(const a of [-.5,0,.5])for(const b of [-.5,0,.5])
    low=Math.min(low,ground(x+a*w*cs+b*d*sn,z+b*d*cs-a*w*sn));
  const depth=y-low+.42;
  g.push(x,y,z,yaw);
  if(dry){
    for(const a of [-1,1])for(const b of [-1,1])
      g.box(.32,depth,.32,{p:[a*w*.41,-depth/2,b*d*.41],col:c});
  }else g.box(w,depth,d,{p:[0,-depth/2,0],col:[shade(c,.46),c]});
  g.box(w+.19,.18,d+.17,{p:[0,-.08,0],col:shade(c,1.18)});
  g.pop();
}

// Split each paving rectangle at grid edges and triangle diagonals. This
// prevents long straight pieces from cutting underground or spanning valleys.
function clip(poly,a,b,c){
  const result=[];
  let p=poly[poly.length-1],f=p[0]*a+p[1]*b+c;
  for(const q of poly){
    const v=q[0]*a+q[1]*b+c;
    if((f<0)!==(v<0)){
      const t=f/(f-v);
      result.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
    }
    if(v>=0)result.push(q);
    p=q;f=v;
  }
  return result;
}
export function paving(g,ground,checker=false){
  const lay=(x,z,yaw,width,length,color,lift=.038,glow=0)=>{
    const co=Math.cos(yaw),sn=Math.sin(yaw);
    const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+(a*width*co+b*length*sn)/2,z+(b*length*co-a*width*sn)/2]);
    const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1]);
    const xmin=Math.floor(Math.min(...xs)/2)*2,zmin=Math.floor(Math.min(...zs)/2)*2;
    const xmax=Math.max(...xs),zmax=Math.max(...zs);
    for(let a=xmin;a<xmax;a+=2){
      let left=clip(corners,1,0,-a);if(left.length<3)continue;
      left=clip(left,-1,0,a+2);if(left.length<3)continue;
      for(let b=zmin;b<zmax;b+=2){
        let q=clip(left,0,1,-b);if(q.length<3)continue;
        q=clip(q,0,-1,b+2);if(q.length<3)continue;
        const flip=checker&&((a+b)/2)%2===0;
        for(const sign of [-1,1]){
          const p=flip?clip(q,sign,-sign,sign*(b-a)):clip(q,sign,sign,-sign*(a+b+2));
          if(p.length<3)continue;
          const verts=p.map(([u,v])=>[u,ground(u,v)+lift,v]);
          for(let j=2;j<p.length;j++){
            const [u,y,v]=verts[0],[l,m,n]=verts[j-1],[e,f,h]=verts[j];
            const nx=(m-y)*(h-v)-(n-v)*(f-y),ny=(n-v)*(e-u)-(l-u)*(h-v),nz=(l-u)*(f-y)-(m-y)*(e-u);
            if(ny<.000001)continue;
            const size=Math.hypot(nx,ny,nz);
            for(const pt of [verts[0],verts[j-1],verts[j]]){
              g.P.push(...pt);g.N.push(nx/size,ny/size,nz/size);g.C.push((color>>16&255)/255,(color>>8&255)/255,(color&255)/255);const w=glow?-1:lay.tile??-1;g.UV.push((pt[0]*co-pt[2]*sn)*.5,(pt[0]*sn+pt[2]*co)*.5);g.FX.push(w,0,glow);      // laid with stones or boards that run with the street
            }
          }
        }
      }
    }
  };
  return lay;
}
