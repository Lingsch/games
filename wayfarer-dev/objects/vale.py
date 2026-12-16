"""Playwright regression on a private save. Set CHROMIUM if needed."""
import sys,json,threading,http.server,socketserver,os,functools,pathlib
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[2]
spec=json.loads((root/'wayfarer-dev/t210_artquick.json').read_text())
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
socketserver.ThreadingTCPServer.request_queue_size=128
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(H,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--mute-audio'])
 p=b.new_page(viewport={'width':1100,'height':680})
 p.on('pageerror',lambda e: (errors.append(str(e)),print(e)))
 p.on('console',lambda m:print(m.text[:240]) if m.type in ('warning','error') else None)
 p.add_init_script('window.raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==="frame"?0:window.raf(f)')
 js=p.evaluate
 def boot():
  p.goto(f'http://127.0.0.1:{srv.server_address[1]}/wayfarer/index.html',timeout=200000)
  p.wait_for_function(spec['ready'],timeout=240000)
  js("document.getElementById('fade').classList.add('out')")
 boot()
 js(spec['steps'][0]['js'])
 js(spec['steps'][1]['js'])
 import re
 keys=re.findall(r'in_(\w+):',(root/'wayfarer/js/art.js').read_text().split('const interiors = {')[1].split('};')[0])
 assert len(keys)==59
 js("""async()=>{
 window.T3=await import('/wayfarer/js/three.js');
 window.objects=await import('/wayfarer/js/objects.js');
 wf.S.clock=780;wf.S.opts.art=true;wf.S.opts.fp=false;
 window.enter=k=>{wf.Gm.enterCell('in_'+k,{x:0,z:1,yaw:Math.PI});wf.step(2);wf.X.artSync()};
 window.audit=()=>{
 const {G}=wf,c=G.cell, T=T3;
 const list=[...new Set([...(c.loose||[]),...(c.fixtures||[]).map(f=>f.ob),...c.display.values()])];
 if(c.table) list.push(c.table);
 const misses=[], b=new T.Box3(),v=new T.Vector3();
 const box=G.renderer.domElement.getBoundingClientRect();
 G.input.precise=true;
 objects.moveCursor({clientX:box.left+box.width/2,clientY:box.top+box.height/2});
 c.group.updateMatrixWorld(true);
 for(const o of list){
   const f=c.fixtures?.find(q=>q.ob===o),chest=c.chests?.get(o);
   if(chest||o.mesh)b.setFromObject(chest?.root||o.mesh,true);
   else{
     b.makeEmpty();
     const a=c.fixtureMesh.geometry.attributes.position;
     for(let i=f.start*3;i<f.end*3;i++)b.expandByPoint(v.fromBufferAttribute(a,i));
   }
   const t=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());
   G.player.x=o.x;G.player.z=o.z;
   let found=false;
   for(const [x,z] of [[0,.001],[0,1],[1,0],[-1,0],[0,-1]]){
    if(found)break;
    for(const [dx,dz] of [[0,0],[.32,0],[-.32,0],[0,.32],[0,-.32]]){
     const tx=t.x+dx*size.x,tz=t.z+dz*size.z;
     G.cam.position.set(tx+x*1.7,t.y+2.1,tz+z*1.7);G.cam.lookAt(tx,t.y,tz);
     objects.pointDisplay();
     if(G.focus?.ob===o && objects.inspectTarget()?.source){found=true;break;}
    }
   }
   if(!found)misses.push(o.id||o.cid||o.name);
 }
 G.input.precise=false;
 return [list.length,misses,c.chests?.size||0,list.filter(o=>o.movable||o.collider).length];
 };
 }""")
 totals=[0,0,0,0]
 for k in keys:
  js('enter',k)
  p.wait_for_function('!!wf.G.cell.roomAsset && wf.G.cell.roomAsset.visible',timeout=60000)
  n,miss,ch,mov=js('audit()')
  print(k,n,miss,ch,mov)
  totals=[a+b for a,b in zip(totals,[n,len(miss),ch,mov])]
 print('all, missed, hinged, movable',totals)
 assert not errors and not js('(window.wfArtErrors||[]).length')
 assert totals==[692,0,146,126]
 b.close()
