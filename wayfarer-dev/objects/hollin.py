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
  p.goto(f'http://127.0.0.1:{srv.server_address[1]}/wayfarer/index.html',timeout=90000)
  p.wait_for_function(spec['ready'],timeout=120000)
  js("document.getElementById('fade').classList.add('out')")
 boot()
 js(spec['steps'][0]['js'])
 js(spec['steps'][1]['js'])
 js("""wf.S.clock=780; wf.S.opts.art=true; wf.S.quests.lamps={st:100};
 window.buy=()=>wf.X.topics('pell').find(t=>t.q==='The empty cottage').opts[0].then();
 wf.S.gold=499; buy()""")
 assert js('wf.S.gold===499&&!wf.S.world.flags.ownCottage')
 js('wf.S.gold=600;buy()')
 assert js('wf.S.gold===100&&wf.S.world.flags.ownCottage&&wf.S.world.unlocked.d_cotD')
 print('purchase OK')
 js("""window.project=(x,y,z)=>{const v=wf.G.cam.position.clone().set(x,y,z);
 wf.G.cam.updateMatrixWorld();v.project(wf.G.cam);return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]};
 window.cup=()=>wf.G.cell.loose[1];
 window.camera=()=>{wf.S.opts.fp=false;wf.G.camYaw=0;wf.G.camPitch=.86;wf.G.camDist=3;wf.step(24);wf.Gm.render()}""")
 def room():
  js('wf.step(4);wf.X.artSync()')
  p.wait_for_function('!!wf.G.cell.roomAsset',timeout=60000)
  js('camera()')
  assert js('wf.G.cell.display.size===3 && !wf.G.cell.roomBase.visible && wf.G.cell.roomAsset.visible')
 def aim():
  p.mouse.move(*js('project(cup().x,cup().y+.12,cup().z)'))
  js('wf.step(1)')
  print('aim',js('[wf.G.focus?.ob?.id,wf.G.focus?.ob?.item]'))
  assert js('wf.G.focus?.ob===cup()')
 for key in ['mayor','school','cotA','cotB','cotC','cotD']:
  js("wf.Gm.enterCell('in_"+key+"',{x:1.44,z:1.25,yaw:Math.PI})")
  room()
  p.keyboard.down('z')
  aim()
  p.keyboard.up('z')
  for fp in [False,True]:
   js('wf.S.opts.fp='+json.dumps(fp)+';wf.G.camPitch=' + ('.56' if fp else '.86')+';wf.step(15);wf.Gm.render()')
   if os.getenv('VIEWS'): p.screenshot(path=os.environ['VIEWS']+'/'+key+str(int(fp))+'.jpg')
  js('camera()')
  if key=='school': assert js('wf.G.cell.loose[3].id==="in_school_i11"&&!wf.G.cell.loose[3].movable')
 assert js('wf.G.cell.loose.slice(3).every((o,i)=>o.id==="in_cotD_i"+(11+i)&&!o.movable)')
 p.keyboard.down('z')
 aim()
 p.mouse.down()
 p.mouse.move(*js('project(1.54,.82,.13)'))
 js('wf.step(2)')
 p.mouse.up()
 p.keyboard.up('z')
 print('table',js('[wf.S.world.displayPositions,wf.G.player.z]'))
 assert js('wf.S.world.displayPositions[cup().id].surface==="table" && wf.R.save()')
 js('wf.R.load();wf.Gm.startGame()')
 room()
 assert js('Math.abs(cup().x-1.54)<.025 && wf.S.gold===100 && wf.S.world.unlocked.d_cotD && wf.S.world.flags.ownCottage')
 p.keyboard.down('z')
 aim()
 before=js('wf.R.itemCount("x_cup")')
 p.keyboard.press('e')
 p.keyboard.up('z')
 assert js('wf.R.itemCount("x_cup")')==before+1
 assert js('cup().gone && wf.S.world.taken.in_cotD_i5 && !wf.S.world.displayPositions.in_cotD_i5 && wf.R.save()')
 js('wf.R.load();wf.Gm.startGame()')
 room()
 assert js('!cup().mesh.visible && wf.G.cell.loose.filter(o=>o.mesh.visible).length===5')
 assert not errors and js('!(window.wfErrors||[]).length && !(window.wfArtErrors||[]).length')
 print('Hollin PASS')
 b.close()
