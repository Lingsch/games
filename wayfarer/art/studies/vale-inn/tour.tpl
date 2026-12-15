<!doctype html><html lang="en"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>The Wrong Cat • Halwick</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0c2026;color:#fff5dd;font:15px system-ui,sans-serif}main{max-width:1250px;margin:auto;padding:18px clamp(10px,3vw,32px)}header,nav,.flex{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}small,.mark{letter-spacing:.19em;color:#edc182;font-size:12px;text-transform:uppercase}header{border-bottom:1px solid #436065;padding:5px 0 16px}header b{font:20px Georgia;letter-spacing:.2em}h1{font:clamp(32px,4vw,48px) Georgia;margin:5px 0 8px}button{background:#16363d;color:inherit;border:1px solid #587278;border-radius:7px;min-height:43px;padding:10px 15px;cursor:pointer;font:inherit}button[aria-pressed=true]{background:#f2c580;border-color:#f2c580;color:#15292c}button:hover,button:focus-visible{outline:2px solid #f4cb8c}.flex{margin:19px 0 8px}#box{position:relative;border-radius:10px;overflow:hidden;background:#08191e}canvas{display:block;width:100%;height:min(61vh,57vw);min-height:310px;cursor:grab;touch-action:none}canvas:active{cursor:grabbing}nav{justify-content:flex-start;margin:12px 0}nav button{flex:1;white-space:nowrap}p{color:#bcd1cf;line-height:1.5;margin:9px 0}#move{position:absolute;bottom:12px;right:12px;display:grid;grid-template-columns:repeat(3,45px);gap:4px}#move button{touch-action:none;user-select:none;padding:0;background:#0a1f28ba;border-color:#e8e1cc78;font:22px Georgia}#msg{position:absolute;top:12px;left:12px;padding:6px;color:ivory;background:#18343dc9;pointer-events:none}#msg:empty{display:none}@media(max-width:660px){button{padding:8px 10px;font-size:14px}header b{font-size:16px}small,.mark{font-size:10px}nav{gap:5px}canvas{min-height:48vh}p{font-size:14px}h1{font-size:30px}#move{grid-template-columns:repeat(3,40px)}}
</style><main>
<header><b>WAYFARER</b><small>The Vale • Interior study 01</small></header>
<div class=flex><div><div class=mark>Halwick</div><h1>The Wrong Cat</h1></div><button id=night aria-pressed=false>Night</button></div>
<div id=box><canvas aria-label="Three-dimensional inn. Drag to look around."></canvas><span id=msg>Opening the inn…</span>
<div id=move><button style="grid-column:2" aria-label="Forward" data-key=w>↑</button><button style="grid-column:1" aria-label="Left" data-key=a>←</button><button aria-label="Back" data-key=s>↓</button><button aria-label="Right" data-key=d>→</button></div></div>
<nav></nav><p id=note></p><p>Drag to look around. Move with WASD, the arrow keys or the on-screen arrows. Choose a room view to return to its starting position. This standalone art study has no connection to your game save.</p>
<details><summary>Rendering credits</summary><pre style="white-space:pre-wrap">LICENSE_TEXT</pre></details></main>
<script type=module>
const $=s=>document.querySelector(s), info=$('#msg')
try{
const T=await import('data:text/javascript;base64,THREE_DATA')
const bytes=Uint8Array.from(atob('MESH_DATA'),c=>c.charCodeAt(0))
const array=new Float32Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
const r=new T.WebGLRenderer({canvas:$('canvas'),antialias:true}),world=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.039,28)
const buf=new T.InterleavedBuffer(array,10),g=new T.BufferGeometry()
for(const [i,s] of ['position','normal','tint','lit'].entries())g.setAttribute(s,new T.InterleavedBufferAttribute(buf,i==3?1:3,i*3))
const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{night:{value:0}},vertexShader:`
attribute vec3 tint; attribute float lit; varying vec3 rgb;varying vec3 n;varying vec3 p;varying float glow;
void main(){n=normal;p=position;rgb=tint;glow=lit;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 rgb,n,p;varying float glow;uniform float night;
vec3 bulb(vec3 a,vec3 normal,vec3 c){
 vec3 v=a-p;float d=dot(v,v);return c*(.19+.81*max(0.,dot(normal,normalize(v))))/(1.+.88*d);}
void main(){
 vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;
 vec3 op=mix(vec3(.34,.29,.27),vec3(.109,.119,.182),night)*(.89+.29*N.y);
 vec3 fire=vec3(3.3,1.44,.46)*(1.+.18*night);
 op+=bulb(vec3(-5.63,2.21,-2.705),N,fire)+bulb(vec3(-1.42,2.21,-2.705),N,fire)+bulb(vec3(1.46,2.21,-1.18),N,fire)+bulb(vec3(4.644,2.21,1.67),N,fire)+bulb(vec3(-3.91,2.21,2.32),N,fire);
 op+=bulb(vec3(5.4,.89,-1.),N,vec3(7.,2.1,.53));
 vec3 sky=mix(vec3(1.52,2.17,3.4),vec3(.13,.28,.72),night);
 op+=bulb(vec3(-3.92,2.1,-4.89),N,sky)+bulb(vec3(3.92,2.1,-4.89),N,sky)+bulb(vec3(0.,2.9,4.32),N,sky);
 vec3 c=rgb*op;
 if(glow>.5)c=rgb.b>rgb.r?mix(vec3(.98,1.9,2.8),vec3(.066,.16,.33),night):rgb*vec3(5.,5.,3.);
 c=1.-exp(-c*1.37);
 gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`})
world.add(new T.Mesh(g,mat));const c=r.domElement
const views=[
['Entrance',0,4.59,-.055,-.052,'Follow the teal runner to the counter. Look behind the bottles for the two north windows.'],
['Taproom',-1.79,-1.05,-.715,-.044,'Three cider barrels stand behind the bar. A cat guards the innkeeper’s chest on the left.'],
['Dice',-.51,1.46,0,-.54,'Two dice and a pair of mugs mark the center table.'],
['Hearth',3.28,.37,1.12,-.18,'The bell hangings echo the tower outside. Stacked firewood sits beside the cooking hearth.'],
['Beds',4.61,-.86,0,-.24,'Three rented beds have matching keys on the rear wall. The fourth table has moved clear of the first bed.'],
['Cat',-5.05,.04,-.585,-.28,'The dark cat keeps watch from the chest beside the counter.']]
let yaw=0,pitch=0,drag=null,night=false;const held=new Set()
function render(){cam.rotation.order='YXZ';cam.rotation.set(pitch,-yaw,0);r.render(world,cam)}
function resize(){cam.aspect=c.clientWidth/c.clientHeight;cam.fov=cam.aspect<1?82:68;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(1.5,devicePixelRatio));r.setSize(c.clientWidth,c.clientHeight,false);render()}
function pick(i){let [name,x,z,a,b,text]=views[i];cam.position.set(x,1.59,z);yaw=a;pitch=b;$('#note').textContent=text;document.querySelectorAll('nav button').forEach((e,j)=>e.setAttribute('aria-pressed',i===j));render()}
views.forEach(([name],i)=>{const e=document.createElement('button');e.textContent=name;e.onclick=()=>pick(i);$('nav').append(e)})
$('#night').onclick=()=>{night=!night;$('#night').setAttribute('aria-pressed',night);mat.uniforms.night.value=Number(night);render()}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
c.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;pitch=Math.max(-1.36,Math.min(1.25,pitch+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];render()}
c.onlostpointercapture=()=>drag=null
const rects=[[-3.6,-3.1,2.6,.49],[-4.02,-4.92,2.4,.51],[-6.29,-1.9,.59,.4],[6.46,-1,.69,1.38],[4.3,-4.1,2.46,1.18]]
for(const [x,z] of [[-.5,0],[2.6,2.6],[-3.4,2.6],[.69,-3.12]])rects.push([x,z,.72,.5],[x-1,z,.24,.24],[x+1,z,.24,.24],[x,z-.9,.24,.24])
function clear(x,z){return Math.abs(x)<6.45&&Math.abs(z)<4.79&&!rects.some(([a,b,w,h])=>Math.abs(x-a)<w+.19&&Math.abs(z-b)<h+.19)}
let old=0
function frame(now){if(!held.size){old=0;return}
 let dt=old?Math.min(.065,(now-old)/1000):.026;old=now
 let f=held.has('w')-held.has('s'),s=held.has('d')-held.has('a'),v=dt*2.34/Math.max(1,Math.hypot(f,s)),q=cam.position
 let x=q.x+v*(f*Math.sin(yaw)+s*Math.cos(yaw)),z=q.z+v*(-f*Math.cos(yaw)+s*Math.sin(yaw))
 if(clear(x,q.z))q.x=x;if(clear(q.x,z))q.z=z;render();requestAnimationFrame(frame)}
function down(k){if(!held.size)requestAnimationFrame(frame);held.add(k)}
let map={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d',a:'a',d:'d',s:'s',w:'w'}
window.onkeydown=e=>{let k=map[e.key.toLowerCase()];if(k){e.preventDefault();down(k)}}
window.onkeyup=e=>held.delete(map[e.key.toLowerCase()]);window.onblur=()=>held.clear()
document.querySelectorAll('[data-key]').forEach(e=>{e.onpointerdown=a=>{e.setPointerCapture(a.pointerId);down(e.dataset.key)};e.onlostpointercapture=()=>held.delete(e.dataset.key)})
window.onresize=resize;resize();pick(0);info.textContent=''
}catch(err){info.textContent='Open in a current browser with WebGL enabled.';console.error(err)}
</script></html>
