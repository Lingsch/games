"""End-to-end street and Courier checks in disposable Chromium storage.
Usage: python verify.py OUTPUT_DIR [phone]
Set CHROMIUM to a local executable or install Playwright Chromium.
The game loop is advanced explicitly so software rendering cannot race streaming.
"""
import sys, json, time, threading, http.server, socketserver, os, functools,base64,pathlib
from playwright.sync_api import sync_playwright
here=pathlib.Path(__file__).resolve().parent
root=here.parents[2]
out=sys.argv[1]
args=sys.argv[2:]
keys=['schapel', 'shome', 'squiet', 'srose', 'sforge', 'shouseA', 'shouseB', 'shouseC', 'shouseD', 'sadmiralty', 'schandler', 'swrights', 'scompany', 'ssaltcellar']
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
 if(pose!==1){const d=D+(k==='sadmiralty'?14:k==='schapel'?10:8),side=pose===2?3:.3;
 cam.position.set(b.x+sn*d+cs*side,b.y+2.15,b.z+cs*d-sn*side);cam.lookAt(b.x+sn*D,b.y+1.85,b.z+cs*D);Uni?.uCamPos.value.copy(cam.position)}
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
 for k in keys:
  p.evaluate('k=>move(k,3.4,13)',k)
  p.evaluate('''k=>{const q=wf.G.player; q.yaw=B[k].yaw||0; q.model.root.rotation.y=q.yaw;wf.step(3)}''',k)
  shot(k)
  p.evaluate('''k=>{wf.S.clock=1320;wf.step(4)}''',k)
  shot(k,0,k+'-night')
  p.evaluate("wf.S.clock=780;wf.step(4)")
  r=p.evaluate((here/'doors.js').read_text(),k)
  result.append(r)
  print('PASSAGE',json.dumps(r))
 Path(out+'/doors.json').write_text(json.dumps(result,indent=2))
 check(len(result)==14 and all(r['file']=='salt/near/'+r['key']+'.glb' and r['visible'] and not r['blocks'] and r.get('recovered') and r['inside']==r['focus']=='in_'+r['key'] and r['back']=='vale' for r in result),'all entries and exits')
 p.evaluate("wf.S.opts.art=false;wf.X.artSync()")
 check(p.evaluate("K.every(k=>!B[k]._art.cur && B[k].mesh.visible) && [...A().SLOTS].filter(s=>s.parent).every(s=>!s.inst&&s.solids.every(c=>c.off)) && wf.G.cell.quayLamps.every(l=>!l.on)"),'drawn restores all 14 houses without collisions and light')
 p.evaluate("wf.S.opts.art=true;wf.G.quality=0;wf.X.artSync()")
 for k in keys:
  p.evaluate('k=>move(k,3)',k)
  check(p.evaluate('k=>[...A().SLOTS].find(a=>a.key==="front/"+k).cur==="salt/far/"+k+".glb"',k),k+' far')
  if k in ['srose','sadmiralty','shouseA']:shot(k,0,k+'-lite')
 p.evaluate("wf.G.quality=2;wf.S.opts.artDark=100;wf.X.artTone()")
 p.evaluate('move("schapel",4)')
 shot('schapel',0,'deep')
 p.evaluate("wf.S.opts.artDark=0;wf.X.artTone()")
 p.evaluate('move("inn",7)')
 p.evaluate("for(let t=0;t<90;t++)wf.X.artSync()")
 check(p.evaluate("[...A().FILES.values()].filter(e=>e.f.startsWith('salt/')).every(e=>!e.users&&!e.tpl)&&wf.G.cell.quayLamps.every(l=>!l.on)"),'unloading after travel')
 p.evaluate('move("srose",3)')
 check(p.evaluate("wf.R.save()"),'save in Saltmarrow')
 before=facts()
 reset()
 armed()
 check(facts()==before,'courier after reload')
 switch()
 check(not (nm() or '').endswith('Courier-Quay.glb') and before==facts(),'restore original after reload')
 check(p.evaluate('wf.R.save()'),'save restored')
 reset()
 p.wait_for_function('wf.G.player.model.nm?.startsWith("kit:")',timeout=90000)
 check(facts()==before,'kit after reload')
 check(not errors and p.evaluate('!(window.wfErrors||[]).length&&!(window.wfArtErrors||[]).length'),'console and assets')
 b.close()
