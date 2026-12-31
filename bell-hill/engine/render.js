import * as T from '../vendor/three.module.min.js';
import {mix,clamp} from './core.js';
import {ground} from './motion.js';
import {makeTown} from '../art/town.js';
import {makeHero,makeSwarm} from '../art/actors.js';
import {makeCombat} from '../art/combat.js';

// The upper terraces have walls tight enough that moving the camera over them
// can cause an abrupt top-down view. Only cut out the section between the camera
// and the hero. The floor beneath the hero and hazards stay visible.
function cutaway(town){
  const hero = {value:new T.Vector3(0,100,0)};
  for(const mesh of town.children){
    const m=mesh.material;
    if(!m||!['limestone','cut masonry','painted town'].includes(m.name))continue;
    const prior=m.onBeforeCompile;
    m.customProgramCacheKey=()=>'terrace-'+m.name;
    m.onBeforeCompile=(shader,renderer)=>{
      prior.call(m,shader,renderer);
      shader.uniforms.hillHero=hero;
      const head='uniform vec3 hillHero; varying vec4 hillMask;\n';
      shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 offset=position-hillHero;
        vec3 view=hillHero-cameraPosition;
        float along=dot(offset,-view)/max(dot(view,view),0.001);
        hillMask=vec4(offset + view*along,along);`);
      shader.fragmentShader=head+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        if(hillMask.w>0.002 && hillHero.y<4.6){
          vec3 p=hillMask.xyz;
          float y=p.y+(cameraPosition.y-hillHero.y)*hillMask.w+hillHero.y;
          float falloff=dot(p,p);
          if(y>max(0.06,hillHero.y-.95) && falloff<5.29){
            float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
            if(falloff<3.3+1.99*d) discard;
          }
        }`);
    };
  }
  return hero.value;
}
export function makeView(canvas){
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
  const renderer=new T.WebGLRenderer({canvas,antialias:!touch,alpha:false,powerPreference:touch?'default':'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.06,155);
  scene.fog=new T.Fog(0xf8c4ac,31,100);scene.background=new T.Color(0xf9c1a9);
  const hemi=new T.HemisphereLight(0xfff2ef,0xffcaad,1.95);
  const sun=new T.DirectionalLight(0xffead2,2.25);
  sun.position.set(-18,30,15);scene.add(hemi,sun);
  const sky=new T.Mesh(new T.SphereGeometry(124,28,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying float h;void main(){h=position.y/124.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(1.,.81,.66),vec3(.40,.63,.83),smoothstep(-.03,.48,h)),1.);}'
  }));scene.add(sky);
  const town=makeTown(scene), heroMask=cutaway(town);
  if(touch)for(const m of town.children){if(m.material?.map)m.material.map.anisotropy=2}
  const drawCombat=makeCombat(scene), envelopes=[];
  const tintMap={ink:0xff172e,slam:0xffb532,swing:0xfff1bc,paper:0xffefd2,pin:0x7ffff1,petal:0xff7a19};
  const actors={mags:makeHero('mags'),bruno:makeHero('bruno')};
  for(const a of Object.values(actors))scene.add(a.root);
  const drawSwarm=makeSwarm(scene,320);
  const frustum=new T.Frustum(),projView=new T.Matrix4(),bounds=new T.Sphere(),eye=new T.Vector3();
  function inView(e){
    bounds.center.set(e.x,e.y+(e.elite?1:.7),e.z);
    bounds.radius=e.elite?1.95:1.26;
    if(!frustum.intersectsSphere(bounds))return false;
    // A single envelope crossing the near plane can fill a phone display.
    // Skip only bodies right in front of the lens, well behind the hero.
    eye.copy(bounds.center).applyMatrix4(camera.matrixWorldInverse);
    return eye.z< -1.8 || Math.abs(eye.x)>.8 || Math.abs(eye.y)>1;
  }
  const obj=new T.Object3D(),color=new T.Color();
  function batch(geo,mat,n){
    const mesh=new T.InstancedMesh(geo,mat,n);
    mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
    let i=0;return {push(x,y,z,w,h,d,a,b,c,hex){
      if(i>=n)return;
      obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(a,b,c,'YXZ');obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix);
      if(hex!==undefined)mesh.setColorAt(i,color.setHex(hex));i++;
    },end(){mesh.count=i;i=0;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}};
  }
  const shadow=batch(new T.CircleGeometry(1,14),new T.MeshBasicMaterial({color:0x3a2131,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),324);
  const warning=new T.Mesh(new T.CircleGeometry(2.85,48),new T.MeshBasicMaterial({color:0xe32335,opacity:.38,transparent:true,side:T.DoubleSide,depthWrite:false}));
  warning.rotation.x=-Math.PI/2;scene.add(warning);
  const stamp=batch(new T.OctahedronGeometry(.16),new T.MeshBasicMaterial({color:0xffdd58}),270);
  const flowers=batch(new T.IcosahedronGeometry(.14,0),new T.MeshLambertMaterial(),560);
  const ring=batch(new T.RingGeometry(.932,1,56),new T.MeshBasicMaterial({transparent:true,opacity:.79,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),68);
  const fleck=batch(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),440);
  function oval(x,z,q){
    const y=ground(x,z);
    const slope=(ground(x,z+.02)-ground(x,z-.02))/.04;
    shadow.push(x,y+.028,z,q,q*.76,1,-Math.PI*.5-Math.atan(slope),0,0);
  }
  let scale=1,sampleTime=0,sampleCount=0,warmup=1.5;
  function resize(){
    const w=innerWidth,h=innerHeight;
    if(w<1||h<1)return;
    const maxRatio=touch?1.3:1.7;
    const pixels=touch?840000:2200000;
    const ratio=Math.min(maxRatio,devicePixelRatio,Math.sqrt(pixels/(w*h)))*scale;
    renderer.setDrawingBufferSize(w,h,ratio);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
  }
  // Lower the cost of shading on slower phones. A short stall or coming back
  // from the app switcher must not lower the resolution for a whole run.
  function adapt(dt){
    if(warmup>0){warmup-=dt;return}
    if(dt<=0)return;
    sampleTime+=dt;sampleCount++;
    if(sampleTime<2.4||sampleCount<20)return;
    const fps=sampleCount/sampleTime,old=scale;
    if(fps<28)scale=Math.max(.70,scale-.15);
    else if(fps>50)scale=Math.min(1,scale+.08);
    sampleTime=sampleCount=0;
    if(scale!==old){resize();warmup=1.5}
  }
  addEventListener('resize',resize);resize();
  let lift=1.5,boomRise=0;
  const look={yaw:0,pitch:.355,follow:touch};
  function draw(r,alpha,dt,home=false,now=0){
    const p=r.player,t=home?now:r.time;
    if(touch&&!home&&r.phase==='live')adapt(dt);
    const x=mix(p.px,p.x,alpha),y=mix(p.py,p.y,alpha),z=mix(p.pz,p.z,alpha);
    const wide=camera.aspect>1.06;
    const fov=home||wide?56:clamp(56+(1-camera.aspect)*24,56,72);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    if(home){
      const off=wide?-.56*Math.min(camera.aspect,2.1):0;
      camera.position.set(x+off,y+(wide?1.33:1.55),z+(wide?2.94:3.9));
      camera.lookAt(x+off,y+(wide?1.04:.35),z);
      lift=1.5;boomRise=0;heroMask.set(0,100,0);
    }else{
      // Keep the landing in frame even during a fast drop to the lower street.
      lift=clamp(mix(lift,y+1.38,1-Math.exp(-dt*15)),y+1,y+1.87);

      const c=Math.cos(look.yaw),s=Math.sin(look.yaw),elev=look.pitch;
      const distance=wide?6.3:7.7,back=distance*Math.cos(elev),rise=Math.sin(elev)*distance;
      let desired=0;
      for(let j=1;j<=12;j++){
        const u=j/12,terrain=ground(x-s*back*u,z+c*back*u);
        desired=Math.max(desired,terrain+.8-lift-rise*u);
      }
      boomRise=mix(boomRise,Math.min(2.5,desired),1-Math.exp(-dt*8));
      const cx=x-s*back,cz=z+c*back;
      const cy=Math.max(ground(cx,cz)+.32,lift+rise+boomRise);
      // Steep steps need the reveal. Leave the ramp completely intact when
      // the lower part of the hero is visible over it.
      let blocked=false;
      for(let j=1;j<=16;j++){
        const u=j/16;
        if(ground(x-s*back*u,z+c*back*u)>mix(y+.15,cy,u)){blocked=true;break}
      }
      if(blocked)heroMask.set(x,y+.96,z);else heroMask.set(0,100,0);
      camera.position.set(cx,cy,cz);
      camera.lookAt(x,lift,z);
    }
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const hero=actors[r.kind];
    for(const a of Object.values(actors))a.root.visible=a===hero;
    hero.root.position.set(x,y,z);
    hero.root.rotation.y=home?-.42+Math.sin(t*.85)*.08:p.yaw;
    hero.animate(t,home?0:Math.hypot(p.vx,p.vz),p.air,p.slide>0,r.strike);
    envelopes.length=0;
    oval(x,z,.62);
    if(!home)for(const e of r.foes){
      if(e.type!=='stapler'&&e.type!=='kite'&&e.type!=='boss'&&inView(e))envelopes.push(e);
      oval(e.x,e.z,e.type==='boss'?1.65:e.elite?.8:e.type==='stapler'?.72:.47);
    }
    drawSwarm(envelopes,t);
    drawCombat(r,t,home);
    shadow.end();
    for(const d of r.drops)stamp.push(d.x,d.y+.37+Math.sin(3*t+d.x)*.065,d.z,1,1.45,1,0,t*2,0);
    stamp.end();
    for(const f of r.flowers){
      const petals=touch?4:6;
      for(let k=0;k<petals;k++){
        const theta=k*2*Math.PI/petals;
        flowers.push(f.x+.17*Math.cos(theta),f.y+.17,f.z+.17*Math.sin(theta),1,.72,1,0,theta,0,k%2?0xff8e17:0xffae23);
      }
      flowers.push(f.x,f.y+.23,f.z,1,.92,1,0,0,0,0x803b10);
    }
    flowers.end();
    warning.visible=!!r.warning;
    if(r.warning){
      const w=r.warning,u=1-(w.at-r.time)/1.38;
      const slope=(ground(w.x,w.z+.05)-ground(w.x,w.z-.05))/.1;
      warning.rotation.x=-Math.PI/2-Math.atan(slope);
      warning.position.set(w.x,w.y+.075,w.z);
      warning.material.opacity=.29+.18*u;
      for(const size of [2.85,2.85*u])ring.push(w.x,w.y+.1,w.z,size,size,1,warning.rotation.x,0,0,0xf3282c);
    }
    for(const f of r.fx){
      const u=clamp(f.age/.35,0,1),sz=(1-(1-u)**3)*f.radius;
      const tint=tintMap[f.kind]||0xfff8de;
      if(f.kind!=='paper'&&f.kind!=='pin'&&u<.72)ring.push(f.x,f.y+.15,f.z,sz,sz,1,-Math.PI/2,0,0,tint);
      for(let i=0;i<(touch?4:7);i++){
        const a=i*2.692+f.x,w=.19*(1-u);
        fleck.push(f.x+Math.cos(a)*sz,f.y+.2+Math.sin(Math.PI*u)*(.45+i*.112),f.z+Math.sin(a)*sz,
          w,w*.37,w*1.55,a+u*3,a+u*6,0,tint);
      }
    }
    fleck.end();ring.end();
    sky.position.copy(camera.position);
    renderer.render(scene,camera);
  }
  return {draw,look,renderer};
}
