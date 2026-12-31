import * as T from '../vendor/three.module.min.js';

// All models face +Z. Each rigid part is one colored mesh, shared by every
// instance on screen. The simulation owns attack timing and placement.
const PI=Math.PI, TAU=2*PI, {sin,cos,min,max,abs}=Math;
const ink=0x22162b,iron=0x44324d,tin=0x8a8b9b,silver=0xdde6ef,
  white=0xfff5d8,gold=0xf0a71e,bright=0xffdc60,bronze=0xa14d1a,
  red=0xdb261f,ruby=0x921423,hot=0xff682b,teal=0x087b88,mint=0x43e6cb;

function model(build) {
  const pos=[],colors=[],idx=[],c=new T.Color(),v=new T.Vector3();
  const euler=new T.Euler(),mat=new T.Matrix4();
  function shape(g,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    mat.makeRotationFromEuler(euler.set(rx,ry,rz,'YXZ'));
    mat.scale(v.set(w,h,d));mat.setPosition(x,y,z);
    const base=pos.length/3,src=g.attributes.position;
    c.setHex(color);
    for(let i=0;i<src.count;i++){
      v.fromBufferAttribute(src,i).applyMatrix4(mat);
      pos.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);
    }
    if(g.index)for(let i=0;i<g.index.count;i++)idx.push(base+g.index.getX(i));
    else for(let i=0;i<src.count;i++)idx.push(base+i);
  }
  function tri(color,a,b,d){
    const i=pos.length/3;
    pos.push(...a,...b,...d);idx.push(i,i+1,i+2);
    c.setHex(color);
    for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b);
  }
  const block=new T.BoxGeometry(), gem=new T.IcosahedronGeometry(1,0),orb=new T.IcosahedronGeometry(1,1);
  const box=(...a)=>shape(block,...a),rock=(...a)=>shape(gem,...a),ball=(...a)=>shape(orb,...a);
  const tube=(color,x,y,z,rt,rb,h,n=10,rx=0,ry=0,rz=0)=>shape(new T.CylinderGeometry(rt,rb,h,n),color,x,y,z,1,1,1,rx,ry,rz);
  const loop=(color,x,y,z,r,t,rx=0,ry=0,rz=0,n=20)=>shape(new T.TorusGeometry(r,t,5,n),color,x,y,z,1,1,1,rx,ry,rz);
  build({tri,box,rock,ball,tube,loop});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

// A big spring and two rows of staples make the open-jaw warning visible
// even from behind. The lid hinges around its rear pin.
function stapler({box,tube,rock}){
  box(ink,0,.26,0,1.12,.24,1.64);
  box(ruby,0,.39,0,1.16,.18,1.65);
  box(tin,0,.51,.12,1.04,.09,1.33);
  box(ink,0,.555,.57,.81,.04,.29);
  box(iron,0,.67,-.53,.95,.48,.53);
  for(const s of [-1,1]){
    tube(gold,s*.56,.76,-.53,.215,.215,.18,10,0,0,PI/2);
    tube(ink,s*.664,.76,-.53,.12,.12,.035,8,0,0,PI/2);
    box(bright,s*.688,.76,-.53,.015,.036,.16,.5);
    for(let j=0;j<2;j++)rock(ink,s*.43,.15,j*.94-.49,.156,.169,.21);
    for(let j=0;j<3;j++)box(gold,s*.591,.39,.195+j*.17,.025,.13,.08,.25);
  }
  for(let j=-2;j<=2;j++)tube(silver,j*.184,.661,.697,.016,.092,.21,4);
}
function lid({box,ball,rock}){
  box(ink,0,.027,.54,.89,.2,1.45);
  box(silver,0,.04,.52,.95,.11,1.49);
  box(ruby,0,.193,.56,1.03,.22,1.57);
  box(red,0,.349,.54,1.18,.33,1.62);
  box(hot,0,.51,.45,1,.065,1.35);
  box(red,0,.565,.36,.94,.075,1.10);
  for(let j=0;j<3;j++)box(ruby,0,.61,.14+j*.18,.71,.035,.067);
  for(const s of [-1,1]){
    box(ink,s*.273,.314,1.345,.488,.245,.088,0,0,s*.23);
    ball(white,s*.262,.308,1.393,.168,.102,.04);
    rock(ink,s*.224,.295,1.435,.059,.081,.024);
    box(ink,s*.274,.428,1.428,.483,.082,.054,0,0,s*.26);
    box(bright,s*.577,.366,.615,.054,.051,.986);
    for(let j=0;j<2;j++)box(silver,s*(.126+j*.205),-.078,1.159,.074,.245,.137);
  }
}

function kite({tri,box,rock}){
  const nose=[0,.14,.72],top=[0,.52,-.11],tail=[0,.19,-.75],keel=[0,-.04,.06];
  for(const s of [-1,1]){
    const edge=[s*.33,.08,-.09],tip=[s*.9,.315,-.58],fold=[s*.39,.051,-.59];
    tri(teal,nose,edge,top);tri(0x104261,nose,edge,keel);
    tri(mint,top,edge,tail);tri(0x176489,keel,edge,tail);
    tri(white,nose,edge,tip);tri(0xffc759,edge,tip,fold);
    tri(teal,edge,fold,tail);
    tri(teal,[s*.164,.205,.486],[s*.836,.313,-.45],[s*.54,.18,-.222]);
    tri(hot,[s*.58,.273,-.11],[s*.904,.33,-.56],[s*.642,.234,-.285]);
    // Little split ribbon at the back
    tri(red,[s*.19,.154,-.544],[s*.04,.196,-.66],[s*.28,-.179,-1.04]);
    tri(hot,[s*.125,.085,-.75],[s*.24,-.215,-.8],[s*.28,-.179,-1.04]);
    rock(ink,s*.132,.250,.46,.131,.084,.061,0,0,s*.34);
    rock(bright,s*.125,.254,.506,.074,.049,.026,0,0,s*.34);
  }
  box(white,0,.315,-.002,.024,.026,1.47,.022);
  rock(gold,0,.084,.691,.085,.081,.17);
}

function stamp({box,tube,ball,rock,loop}) {
  // Ink pad, recessed brass housing and turned red handle.
  box(ink,0,.13,0,3.34,.26,2.62);
  box(ruby,0,.295,0,3.46,.11,2.73);
  box(bronze,0,.436,0,3.64,.202,2.87);
  box(bright,0,.57,0,3.706,.089,2.90);
  box(gold,0,.656,0,3.60,.116,2.82);
  box(bronze,0,1.08,0,3.29,.81,2.56);
  box(ink,0,1.139,0,3.132,.692,2.588);
  box(gold,0,1.55,0,3.50,.17,2.74);
  box(bright,0,1.683,0,3.36,.105,2.63);
  tube(bronze,0,1.85,0,.95,1.31,.255,18);
  tube(bright,0,2.03,0,1,1,.115,18);
  tube(ink,0,2.22,0,.56,.915,.32,16);
  tube(gold,0,2.395,0,.625,.621,.102,16);
  tube(ruby,0,2.746,0,.72,.49,.607,16);
  ball(0xa01327,0,3.388,0,1.067,.932,1.067);
  tube(red,0,3.37,0,1.05,1.054,.214,16);
  loop(gold,0,3.224,0,1.019,.055,PI/2);
  tube(gold,0,4.249,0,.42,.43,.115,14);
  tube(bright,0,4.346,0,.225,.375,.083,14);
  for(const s of [-1,1]){
    const z=s*1.304;
    box(bronze,0,1.138,z,2.88,.56,.059);
    for(const q of [-1,1]){
      box(ink,q*.661,1.146,z*1.032,1.026,.419,.095,0,0,q*.207);
      box(white,q*.627,1.147,z*1.074,.786,.284,.042,0,0,q*.207);
      ball(ink,q*.474,1.173,z*1.112,.167,.20,.053);
      box(ink,q*.66,1.324,z*1.133,1.28,.153,.091,0,0,q*.229);
      rock(bright,q*1.514,1.125,z*1.021,.102,.098,.075);
      box(gold,q*1.649,1.091,s*.96,.131,.773,.172);
      rock(hot,s*.878,3.52,q*.42,.112,.207,.128);
    }
    // The seal on the side is also visible to someone running past it.
    tube(ink,s*1.706,1.09,0,.544,.544,.147,14,0,0,PI/2);
    tube(red,s*1.817,1.09,0,.44,.44,.119,12,0,0,PI/2);
    loop(bright,s*1.879,1.09,0,.402,.03,0,PI/2);
    box(bright,s*1.89,1.156,0,.04,.349,.091);
    box(bright,s*1.89,.902,0,.04,.093,.093);
    for(let j=0;j<5;j++){
      const a=s*(.49+j*.175);
      box(ink,a,.102,1.32,.11,.145,.054);
    }
  }
}

function tack({tube}){
  tube(silver,0,0,.055,.009,.058,.56,6,PI/2);
  tube(gold,0,0,-.186,.055,.129,.17,8,PI/2);
  tube(teal,0,0,-.267,.162,.162,.064,9,PI/2);
  tube(mint,0,0,-.301,.143,.143,.018,9,PI/2);
}
function wreath({tri,loop,rock}){
  loop(0x619bab,0,0,0,.381,.087,PI/2);
  loop(white,0,.043,0,.37,.055,PI/2);
  for(let i=0;i<9;i++){
    const a=i*TAU/9;
    const p=(u,r,h)=>[cos(u)*r,h,sin(u)*r];
    tri(silver,p(a,.30,.048),p(a+.35,.64,.088),p(a+.26,.392,.135));
    tri(0x5796b7,p(a+.26,.392,.135),p(a+.35,.64,.088),p(a+.564,.37,.057));
    rock(mint,...p(a,.35,.09),.066,.067,.065);
  }
}
function charm(key){
  return ({tube,box,ball,loop,rock})=>{
    if(key==='springs'){
      for(let i=-2;i<=2;i++){
        loop(i%2?0x46d2c7:mint,0,.155*i,0,.292,.068,PI/2,0,.25);
      }
      for(const s of [-1,1])tube(teal,0,.44*s,0,.39,.39,.096,10);
    }else if(key==='reach'){
      // Brass handle and two oversized shears
      for(const s of [-1,1]){
        loop(red,s*.19,-.219,0,.148,.059,0);
        box(tin,s*.08,-.045,0,.091,.292,.074,0,0,-s*.69);
        box(silver,s*.122,.31,0,.118,.593,.07,0,0,-s*.442);
        rock(bright,0,.068,.03,.085,.085,.075);
      }
    }else{
      const large=key==='boots';
      for(const s of [-1,1]){
        box(ink,s*.214,-.236,0,.37,.175,.57);
        box(large?0x463a85:red,s*.214,.03,-.102,.342,.55,.353);
        ball(large?0x574db1:hot,s*.214,-.118,.097,.192,.165,.243);
        box(large?0xc49bee:bright,s*.214,.259,-.105,.39,.126,.38);
        box(gold,s*.214,.069,.088,.186,.11,.047);
        if(!large)rock(hot,s*.214,.057,-.397,.14,.446,.103,-.505);
      }
    }
  };
}

// Cut warning footprints into the ground's level and inclined strips.
// Using a single dynamic draw keeps every stripe visible on the two ramps.
function attackZones(root){
  const g=new T.BufferGeometry(), size=6*5*5*24;
  const pos=new T.BufferAttribute(new Float32Array(size*3),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(size*2),2).setUsage(T.DynamicDrawUsage);
  const info=new T.BufferAttribute(new Float32Array(size*4),4).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',pos);g.setAttribute('uv',uv);g.setAttribute('info',info);
  const m=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      attribute vec4 info;
      varying vec2 local;
      varying vec4 area;
      void main(){
        local=uv;
        area=info;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 local;
      varying vec4 area;
      void main(){
        vec2 d=area.xy-abs(local);
        float kind=area.z, t=area.w;
        float edge=kind<.5?area.x-length(local):min(d.x,d.y);
        if(edge<0.)discard;
        float stripe=step(.66,fract((local.y-abs(local.x)*-.56)*.78-t*1.15));
        if(kind<.5)stripe=step(.68,fract(1.6*length(local)-t*2.));
        if(kind>1.5)stripe=step(.68,fract(.6*(local.x+local.y)));
        float line=step(edge,.14);
        float rush=step(1.-t,edge/min(area.x,area.y));
        vec3 dark=vec3(.54,.019,.125);
        vec3 flash=vec3(1.,.22,.105);
        vec3 result=mix(dark,flash,.43*stripe+.57*rush);
        vec3 border=mix(vec3(1.,.45,.14),vec3(1.,.99,.63),t);
        gl_FragColor=vec4(mix(result,border,line),min(1.,.45+.24*stripe+.22*rush+.52*line));
      }`
  }));
  m.renderOrder=3;m.material.forceSinglePass=true;m.frustumCulled=false;root.add(m);
  const xgrid=[-24,-16,-8,8,16,24],zgrid=[-24,-18,-9,9,18,24];
  const quad=[0,1,2,2,1,3];
  return hazards=>{
    let n=0;
    for(const h of hazards){
      const a=h.yaw||0,s=sin(a),c=cos(a),wx=h.width*.5,wz=(h.length||h.width)*.5;
      const halfX=abs(wx*c)+abs(wz*s),halfZ=abs(wz*c)+abs(wx*s);
      const kind=h.type==='kite'?0:h.type==='stapler'?1:2;
      for(let i=0;i<5;i++){
        const loX=max(xgrid[i],h.x-halfX),hiX=min(xgrid[i+1],h.x+halfX);
        if(hiX<=loX)continue;
        for(let j=0;j<5;j++){
          const loZ=max(zgrid[j],h.z-halfZ),hiZ=min(zgrid[j+1],h.z+halfZ);
          if(hiZ<=loZ||n+6>size)continue;
          for(const k of quad){
            const x=k&1?hiX:loX,z=k&2?hiZ:loZ;
            const y=i%2?max(0,min(3.6,(18-abs(z))*.4)):0;
            pos.setXYZ(n,x,y+.072,z);
            uv.setXY(n,(x-h.x)*c-(z-h.z)*s,(x-h.x)*s+(z-h.z)*c);
            info.setXYZW(n++,wx,wz,kind,h.progress||0);
          }
        }
      }
    }
    m.visible=n>0;g.setDrawRange(0,n);
    if(n)pos.needsUpdate=uv.needsUpdate=info.needsUpdate=true;
  };
}

export function makeCombat(scene){
  const root=new T.Group();root.name='Bell Hill specials';scene.add(root);
  const drawZones=attackZones(root);
  const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
  const marker=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const dummy=new T.Object3D(),color=new T.Color(),layers=[];
  function instances(build,cap,material=paint){
    const mesh=new T.InstancedMesh(model(build),material,cap);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
    mesh.count=0;root.add(mesh);layers.push(mesh);
    return (x,y,z,yaw=0,pitch=0,roll=0,scale=1,f=0)=>{
      if(mesh.count>=cap)return;
      dummy.position.set(x,y,z);
      dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.scale.setScalar(scale);dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count,dummy.matrix);
      mesh.setColorAt(mesh.count++,color.setRGB(1+8*f,1+5*f,1+5*f));
    };
  }
  const jaws=instances(stapler,10),cap=instances(lid,10),wings=instances(kite,10);
  const giant=instances(stamp,1),pin=instances(tack,30),hoop=instances(wreath,6);
  const reward={},tones={boots:0xe4acef,springs:0x52ffff,heels:0xff822a,reach:0xffcf3d};
  for(const key of Object.keys(tones))reward[key]=instances(charm(key),1);
  const podium=instances(({tube,loop})=>{
    tube(ink,0,.084,0,.64,.711,.152,14);
    loop(bright,0,.15,0,.637,.033,PI/2);
    tube(bronze,0,.183,0,.572,.61,.09,14);
  },4);
  const glow=instances(({tube,loop})=>{
    loop(white,0,.24,0,.50,.04,PI/2);
    tube(white,0,1.85,0,.15,.005,.254,5);
  },4,marker);
  const shine=layers[layers.length-1];
  const impression=instances(({box})=>{
    box(0x821024,0,0,0,6.99,.12,9.98);
    for(const s of [-1,1]){
      box(red,s*3.35,.104,0,.278,.08,9.96);
      box(red,0,.104,s*4.84,6.98,.08,.287);
    }
    box(hot,0,.08,-.78,.88,.073,3.77);
    box(hot,0,.08,2.19,.88,.073,.88);
  },1,new T.MeshBasicMaterial({vertexColors:true,opacity:.63,transparent:true,depthWrite:false}));
  return function drawCombat(r,t,home){
    root.visible=!home&&!!(r.keepsakes?.length||r.hazards?.length||r.tacks?.length||r.wreaths?.length||r.mode==='brawl');
    if(!root.visible)return;
    for(const m of layers)m.count=0;
    for(const e of r.foes){
      const {type,x,y,z,yaw:a,action,progress:u=0,flash:f=0}=e;
      const ready=action==='windup',recover=action==='recover';
      if(type==='stapler'){
        const bob=recover?0:.037*abs(sin(t*9+e.id)),angle=ready?.35+u*.43:recover?.025:action==='charge'?.635:.188+.065*sin(t*7);
        jaws(x,y+bob,z,a,0,0,1,f);
        cap(x-.544*sin(a),y+bob+.7,z-.544*cos(a),a,-angle,ready?.04*sin(47*t):0,1,f);
      }else if(type==='kite'){
        const tilt=action==='dive'?.62:recover?.19:ready?-.12:-.05;
        wings(x,y+.125,z,a,tilt,(ready?.04:.176)*sin(5*t+e.id),1,f);
      }else if(type==='boss'){
        const rise=ready?1.3*u*u:recover?0:.13*abs(sin(4*t));
        giant(x,y+rise,z,a,recover?.102*(1-u):0,ready?sin(36*t)*.04:sin(t*5)*.028,1,f);
        const q=e.lastImpact;
        if(q&&r.time-q.time<.27)impression(q.x,q.y+.09,q.z,q.yaw);
      }
    }
    for(const v of r.tacks||[])pin(v.x,v.y,v.z,v.yaw,-Math.atan2(v.vy||0,22),t*4);
    for(const v of r.wreaths||[])hoop(v.x,v.y,v.z,t*6,.22,0,1);
    for(const f of r.keepsakes||[]){
      const {x,y,z,key}=f;
      podium(x,y,z);glow(x,y,z,t);
      shine.setColorAt(shine.count-1,color.setHex(tones[key]));
      reward[key]?.(x,y+1.06+sin(t*3+x)*.092,z,t*1.36);
    }
    for(const m of layers){
      m.visible=m.count!==0;
      if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
    }
    drawZones(r.hazards||[]);
  };
}
