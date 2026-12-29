// Static architecture is baked into a single vertex-coloured mesh. Only the
// foreground gets dynamic lighting. Distances are in the cabinet's world units.
export function makeHall(T, scene) {
  const tau = Math.PI * 2;
  const hall = new T.Group();
  scene.add(hall);
  scene.background = new T.Color(0x071219);
  scene.fog = new T.Fog(0x081b23, 7.9, 31);
  const sky = new T.HemisphereLight(0xffefda, 0x946d79, 1.23);
  const key = new T.DirectionalLight(0xffe2bc, 2.12);
  key.position.set(-3.2, 5.9, 5.4);
  const rim = new T.DirectionalLight(0x6affdb, 2.06);
  rim.position.set(4, 2, -3);
  const fill = new T.DirectionalLight(0xb3e7ff, .65);
  fill.position.set(4, 1, 3.5);
  hall.add(sky,key,rim,fill);

  let seed = 1866;
  const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const bronze = 0x93582e, gild = 0xd39a4f, gilt = 0xf2c67c, shadow = 0x160f18;
  const merlot = 0x6b172c, oak = 0x4f2422, ink = 0x171322;
  const green = 0x23f8c6, ivory = 0xfff1af, amber = 0xffb538;
  const pos = [], col = [], ix = [];
  const screens = [], glows = [], shadows = [];
  const palette = new Map(), unit = new T.BoxGeometry();
  const gem = new T.OctahedronGeometry(1), sides = new Map();
  const vec = new T.Vector3(), normal = new T.Vector3();
  const scratch = new T.Matrix4(), nm = new T.Matrix3();
  let world = new T.Matrix4();
  const tf = (x,y,z,ry,fn) => {
    const save = world;
    world = save.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));
    fn();
    world=save;
  };
  function paint(c){
    if(!palette.has(c))palette.set(c,new T.Color(c));
    return palette.get(c);
  }
  function put(g,c,x,y,z,w,h,d,ry=0,rz=0,lit=false) {
    scratch.makeRotationFromEuler(new T.Euler(0,ry,rz,'YXZ'))
      .scale(vec.set(w,h,d)).setPosition(x,y,z).premultiply(world);
    nm.getNormalMatrix(scratch);
    const base=pos.length/3, pixels=paint(c), a=g.attributes.position, n=g.attributes.normal;
    for(let i=0;i<a.count;i++){
      vec.fromBufferAttribute(a,i).applyMatrix4(scratch);
      normal.fromBufferAttribute(n,i).applyNormalMatrix(nm);
      const edge = Math.abs(normal.x)*.11+Math.max(normal.y,0)*.43+normal.z*.22;
      const fading=1.0 - .31*Math.min(1,Math.max(0,-vec.z/12));
      const k=fading*(lit ? .92 : .48*(.39+edge+Math.max(0,-normal.x*.35+normal.y*.47+normal.z*.31)*.65));
      pos.push(vec.x,vec.y,vec.z);
      col.push(pixels.r*k,pixels.g*k,pixels.b*k);
    }
    if(g.index) for(const j of g.index.array)ix.push(base+j);
    else for(let i=0;i<a.count;i++)ix.push(base+i);
  }
  const box=(c,...p)=>put(unit,c,...p);
  function cyl(c,x,y,z,r,h,n=10,top=1,lit=false) {
    const id=n+'_'+top;
    if(!sides.has(id))sides.set(id,new T.CylinderGeometry(top,1,1,n));
    put(sides.get(id),c,x,y,z,r,h,r,0,0,lit);
  }
  function bulb(c,x,y,z,r,h=r){
    put(gem,c,x,y,z,r,h,r,0,0,true);
  }
  function halo(c,x,y,z,size,strength=1){
    const v=new T.Vector3(x,y,z).applyMatrix4(world);
    glows.push([v.x,v.y,v.z+.025,size,c,strength]);
  }
  function trim(x,y,z,w,h,d) {
    box(bronze,x,y,z,w,h,d);
    box(gilt,x,y+h*.38,z,w+.024,h*.22,d+.028);
    box(shadow,x,y-h*.42,z,w+.008,h*.19,d+.008);
  }
  function beam(c,x1,y1,x2,y2,z,r){
    box(c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),r,r,0,Math.atan2(y2-y1,x2-x1));
  }
  function art(w,h,fn) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    fn(canvas.getContext('2d'),w,h);
    const tx = new T.CanvasTexture(canvas);
    tx.colorSpace=T.SRGBColorSpace;
    tx.magFilter=T.NearestFilter;
    tx.minFilter=T.LinearMipmapLinearFilter;
    return tx;
  }
  const plane=(texture,w,h,x,y,z,rotation,color=0xffffff)=>{
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,color}));
    m.rotation.x=rotation;m.position.set(x,y,z);hall.add(m);return m;
  };

  // A woven carpet, with brass-thread lozenges and an embroidered fan motif.
  const weave = art(256,256,(c,w,h)=>{
    c.fillStyle='#641928';c.fillRect(0,0,w,h);
    for(let i=0;i<4000;i++){
      c.fillStyle=i%2?'#13080828':'#fd645018';
      c.fillRect(rand()*w,rand()*h,2,1);
    }
    for(let x=0;x<=256;x+=128)for(let y=0;y<=256;y+=128){
      if((x+y)%256)continue;
      c.save();c.translate(x,y);
      for(const r of [124,116,91,33,25]){
        c.beginPath();c.moveTo(0,-r);c.lineTo(r,0);c.lineTo(0,r);c.lineTo(-r,0);c.closePath();
        c.strokeStyle=r===116?'#b97737':r===124?'#240e17':'#8e4133';c.lineWidth=r===124?7:3;c.stroke();
      }
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);
        for(let k=-3;k<=3;k++){
          c.beginPath();c.moveTo(0,-36);c.lineTo(34*Math.sin(k*.24),-36-45*Math.cos(k*.24));
          c.strokeStyle=k===0?'#c48a46':'#a55539';c.lineWidth=3;c.stroke();
        }
        c.fillStyle='#b57233';c.fillRect(-3,-23,6,20);
      }
      c.restore();
    }
  });
  weave.wrapS=weave.wrapT=T.RepeatWrapping;
  weave.repeat.set(15,15);
  plane(weave,37,37,0,-.018,-12,-Math.PI/2,0xba8b9c);
  const shade = art(128,128,(c)=>{
    let g=c.createRadialGradient(64,64,5,64,64,64);
    g.addColorStop(0,'#050208eb');g.addColorStop(.57,'#0c0309ae');g.addColorStop(1,'#00000000');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  shadows.push([0,-.2,5.7,4],[-2.55,-.2,2.5,1.8],[2.55,-.2,2.5,1.8]);

  // The gambling gallery beyond the dealers.
  box(0x071821,0,4.8,-20,40,10,.34);
  box(0x100e1d,0,9.5,-8,40,.2,30);
  for(let i=-6;i<=6;i++){
    tf(2*i,0,-19.7,0,()=>{
      box(0x10373b,0,4.2,0,1.82,8,.3);
      for(let j=-1;j<=1;j++){
        const t=j*.42,h=j?3.4:4.1;
        box(0x316c72,t,3+h/2,.2,.32,h,.1);
        box(0x4a9e96,t,5,.26,.045,h,.05);
      }
      trim(1,4.4,.2,.088,8,.25);
      trim(0,3.1,.3,2,.17,.47);
      halo(green,0,5,.36,4,.45);
    });
  }
  function pillar() {
    box(ink,0,4.3,0,.97,8.8,.97);
    for(const r of [-1,1]){
      tf(0,0,0,r<0?0:Math.PI/2,()=>{
        box(0x24353c,0,4.65,.49,.79,7.4,.05);
        for(let i=-2;i<=2;i++)
          box(i===0?bronze:0x605045,.152*i,4.65,.533,.056,7.28,.075);
        for(let i of [-1,1]){
          box(gild,.438*i,4.65,.51,.061,7.32,.07);
          box(0x20252c,.388*i,4.65,.529,.06,7.32,.055);
        }
      });
    }
    for(const [y,w,h,c] of [[.35,1.36,.7,ink],[.77,1.28,.15,gild],[.93,1.16,.12,bronze],
      [3.14,1.08,.06,gild],[3.26,1.16,.09,bronze],[4.54,1.16,.14,gild],[4.79,1.07,.06,gild],
      [6.8,1.16,.21,gild],[7.08,1.38,.23,bronze],[7.39,1.58,.25,gild]]){
      box(c,0,y,0,w,h,w);
    }
    // Geometric frosted glass sconces.
    box(shadow,0,3.9,.62,.36,1.07,.2,0,Math.PI/4);
    box(gild,0,3.9,.72,.42,.42,.1,0,Math.PI/4);
    cyl(bronze,0,3.68,.86,.265,.4,6,.65);
    cyl(0x85ffe2,0,4.08,.86,.135,.49,6,1,true);
    cyl(gild,0,4.36,.86,.18,.09,6,.7);
    bulb(green,0,4.47,.86,.086,.16);
    halo(green,0,4.1,1,2.25,.85);
  }
  for(const s of [-1,1]){
    tf(8.95*s,0,-9,-s*Math.PI/2,()=>{
      box(0x391529,0,5,-.4,28,11,.8);
      for(let i=-4;i<=4;i++){
        box(0x153738,i*3.1,5.13,.06,2.88,6,.06);
        for(let k=-1;k<=1;k++)box(0x295456,i*3.1+k*.6,5.34,.12,.14,4,.07);
        halo(green,3.1*i,4.9,.2,4,.55);
      }
      box(shadow,0,3.38,1.24,24,.56,2.95);
      trim(0,3.64,1.26,24,.22,2.98);
      trim(0,3.11,1.36,24,.13,2.96);
      trim(0,4.66,2.6,24,.14,.24);
      for(let n=-29;n<=29;n++){
        box(bronze,n*.4,4.12,2.63,.04,.94,.04);
        put(gem,gild,n*.4,4.08,2.63,.12,.285,.065);
        if(n%2===1||n%2===-1){
          bulb(amber,n*.4,3.38,2.81,.046);
          halo(amber,n*.4,3.38,2.87,.38,.68);
        }
      }
    });
    for(let i=0;i<4;i++)tf(s*6.23,0,-4.5-4.15*i,-s*.62,pillar);
  }

  // Small reel banks. Screen art is packed into a four-panel atlas.
  const slots=art(512,192,(c)=>{
    for(let i=0;i<4;i++){
      c.save();c.translate(128*i,0);
      c.fillStyle=['#722337','#12655b','#562654','#894325'][i];
      c.fillRect(0,0,128,192);
      c.strokeStyle='#f9cb71';c.lineWidth=5;c.strokeRect(4,4,120,184);
      c.fillStyle='#180c10';c.fillRect(10,72,108,45);
      c.fillStyle='#ffcc5b';c.font='bold 49px Georgia';c.textAlign='center';c.fillText(['777','$$$','777','$$$'][i],64,58);
      for(let j=0;j<3;j++) {
        c.fillStyle='#ffdb9b';c.fillRect(13+j*35,76,31,37);
        c.fillStyle=j===1?'#0e4b43':'#992137';c.font='bold 28px Georgia';c.fillText(['7','♦','$','♠'][(i+j)%4],29+j*35,105);
      }
      c.fillStyle='#130e1f';c.fillRect(14,127,100,43);
      c.fillStyle='#fba93a';c.font='bold 22px monospace';c.fillText('0'+(128+i*67),64,157);
      c.restore();
    }
  });
  function slot(number){
    box(ink,0,1,0,1.19,2,.82);
    box(oak,0,1.47,.04,1.07,2.62,.76);
    box(merlot,0,.51,.47,1.12,.95,.35);
    box(ink,0,.53,.66,.94,.65,.046);
    box(bronze,0,.49,.7,.66,.17,.12);
    box(shadow,0,.51,.77,.58,.092,.05);
    trim(0,1.05,.55,1.22,.14,.55);
    box(ink,0,1.88,.42,1.05,1.56,.12);
    const corners=[[-.46,1.2],[.46,1.2],[.46,2.59],[-.46,2.59]].map(([x,y])=>new T.Vector3(x,y,.49).applyMatrix4(world));
    screens.push([corners,number%4]);
    for(let n=-1;n<=1;n++)bulb(n===0?green:amber,n*.3,1.14,.735,.07,.043);
    for(let sign of [-1,1]){
      box(bronze,sign*.546,1.88,.39,.079,1.53,.28);
      box(gilt,sign*.537,1.88,.54,.023,1.56,.012);
      beam(gild,0,2.95,sign*.61,2.67,.39,.093);
    }
    trim(0,2.64,.21,1.21,.1,.68);
    for(let n=-2;n<=2;n++){
      let x=n*.216,y=2.808-Math.abs(x)*.165;
      bulb(ivory,x,y,.48,.044);
      halo(amber,x,y,.52,.31,.72);
    }
    halo(number%2?green:amber,0,2.05,.59,1.9,.35);
    const foot=new T.Vector3(0,0,1.46).applyMatrix4(world);
    shadows.push([foot.x,foot.z,1.6,1.46]);
    cyl(bronze,0,.46,1.46,.083,.91,6);
    cyl(gild,0,.09,1.46,.32,.1,8,.65);
    cyl(merlot,0,.96,1.46,.374,.148,10,.92);
    cyl(bronze,0,.855,1.46,.363,.064,10);
  }
  for(const s of [-1,1]){
    for(let n=0;n<10;n++){
      const z=-1.56-n*1.69;
      tf(s*(5.02+.054*Math.sin(n)),0,z,-s*1.05,()=>slot(n+(s<0?3:0)));
      if(n%2===0)halo(green,s*4.52,2.78,z,2.5,.48);
    }
  }
  const ambientGeo = new T.BufferGeometry(), sp=[], si=[], su=[];
  for(const [x,z,w,d] of shadows){
    const i=sp.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      sp.push(x+(u-.5)*w,0,z+(v-.5)*d);su.push(u,v);
    }
    si.push(i,i+2,i+1,i,i+3,i+2);
  }
  ambientGeo.setAttribute('position',new T.Float32BufferAttribute(sp,3));
  ambientGeo.setAttribute('uv',new T.Float32BufferAttribute(su,2));ambientGeo.setIndex(si);
  hall.add(new T.Mesh(ambientGeo,new T.MeshBasicMaterial({
    map:shade,depthWrite:false,transparent:true,opacity:.85
  })));
  const screenPos=[],screenUV=[],screenIx=[];
  for(const [corners,n] of screens){
    const a=screenPos.length/3;
    for(const p of corners)screenPos.push(...p.toArray());
    screenUV.push(n*.25,0,n*.25+.25,0,n*.25+.25,1,n*.25,1);
    screenIx.push(a,a+1,a+2,a,a+2,a+3);
  }
  const screensGeo=new T.BufferGeometry();
  screensGeo.setAttribute('position',new T.Float32BufferAttribute(screenPos,3));
  screensGeo.setAttribute('uv',new T.Float32BufferAttribute(screenUV,2));
  screensGeo.setIndex(screenIx);
  hall.add(new T.Mesh(screensGeo,new T.MeshBasicMaterial({map:slots,color:0x967669})));
  // Swept velvet swags. Faceted pleats keep the scalloped silhouettes sharp.
  const velvetStart=col.length;
  for(const s of [-1,1]){
    const edge=4.16,rail=-.34;
    const uCount=90,vCount=8;
    function pleats(swag) {
      const v0=pos.length/3;
      for(let i=0;i<=uCount;i++){
        const u=i/uCount;
        for(let j=0;j<=vCount;j++){
          const v=j/vCount,fold=Math.sin(u*Math.PI*24+.6*v);
          let x,y,z,value;
          if(swag) {
            x=s*u*edge;
            y=4.88-u**5*.6+v*1.48-.19*Math.sin(Math.PI*u);
            z=rail+.145*fold-.15*Math.sin(Math.PI*v);
            value=.45+.44*fold+.055*Math.sin(u*168);
          } else {
            const pinch=.12+Math.abs(v-.28)*1.1;
            x=s*(edge-.63*pinch+u*2.9*pinch-.085);
            y=.03+v*7.24;
            z=rail+(.075+pinch*.12)*fold;
            value=.43+.39*fold+.12*Math.cos(v*Math.PI*3);
          }
          const color=paint(j===0&&swag?gild:0x9b182c);
          const k=.7*Math.max(.055,value);
          pos.push(x,y,z);col.push(color.r*k,color.g*k,color.b*k);
          if(i>0&&j>0){
            const b=v0+i*(vCount+1)+j;
            ix.push(b-1,b,b-vCount-1,b-1,b-vCount-1,b-vCount-2);
          }
        }
      }
    }
    pleats(true);pleats(false);
    tf(s*(edge+.04),2.12,rail,0,()=>{
      cyl(gild,0,0,0,.306,.13,9);
      put(gem,bronze,-s*.25,-.25,.07,.091,.38,.09);
    });
  }
  const velvetEnd=col.length;
  function chandelier() {
    cyl(bronze,0,1.73,0,.036,3.5,5);
    cyl(gild,0,.71,0,.154,.69,8,.4);
    cyl(bronze,0,.19,0,.1,.48,8,1.5);
    cyl(gild,0,-.045,0,.57,.23,12,1.34);
    cyl(0xffd078,0,-.16,0,.594,.067,12,1,true);
    cyl(bronze,0,-.21,0,.47,.088,12,1.29);
    put(gem,gilt,0,-.42,0,.185,.26,.185);
    for(let i=0;i<10;i++){
      tf(0,0,0,i*tau/10,()=>{
        beam(bronze,.1,.84,.69,.09,0,.028);
        beam(gild,.36,-.14,.98,.025,0,.055);
        cyl(gild,.969,.116,0,.065,.2,6,1.87);
        cyl(0xffdf9b,.969,.292,0,.065,.219,6,1,true);
        bulb(ivory,.969,.475,0,.068,.143);
        halo(amber,.968,.44,.035,.93,.86);
        bulb(0xffd47c,.777,.045,0,.063);
        put(gem,0xe7a96d,.782,-.184,0,.041,.155,.047);
        bulb(ivory,.45,-.292,0,.046,.113);
      });
    }
    halo(amber,0,0,.71,2.5,.67);
    halo(0xd76e28,0,.25,0,5,.38);
  }
  for(const s of [-1,1]){
    tf(s*5.45,5.96,-6.25,0,chandelier);
    tf(s*4.75,5.87,-12.43,0,chandelier);
    tf(s*9.35,6.64,-10.84,0,chandelier);
    halo(0x16dac7,3.48*s,3.42,-3.15,4.75,.42);
    halo(s>0?0x1fb0a1:0xcc3e19,1.67*s,1.67,-1.19,3.9,.22);
    halo(0xfe9744,4.27*s,2.64,-1.7,2.5,.21);
  }

  const geom = new T.BufferGeometry();
  const baked = new T.Float32BufferAttribute(col,3);
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',baked);geom.setIndex(ix);
  hall.add(new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  unit.dispose();gem.dispose();for(const g of sides.values())g.dispose();

  // Soft light discs share one additive mesh and one low-resolution texture.
  const haloMap=art(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#ffffff');g.addColorStop(.1,'#aaaaaa');
    g.addColorStop(.3,'#585858');g.addColorStop(.64,'#181818');g.addColorStop(1,'#000000');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  haloMap.magFilter=T.LinearFilter;
  const hp=[],hu=[],hc=[],hi=[];
  for(const [x,y,z,w,tint,power] of glows){
    const a=hp.length/3;
    const c=paint(tint);
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      hp.push(x+(u-.5)*w,y+(v-.5)*w,z+.01);
      hc.push(c.r*power,c.g*power,c.b*power);hu.push(u,v);
    }
    hi.push(a,a+1,a+2,a,a+2,a+3);
  }
  const glowGeo=new T.BufferGeometry();
  glowGeo.setAttribute('position',new T.Float32BufferAttribute(hp,3));
  glowGeo.setAttribute('uv',new T.Float32BufferAttribute(hu,2));
  glowGeo.setAttribute('color',new T.Float32BufferAttribute(hc,3));glowGeo.setIndex(hi);
  const nightlights=new T.MeshBasicMaterial({
    map:haloMap,blending:T.AdditiveBlending,vertexColors:true,transparent:true,depthWrite:false,fog:false,opacity:.64
  });
  hall.add(new T.Mesh(glowGeo,nightlights));
  const count=106;
  const dust=new Float32Array(count*3),start=[],dustColors=[];
  for(let n=0;n<count;n++){
    start.push([rand()*12-6,rand()*5.4,-rand()*5-.38,.042+rand()*.12]);
    dustColors.push(...paint(n%3?0xfdd987:0x5cffe2).toArray());
  }
  const particles=new T.BufferGeometry();
  const pt = new T.BufferAttribute(dust,3);
  particles.setAttribute('position',pt);
  particles.setAttribute('color',new T.Float32BufferAttribute(dustColors,3));
  const motes=new T.Points(particles,new T.PointsMaterial({
    size:.047,vertexColors:true,blending:T.AdditiveBlending,map:haloMap,
    depthWrite:false,transparent:true,opacity:.88
  }));
  motes.frustumCulled=false;hall.add(motes);
  let wing=-1, loop=-1, raised=false;
  const raise=on=>{
    if(on===raised)return;
    raised=on;
    const verts=geom.attributes.position;
    for(let i=velvetStart+1;i<velvetEnd;i+=3)if(pos[i]>4)verts.array[i]=pos[i]+(on?.99:0);
    verts.needsUpdate=true;
  };
  function update(t,floor=1,cycle=0,portrait=false){
    raise(portrait);
    const next=Math.max(0,Math.min(5,Math.floor((floor-1)/5)));
    if(next!==wing||cycle!==loop){
      wing=next;loop=cycle;
      const dye=[[1,1,1],[.62,1.07,1.18],[.52,.71,1.52],[1.22,.62,1.22],[.37,1.4,1.18],[1.08,.76,.8]][wing]||[1,1,1];
      for(let i=velvetStart;i<velvetEnd;i++)baked.array[i]=col[i]*dye[i%3];
      baked.needsUpdate=true;
      rim.color.setHex([0x6affdb,0x6cdeff,0xb6a1ff,0xff86bd,0x65f9eb,0xff945c][wing]||0x6affdb);
      scene.fog.color.setHex([0x081b23,0x101c29,0x18192b,0x291126,0x042124,0x260f14][wing]||0x081b23);
    }
    nightlights.opacity=.54+.027*Math.sin(t*4.8)+.015*Math.sin(t*7.1);
    for(let i=0;i<count;i++){
      const [x,y,z,speed]=start[i];
      pt.setXYZ(i,x+Math.sin(i+t*.53)*.12,(y+t*speed)%5.4-.25,z);
    }
    pt.needsUpdate=true;
  }
  update(0,1,0);
  return update;
}
