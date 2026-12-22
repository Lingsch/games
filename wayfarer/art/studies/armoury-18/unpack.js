import * as THREE from '/games/wayfarer/js/three.js';
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export function unpack(d,tints){
  const q=new Uint16Array(bin(d.p).buffer),n8=new Int8Array(bin(d.n).buffer),c=bin(d.c),z=d.z&&bin(d.z),N=q.length/3;
  const P=new Float32Array(N*3),NN=new Float32Array(N*3),C=new Float32Array(N*3),col=tints?.map(h=>{const k=new THREE.Color(h);return[k.r,k.g,k.b]});
  for(let i=0;i<N;i++)for(let k=0;k<3;k++){P[i*3+k]=d.lo[k]+q[i*3+k]/65535*d.sz[k];NN[i*3+k]=n8[i*3+k]/127;C[i*3+k]=z[i]<255?Math.min(1,col[z[i]][k]*c[i*3+k]/127.5):c[i*3+k]/255}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(NN,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin(d.i).buffer),1));g.computeBoundingSphere();g.computeBoundingBox();return g}
