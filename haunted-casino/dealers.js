// Low-poly house staff. One vertex palette per rigid part, no texture fetches.
export function makeDealers(T, scene) {
  const V = (...a)=>new T.Vector3(...a), tau=2*Math.PI;
  const group=(parent,x=0,y=0,z=0)=>{const a=new T.Group();parent.add(a);a.position.set(x,y,z);return a;};
  const body=group(scene,-2.46,0,0), lady=group(scene,2.46,0,-.05);
  const skull=group(body,0,3.09,.02), hand=group(body,.41,1.97,.06), left=group(body,-.56,1.88,.03);
  const face=group(lady,0,3.1,0), toast=group(lady,.57,1.95,.03);
  const parts=new Map(), swatches=[], work=V(0,0,0);
  const pigment=(x)=>new T.Color(x);
  let ghost=false, current;
  const part=(g,alpha=1)=>{
    current={g,alpha,ghost,points:[],colors:[],changes:[]};
    parts.set(g,current);
  };
  // Facet lighting painted into each vertex in local coordinates to keep the
  // characters legible in the differently lit halls. Accent dyes change per shift.
  function tri(A,B,C,dye,flat=false){
    const {points,colors,changes}=current;
    let c=pigment(Array.isArray(dye)?dye[0]:dye), k=1;
    if(!flat){
      const n=work.crossVectors(B.clone().sub(A),C.clone().sub(A)).normalize();
      const key=.72*n.y+.56*n.z+(ghost?.39:-.39)*n.x;
      const rim=Math.max(0,-.82*n.x*(ghost?1:-1)-.16*n.z+.43*n.y);
      k=ghost?.47+.62*Math.max(0,key)+.47*rim:.38+.79*Math.max(0,key)+.36*rim;
      k=Math.max(.22,k);
    }
    if(Array.isArray(dye))changes.push([colors.length,dye,k]);
    c.multiplyScalar(k);
    for(const p of [A,B,C]){points.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);}
  }
  function band(a,b,dye,loop=true,flat=false){
    for(let j=0;j<a.length-(loop?0:1);j++){
      let k=(j+1)%a.length;
      tri(a[j],a[k],b[j],dye,flat);tri(a[k],b[k],b[j],dye,flat);
    }
  }
  function loft(dye,rows,n=12){
    let old;
    for(const [y,w,d,z=0,x=0] of rows){
      const ring=Array.from({length:n},(_,j)=>{
        let a=tau*j/n;
        let p=V(Math.sin(a)*w,y,Math.cos(a)*d);
        return p.add(V(x,0,z));
      });
      if(old)band(old,ring,dye);
      old=ring;
    }
  }
  function egg(dye,x,y,z,w,h,d=w,n=10,m=6,tilt=0,flat=false){
    let last;
    for(let i=0;i<=m;i++){
      let b=Math.PI*(i/m-.5),rad=Math.cos(b);
      let ring=Array.from({length:n},(_,j)=>{
        let a=j*tau/n,xx=w*rad*Math.sin(a), yy=h*Math.sin(b);
        return V(x+Math.cos(tilt)*xx-Math.sin(tilt)*yy,y+Math.sin(tilt)*xx+Math.cos(tilt)*yy,z+d*rad*Math.cos(a));
      });
      if(last)band(last,ring,dye,true,flat);last=ring;
    }
  }
  function line(dye,a,b,r,s=r,n=7,flat=false){
    const A=V(...a),B=V(...b),v=B.clone().sub(A).normalize(),x=V(0,0,1);
    if(Math.abs(v.z)>.96)x.set(1,0,0);
    x.cross(v).normalize(); const z=x.clone().cross(v);
    function ring(p,q){
      return Array.from({length:n},(_,j)=>p.clone().addScaledVector(x,Math.sin(tau*j/n)*q).addScaledVector(z,Math.cos(tau*j/n)*q));
    }
    const ra=ring(A,r),rb=ring(B,s);band(ra,rb,dye,true,flat);
    for(let j=0;j<n;j++){let a=(j+1)%n;tri(ra[j],A,ra[a],dye,flat);tri(rb[j],rb[a],B,dye,flat);}
  }
  function chain(dye,r,p,flat=false){
    for(let i=1;i<p.length;i++)line(dye,p[i-1],p[i],r,r,5,flat);
  }
  function patch(dye,p,flat=true){
    for(let j=2;j<p.length;j++)tri(V(...p[0]),V(...p[j-1]),V(...p[j]),dye,flat);
  }
  function bead(dye,p,r=.022){egg(dye,...p,r,r,r,7,4);}
  function coin(dye,x,y,z,r){egg(dye,x,y,z,r,r,.015,9,5);}
  const dk=0x151020,black=0x100a15,white=0xffedcf,ivory=0xffe0a3,gold=0xffbf56,
        mahogany=[0x8d1822,0x461d66,0x0c554a,0x812635,0x133965,0x653113],
        ribbon=[0xd51a2a,0xce5cc0,0x28bb7d,0xf14329,0x328cb4,0xe99e26];
  part(body);
  for(let s of [-1,1]){
    line(dk,[.195*s,.11,.02],[.18*s,1.36,0],.114,.19);
    egg(black,.19*s,.095,.08,.159,.104,.275);
    line(0x6e594b,[.16*s,.23,.115],[.163*s,1.23,.17],.01);
  }
  loft(dk,[[.976,.197,.115],[1.148,.348,.201],[1.362,.371,.221]],14);
  loft(mahogany,[[1.176,.368,.216],[1.29,.4,.24],[1.6,.33,.2],[1.78,.34,.21],[2.25,.46,.266],[2.44,.49,.195],[2.56,.21,.15]],16);
  loft(0x38131f,[[1.37,.388,.227],[1.49,.37,.227]],16);
  loft(gold,[[1.455,.374,.23],[1.475,.374,.23]],16);
  // Waistcoat stripes follow the cut of the waist.
  for(let s of [-1,1])for(let i=1;i<=5;i++){
    let f=i*.16, h=Math.sqrt(1-f*f);
    chain(0xdb8563,.005,[[.341*f*s,1.54,.209*h],[.353*f*s,1.79,.215*h],[.464*f*s,2.25,.271*h],[.49*f*s,2.43,.202*h]]);
  }
  patch(white,[[-.245,2.47,.278],[0,2.058,.31],[.245,2.47,.278],[0,2.571,.26]]);
  for(let s of [-1,1]){
    patch(0x24151d,[[.22*s,2.54,.214],[.43*s,2.387,.126],[.31*s,2.288,.228],[0,1.957,.26]]);
    chain(gold,.012,[[.22*s,2.543,.226],[.432*s,2.387,.141],[.313*s,2.288,.25],[0,1.96,.277]]);
    patch(0xfff7dd,[[0,2.5,.257],[.26*s,2.54,.2],[.16*s,2.348,.29]]);
    // Rolled shirtsleeves, cuffs and elbow creases
    const a=[.44*s,2.4,0], b=[s>0?.41:-.56,s>0?1.97:1.88,.045];
    egg(white,...a,.18,.165,.165);
    line(white,a,b,.169,.135,9);
    let c=b.map((u,i)=>u+.28*(a[i]-u));
    line(0xbda696,c,b,.154,.16,9);
    line(white,b,b.map((u,i)=>u+.095*(a[i]-u)),.16,.16,9);
    egg(ribbon,.091*s,2.47,.316,.096,.076,.05,9,5,.03*s);
  }
  egg(0x800b17,0,2.47,.357,.055,.048,.035);
  for(let j=0;j<4;j++)coin(gold,0,1.55+.103*j,.227+.01*j,.024);
  for(let j=0;j<18;j++){
    let a=j/17;
    bead(0xe7a748,[.026+a*.302,1.72-.115*Math.sin(a*Math.PI)+a*.076,.23-.126*a*a],.012);
  }
  for(let j=0;j<4;j++)line(ivory,[0,2.545+j*.064,0],[0,2.6+j*.064,0],.102,.082);
  // Skeleton face
  part(skull);
  loft(white,[[-.188,.189,.158,.025],[-.126,.254,.217,.042],[-.015,.298,.269,.01],[.148,.323,.272],[.255,.279,.237],[.318,.178,.15],[.345,.005,.01]],14);
  egg(ivory,0,-.217,.112,.215,.115,.173,12);
  egg(0x30161c,0,-.19,.237,.205,.074,.062,12);
  for(const s of [-1,1]){
    egg(white,.216*s,-.09,.198,.086,.065,.069,9,5,.15*s);
    egg(0xb9976a,.143*s,.025,.247,.128,.127,.046,11,6,.31*s);
    egg(black,.147*s,.023,.25,.119,.114,.061,11,6,.29*s);
    egg(0x853c13,.147*s,.015,.307,.04,.049,.015,9,5,.13*s,true);
    egg(0xffc035,.144*s,.014,.32,.021,.034,.013,8,4,.17*s,true);
    bead(0xfffadc,[.141*s,.024,.334],.009);
    egg(white,.136*s,.126,.262,.153,.043,.047,10,5,.32*s);
    egg(black,.022*s,-.072,.283,.027,.057,.022,7,5,.35*s);
    line(white,[.132*s,-.255,.21],[.228*s,-.111,.188],.04,.035);
  }
  for(let i=-4;i<=4;i++){
    const x=i*.042,z=.314-.031*i*i/16, y=-.188+.036*i*i/16;
    egg(0xffefc1,x,y+.024,z,.0205,.03,.019,7,4,0,true);
    egg(ivory,x,y-.029,z-.004,.0195,.026,.019,7,4,0,true);
  }
  // Top hat, silk band, brass edging
  loft(dk,[[.222,.01,.01],[.226,.464,.374],[.258,.464,.374],[.269,.302,.252],[.316,.302,.251],[.604,.345,.298],[.627,.341,.294],[.627,.001,.001]],16);
  loft(0x664339,[[.232,.466,.376],[.246,.466,.376]],16);
  loft(ribbon,[[.268,.31,.262],[.364,.317,.267]],16);
  loft(gold,[[.274,.311,.265],[.284,.311,.265]],16);
  coin(gold,-.17,.319,.23,.052);
  function card(x,y,z,a,w,h,suit){
    function pt(i,j,k=.0){return [x+i*Math.cos(a)-j*Math.sin(a),y+i*Math.sin(a)+j*Math.cos(a),z+k];}
    function quad(rx,ry,k){return [pt(-rx,-ry,k),pt(rx,-ry,k),pt(rx,ry,k),pt(-rx,ry,k)];}
    patch(black,quad(w+.007,h+.007,-.001));
    patch(0xffeac4,quad(w,h,0));
    const dye=suit?0xb4172b:0x1b1421;
    for(const [cx,cy,d] of [[0,0,w*.57],[-w*.68,h*.76,w*.19],[w*.68,-h*.76,w*.19]]){
      patch(dye,[pt(cx,cy+d*1.35,.002),pt(cx+d,cy,.002),pt(cx,cy-d*1.31,.002),pt(cx-d,cy,.002)]);
      if(!suit){
        for(let k of [-1,1])egg(dye,...pt(cx+k*.45*d,cy-.14*d,.003),d*.59,d*.59,.002,8,4,0,true);
        patch(dye,[pt(cx,cy,.003),pt(cx+d*.5,cy-d*1.26,.003),pt(cx-d*.5,cy-d*1.26,.003)]);
      }
    }
  }
  card(-.184,.387,.277,.278,.076,.118,false);
  part(hand);
  for(let k of [-1,1])line(ivory,[.047*k,0,0],[-.135+.036*k,.066,.34],.035,.029);
  egg(ivory,-.13,.095,.335,.078,.097,.055);
  for(let i=-1;i<=1;i++)card(-.142+i*.097,.304,.374+.011*i,-i*.38,.085,.138,i!==0);
  for(let i=0;i<4;i++){
    const x=-.193+.036*i;
    line(ivory,[x,.08,.332],[x+.008,.151,.396],.017,.019);
    line(white,[x+.008,.151,.396],[x-.01,.206-.008*i,.404],.018,.012);
    bead(white,[x+.008,.151,.396],.021);
  }
  line(ivory,[-.207,.093,.372],[-.255,.163,.401],.023,.018);
  part(left);
  for(let i of [-1,1])line(ivory,[.05*i,0,0],[-.017+i*.038,-.147,.309],.034,.026);
  line(black,[-.029,-1.83,.343],[-.035,-.177,.343],.025,.038);
  egg(gold,-.03,-.174,.343,.095,.079,.095);
  for(let i=0;i<4;i++){
    const x=-.097+i*.044;
    line(white,[x,-.129,.295],[x,-.112,.394],.019);
    line(white,[x,-.112,.394],[x,-.19,.435],.019,.013);
    bead(ivory,[x,-.118,.394],.021);
  }
  // A watchmaker and a gambler alternate costumes with the regular staff.
  const monocle=group(skull);
  part(monocle);
  const ring=Array.from({length:19},(_,i)=>[.145+.108*Math.sin(i*tau/18),.017+.107*Math.cos(i*tau/18),.323]);
  chain(gold,.009,ring,true);
  for(let i=0;i<14;i++)bead(gold,[.247-.034*Math.sin(i*.32),.006-i*.024,.311-i*.017],.008);
  // The lounge singer. Her body dissolves into a trail of ribbon at the hem.
  ghost=true;
  const skin=0x85ffe0,glow=0xc7fff0,eyeshadow=0x136661,ink=0x081d2c,
        gown=[0x115857,0x284075,0x07654e,0x552660,0x105776,0x432875],
        hair=[0x103d45,0x103b47,0x104843,0x243548,0x202d4c,0x293761],
        fringe=0x36cfae;
  part(lady);
  loft(skin,[[2.12,.27,.172],[2.293,.317,.206],[2.508,.395,.146],[2.56,.339,.13],[2.635,.116,.108],[2.856,.109,.109,.028]],14);
  loft(gown,[[.385,0,0,-.09,-.26],[.589,.168,.14,-.145,-.07],[1.056,.281,.2,-.04,.04],[1.452,.368,.236,0,.057],[1.712,.283,.182,0,.047],[1.94,.24,.174,0,.014],[2.123,.3,.226],[2.253,.362,.259],[2.362,.342,.229],[2.388,.311,.191]],16);
  loft(ink,[[1.806,.269,.194,0,.03],[1.923,.253,.192,0,.014]],14);
  egg(fringe,.023,1.869,.193,.068,.06,.017);
  // Draped sequins
  for(let s of [-1,1]){
    chain(fringe,.017,[[0,2.28,.262],[s*.218,2.393,.169],[s*.288,2.54,.095],[s*.283,2.571,.0]]);
    chain(glow,.01,[[s*.04,1.857,.2],[s*.258,2.162,.15],[s*.26,2.37,.16]]);
    for(let i=0;i<4;i++){
      const xx=s*(.09+i*.071);
      chain(i===0?glow:fringe,i===0?.014:.009,[[.033,1.834,.204],[.057+xx,1.446,.243-.013*i*i],[.023+xx*.74,.987,.21-.011*i*i],[-.075+xx*.42,.608,.046]]);
    }
  }
  for(let j=0;j<2;j++){
    const row=[];
    for(let i=0;i<=18;i++){
      const f=i/9-1,x=f*(.224-.016*j),y=2.59-(.47-j*.156)*(1-f*f),z=.28-.14*f*f;
      bead(glow,[x,y,z],.019);row.push([x,y,z]);
    }
    chain(fringe,.004,row);
  }
  const upper=[-.38,2.467,0], elbow=[-.579,1.956,.056],wrist=[-.30,1.708,.17];
  egg(skin,...upper,.113,.106,.118);
  line(skin,upper,elbow,.114,.071,9);
  egg(skin,...elbow,.076,.08,.078);
  line(skin,elbow,wrist,.08,.047);
  line(glow,[-.375,1.769,.141],[-.348,1.746,.158],.074,.067);
  line(skin,wrist,[-.217,1.64,.215],.051,.043);
  for(let j=0;j<4;j++){
    line(skin,[-.253+j*.017,1.646+j*.008,.204],[-.207+j*.028,1.515+.014*j,.209],.014,.007);
  }
  const rightShoulder=[.38,2.467,0],rightElbow=[.57,1.95,.03];
  egg(skin,...rightShoulder,.115,.112,.109);
  line(skin,rightShoulder,rightElbow,.116,.07,9);egg(skin,...rightElbow,.075,.075,.071);
  part(toast);
  line(skin,[0,0,0],[.004,.243,.202],.076,.061);
  line(skin,[.004,.243,.202],[-.043,.393,.283],.061,.039);
  line(fringe,[-.015,.303,.234],[-.021,.331,.249],.073,.068);
  line(glow,[-.023,.342,.256],[-.027,.358,.262],.063,.06);
  egg(skin,-.05,.442,.296,.055,.078,.046);
  // Champagne coupe with glowing liquid
  line(glow,[-.118,.339,.322],[-.118,.563,.322],.011,.009,8,true);
  egg(0x318582,-.118,.341,.322,.084,.009,.084);
  loft(0x4dbeb6,[[.555,.012,.012,.322,-.118],[.613,.127,.127,.322,-.118],[.688,.161,.161,.322,-.118]],12);
  loft(0xb8fff5,[[.676,.16,.16,.322,-.118],[.688,.167,.167,.322,-.118]],12);
  egg(0xd6fff9,-.118,.676,.322,.144,.015,.144,12,4,0,true);
  line(0xaaffce,[-.193,.595,.318],[-.036,.77,.319],.005);
  egg(0x94e557,-.064,.735,.32,.028,.037,.024,7,4,-.54);
  for(let k=0;k<4;k++){
    line(skin,[-.045,.486-.026*k,.312],[-.12,.501-.028*k,.345],.014,.01);
    line(skin,[-.12,.501-.028*k,.345],[-.145,.518-.03*k,.317],.01,.008);
  }
  line(skin,[-.012,.416,.295],[.002,.499,.339],.019,.013);
  // Short waved bob and tapered jaw
  part(face);
  egg(hair,0,.015,-.113,.341,.379,.28,14,8);
  loft(skin,[[-.296,.056,.063,.132],[-.252,.131,.13,.072],[-.162,.205,.17,.041],[-.078,.249,.205,.025],[.016,.268,.231,0],[.191,.265,.23,0],[.271,.204,.193],[.313,.103,.118]],16);
  for(let s of [-1,1]){
    egg(skin,.247*s,-.061,.011,.048,.069,.047);
    egg(hair,.259*s,-.038,-.075,.11,.281,.236,11,7,s*.18);
    for(let j=0;j<3;j++){
      const x=(.279+.012*j)*s,y=.057-j*.105;
      egg(hair,x,y,.062,.084,.109,.128,10,6,.27*s);
      chain(0x287479,.008,[[x-s*.034,y+.076,.156],[x+s*.026,y+.042,.181],[x+s*.052,y-.02,.16],[x+s*.03,y-.073,.15]]);
    }
    const eyebrow=[[s*.035,.04,.242],[s*.148,.097,.21],[s*.213,.066,.144],[s*.14,.066,.216]];
    patch(ink,eyebrow);
    // Deep shadow, raised liners and luminous eyes
    patch(eyeshadow,[[s*.031,-.035,.236],[s*.087,.033,.227],[s*.17,.057,.192],[s*.218,.006,.131],[s*.131,-.064,.204]]);
    patch(ink,[[s*.037,-.026,.246],[s*.101,.023,.243],[s*.191,.014,.188],[s*.217,.043,.163],[s*.183,-.031,.185],[s*.124,-.062,.232]]);
    patch(0xe5fff4,[[s*.043,-.027,.251],[s*.112,.005,.246],[s*.18,-.005,.202],[s*.125,-.045,.235]]);
    egg(0x43ffe7,.112*s,-.02,.244,.019,.025,.008,8,5,0,true);
    egg(0xedffff,.112*s,-.018,.255,.007,.011,.007,7,4,0,true);
    line(glow,[s*.242,-.12,.111],[s*.255,-.236,.122],.007,.005);
    egg(glow,s*.257,-.253,.121,.022,.049,.022,7,5,s*.13);
    bead(0xf0d57d,[s*.242,-.114,.125],.023);
  }
  // Profile of the nose, cupid's bow and sharp chin
  patch(0x59d9bd,[[0,.022,.235],[-.031,-.11,.236],[0,-.12,.289],[.029,-.11,.236]]);
  patch(0x33968b,[[-.032,-.11,.236],[0,-.12,.29],[.033,-.109,.237],[0,-.129,.228]]);
  patch(0xb1ffe5,[[0,.021,.236],[0,-.121,.29],[.033,-.11,.237]]);
  patch(0x084349,[[-.082,-.167,.219],[-.03,-.153,.23],[0,-.161,.239],[.028,-.151,.233],[.086,-.15,.217],[.021,-.189,.229],[-.027,-.188,.228]]);
  patch(0x178d82,[[-.057,-.177,.226],[.052,-.174,.243],[.021,-.197,.229],[-.022,-.197,.228]]);
  egg(hair,0,.227,-.007,.324,.165,.279,15,7);
  egg(hair,-.133,.151,.151,.184,.104,.102,12,7,.31);
  egg(hair,.176,.147,.131,.132,.085,.113,11,7,-.36);
  chain(0x317975,.011,[[-.262,.109,.201],[-.148,.094,.246],[-.064,.117,.25],[.041,.199,.231]]);
  loft(0xbcae64,[[.143,.322,.278],[.195,.325,.276]],18);
  loft(glow,[[.148,.324,.281],[.162,.327,.279]],18);
  for(let i=-7;i<=7;i++)bead(glow,[Math.sin(i*.19)*.328,.186,Math.cos(i*.19)*.281],.013);
  // Deco choker at her throat.
  const collar=group(lady,0,3.1,0);
  part(collar);
  loft(hair,[[-.46,.124,.116,.014],[-.403,.124,.116,.014]],14);
  egg(glow,0,-.453,.131,.036,.055,.023,7,4);
  // Layered ostrich plume
  for(let p=0;p<3;p++){
    const pts=[],l=[],r=[];
    for(let j=0;j<=9;j++){
      let a=j/9,xx=.204+.244*a+.09*Math.sin(a*2.5)+.19*(p-1)*a,yy=.175+(.58-.113*p)*a+.076*Math.sin(a*2.85),zz=.236-.193*a;
      const w=.073*Math.pow(Math.max(0,Math.sin(Math.PI*a)),.66);
      pts.push(V(xx,yy,zz));l.push(V(xx-w,yy+.019,zz-.01));r.push(V(xx+w,yy-.027,zz-.02));
    }
    band(l,pts,[0x267f7b,0x3bbca6,0x2bb397][p],false,true);
    band(pts,r,[0x369d92,0x67edc6,0x258a80][p],false,true);
    chain(glow,.006,pts.map(a=>a.toArray()));
  }
  egg(0xd7c47c,.214,.16,.239,.087,.089,.027,12,6);
  egg(fringe,.214,.16,.265,.059,.066,.033,9,5);
  bead(glow,[.197,.173,.293],.015);
  const spirits=group(lady);
  part(spirits,.41);
  for(let j=0;j<6;j++){
    const a=[],b=[];
    for(let k=0;k<=20;k++){
      let h=k/20,theta=(j/6)*tau+3*h,r=.08+.41*h;
      const cx=-.27+.31*h+.117*Math.sin(h*7),y=.275+h*(1.21+.28*Math.sin(j)),w=.3*Math.sin(h*3.14);
      a.push(V(cx+r*Math.cos(theta),y,r*Math.sin(theta)));
      b.push(V(cx+r*Math.cos(theta+w),y+.123,r*Math.sin(theta+w)));
    }
    band(a,b,j%3===0?glow:fringe,false,true);
  }
  // Batch each articulated part into a single draw.
  for(const s of parts.values()){
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(s.points,3));
    s.attribute=new T.Float32BufferAttribute(s.colors,3);
    geo.setAttribute("color",s.attribute);
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:s.alpha<1,opacity:s.alpha,depthWrite:s.alpha===1});
    if(s.alpha<1)mat.blending=T.AdditiveBlending;
    s.g.add(new T.Mesh(geo,mat));
    s.points=s.colors=null;
    if(s.changes.length)swatches.push(s);
  }
  // Soft ghost aura fades into surrounding fog.
  const canvas=document.createElement("canvas");canvas.width=canvas.height=96;
  const ctx=canvas.getContext("2d"),grad=ctx.createRadialGradient(48,48,0,48,48,48);
  grad.addColorStop(0,"rgba(74,255,209,.52)");grad.addColorStop(.54,"rgba(42,237,205,.22)");grad.addColorStop(1,"rgba(20,213,185,0)");
  ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
  const mist=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  mist.position.set(.02,2.04,-.5);mist.scale.set(2.41,4.77,1);lady.add(mist);
  let last=-1,lastWon=false,celebrate=-8;
  return function animate(t, floor=1, occupant=0, spinning=false, won=false){
    const idx=(Math.abs(occupant|0)+Math.max(0,(floor-1)/5|0))%6;
    if(last!==idx){
      skull.scale.set(.98+.036*(idx%3),1+Math.sin(idx*2)*.071,1);
      face.scale.set(1+.044*Math.sin(idx*4),1+.041*Math.sin(idx),1);
      monocle.visible=[1,3,4].includes(idx);
      collar.visible=idx%2===0;
      for(const s of swatches){
        for(let [i,d,k] of s.changes){
          const c=pigment(d[idx]).multiplyScalar(k);
          for(let j=0;j<3;j++)c.toArray(s.attribute.array,i+3*j);
        }
        s.attribute.needsUpdate=true;
      }
      last=idx;
    }
    if(won&&!lastWon)celebrate=t;
    lastWon=won;
    const yay=Math.max(0,1-Math.abs(t-celebrate-.46)*1.8),spin=spinning?1:0;
    body.rotation.y=.37+Math.sin(t*.73)*.025;
    skull.rotation.set(-.134+.04*Math.cos(t*1.41)+.08*spin-.13*yay,.084+.081*Math.sin(t*.8)+spin*.31,.08*Math.sin(t*.91)-.062);
    hand.rotation.set(-.05+.052*Math.sin(t*1.4)-yay*.53, .165*Math.sin(t*.72),-.01+.069*Math.sin(t*1.21));
    lady.position.y=.037*Math.sin(t*1.35);
    lady.rotation.y=-.369+.03*Math.cos(t*.67);
    face.rotation.set(-.09+.03*Math.sin(t*.7)+spin*.098,-.052+.13*Math.cos(t*.71)-.29*spin,-.094+.029*Math.sin(t*1.1));
    toast.rotation.set(.07*Math.sin(t*1.29)-yay*.3,-.003+.035*Math.cos(t*.9),.034+.052*Math.sin(t*1.6)+yay*.17);
    spirits.rotation.y=t*.46;
    mist.material.opacity=.75+.09*Math.sin(t*2)+.2*yay;
  };
}
