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
 hits=0
 for key in ['mayor','school','cotA','cotB','cotC','cotD']:
  js("wf.Gm.enterCell('in_"+key+"',{x:1.44,z:1.25,yaw:Math.PI})")
  room()
  p.keyboard.down('z')
  aim()
  if key=='mayor':
   js('wf.Gm.render()')
   assert js('wf.G.player.model.root.visible')
   if os.getenv('VIEWS'): p.screenshot(path=os.environ['VIEWS']+'/precise.jpg')
  assert js('wf.G.cell.fixtures.length===8 && wf.G.cell.fixtures.every(f=>f.end>f.start && wf.G.cell.objs.includes(f.ob))')
  js('''window.fixture=i=>wf.G.cell.fixtures[i].ob;
   window.frameFixture=i=>{
     const o=fixture(i),p=wf.G.player;
     const [dx,dz]=[[0,1],[1,0],[0,1],[0,1],[-1,0],[0,1],[-1,0],[1,0]][i];
     Object.assign(p,{x:o.x+dx,z:o.z+dz,yaw:Math.PI+Math.atan2(dx,dz),vx:0,vz:0});
     wf.G.camYaw=Math.atan2(dx,dz);wf.G.camPitch=1.15;wf.G.camDist=3;wf.step(20);
     return project(o.x,[1,.59,.48,.48,.97,.6,.42,.48][i],i===0?-2.84:o.z)
   };void 0''')
  for i in range(8):
   p.mouse.move(*js('frameFixture('+str(i)+')'))
   js('wf.step(1)')
   if not js('wf.G.focus?.ob===fixture('+str(i)+')'):
    print('miss',key,i,js('[wf.G.focus?.ob?.name,wf.G.player.x,wf.G.player.z]'))
   else: hits+=1
  if key=='cotD':
   def target(i):
    p.mouse.move(*js('frameFixture('+str(i)+')'))
    js('wf.step(1)')
    print('target',i,js('wf.Gm.focusInfo(wf.G.focus)'))
    assert js('wf.G.focus?.ob===fixture('+str(i)+') && !wf.G.focus.tooFar')
   target(2)
   p.keyboard.press('e')
   assert js('wf.G.player.seat===fixture(2)')
   js('wf.X.stand()')
   target(4)
   p.keyboard.press('e')
   assert js('!!wf.G.menu && !!wf.S.world.cont[fixture(4).cid]')
   p.keyboard.press('Escape')
   target(6)
   assert js('!!wf.Gm.lockState(fixture(6)) && !wf.S.world.cont[fixture(6).cid]')
   p.keyboard.press('e')
   print('lock',js('[wf.G.menu,wf.S.world.unlocked[fixture(6).cid]]'))
   assert js('!wf.S.world.cont[fixture(6).cid] && !wf.S.world.unlocked[fixture(6).cid]')
   if js('!!wf.G.menu'): p.keyboard.press('Escape')
  js('Object.assign(wf.G.player,{x:1.44,z:1.25,yaw:Math.PI,vx:0,vz:0});camera()')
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
 # Reuse the purchased cottage. All placements start from an older save without a chair key.
 js('window.chair=()=>wf.G.cell.chair;window.solid=(x,z)=>wf.G.cell.col.resolve({x:x+.06,z},.10); void 0')
 p.keyboard.down('z')
 target(2)
 assert js('solid(.34,.4) && !solid(-.65,.55)')
 js('wf.S.world.flags.ownCottage=0')
 p.mouse.down()
 assert js('!chair().collider.off')
 p.mouse.up()
 js('wf.S.world.flags.ownCottage=1; wf.G.ents.push({x:.34,z:.4,npc:true,seat:chair()})')
 p.mouse.down()
 assert js('!chair().collider.off')
 p.mouse.up()
 js('wf.G.ents.pop()')
 p.mouse.down()
 assert js('chair().collider.off')
 p.mouse.move(*js('project(1.44,.82,.4)'))
 js('wf.step(1)')
 p.mouse.up()
 assert js('solid(.34,.4) && !wf.S.world.displayPositions[chair().id]')
 target(2)
 p.mouse.down()
 p.mouse.wheel(0,120)
 p.mouse.move(*js('project(-.65,0,.55)'))
 js('wf.step(2);wf.Gm.render()')
 print('chair preview',js('[chair().mesh.position,document.querySelector("#objectCursor").style.background]'))
 p.mouse.up()
 p.keyboard.up('z')
 print('chair drop',js('wf.S.world.displayPositions[chair().id]'))
 assert js('Math.abs(chair().x+.65)<.04 && chair().turn===1 && !solid(.34,.4) && solid(chair().x,chair().z)')
 assert js('wf.R.save() && wf.R.load()')
 js('wf.Gm.startGame()')
 room()
 assert js('Math.abs(chair().x+.65)<.04 && chair().turn===1 && !solid(.34,.4) && solid(chair().x,chair().z)')
 js('wf.S.opts.art=false;wf.X.artSync();wf.step(2)')
 assert js('chair().mesh.visible && wf.G.cell.roomBase.visible && chair().mesh.position.x===chair().x')
 js('wf.S.opts.art=true;wf.X.artSync();wf.step(2)')
 p.keyboard.down('z')
 target(2)
 p.keyboard.press('e')
 js('wf.step(6)')
 assert js('wf.G.player.seat===chair() && Math.abs(wf.G.player.x-chair().x)<.01 && Math.abs(wf.G.player.yaw-chair().yaw)<.01')
 p.keyboard.up('z')
 js('wf.X.stand();wf.step(6)')
 assert js('!wf.G.player.seat')
 print('chair blocked drops, occupancy, purchase, collision, rotation, reload, fallback and seat OK')
 assert not errors and js('!(window.wfErrors||[]).length && !(window.wfArtErrors||[]).length')
 print('fixture hits',hits)
 assert hits==48
 print('Hollin PASS')
 b.close()
