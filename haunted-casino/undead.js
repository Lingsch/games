// Changing shifts replaces the person, not the job. The two floor renderers
// share the casting rules, including the freed state in the mesh key.
export function guestMesh(cache,npc,model,lod,upload,dispose){
  const variant=(npc.id+(model.cast||0))%6;
  const free=!!model.won?.includes(npc.id);
  const key=((npc.kind*6+variant)*2+Number(free))*2+lod;
  if(!cache.has(key)){
    if(cache.size>=64){
      const oldest=cache.keys().next().value;
      dispose?.(cache.get(oldest));cache.delete(oldest)
    }
    const mesh=undead(npc.kind,variant,lod,free?'free':'bound');
    cache.set(key,upload?upload(mesh):mesh)
  }
  return cache.get(key)
}

// Tailored in centimetres around the pelvis. Positive Z is the front.
// Each triangle carries its own cold fill and warm key in sRGB.
export function undead(kind, variant=0, lod=0, role='') {
  const bones=kind===0||kind===4, ghost=kind===1, dead=kind===2,
    count=kind===3, king=kind===4, devil=kind===5, dealer=kind===0;
  const low=lod>0, out=[], pi=Math.PI, tau=pi*2;
  variant=devil?0:Math.abs(variant|0)%6;
  const pick=xs=>xs[Math.abs(variant|0)%xs.length];
  const gold=0xffd777, cherry=0x9d2942, sea=0x107e83, plum=0x643563;
  const ink=0x120f12, brass=0xbb9157, linen=0xc9bca5, ivory=0xe1d0a9,
    velvet=pick([cherry,0x355d8f,0x17655a,0xab4f24,0x90336f,0x287f94]),
    suit=pick([0x473449,0x2b4356,0x352c36,0x742b2d,0x29332f,0x5f4975]),
    glow=devil?0xff7b38:pick([0xff9965,0xadfffb,0xffdc8e,0xefffa4,0xff7045,0x7bffe4]),
    skin=[pick([0xb5ad99,0xcac7c5,ivory,0xe3bb89,0xaca590,0xbcd3cc]),
      pick([0x8ec2b8,0xa1c4d1,0xc8b6d1]),pick([0xd6b38b,0x7e968a,0x889195,0x96a074,0x6e967f,0x9da576]),
      pick([0xd0c0ca,0xb78879,0xdec8a9,0x99899d,0xc2afa9,0xbaa6ce]),
      pick([0xbfa794,0xbcbdce,0xbdba91]),0xa04736][kind],
    cloth=[suit,pick([sea,0x41648d,plum]),pick([0x633c55,0x3a565c,0x454263,0x655c45,0x33546a,0x682825]),suit,suit,0x38272b][kind],
    front=[velvet,pick([0x639b92,0x66a2be,0x986884]),pick([cherry,sea,plum,0x8b8069,0x367a99,0xc0592e]),
      variant===4?0x75263b:velvet,velvet,0x6b2920][kind],
    trim=ghost?0xb4e2d7:dead?0x31271e:brass;
  let head=false;
  const breadth=devil?1:pick([1.09,.93,1,.94,1.02,1.08]);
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
      out.push((X*(head?breadth:1)+dx)*(devil?.0116:ghost?.0096:.01),Y*(ghost||dead||count?.0101:.01),(Z+dz)*.01,Math.min(1,rgb[0]),Math.min(1,rgb[1]),Math.min(1,rgb[2]));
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
    const lining=devil?0x271e22:king?suit:pick([plum,0x29496f,0x3d5954,0x9d4e36,0x8f1935,0x542359]);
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
    if(dealer)oval(variant===2?0x932f2b:velvet,s*4.1,140,14,5,3.6,2.4,6,3);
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
    [[-29,108,0,-23,82,17],[30,112,3,13,118,24]],
    [[-29,112,7,-38,123,23],[29,111,4,29,91,19]],
    [[-30,108,0,-18,96,19],[31,113,3,39,122,27]]
  ];
  const bound=role==='bound'&&!devil, anchors=[];
  for(const s of sides) {
    const [a,b,d,x,y,z]=poses[kind][s<0?0:1];
    const elbow=[a,b,d],wrist=[x,y,z],sleeve=dealer?pick([suit,linen,linen,suit,0x655165,linen]):cloth;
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
    if(bound){
      const r=king||ghost?10:7;
      tube(0x252533,at(-8),at(1),r,r,8);
      for(const k of [-8,-1])tube(0xe3ad61,at(k),at(k+1.8),r+.6,r+.6,8);
      const rivet=at(-3,0,-2,r-1);
      oval(0xf9ce7b,...rivet,3,3,2,5,2);
      anchors.push(rivet)
    }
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
  if(bound){
    // Sample a hanging curve by length so the links stay the same size on
    // either side of its low point, even with one wrist much higher.
    const [a,b]=anchors,pts=[a],dist=[0];
    let length=0,lowest=a;
    for(let i=1;i<=32;i++){
      const t=i/32,bend=4*t*(1-t);
      const p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-26*bend,a[2]+t*(b[2]-a[2])+6*bend];
      length+=Math.hypot(...sub(p,pts.at(-1)));
      pts.push(p);dist.push(length);
      if(p[1]<lowest[1])lowest=p
    }
    const links=Math.max(5,Math.round(length/8.5));
    let index=1,previous=a;
    for(let i=1;i<=links;i++){
      const reach=length*(i/links);
      while(index<32&&reach>dist[index])index++;
      const t=(reach-dist[index-1])/(dist[index]-dist[index-1]);
      const p=pts[index-1].map((v,j)=>v+(pts[index][j]-v)*t);
      const axis=sub(p,previous);
      if(low){
        tube(i%2?0xf5d997:0x9c9688,previous,p,2.4);
      }else{
        // Hollow links with alternating planes and bevelled, cold highlights.
        const u=unit(cross(axis,[0,0,1])),v=unit(cross(axis,u));
        const side=u.map((q,j)=>i%2?q*.95+v[j]*.31:q*.48-v[j]*.88);
        const n=unit(cross(side,axis));
        const loop=(s,d)=>ring(8,(x,y)=>axis.map((k,j)=>
          previous[j]+k*(.5+.71*y*s)+side[j]*x*4.75*s+n[j]*d));
        const rim=loop(1,0),face=loop(.69,1.45),hole=loop(.39,0),back=loop(.68,-1.4);
        strip(rim,face,0x92a5b9);strip(face,hole,0xfff9df);
        strip(hole,back,0x39323c);strip(back,rim,0x6c7387)
      }
      previous=p
    }
    const [x,y,z]=lowest;
    // A heavy, garnet-enamelled lock with a brass edge and keyhole.
    oval(0x331d25,x,y-4,z+1,7.8,8,3.5,8,3);
    oval(0xfab753,x,y-4,z+3,7.15,7.1,2.4,8,4);
    oval(0xdb2936,x,y-4,z+4.7,5.5,5.5,1.7,8,4);
    if(!low){
      oval(ink,x,y-2.5,z+6.5,2.1,2.1,.45,6,2);
      patch(ink,[x,y-2,z+6.7],[x-1.9,y-7,z+6.7],[x+1.9,y-7,z+6.7])
    }
  }else if(role==='free'&&!devil){
    // The open bow and an enamel diamond replace the red lock. Keep this at
    // lapel height above the hands, so the guest's new job reads in a crowd.
    const x=-11,y=130,z=15;
    lace(0xffdc82,1.25,[x-4,y+5,z],[x-4,y+10,z],[x,y+13,z],[x+4,y+10,z],[x+4,y+8,z]);
    const gem=(r,d)=>[[x,y+r,z+d],[x+r*.78,y,z+d],[x,y-r,z+d],[x-r*.78,y,z+d]];
    let prev=gem(7,-6);
    for(const [r,d,col] of [[10,0,ink],[8.8,1,ink],[6.6,2,0xffce64],[4.7,3,0x117c75],[2.3,4,0x69ffdf]]){
      const edge=gem(r,d);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        patch(col,prev[j],prev[k],edge[k],edge[j])
      }
      prev=edge
    }
    patch(0xfffee6,...prev)
  }
  // Skull and jaw have independent sections so the profile reads in the aisle.
  head=true;
  const hair=devil?0x201a1d:pick([0xc8bbba,0x174347,0x875128,0x3c3624,0x201a1d,0xbaa5d6]);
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
    const slope=devil?.75:pick([-.8,.2,.9,-.45,.86,1.15]);
    if(bones) {
      oval(skin,7*s,160.5,8.1,3.3,2.9,2.7,6,3);
      oval(ink,4.75*s,165,10.5,4.25,4.4,2.1,8,4,s*slope);
    } else {
      const pointed=count||devil;
      tube(skin,[9*s,161,0],[s*(pointed?17:12),pointed?169:166,-1],2.6,pointed?.12:1.5);
      if(ghost)oval(trim,11*s,158,2,1.1,3.5,1,5,2);
      oval(ink,s*4.6,164.6,10.4,4.3,dead?3.3:1.85,1.32,7,3,s*slope);
      if(count||devil||dead)patch(ivory,[2*s,156.3,12],[4*s,156.2,11.8],[3*s,dead?154.5:152.8,12.3]);
    }
    const z=bones?12.9:11.9;
    const eye=dead&&s>0?0xddd9ae:glow;
    const h=dead&&s>0?2:1.1;
    patch(eye,[s*2.9,164.4,z],[s*4.8,164.7+h,z],[s*6.3,165.1,z],[s*4.6,164.6-h,z]);
    if(!low) {
      const brow=bones?skin:hair;
      tube(brow,[s*.85,168.5-slope,11.4],[s*8.9,168.5+1.4*slope,8.1],bones?1.8:1.05,.73,5);
      if(!bones)oval(ink,s*4.55,164.7,z+.1,.5,.95,.32,4,2);
      if(dead) {
        patch(0x733e35,[s*7,171,8],[s*2,174,10],[s*6,177,8]);
        for(let j=0;j<3;j++)tube(ink,[s*(4+j),172+j,10.5-j*.6],[s*(6+j),171+j,9-j*.55],.3,.32,3);
      }
    }
  }
  if(king) {
    const metal=pick([gold,0xc1d8e4,brass]),gem=pick([cherry,sea,plum]);
    form(metal,[[172,11.2,12],[179,12,12],[180,10,10]],12);
    for(let j=0;j<8;j++) {
      const a=j*tau/8,x=Math.sin(a),z=Math.cos(a);
      const radius=pick([19,12,15]),h=pick([191,201,197])-(j%2?9:0);
      tube(metal,[x*11,177,z*11],[x*radius,h,z*radius],4,.2,5);
      if(!low)oval(gem,x*12,175,z*12,1.6,2.6,1.7,5,2);
    }
    if(variant%2)form(hair,[[114,2,1,18],[145,9,6,12],[151,7,5,9],[157,9,3,3]],9,2.5);
  } else if(!dealer) {
    form(hair,[[168,10,9,-3],[173,11.8,11.9,-.9],[179,10.4,11,-1],[183,5,6,-2],[183.5,0,0,-2]],12);
    if(ghost) {
      const length=pick([113,136,147,124,142,125]);
      form(hair,[[length,13,7,-11],[148,16,9,-9],[169,12,8,-6],[178,10,7,-4]],14,3);
      for(const s of sides){
        form(hair,[[length+4,1,1,5,s*14],[151,4,5,3,s*12],[165,3.6,5,4,s*10],[176,5,6,1,s*7]],7);
        if(!low)lace(trim,.45,[s*10,172,5],[s*6,171,10],[0,170,11.7]);
      }
      oval(trim,0,170,12,1.5,3.2,1.2,5,2);
    } else if(dead) {
      if(variant===3){
        oval(0x90483a,5,176,7,5.5,5.1,4,6,3);
        if(!low)for(let j=0;j<5;j++)tube(hair,[-4-j,178,-1],[-6-j,185-j,3],2,0);
      }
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
      if(devil||count&&variant===2)tube(hair,[0,152,8],[0,139,14],5,.3);
      if(count&&(variant===0||variant===5))for(const s of sides)
        form(hair,[[128,1,2,2,s*13],[148,5,5,2,s*13],[165,3,5,-1,s*12],[176,5,6,0,s*8]],7);
    }
  }
  if(!devil){
    const hat=[
      ['fez','straw','silk','brim','felt','cap'],
      ['','brim','flower','straw','','flower'],
      ['fez','straw','cap','','cap','wrap'],
      ['','felt','','fez','','bat']
    ][kind]?.[variant];
    if(hat==='fez'){
      form(cherry,[[173,12.5,13],[189,10,10],[189,0,0]],12);
      form(gold,[[173,12.8,13.3],[175,12.4,13.1]],12);
      lace(ink,1,[0,190,0],[11,190,2],[13,182,6]);
      tube(brass,[13,183,6],[15,174,7],1,2.5)
    }else if(hat==='silk'||hat==='brim'||hat==='straw'||hat==='felt'){
      const r=hat==='brim'?23:hat==='straw'?18:15;
      const h=hat==='silk'?194:hat==='brim'?186:188;
      const felt=hat==='straw'?0xedd59b:hat==='brim'?plum:hat==='felt'?0x68382b:0x242124;
      form(felt,[[174,1,1],[174,r,r],[175.5,r,r],[176,12.7,12.7],[h-3,12,12],[h,hat==='felt'?7:11,10],[h,0,0]],14);
      form(hat==='straw'?cherry:velvet,[[176,13,13],[181,12.8,12.8]],14);
      oval(gold,7,178,11.2,2.2,2.1,1.2,6,3);
      if(hat==='brim'){
        const quill=[9,177,10],tip=[21,199,4];
        patch(0xf8b550,quill,[12,191,8],tip,[20,187,8]);lace(ivory,.6,quill,tip)
      }
    }else if(hat==='cap'){
      form(suit,[[171,11.8,12],[178,16,15],[183,14,14],[186,6,7],[186,0,0]],12);
      form(velvet,[[171,12.1,12.4],[174,14,13.7]],12);
      oval(ink,0,171,11,11,1.4,8,10,3);
      oval(gold,0,178,15,3.7,4,1.4,6,3)
    }else if(hat==='wrap'){
      form(linen,[[170,12,12],[177,12.7,12.5],[181,11,11]],12);
      patch(cherry,[-6,170,11],[1,173,13],[-2,179,13],[-7,177,11])
    }else if(hat==='bat'){
      for(const s of sides){
        const tip=[s*23,192,-1],base=[s*2,173,12],fold=[s*15,181,6];
        patch(0x3c1d46,base,tip,fold,[s*16,175,5],[s*11,175,8],[s*8,170,10]);
        lace(gold,.75,base,tip,fold,[s*16,175,5]);
        if(!low)lace(0xaf536d,.65,fold,base,[s*11,175,8])
      }
      oval(gold,0,174,12,3.6,4.7,1.8,6,3);
      oval(0xd42655,0,174,13.4,2.4,3.1,1.5,6,3)
    }else if(hat==='flower'){
      for(let j=0;j<5;j++)oval(velvet,11+Math.sin(j*tau/5)*5,176+Math.cos(j*tau/5)*5,7,4,4.5,3,5,3);
      oval(gold,11,176,10,3.5,3.5,2,6,3)
    }
    if((dealer||king)&&variant===3){
      lace(0x231819,1.3,[-11,167,2],[-6,164,13],[5,170,10],[11,171,4]);
      oval(0x231819,-5,164.8,13,5.3,5,1.2,8,3);
      oval(brass,-5,164.8,14.2,2,2,.5,5,2)
    }else if((dealer||dead||king)&&variant===4||count&&variant===2){
      for(const s of dead?sides:[1]){
        oval(gold,s*5,164.8,13,5.6,5.6,1.2,10,3);
        oval(0x224b55,s*5,164.8,14,4.5,4.5,1.1,10,3);
        patch(0xa7e4f3,[s*5-3,165,15.2],[s*5-1,168,15.2],[s*5+2,168,15.2],[s*5-2,164,15.2])
      }
      if(!dead&&!low)lace(brass,.42,[9,162,13],[12,154,9],[11,148,9],[16,140,9])
    }
  }
  return new Float32Array(out);
}
