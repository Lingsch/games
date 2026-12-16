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
 js("""async()=>{
 window.O=await import('/wayfarer/js/objects.js');
 window.T3=await import('/wayfarer/js/three.js');
 wf.S.clock=780;wf.S.opts.art=true;wf.S.opts.fp=false;
 window.aim=(o,m,dx=0,dy=1.3,dz=.3)=>{
 const {G}=wf, cv=G.renderer.domElement.getBoundingClientRect();
 G.input.precise=true;G.cell.group.updateMatrixWorld(true);
 const v=new T3.Box3().setFromObject(m,true).getCenter(new T3.Vector3());
 G.cam.position.set(v.x+dx,v.y+dy,v.z+dz);G.cam.lookAt(v);
 O.moveCursor({clientX:cv.left+cv.width/2,clientY:cv.top+cv.height/2});
 O.pointDisplay();return G.focus?.ob===o;
 };
 window.market=()=>{wf.Gm.enterCell('vale',{x:11,z:-1011.9,yaw:Math.PI});wf.step(6);wf.X.artSync()};
 window.stock=()=>[...wf.G.cell.orchard.stock.values()];
 market()
 }""")
 def stall():
  p.wait_for_function('()=>{wf.X.artSync();return !!wf.G.cell.orchard}',timeout=60000)
  print('fruit',js('stock().map(o=>[o.x,o.y,o.z,aim(o,o.mesh)])'))
  print('merchant',js("wf.G.ents.filter(e=>e.key==='dunstan').map(e=>[e.x,e.z])"))
  assert js('stock().length===9 && stock().every(o=>!o.mesh.visible||aim(o,o.mesh))')
 stall()
 # Use the normal camera from the south edge of the stall, without repositioning the character.
 js("""wf.G.camYaw=0;wf.G.camPitch=.15;wf.G.camDist=2.5;wf.step(30);
 window.pointFruit=()=>stock().map(o=>{
 const g=wf.G,v=new T3.Vector3(o.x,o.y,o.z);
 g.cam.updateMatrixWorld();v.project(g.cam);
 if(Math.abs(v.x)>1||Math.abs(v.y)>1||v.z>1)return false;
 O.moveCursor({clientX:(1+v.x)*innerWidth/2,clientY:(1-v.y)*innerHeight/2});
 O.pointDisplay();return g.focus?.ob===o&&!g.focus.tooFar;
 });true""")
 print('normal camera',js('pointFruit()'))
 assert js('pointFruit().every(Boolean)')
 js("wf.S.gold=100;wf.G.player.sneak=false;aim(stock()[0],stock()[0].mesh)")
 print(js('[wf.G.player.x,wf.G.player.y,wf.G.player.z,O.displayInfo(stock()[0])]'))
 js('wf.Gm.interact()')
 assert js('!stock()[0].mesh.visible && wf.S.gold<100 && !O.transferDisplay(stock()[0],null,true)')
 js('wf.G.player.act=null;wf.G.player.sneak=true;window.balance=wf.S.gold;aim(stock()[1],stock()[1].mesh);wf.Gm.interact()')
 assert js('!stock()[1].mesh.visible && wf.S.gold===balance')
 js("""wf.G.input.precise=false;wf.G.player.act=null;wf.G.player.sneak=false;
 wf.Gm.enterCell('in_registrar',{x:0,z:1,yaw:Math.PI});wf.step(5);wf.X.artSync()""")
 p.wait_for_function('!!wf.G.cell.roomAsset',timeout=60000)
 js("""window.books=wf.G.cell.loose.filter(o=>o.item==='x_ledger');
 window.desk=[...wf.G.cell.chests.values()].find(s=>s.ob.key==='k_registrar');
 window.near=o=>Object.assign(wf.G.player,{x:o.x-.45,z:o.z+.65});true""")
 assert js('books.length===2 && !!desk && !!wf.Gm.lockState(desk.ob)')
 for i,flag in enumerate(['deskLeft','deskRight']):
  assert js(f'near(books[{i}]);aim(books[{i}],books[{i}].mesh)')
  p.keyboard.press('i')
  cv=p.locator('#modal canvas')
  p.wait_for_function('document.querySelector("#modal canvas")?.dataset.ready==="yes"')
  box=cv.bounding_box()
  x,y=box['x']+.5*box['width'],box['y']+.84*box['height']
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x,y-217);p.mouse.up()
  p.mouse.wheel(0,-185)
  p.wait_for_function('!!wf.S.world.flags.'+flag,timeout=8000)
  p.keyboard.press('Escape')
 assert js('near(desk.ob);aim(desk.ob,desk.root)')
 assert js('wf.Gm.focusInfo(wf.G.focus).verb==="Try combination"')
 js('wf.Gm.interact()')
 print('desk',js('[wf.G.menu,desk.kind]'))
 for code in ['0000','4729']:
  for d in code:p.locator(f'#modal [data-a="digit"][data-id="{d}"]').click()
  p.locator('#modal [data-a="try"]').click()
  assert js('desk.open')==(code=='4729')
 js('wf.step(24)')
 assert js('desk.progress===1 && desk.rows.size>0 && !wf.Gm.lockState(desk.ob)')
 assert js('desk.tray.children.every(h=>aim(desk.rows.get(h.children[0]),h,0,1.4,0))')
 js('wf.R.save()')
 assert js('wf.R.load()')
 js('wf.Gm.startGame();market()')
 stall()
 assert js('stock().filter(o=>o.mesh.visible).length===7 && wf.S.world.flags.deskRight && wf.S.world.flags.deskLeft && !wf.Gm.lockState(desk.ob)')
 assert not errors
 print('Market, desk and reload PASS')
 b.close()
