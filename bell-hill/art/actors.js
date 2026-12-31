import * as T from '../vendor/three.module.min.js';

// The local origin is between the soles. Actors face +Z. Build the painted
// parts just once; a flower, for example, adds no draw calls to the rig.
const hillActors = (() => {
  const PI = Math.PI, TAU = PI * 2, {cos, sin, min, max} = Math;
  const ivory=0xffedcc, coal=0x221827, navy=0x30304c, hide=0x532f29;
  const brass=0xe99224, light=0xffda63, bronze=0x9e481d, cuff=0xffd999;
  const red=0xef4816, redDeep=0xa71e11, skin=0xf6a06a, skinD=0xcf663f;
  function group(p,x=0,y=0,z=0) {
    const node = new T.Group();
    node.position.set(x,y,z);
    if(p) p.add(node);
    return node;
  }

  // All geometry is generated in memory. Batch each rigid part into a
  // single mesh; use the same batches as templates for the crowd.
  function workshop() {
    const paint = new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
    const unitBox=new T.BoxGeometry(), pebble=new T.IcosahedronGeometry(1,0);
    const rounded=new T.IcosahedronGeometry(1,1), unitY=new T.Vector3(0,1,0);
    const m=new T.Matrix4(), offset=new T.Vector3(), scale=new T.Vector3(), v=new T.Vector3();
    const q=new T.Quaternion(), rot=new T.Euler(), col=new T.Color();
    function batch() {
      const verts=[], colors=[], indices=[];
      function shape(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,quat=null) {
        m.compose(offset.set(x,y,z),quat || q.setFromEuler(rot.set(rx,ry,rz)),scale.set(w,h,d));
        const base=verts.length/3, a=g.attributes.position, index=g.index;
        col.setHex(c);
        for(let i=0;i<a.count;i++) {
          v.fromBufferAttribute(a,i).applyMatrix4(m);
          verts.push(v.x,v.y,v.z);
          colors.push(col.r,col.g,col.b);
        }
        if(index) for(let i=0;i<index.count;i++) indices.push(base+index.getX(i));
        else for(let i=0;i<a.count;i++) indices.push(base+i);
      }
      const box=(...args)=>shape(unitBox,...args);
      const blob=(...args)=>shape(pebble,...args);
      const ball=(...args)=>shape(rounded,...args);
      function tube(c,x,y,z,top,bottom,height,n=10,rx=0,ry=0,rz=0,depth=1) {
        shape(new T.CylinderGeometry(top,bottom,height,n),c,x,y,z,1,1,depth,rx,ry,rz);
      }
      function hoop(c,x,y,z,r,t,rx=0,ry=0,rz=0,n=14) {
        shape(new T.TorusGeometry(r,t,5,n),c,x,y,z,1,1,1,rx,ry,rz);
      }
      function line(c,a,b,r,cap=r,n=6) {
        const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
        const len=dir.length();
        q.setFromUnitVectors(unitY,dir.normalize());
        shape(new T.CylinderGeometry(cap,r,len,n),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,1,1,1,0,0,0,q);
      }
      function tri(c,a,b,d) {
        const base=verts.length/3;
        verts.push(...a,...b,...d);indices.push(base,base+1,base+2);
        col.setHex(c);
        for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b);
      }
      function geometry(){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
        g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
        return g;
      }
      function mount(parent){const mesh=new T.Mesh(geometry(),paint);parent.add(mesh);return mesh;}
      return {box,blob,ball,tube,hoop,line,tri,geometry,mount};
    }
    return {batch,paint};
  }

  function marigold(b,x,y,z,r,face=1) {
    b.blob(0xbe3905,x,y,z,r*1.17,r*1.17,r*.56);
    for(let i=0;i<7;i++) {
      const a=i*TAU/7;
      b.blob(i%2?0xff9310:0xffb716,x+r*.66*cos(a),y+r*.66*sin(a),z+face*r*.32,
             r*.59,r*.49,r*.49,0,0,a);
    }
    b.blob(0xffdc28,x,y,z+face*r*.65,r*.65,r*.65,r*.47);
    b.blob(0xf47806,x,y,z+face*r*.97,r*.29,r*.29,r*.21);
  }

  function wreath(b){
    b.hoop(0x284229,0,.346,-.22,.286,.059,0,0,0,22);
    for(let i=0;i<11;i++) {
      const a=TAU*i/11, j=a+.29;
      b.blob(i%2?0x416521:0x677d1e,.347*cos(j),.346+.347*sin(j),-.246,.085,.036,.037,0,0,j+.54);
      b.blob(0x364d22,.225*cos(j),.346+.225*sin(j),-.251,.076,.03,.033,0,0,j+2.49);
      marigold(b,.29*cos(a),.346+.29*sin(a),-.269,.081+.009*sin(3*a),-1);
    }
    for(const side of [-1,1]){
      b.blob(0xc52424,side*.05,.07,-.343,.066,.049,.04,0,0,side*.35);
      b.box(0xd92b21,.039*side,-.014,-.34,.045,.144,.016,.15,0,.32*side);
    }
  }

  function floristHead(b) {
    const silver=0xddd4e1, soft=0xac9bb0;
    b.ball(skin,0,.175,.022,.199,.215,.186);
    b.ball(skin,0,.079,.089,.147,.123,.137);
    b.ball(soft,0,.24,-.052,.238,.209,.22);
    b.ball(silver,0,.29,-.052,.232,.18,.222);
    for(const s of [-1,1]) {
      // Swept silver locks and curls at the temples.
      for(let k=0;k<3;k++) b.ball([0xc8bace,0xf0e4e3,0xffefe3][k],
        s*(.166-.027*k),.253+.047*k,.035,.08,.109,.193,-.29,0,s*(.29+.21*k));
      b.ball(skinD,s*.18,.141,.005,.056,.065,.05);
      b.hoop(light,s*.206,.066,.028,.039,.013,0,s*.58);
      b.ball(0x67403a,s*.099,.178,.174,.067,.046,.027,0,0,.14*s);
      b.ball(ivory,s*.1,.175,.19,.048,.032,.024);
      b.ball(0x372029,s*.084,.175,.213,.02,.027,.008);
      b.line(coal,[s*.036,.2,.231],[s*.164,.26,.176],.021,.012);
      b.blob(0xf88d65,s*.115,.111,.176,.057,.031,.027);
      b.line(0x7d3525,[0,.049,.223],[s*.08,.066,.202],.007,.005);
    }
    b.line(skinD,[0,.166,.202],[0,.091,.311],.046,.01,7);
    b.ball(0xffb879,0,.148,.231,.032,.035,.045);
    b.ball(soft,0,.427,-.16,.179,.143,.16);
    for(let j=0;j<6;j++) {
      const a=j*TAU/6;
      b.ball([0xf3e2dc,0xbeacbf,0xd9cbd7][j%3],.086*cos(a),.445+.079*sin(a),-.186,
             .103,.087,.133,-.35,.24,a+.35);
    }
    b.hoop(brass,0,.366,-.108,.133,.02,PI*.39);
    marigold(b,-.148,.393,-.035,.073);
    marigold(b,-.11,.359,-.259,.053,-1);
  }

  function bellHead(b){
    // Narrow waist, deep lip, raised brass bands, dark eye cutouts.
    const tiers=[
      [-.042,.397,bronze],[-.014,.40,light],[.027,.378,brass],
      [.057,.36,0xf7af3c],[.126,.312,brass],[.275,.267,0xd58021],
      [.345,.264,brass],[.37,.259,light],[.423,.194,brass],[.446,.095,light]
    ];
    for(let j=1;j<tiers.length;j++){
      const [a,r]=tiers[j-1], [y,w,c]=tiers[j];
      b.tube(c,0,(a+y)/2,0,w,r,y-a,16);
    }
    b.tube(0x482325,0,-.044,0,.369,.368,.005,16);
    b.hoop(0xf5a73a,0,.505,0,.085,.032);
    b.hoop(light,0,.505,.023,.085,.011);
    b.hoop(bronze,0,.333,0,.266,.012,PI/2);
    b.hoop(bronze,0,.062,0,.358,.011,PI/2);
    b.hoop(light,0,.078,0,.349,.01,PI/2);
    for(let k=0;k<12;k++) {
      const a=k*TAU/12;
      b.blob(light,.271*sin(a),.297,.271*cos(a),.027,.048,.019,0,a);
      b.blob(light,.34*sin(a),.105,.34*cos(a),.019,.019,.019);
    }
    for(const s of [-1,1]) {
      b.ball(coal,s*.099,.207,.266,.081,.055,.025,0,.3*s,.32*s);
      b.ball(ivory,s*.092,.202,.28,.054,.031,.019);
      b.ball(coal,s*.069,.2,.299,.022,.026,.012);
      b.line(bronze,[s*.023,.231,.309],[s*.181,.28,.241],.014,.011);
      b.line(light,[s*.023,.244,.309],[s*.181,.293,.241],.012,.009);
      b.blob(0xffc752,s*.146,.191,-.259,.04,.095,.024,0,-.47*s,s*.46);
    }
    b.blob(light,0,.188,-.306,.054,.084,.022);
  }

  function coatPanel(b,s) {
    // Four tapered strips, open at the back, on two articulated tails.
    const seam=(u,v)=>[s*(.025+u*(.244+v*.186)+v*.027),-.022-.587*v+.16*v*u,
                       -.152-.245*v+u*u*(.23+.128*v)];
    for(let i=0;i<4;i++){
      const u=i/4, w=(i+1)/4;
      b.tri(i%2?0xd7340c:red,seam(u,0),seam(w,0),seam(u,1));
      b.tri(red,seam(w,0),seam(w,1),seam(u,1));
      b.line(brass,seam(u,.898),seam(w,.898),.01);
      b.line(redDeep,seam(u,1),seam(w,1),.012);
    }
    b.line(0xff951e,seam(0,0),seam(0,1),.011);
    b.blob(light,...seam(.41,.767),.031,.046,.023,0,0,-s*.36);
  }

  function torso(b,bruno){
    b.tube(bruno?ivory:red,0,.324,0,bruno?.448:.27,bruno?.28:.185,.46,10,0,0,0,.71);
    b.ball(navy,0,.04,0,bruno?.34:.238,.155,bruno?.237:.176);
    b.tube(coal,0,.131,0,bruno?.325:.213,bruno?.33:.225,.099,12,0,0,0,.738);
    b.box(brass,0,.134,bruno?.242:.166,.125,.094,.027);
    b.box(hide,0,.134,bruno?.258:.181,.083,.057,.013);
    b.tube(skinD,0,.58,0,.107,.12,.182);
    for(const s of [-1,1]) {
      if(bruno){
        b.box(navy,s*.185,.351,.232,.101,.45,.027,.073,0,-s*.172);
        b.box(navy,s*.135,.336,-.228,.097,.553,.034,-.092,0,-s*.5);
        b.box(light,s*.156,.247,.25,.121,.039,.035);
        b.box(brass,s*.156,.146,.243,.101,.094,.043);
        b.box(coal,s*.156,.152,.27,.074,.061,.019);
      }else{
        b.line(redDeep,[s*.182,.585,.092],[s*.028,.335,.167],.062,.012);
        b.line(ivory,[s*.072,.577,.104],[s*.008,.396,.187],.046,.009);
        b.line(hide,[s*.217,.548,-.142],[s*.125,.134,.09],.024);
      }
    }
    for(let i=0;i<3;i++)b.blob(brass,0,.233+i*.077,(bruno?.212:.144)+i*.011,.022,.022,.022);
    if(!bruno)wreath(b);
  }

  function shears(b) {
    for(const s of [-1,1]){
      b.line(hide,[s*.049,-.118,0],[0,.12,0],.032,.023);
      b.hoop(0xf29f2b,s*.044,-.088,0,.032,.009,0,0,0,8);
      b.tri(0xb1c4d5,[0,.1,0],[s*.145,.48,0],[s*.103,.221,0]);
      b.tri(0xf8ffff,[0,.1,-.004],[s*.145,.48,-.004],[s*.046,.255,-.015]);
      b.tri(0x616886,[0,.1,.003],[s*.145,.48,.003],[s*.046,.255,.015]);
      b.line(0x636179,[0,.1,0],[s*.095,.218,0],.016,.01);
    }
    b.tube(brass,0,.117,0,.039,.039,.06,9,PI/2);
  }

  function mallet(b) {
    b.tube(hide,0,.094,0,.047,.043,.65);
    b.tube(bronze,0,-.209,0,.055,.053,.045);
    b.tube(0xeeb37b,0,.436,0,.197,.197,.488,12,0,0,PI/2);
    for(const s of [-1,1]) {
      b.tube(hide,s*.161,.436,0,.207,.207,.064,12,0,0,PI/2);
      b.tube(cuff,s*.246,.436,0,.179,.179,.029,12,0,0,PI/2);
      for(let j=0;j<6;j++) {
        b.blob(brass,s*.161,.436+.207*cos(j*PI/3),.207*sin(j*PI/3),.02,.018,.018);
      }
    }
  }
  function hero(kind) {
    const bruno=kind==='bruno', {batch}=workshop();
    const root=group(), hip=group(root,0,.75,0), body=group(hip), head=group(body,0,.563,.028);
    const rig=[];
    let b=batch();torso(b,bruno);b.mount(body);
    b=batch();(bruno?bellHead:floristHead)(b);b.mount(head);
    for(const s of [-1,1]) {
      const thigh=group(hip,s*(bruno?.173:.122),0,0);
      const shin=group(thigh,0,-.318,0), boot=group(shin,0,-.314,0);
      const w=bruno?1.31:1;
      b=batch();b.tube(navy,0,-.163,0,.124*w,.095*w,.35,8);
      b.line(0x49415c,[s*.122*w,0,0],[s*.097*w,-.323,0],.008);b.mount(thigh);
      b=batch();b.ball(navy,0,-.036,0,.104*w,.141,.111*w);
      b.tube(coal,0,-.218,0,.088*w,.071*w,.235);
      b.tube(bruno?0x53506b:hide,0,-.122,0,.107*w,.102*w,.086);
      b.tube(bruno?hide:0xb85d1e,0,-.24,0,.084*w,.085*w,.036);
      b.box(brass,0,-.237,.086*w,.048,.042,.019);b.mount(shin);
      b=batch();b.ball(hide,0,-.027,.062*w,.103*w,.092,.178*w);
      b.box(coal,0,-.093,.067*w,.202*w,.052,.337*w);
      b.ball(0x352330,0,-.04,.15*w,.104*w,.069,.113*w);b.mount(boot);
      const arm=group(body,s*(bruno?.435:.259),.498,0);
      const elbow=group(arm,0,-.293,0);
      const hand=group(elbow,0,-.285,.012);
      b=batch();
      b.ball(bruno?ivory:red,0,-.042,0,.119*w,.145*w,.126*w);
      b.tube(bruno?skin:red,0,-.191,0,.118*w,.078*w,.29);
      if(bruno)b.tube(cuff,0,-.127,0,.166,.172,.076);
      b.mount(arm);
      b=batch();
      b.ball(bruno?skin:red,0,-.093,0,bruno?.155:.091,.192,bruno?.149:.094);
      if(bruno){
        b.line(navy,[s*.151,-.016,0],[s*.151,-.147,0],.012);
        b.line(navy,[s*.151,-.072,-.041],[s*.151,-.072,.041],.011);
        for(const j of [-1,1])b.line(navy,[s*.151,-.147,0],[s*.143,-.115,j*.052],.012);
      } else {
        b.tube(ivory,0,-.178,0,.105,.094,.094);
        b.tube(hide,0,-.25,0,.067,.067,.09);
      }
      b.mount(elbow);
      b=batch();b.ball(bruno?skin:hide,0,0,0,.087*w,.09*w,.084*w);
      for(let k=0;k<3;k++)b.ball(skin,s*.04*w,(k-1)*.042*w,.037*w,.052*w,.035*w,.055*w);
      b.mount(hand);
      const weapon=group(hand,0,0,.025);
      if(s===1){b=batch();(bruno?mallet:shears)(b);b.mount(weapon);}
      const tail=group(body,0,.125,0);
      if(!bruno){b=batch();coatPanel(b,s);b.mount(tail);}
      rig.push({s,arm,elbow,hand,weapon,tail,thigh,shin,boot});
    }
    let gait=0,last=-1;
    function animate(t,speed=0,air=false,slide=false,strike=0){
      const dt=last<0?0:max(0,min(.1,t-last));last=t;
      const run=min(1,speed/6), wave=Math.sin(t*3), hit=max(0,min(1,strike)), swing=sin(PI*hit);
      gait+=dt*(7+min(speed,14)*1.12);
      const step=sin(gait)*run;
      hip.position.y=slide?.346:air?.713:.744+run*(.035-.042*cos(gait*2))+.007*wave;
      body.rotation.set(slide?-.63:air?.1:.035+run*.24+.007*wave+.16*swing,
        -.19*step-.62*swing,air?.145:slide?.25:-.063*step);
      head.rotation.set(-.07*run+.05*wave,-body.rotation.y*.6,bruno?.07*step:.022*wave);
      for(const {s,arm,elbow,hand,weapon,tail,thigh,shin,boot} of rig) {
        const phase=s*step,fold=max(0,-s*cos(gait))*run;
        thigh.rotation.set(slide?(s>0?-1.47:-1.82):air?(s>0?-1.15:.26):-.09+.63*phase-.26*fold,0,s*.105);
        shin.rotation.x=slide?(s>0?.6:1.25):air?.79:.16+.89*fold;
        boot.rotation.x=slide?-.18:air?.38:-.07-.27*fold;
        const reach=s===1?swing:0;
        const armPose=slide?.32:air?-.25:-phase*.68-.24-(s===1?.23:0);
        arm.rotation.set(armPose*(1-reach)-1.51*reach,-.38*reach,
          s*((air?1.12:slide?.71:.19+.11*run)*(1-reach)+.32*reach));
        const bend=slide?-.26:air?-.53:-.69-.39*run+.25*phase;
        elbow.rotation.x=bend*(1-reach)-.3*reach;
        hand.rotation.x=-(arm.rotation.x+elbow.rotation.x)+.25+.17*phase;
        weapon.rotation.set(.18+.64*swing,-.14,-.41-.17*swing);
        tail.rotation.set(slide?.19:air?.47:.04+.36*run+.084*phase,0,s*(.023+.091*run));
      }
    }
    animate(0);
    return {root,animate};
  }

  function swarm(scene,maxCount){
    const {batch,paint}=workshop(), all=[];
    function instances(g){
      const inst=new T.InstancedMesh(g,paint,maxCount);
      inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
      inst.frustumCulled=false;
      inst.count=0;all.push(inst);scene.add(inst);
      return inst;
    }
    let b=batch();
    b.box(coal,0,.205,0,.334,.422,.21);
    b.tri(ivory,[-.116,.421,.108],[.116,.421,.108],[0,.2,.108]);
    b.tri(0xff4327,[-.039,.425,.116],[.039,.425,.116],[0,.221,.116]);
    b.box(0x5a4363,0,.086,.107,.335,.046,.017);
    b.box(brass,0,.086,.119,.051,.041,.018);
    const torsoMesh=instances(b.geometry());
    b=batch();
    b.box(0xffe6bc,0,.19,0,.646,.409,.272);
    b.box(0xb46b4b,0,.187,0,.657,.379,.222);
    for(const d of [-1,1]) {
      const z=d*.139;
      b.tri(0xb46b4b,[-.322,.394,z],[.322,.394,z],[0,.115,z]);
      b.tri(0xfff8dd,[-.32,.397,z+d*.002],[.32,.397,z+d*.002],[0,.146,z+d*.002]);
      for(const s of [-1,1])b.box(0xd6a070,s*.234,.062,z,.212,.012,.006,0,0,s*-.6);
    }
    b.tube(0xbb1020,0,.159,0,.083,.083,.337,8,PI/2);
    b.tube(0xff5233,0,.159,0,.055,.055,.352,8,PI/2);
    b.box(0x80152b,0,.16,0,.037,.037,.356,0,0,.785);
    const letter=instances(b.geometry());
    b=batch();b.box(0x331e34,0,-.143,0,.103,.31,.102);
    b.box(0xeccdb5,0,-.31,0,.105,.051,.103);
    b.box(coal,0,-.364,.018,.112,.111,.143);
    const arms=[instances(b.geometry())];arms.push(instances(arms[0].geometry));
    b=batch();b.box(coal,0,-.231,0,.117,.486,.119);
    b.box(0x281528,0,-.462,.052,.148,.1,.219);
    const legs=[instances(b.geometry())];legs.push(instances(legs[0].geometry));
    b=batch();
    for(let j=-1;j<=1;j++)b.tube(light,j*.192,.457,0,.013,.105,j===0?.274:.208,5);
    b.box(brass,0,.367,0,.542,.072,.29);
    const crown=instances(b.geometry());
    const placement=new T.Matrix4(), local=new T.Matrix4(), result=new T.Matrix4();
    const facing=new T.Quaternion(), axis=new T.Vector3(0,1,0), rot=new T.Euler();
    const pos=new T.Vector3(), scale=new T.Vector3(), tint=new T.Color(), headTint=new T.Color();
    function put(obj,i,x,y,z,rx,rz,c){
      local.makeRotationFromEuler(rot.set(rx,0,rz));local.setPosition(x,y,z);
      result.multiplyMatrices(placement,local);
      obj.setMatrixAt(i,result);obj.setColorAt(i,c);
    }
    return function drawEnemies(enemies,t){
      const count=min(maxCount,enemies.length);let crowned=0;
      for(let i=0;i<count;i++) {
        const a=enemies[i], elite=!!a.elite, size=elite?1.55:1;
        const gait=t*(elite?7.7:10.2)+i*1.314, walk=sin(gait), f=min(1,max(0,a.flash||0));
        pos.set(a.x,a.y+size*(.535+.04*walk*walk),a.z);
        placement.compose(pos,facing.setFromAxisAngle(axis,a.yaw),scale.setScalar(size));
        tint.setRGB((elite?10:1)+f*34,1+f*20,1+f*13);
        headTint.setRGB(1+f*2,(elite?.58:1)+f*2,(elite?.24:1)+f*2);
        put(torsoMesh,i,0,0,0,.18,.066*walk,tint);
        put(letter,i,0,.452,.113,-.04,.135*walk,headTint);
        if(elite)put(crown,crowned++,0,.452,.113,-.04,.135*walk,headTint);
        for(let j=0;j<2;j++) {
          const s=j*2-1;
          put(legs[j],i,s*.092,.026,0,s*.62*walk,s*.085,tint);
          put(arms[j],i,s*.174,.37-.016*s*walk,.07,-.7-s*.71*walk,s*.31,tint);
        }
      }
      for(const inst of all){
        inst.count=inst===crown?crowned:count;
        if(inst.count){
          inst.instanceMatrix.needsUpdate=true;
          inst.instanceColor.needsUpdate=true;
        }
      }
    };
  }
  return {hero,swarm};
})();
export function makeHero(kind){return hillActors.hero(kind);}
export function makeSwarm(scene,max){return hillActors.swarm(scene,max);}
