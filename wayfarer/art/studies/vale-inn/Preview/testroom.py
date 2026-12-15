"""Run against a disposable checkout of the game with this preview applied."""
import sys, json, time, threading, http.server, socketserver, os, functools,base64,pathlib
from playwright.sync_api import sync_playwright
here=pathlib.Path(__file__).resolve().parent
root=pathlib.Path(sys.argv[1]).resolve()
out=sys.argv[2]
args=sys.argv[3:]
keys=["inn"]
spec=json.loads((root/'wayfarer-dev/t210_artquick.json').read_text())
os.makedirs(out,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(H,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--no-sandbox','--mute-audio'])
 touch='phone' in args
 p=b.new_page(viewport={'width':780 if touch else 1000,'height':412 if touch else 600},has_touch=touch,is_mobile=touch)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:500]) if m.type=='error' else None)
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 p.add_init_script('window.raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==="frame"?0:window.raf(f)')
 p.goto(f'http://127.0.0.1:{srv.server_address[1]}/wayfarer/index.html')
 p.wait_for_function(spec['ready'],timeout=150000)
 print('ready',time.ctime())
 p.evaluate(spec['steps'][0]['js'])
 p.evaluate(spec['steps'][1]['js'])
 p.evaluate("document.getElementById('fade').classList.add('out')")
 p.evaluate('''async ([keys,touch])=>{window.K=keys;window.B=(await import('/wayfarer/js/places.js')).BUILDINGS;window.Uni=(await import('/wayfarer/js/toon.js')).U;
 const {G,S,X,Gm}=wf; S.track='none'; G.quality=touch?1:2;S.opts.quality=G.quality; S.opts.hints=false;
 window.move=async (k,dist=3.4,hour=13)=>{const b=B[k],p=G.player,t=b.yaw||0,dx=Math.sin(t),dz=Math.cos(t),d=b.d*.5+dist;
 S.clock=Math.floor(S.clock/1440)*1440+hour*60;p.x=b.x+d*dx;p.z=b.z+d*dz;p.y=G.cell.hgt(p.x,p.z);p.yaw=t+Math.PI;p.iframe=999;p.hp=99999;G.camPitch=.13;G.camDist=6;G.camYaw=t;
 wf.step(3);for(let i=0;i<160;i++){X.artSync();await sleep(55);if(i>6&&![...A().FILES.values()].some(e=>e.st==='load'||e.st==='idle'&&e.want<Infinity))break}
 wf.step(3);return [k,b._art.cur,A().stats(),G.cell.id,S.clock,G.player.y]};
 window.snap=(k,pose=0)=>{const {cam,renderer:r,player:p}=G,b=B[k],yaw=b.yaw||0,sn=Math.sin(yaw),cs=Math.cos(yaw),D=b.d*.5;
 if(pose!==1){const d=D+(k==='hobb'?5.5:k==='inn'?11:k==='temple'?10:9),side=k==='hobb'?0:pose===2?3:.3;
 cam.fov=k==='hobb'?78:50;cam.updateProjectionMatrix();cam.position.set(b.x+sn*d+cs*side,b.y+2.15,b.z+cs*d-sn*side);cam.lookAt(b.x+sn*D,b.y+1.85,b.z+cs*D);Uni?.uCamPos.value.copy(cam.position)}
 Gm.render();return [r.domElement.toDataURL('image/jpeg',.93).split(',')[1],r.info.render.calls,r.info.render.triangles,r.info.memory.geometries, r.getContext().getError()]};
 }''',[keys,touch])
 print('setup',p.evaluate('K.map(k=>[k,B[k]?.x,B[k]?.y,B[k]?.z,B[k]?.yaw])'))
 def shot(k,pose=0,name=None):
  pic,*info=p.evaluate('([k,t])=>snap(k,t)',[k,pose])
  assert info[-1]==0 and len(pic)>10000,(k,info)
  open(out+'/'+(name or k)+'.jpg','wb').write(base64.b64decode(pic));print(time.ctime(),k,info)
 from pathlib import Path
 result=[]
 def check(x,n):
  if not x:raise AssertionError(n)
  print('OK',n)
 def switch():
  p.evaluate("wf.X.menu('system')")
  p.locator('[data-a=quay]').click(timeout=25000)
  p.evaluate("document.querySelector('#modal [data-a=close]')?.click()")
 def nm():return p.evaluate('wf.G.player.model.nm')
 def armed():
  p.wait_for_function("wf.G.player.model.nm?.includes('Courier-Quay')",timeout=90000)
 def reset():
  p.reload()
  p.wait_for_function(spec['ready'],timeout=120000)
  p.evaluate("document.getElementById('fade').classList.add('out')")
  p.locator('#title [data-a=cont]').first.click(timeout=35000)
  p.evaluate("wf.step(5)")
 def facts():return p.evaluate('[wf.S.name,wf.S.people,wf.S.eq,wf.S.inv,wf.S.gold,wf.S.look.seed,wf.G.cell.id]')
 base=facts()
 check(p.evaluate('wf.R.save()'),'standard save')
 switch()
 armed()
 check(base==facts(),'equipment and character preserved')
 check(p.evaluate('wf.R.save()'),'courier save')
 switch()
 check(not (nm() or '').endswith('Courier-Quay.glb') and base==facts(),'outfit restored')
 switch()
 armed()
 p.evaluate("wf.S.opts.newPeople=false;wf.X.regear()")
 check(not nm(),'drawn player override')
 p.evaluate("wf.S.opts.newPeople=true;wf.X.regear()")
 armed()
 print('model',nm())
 data=p.evaluate("""()=>Object.values(B).filter(v=>Math.hypot(v.x,v.z)<49).map(v=>[v.key,v.name,v.x,v.z,v.kind])""")
 print('halwick',len(data))
 Path(out+'/town.json').write_text(json.dumps(data,indent=2))
 def loadroom():
  p.evaluate('wf.step(4);wf.X.artSync()')
  p.wait_for_function('!!wf.G.cell.innAsset',timeout=40000)
  p.evaluate('wf.step(7)')
  check(p.evaluate('wf.G.cell.innAsset.visible && !wf.G.cell.innBase.visible'),'new room')
 def capture(name,position,target):
  pic=p.evaluate("""([xyz,aim])=>{let {G,Gm}=wf;G.cam.position.set(...xyz);G.cam.lookAt(...aim);Uni.uCamPos.value.copy(G.cam.position);Gm.render();return G.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]}""",[position,target])
  Path(out+'/'+name+'.jpg').write_bytes(base64.b64decode(pic))
 p.evaluate('wf.S.clock=840;wf.Gm.enterCell("in_inn",{x:0,z:3.4,yaw:Math.PI})')
 loadroom()
 print(p.evaluate('''()=>{let c=wf.G.cell;return [c.id,c.seats.length,c.beds.length,c.loose.length,c.objs.map(o=>o.kind),c.loose.map(o=>[o.x,o.z]),window.wfArtErrors]}'''))
 image=p.evaluate("wf.Gm.render();wf.G.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]")
 Path(out+'/follow.jpg').write_bytes(base64.b64decode(image))
 capture('door',[0,1.96,4.88],[-.76,1.2,-2])
 capture('bar',[-1,1.78,.38],[-3.81,1.34,-3.3])
 p.evaluate('wf.S.opts.art=false;wf.X.artSync()')
 check(p.evaluate('!wf.G.cell.innAsset.visible&&wf.G.cell.innBase.visible'),'fallback')
 capture('oldbar',[-1,1.78,.38],[-3.81,1.34,-3.3])
 p.evaluate('wf.S.opts.art=true;wf.X.artSync()')
 check(p.evaluate("""()=>{const c=wf.G.cell;return c.seats.length===8&&c.beds.length===3&&c.loose.some(o=>o.id==='bryndice'||o.item?.id==='x_dice')&&c.objs.some(o=>o.st==='cook')&&c.loose.filter(o=>Math.abs(o.x-.69)<.42&&Math.abs(o.z+3.12)<.3).length>=2}"""),'room interactables')
 check(p.evaluate('wf.R.save()'),'save indoors')
 reset()
 loadroom()
 armed()
 p.evaluate('''()=>{let {G,Gm}=wf;G.player.x=0;G.player.z=4.45;G.player.yaw=0;G.focus={ob:G.cell.objs.find(o=>o.kind==='door'&&o.to==='vale')};Gm.interact();wf.step(5)}''')
 check(p.evaluate("wf.G.cell.id==='vale'"),'leave inn')
 print('errors',errors,p.evaluate('[window.wfErrors,window.wfArtErrors]'))
 b.close()
