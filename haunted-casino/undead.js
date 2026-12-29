// Tailored in centimetres around the pelvis. Positive Z is the front.
// Each triangle carries its own cold fill and warm key in sRGB.
export function undead(kind, variant=0, lod=0) {
  const bones=kind===0||kind===4, ghost=kind===1, dead=kind===2,
    count=kind===3, king=kind===4, devil=kind===5, dealer=kind===0;
  const low=lod>0, out=[], pi=Math.PI, tau=pi*2;
  const pick=xs=>xs[Math.abs(variant|0)%xs.length];
  const ink=0x120f12, brass=0xbb9157, linen=0xc9bca5, ivory=0xe1d0a9,
    velvet=pick([0x843732,0x643948,0x364b47,0x684226]),
    suit=pick([0x302f34,0x28343b,0x422f34,0x29332f]),
    glow=ghost?0xc4fff1:king?0x9aecc8:devil||count?0xff7b38:0xffcc68,
    skin=[ivory,0x8ec2b8,pick([0x96a074,0x96977e,0x8b9076]),0xc2afa9,0xbdba91,0xa04736][kind],
    cloth=[suit,pick([0x427872,0x446373,0x466758]),pick([0x655c45,0x5d5044,0x485452]),suit,0x463c50,0x38272b][kind],
    front=[velvet,pick([0x639b92,0x618893,0x769884]),pick([0x8b8069,0x837056,0x727b6c]),0x632d38,pick([0x504158,0x454654,0x543236]),0x6b2920][kind],
    trim=ghost?0xb4e2d7:dead?0x31271e:brass;
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
  const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
  function tri(a,b,c,col,flat=false) {
    const [x,y,z]=unit(cross(sub(b,a),sub(c,a)));
    const key=Math.max(0,-.42*x+.69*y+.58*z),rim=Math.max(0,.65*x+.24*y-.72*z);
    const k=flat?1:(ghost?.68:.5)+key*.58+rim*.32;
    const rgb=[(col>>16)/255*(k+.04*key),((col>>8)&255)/255*k,(col&255)/255*(k+.085*rim)];
    for(const [X,Y,Z] of [a,b,c]) {
      const lean=Math.max(0,Y-101)/70;
      const dx=dead?3*lean:ghost?-2*lean:0;
      const dz=dead?11*lean:count?-2*lean:0;
      out.push((X+dx)*(devil?.0116:ghost?.0096:.01),Y*(ghost||dead||count?.0101:.01),(Z+dz)*.01,Math.min(1,rgb[0]),Math.min(1,rgb[1]),Math.min(1,rgb[2]));
    }
  }
  function strip(a,b,col,closed=true) {
    for(let i=0;i<a.length-(closed?0:1);i++) {
      const j=(i+1)%a.length;
      tri(a[i],a[j],b[i],col);tri(a[j],b[j],b[i],col);
    }
  }
  function patch(c,...p) {
    for(let i=2;i<p.length;i++)tri(p[0],p[i-1],p[i],c,true);
  }
  function ring(n,f) {
    return Array.from({length:n},(_,j)=>f(Math.sin(tau*j/n),Math.cos(tau*j/n),j));
  }
  // Cross-sections are [height, half width, half depth, z, x].
  function form(c,rows,n=10,ruffle=0) {
    let prev;
    n=low?Math.min(5,n):n;
    for(let k=0;k<rows.length;k++) {
      const [y,w,d,z=0,x=0]=rows[k];
      const row=ring(n,(u,v,i)=>{
        const fold=ruffle&&i%2?.9:1;
        return [x+w*u*fold,y+(k?0:ruffle*(i%3)),z+v*d*fold];
      });
      if(prev)strip(prev,row,c);prev=row;
    }
  }
  function oval(c,x,y,z,w,h,d,n=7,m=4,tilt=0) {
    if(low){n=4;m=2}
    let prev;
    for(let k=1;k<m;k++){
      const theta=pi*(k/m-.5),r=Math.cos(theta);
      const row=ring(n,(u,v)=>[x+w*r*u,y+h*Math.sin(theta)+u*r*tilt,z+d*v*r]);
      if(prev)strip(prev,row,c);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        if(k===1)tri([x,y-h,z],row[j],row[i],c);
        if(k===m-1)tri(row[i],row[j],[x,y+h,z],c);
      }
      prev=row;
    }
  }
  function tube(c,a,b,r,t=r,n=6) {
    const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[2])>.9?[1,0,0]:[0,0,1])),v=cross(u,axis);
    const section=(p,r)=>ring(low?3:n,(s,q)=>p.map((f,k)=>f+r*(u[k]*s+v[k]*q)));
    strip(section(a,r),section(b,t),c);
  }
  function lace(c,r,...pts){
    for(let i=1;i<pts.length;i++)tube(c,pts[i-1],pts[i],r,r,4);
  }
  const sides=[-1,1];
  // Lower garments, stepped boots and split coat tails.
  if(ghost||king) {
    const hem=ghost?33:31;
    form(cloth,[[0,hem,26,-6],[36,23,18,-3],[82,19,14,0],[101,15,11,0]],20,3);
    form(front,[[22,hem-3,22,-4],[56,24,17,-1],[95,18,13],[105,15,10]],18,3.5);
    for(const s of sides) {
      patch(king?0x24222c:0x84aaa2,[0,97,14],[s*7,81,14],[s*16,9,17],[0,3,22]);
      if(!low) {
        lace(trim,.66,[s*7,89,13.2],[s*12,58,16],[s*18,8,16]);
        lace(trim,.54,[s*5,95,-13],[s*14,48,-20],[s*23,9,-23]);
      }
    }
  } else for(const s of sides) {
    const x=s*(dead?15:12),z=s*(dead?10:5), leg=dead?0x394338:0x29292d;
    form(leg,[[11,5,5,z,x],[33,7.1,7,z,x],[49,6.8,7.4,z+3,x*.97],[77,9,9,z*.32,x*.8],[96,9,9,0,s*8]],8);
    form(0x282322,[[0,7,13,z+5,x+s],[4,7.4,13.5,z+5,x+s],[8,6.9,11,z+4,x],[13,6,6,z,x],[21,6.5,6,z,x]],8);
    if(!low) {
      form(0x121313,[[0,7.4,14,z+5,x+s],[2,7.4,14,z+5,x+s]],9);
      form(0x675141,[[18,6.9,6.7,z,x],[20,6.9,6.7,z,x]],8);
      if(dead)patch(0x734a39,[x-5,53,z+8],[x+4,55,z+9],[x+5,47,z+9],[x-3,46,z+10]);
      if(!dead)lace(0x4b4841,.53,[x,20,z+6],[x,49,z+10.5],[s*8,87,9]);
    }
  }
  if(count||king||devil) {
    const lining=king?0x352b43:devil?0x271e22:0x67202e;
    let last;
    for(const [y,w,d,z] of [[10,36,21,-17],[80,24,18,-9],[125,25,17,-4],[145,28,12,-3],[151,11,9,-4]]) {
      const arc=Array.from({length:low?7:15},(_,i)=>{
        const a=(i/(low?6:14)-.5)*3.7;
        return [Math.sin(a)*w,y+(y===10&&i%2?6:0),z-Math.cos(a)*d+(i%2?2:0)];
      }).reverse();
      if(last)strip(last,arc,lining,false);last=arc;
    }
    for(const s of sides) {
      patch(lining,[s*8,140,4],[s*27,142,2],[s*27,163,-10],[s*6,154,-12]);
      if(devil&&low)patch(0x4c2527,[s*9,111,-24],[s*32,154,-21],[s*42,127,-26],[s*37,94,-29],[s*30,105,-31],[s*25,83,-32]);
      if(!low) {
        lace(brass,.8,[s*8,148,1],[s*27,163,-10],[s*27,142,2]);
        lace(0x251d22,1.3,[s*27,143,1],[s*23,80,-4],[s*35,11,-11]);
        lace(0x896346,.52,[s*7,142,-15],[s*11,120,-20],[s*3,96,-25],[0,92,-27]);
        lace(0x83634b,.61,[s*15,127,-17],[s*17,80,-22],[s*23,17,-33]);
        if(devil) {
          // Folded, hooked bat wings over the back of the coat.
          const root=[s*9,111,-24],pin=[s*32,154,-21],tip=[s*42,127,-26];
          patch(0x4c2527,root,pin,tip,[s*37,94,-29],[s*30,105,-31],[s*25,83,-32]);
          lace(0x39201c,2.3,root,pin,tip,[s*37,94,-29]);
          tube(0x81362a,pin,[s*25,83,-32],1.7,.56);
          tube(ivory,pin,[s*33,162,-20],2.2,0);
        }
      }
    }
  }
  const waist=ghost?13:dead?17:16;
  form(cloth,[[77,20,12],[93,19,13],[105,waist,11],[124,20,13],[138,24,12],[144,21,9],[148,8,7]],12);
  form(front,[[88,17,11.8,2.5],[105,waist,10,2.3],[126,19,11.5,2.75],[139,21,10,2]],12);
  if(!low)form(trim,[[95,18.9,14],[97,18.7,13.8]],12);
  form(skin,[[138,7,7],[151,6,6,1],[159,8,7,1]],8);
  if(!ghost&&!dead)patch(king?0x262031:devil?0x4a2521:linen,[-12,141,12],[0,115,17],[12,141,12],[0,147,10]);
  for(const s of sides) {
    if(!ghost&&!dead) {
      patch(cloth,[s*9,147,9],[s*21,140,7],[s*14,130,13],[0,111,16]);
      if(!low)lace(brass,.47,[s*10,146,10],[s*19,140,8],[s*14,130,13.6],[0,111,16.3]);
    }
    if(ghost) {
      patch(0x254b50,[s*18,135,11],[s*9,101,12],[0,96,15],[0,126,16]);
      if(!low)lace(trim,.77,[s*10,145,8],[s*9,133,14],[0,125,16]);
    }
    if(dead) {
      patch(0x46342a,[s*16,143,10],[s*11,144,12],[s*6,96,15],[s*10,96,14]);
      patch(0x483024,[s*8,143,10],[s*4,129,15],[s*2,142,11]);
    }
    if(!low) {
      lace(trim,.47,[s*16,141,-8],[s*11,121,-12],[s*7,99,-13]);
      if(king)for(let j=0;j<3;j++)tube(brass,[s*(13+6*j),143,1],[s*(14+9*j),157-2*j,0],3,0,5);
    }
    if(dealer)oval(0x932f2b,s*4.1,140,14,5,3.6,2.4,6,3);
  }
  if(!low&&dealer) {
    oval(velvet,0,140,16,2.8,2.7,1.8);
    lace(brass,.52,[0,107,14],[4,103,14.5],[9,102,12.2],[14,107,9]);
    oval(brass,14,107,9,2.2,2.1,.8,7,3);
    for(const s of sides)for(let j=0;j<3;j++) {
      const x=(4+j*4)*s;
      lace(0x915d4e,.28,[x,92,14.5-j*1.6],[x,107,12.8-j*1.7],[x,118+j*5,14-j*1.15]);
    }
  }
  if(!low&&dead)for(let j=0;j<5;j++) {
    const x=j*6-12;
    patch(j%2?cloth:front,[x-3,83,13-j%2],[x+4,83,13-j%2],[x-2,72-(j*7)%10,15]);
  }
  if(!low)for(let j=0;j<4;j++)oval(trim,0,101+j*6,14+j*.65,1.25,1.25,.8,5,2);
  if(count||ghost||king||devil) {
    oval(brass,0,137,15,4.3,5,2,6,3);
    oval(ghost?0xaaf3df:0x9e2024,0,137,16.5,2.8,3.4,1.7,6,3);
  }
  // Separate shoulder, elbow and wrist positions keep the hands clear of the coat.
  const poses=[
    [[-29,107,3,-15,92,20],[30,109,3,13,120,26]],
    [[-29,111,3,-36,98,26],[28,112,4,18,133,24]],
    [[-29,116,18,-24,113,40],[23,127,25,19,134,48]],
    [[-29,108,0,-23,82,8],[30,112,3,6,118,24]],
    [[-29,112,7,-38,123,23],[29,111,4,29,91,19]],
    [[-30,108,0,-18,96,19],[31,113,3,39,122,27]]
  ];
  for(const s of sides) {
    const [a,b,d,x,y,z]=poses[kind][s<0?0:1];
    const elbow=[a,b,d],wrist=[x,y,z],sleeve=dealer?linen:cloth;
    oval(sleeve,21*s,137,0,9,8.5,9,8,4);
    tube(sleeve,[s*21,138,0],elbow,8.6,6.4,8);
    oval(sleeve,a,b,d,6.5,6.5,6.5,6,3);
    tube(dead?skin:sleeve,elbow,wrist,6.5,ghost||king?8.5:4.4,7);
    const dir=unit(sub(wrist,elbow));
    const at=(len,dx=0,dy=0,dz=0)=>wrist.map((p,i)=>p+dir[i]*len+[dx,dy,dz][i]);
    if(!low) {
      tube(dead?linen:trim,at(-4),wrist,ghost||king?9:5.4,ghost||king?9:5.3,8);
      tube(ink,wrist,at(.1),ghost||king?9:5.3,1,8);
      if(dead)lace(0x763321,.98,at(-18,-2,3,3),at(-15,1,4,3),at(-9,0,4,3));
      if(king||devil)oval(king?0x6a5a44:0x522e26,22*s,140,0,11,7,11,9,4);
    }
    const palm=at(4);
    oval(skin,...palm,4.5,5.1,4,6,3);
    const closed=king&&s<0||dealer||count;
    if(!low) {
      for(let j=0;j<4;j++){
        const f=(j-1.5)*1.7,reach=closed?8:11+(j===1?1:0);
        const p=at(reach,f,0,1);
        tube(skin,at(3,f,0,1.2),p,1.18,.98,4);
        tube(skin,p,at(reach+(closed?-.7:3),f,-2,-1),1,.6,4);
      }
      tube(skin,at(2,s*3,0,1),at(6,s*5,0,2),1.8,1.1,5);
    } else tube(skin,palm,at(11),3.6,2.5);
    if(king&&s<0) {
      const px=palm[0],pz=palm[2];
      tube(0x695239,[px,0,pz],[px,169,pz],2,1.6);
      oval(brass,px,167,pz,4,5,4,6,3);
      oval(0x70b69f,px,177,pz,5,10,5,5,2);
      for(const m of sides)tube(brass,[px,166,pz],[px+m*7,181,pz],2,.2);
    }
  }
  // Skull and jaw have independent sections so the profile reads in the aisle.
  const hair=ghost?0x29454b:dead?0x3c3624:0x201a1d;
  form(skin,[[149,2,3,5],[151,6.4,6.4,4.3],[156,8,9,2],[160,9.7,10.4,.7],[167,11,10.9],[174,10.5,10.7,-.7],[179,7,7,-.7],[181,1,1,-1]],12);
  const lip=ghost?0x473946:ink;
  if(bones) {
    oval(ink,0,155.3,10.6,7.3,3.6,2.4,9,4);
    const n=low?4:8;
    for(let j=0;j<n;j++) {
      const q=(j+.5)/n*2-1;
      for(const s of low?[1]:sides)oval(skin,q*6.3,155.3+s*1.15+q*q,13.1-1.3*q*q,6/n,low?2:1.02,.66,4,2);
    }
    patch(ink,[-2.2,159,12],[0,163.5,12.1],[2.2,159,12]);
  } else {
    patch(lip,[-5.6,155.7,10.5],[0,156.2,11.9],[5,156.1,10.5],[.4,dead?152:154.2,12]);
    patch(skin,[-1.7,159.1,11.4],[0,165.7,11.5],[0,159.4,14.4]);
    patch(dead?0x69684d:ghost?0x639087:devil?0x72291e:0x907b78,[0,165.7,11.5],[1.8,159.1,11.4],[0,159.4,14.4]);
    if(dead) {
      oval(0x332527,2,154,11.1,5.3,2.7,1,7,3);
      patch(0x663e31,[4,161,10.7],[9,163,8.4],[6,154,10]);
    }
  }
  for(const s of sides) {
    if(bones) {
      oval(skin,7*s,160.5,8.1,3.3,2.9,2.7,6,3);
      oval(ink,4.75*s,165,10.5,4.25,4.4,2.1,8,4,s*.9);
    } else {
      const pointed=count||devil;
      tube(skin,[9*s,161,0],[s*(pointed?17:12),pointed?169:166,-1],2.6,pointed?.12:1.5);
      if(ghost)oval(trim,11*s,158,2,1.1,3.5,1,5,2);
      oval(ink,s*4.6,164.6,10.4,4.3,dead?3.3:1.85,1.32,7,3,s*.76);
      if(count||devil||dead)patch(ivory,[2*s,156.3,12],[4*s,156.2,11.8],[3*s,dead?154.5:152.8,12.3]);
    }
    const z=bones?12.9:11.9;
    const eye=dead&&s>0?0xddd9ae:glow;
    const h=dead&&s>0?2:1.1;
    patch(eye,[s*2.9,164.4,z],[s*4.8,164.7+h,z],[s*6.3,165.1,z],[s*4.6,164.6-h,z]);
    if(!low) {
      const brow=bones?skin:hair;
      tube(brow,[s*.85,167.6,11.4],[s*8.9,169.7,8.1],bones?1.8:1.05,.73,5);
      if(!bones)oval(ink,s*4.55,164.7,z+.1,.5,.95,.32,4,2);
      if(dead) {
        patch(0x733e35,[s*7,171,8],[s*2,174,10],[s*6,177,8]);
        for(let j=0;j<3;j++)tube(ink,[s*(4+j),172+j,10.5-j*.6],[s*(6+j),171+j,9-j*.55],.3,.32,3);
      }
    }
  }
  if(dealer) {
    form(0x242124,[[174,1,1],[174,15,15],[175.5,15,15],[176,10.6,11],[192,12,12],[193,11,11],[193,0,0]],12);
    form(velvet,[[176,11.2,11.5],[181,11.6,11.7]],12);
    if(!low) {
      oval(brass,7,178,9.5,2.2,2.1,1.2,6,3);
      if(variant%2)tube(brass,[6,178,10],[13,190,7],1.8,.16,4);
    }
  } else if(king) {
    form(brass,[[172,11.2,12],[179,12,12],[180,10,10]],12);
    for(let j=0;j<8;j++) {
      const a=j*tau/8,x=Math.sin(a),z=Math.cos(a);
      tube(brass,[x*11,177,z*11],[x*15,j%2?189:197,z*15],4,.2,5);
      if(!low)oval(0x803b41,x*12,175,z*12,1.6,2.6,1.7,5,2);
    }
  } else {
    form(hair,[[168,10,9,-3],[173,11.8,11.9,-.9],[179,10.4,11,-1],[183,5,6,-2],[183.5,0,0,-2]],12);
    if(ghost) {
      form(hair,[[121,13,7,-11],[148,16,9,-9],[169,12,8,-6],[178,10,7,-4]],14,3);
      for(const s of sides){
        form(hair,[[133,1,1,5,s*14],[149,4,5,3,s*12],[165,3.6,5,4,s*10],[176,5,6,1,s*7]],7);
        if(!low)lace(trim,.45,[s*10,172,5],[s*6,171,10],[0,170,11.7]);
      }
      oval(trim,0,170,12,1.5,3.2,1.2,5,2);
    } else if(dead) {
      oval(0x90483a,5,176,7,5.5,5.1,4,6,3);
      if(!low)for(let j=0;j<5;j++)tube(hair,[-4-j,178,-1],[-6-j,185-j,3],2,0);
    } else {
      patch(hair,[-8,174,8],[0,168.7,11.9],[8,174,8],[0,180,9]);
      for(const s of sides) {
        tube(hair,[s*10,172,3],[s*9,159,6],2,.35);
        if(devil) {
          const horn=0x44332a;
          tube(horn,[s*7,175,0],[s*16,184,-3],5.9,4.3,8);
          tube(horn,[s*16,184,-3],[s*16,194,-1],4.4,2.9,8);
          tube(horn,[s*16,194,-1],[s*12,201,5],2.9,.15,8);
          if(!low)tube(brass,[s*16,188,-2],[s*16,190,-2],4,3.8);
        }
      }
      if(devil)tube(hair,[0,152,8],[0,139,14],5,.3);
    }
  }
  return new Float32Array(out);
}
