// dump.mjs OUTDIR id id ... : suits laid on the new body, as plain arrays
import fs from 'fs';import zlib from 'zlib';
const J='/home/claude/games/wayfarer/js/';const F=await import(J+'armfit.js'),{REF}=await import(J+'armref.js'),{openPacked}=await import(J+'packed.js');
const N=JSON.parse(fs.readFileSync('/home/claude/hd/people/fit/new.json'));const tb=([h,r,R])=>({h,r,R:Float32Array.from(R)});N.trunk=tb(N.trunk);N.skull=tb(N.skull);N.hat=tb(N.hat);for(const k in N.limb)N.limb[k]=tb(N.limb[k]);
export const old=process.env.OLD==='1';const M=old?F.scaleTo(REF,{...REF}):F.scaleTo(REF,N);const [,,out,...ids]=process.argv;fs.mkdirSync(out,{recursive:true});
const R0=F.scaleTo(REF,{...REF}),ip=(x,X,Y)=>{let i=0;while(i<X.length-2&&x>X[i+1])i++;return Y[i]+(x-X[i])/(X[i+1]-X[i])*(Y[i+1]-Y[i])};
console.log('k',M.k,'ka',M.ka,'kl',M.kl,'kh',M.kh);
for(const id of ids){const s=openPacked(new Uint8Array(zlib.gunzipSync(fs.readFileSync('/home/claude/games/wayfarer/art/armor/'+id+'.bin'))),true),P=new Float32Array(s.nv*3),O=new Float32Array(s.nv*3),D=new Float32Array(s.nv),V=[0,0,0];
 for(let i=0;i<s.nv;i++){const a=i*3,k=i*5;const u=s.lo[0]+s.q[a]/65535*s.sz[0],v=s.lo[1]+s.q[a+1]/65535*s.sz[1],w=s.lo[2]+s.q[a+2]/65535*s.sz[2],m=s.g[k],b=F.BODY[s.g[k+1]];F.fromFit(REF,R0,m,b,u,v,w,V);O.set(V,a);
  if(!old&&m===2&&(b==='spine'||b==='pelvis')){const x=REF.at[b][0]+u,y=REF.at[b][1]+v,z=REF.at[b][2]+w,ax=Math.abs(x);V[0]=Math.sign(x)*ip(ax,[0,.10,.219,.40],[0,.080,M.at.armL[0],M.at.armL[0]+.115]);V[1]=F.lift(REF,M,y);V[2]=z*.82+M.at.armL[2]*.6}
  else if(!old&&m===2&&/^arm/.test(b)){const A=M.at[b],q=.70;V[0]=A[0]+u*q;V[1]=A[1]+v*q;V[2]=A[2]+w*q}
  else if(!old&&m===2&&/^(fore|hand)/.test(b)){const A=M.at[b],q=.64;V[0]=A[0]+u*q;V[1]=A[1]+v*q;V[2]=A[2]+w*q}
  else if(!old&&m===6){V[0]=u*M.hipx;V[1]=F.lift(REF,M,v);V[2]=w*M.hipz*1.12-.002}
  else F.fromFit(REF,M,m,b,u,v,w,V);P.set(V,a);D[i]=m<2||m===7?w:9}
 const h={id,nv:s.nv,ni:s.ni,nl:s.nl,hide:s.hide,neck:s.neck,sl:s.sl,tr:s.tr,sh:s.sh,over:s.over,dye:s.dye,tinted:s.tinted};fs.writeFileSync(out+'/'+id+'.json',JSON.stringify(h));fs.writeFileSync(out+'/'+id+'.raw',Buffer.concat([P,O,D,s.n,s.c,s.z,s.g,s.ix].map(x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength))));}
