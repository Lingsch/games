"""Playwright regression on a private save. Set CHROMIUM if needed."""
from examine import check_view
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
  p.wait_for_function(spec['ready'],timeout=240000)
  js("document.getElementById('fade').classList.add('out')")
 def restore():
  # Load from storage into a newly built interior without rebuilding the Vale.
  assert js('wf.R.load()')
  js('wf.Gm.startGame()')
  room()
 def room():
  js('wf.step(6);wf.X.artSync()')
  p.wait_for_function('!!wf.G.cell.roomAsset',timeout=60000)
  print('loaded',js('[wf.G.cell.id,wf.G.cell.display?.size,wf.G.ents.map(e=>e.key)]'))
  js('''window.list=()=>[...wf.G.cell.display.values()];
    window.apple=i=>list()[i-1];
    window.count=()=>wf.R.itemCount("f_apple");
    window.aim=i=>{const o=apple(i), v=wf.G.cam.position.clone().set(o.x,o.y+.105,o.z);
      wf.G.cam.updateMatrixWorld();v.project(wf.G.cam);return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]};
    wf.step(8);wf.Gm.render()''')
 def aim(i):
  p.mouse.move(*js('aim('+str(i)+')'))
  js('wf.step(1);wf.Gm.render()')
  print('aim',i,js('[wf.G.focus?.ob?.id,document.querySelector("#prompt").innerText]'))
  assert js('wf.G.focus?.ob === apple('+str(i)+')')
 boot()
 js(spec['steps'][0]['js'])
 js(spec['steps'][1]['js'])
 js("""wf.S.clock=780;wf.S.gold=200;wf.S.opts.art=true;wf.S.opts.fp=false;
 wf.Gm.enterCell('in_store',{x:-1.88,z:0.05,yaw:Math.PI});
 wf.G.camYaw=0; wf.G.camPitch=.92;wf.G.camDist=3;""")
 room()
 print(js('wf.G.cell.loose.map(o=>o.id)'))
 p.keyboard.down('z')
 aim(7)
 check_view(p,True)
 aim(7)
 if os.getenv('SCREENSHOT'): p.screenshot(path=os.environ['SCREENSHOT'])
 js('wf.S.opts.fp=true;wf.G.camPitch=.2;wf.step(10)')
 aim(7)
 js('wf.S.opts.fp=false;wf.G.camPitch=.92;wf.step(12)')
 aim(8)
 assert js('wf.G.cell.loose.length===13 && wf.G.cell.loose[10].id==="in_store_i10"')
 before=js('count()')
 js('wf.G.player.z=1.22;wf.step(30)')
 aim(7)
 assert js('wf.Gm.focusInfo(wf.G.focus).verb==="Move closer"')
 p.keyboard.press('i')
 assert js('!wf.G.menu')
 p.keyboard.press('e')
 assert js('count()')==before
 js('wf.G.player.fx.push({id:"farhand",t:120,mag:1});wf.step(1)')
 assert js('wf.Gm.focusInfo(wf.G.focus).verb.startsWith("Buy")')
 js('wf.G.player.fx=wf.G.player.fx.filter(f=>f.id!=="farhand");wf.G.player.z=.05;wf.step(30)')
 aim(8)
 js('wf.S.gold=0')
 p.keyboard.press('e')
 assert js('apple(8).mesh.visible && wf.S.gold===0') and js('count()')==before
 js('wf.S.gold=200')
 price=js("parseInt(wf.Gm.focusInfo(wf.G.focus).verb.split('·')[1])")
 p.keyboard.press('e')
 p.keyboard.press('e')
 assert js('count()')==before+1 and js('wf.S.gold')==200-price
 assert js('!apple(8).mesh.visible && apple(7).mesh.visible && !wf.S.world.taken.in_store_i10')
 js('wf.step(24);wf.G.player.x=-1.22;wf.step(18)')
 aim(7)
 p.mouse.down()
 p.mouse.move(2,2)
 p.mouse.up()
 assert js('apple(7).x===apple(7).home[0] && !wf.S.world.displayPositions')
 aim(7)
 p.mouse.down()
 p.mouse.wheel(0,120)
 p.mouse.move(*js('''()=>{const v=wf.G.cam.position.clone().set(-.46,1.098,-.74).project(wf.G.cam);
 return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]}'''))
 js('wf.step(2)')
 print('drag',js('[apple(7).mesh.position,document.querySelector("#objectCursor").style.background]'))
 assert js('Math.abs(apple(7).mesh.matrix.elements[12]+.46)<.02')
 p.keyboard.press('e')
 p.mouse.up()
 p.keyboard.up('z')
 print('placement',js('wf.S.world.displayPositions'))
 assert js('Math.abs(apple(7).x+.46)<.02 && apple(7).turn===1 && apple(7).owner==="odda"')
 assert js('wf.S.gold')==200-price and js('count()')==before+1
 js('wf.S.opts.art=false;wf.X.artSync();wf.S.opts.art=true;wf.X.artSync()')
 assert js('wf.R.save()')
 restore()
 assert js('Math.abs(apple(7).x+.46)<.02 && apple(7).turn===1 && apple(7).mesh.rotation.y>.5 && apple(6).mesh.visible')
 print('invalid drop, rotation, ownership and placement reload OK')
 # Reopen the saved placement to test the two independent return paths.
 js("""window.owner=()=>wf.G.ents.find(e=>e.key==='odda');
 window.setupOwner=()=>{const e=owner(); Object.assign(e,{x:-.5,z:-1.5,yaw:0,asleep:false,alarm:0,goal:null,act:null,talking:false});
 wf.G.player.x=-.5;wf.G.player.z=-.35;wf.G.player.sneak=false;wf.G.player.an.speed=0};
 setupOwner()""")
 js("""async()=>{window.obj=await import('/wayfarer/js/objects.js');
 window.cr=await import('/wayfarer/js/combat.js')}""")
 proof=js('JSON.stringify([count(),wf.S.gold,wf.S.bounty])')
 js('wf.X.movedGoods(apple(7))')
 assert js('owner().askAgain>wf.G.time')
 js("""wf.S.clock+=16;owner().asleep=true;
 window.clean=()=>obj.tidyDisplay(wf.G.cell,2,wf.Gm.owned,cr.perceives);clean()""")
 assert js('!!wf.S.world.displayPositions[apple(7).id]')
 js('owner().asleep=false;owner().x=-3;owner().yaw=1.3;clean()')
 assert js("!!owner().ai.retrieve")
 js("for(let i=0;i<120 && owner().ai.retrieve;i++){obj.approachGoods(owner(),1/30,3,cr,wf.Gm.owned);if(i%15===0)clean()}")
 assert js("owner().x>-3")
 print("return check",js("[owner().key,owner().ai?.tgt?.id,cr.perceives(owner(),apple(7)),apple(7).x,wf.S.world.displayPositions[apple(7).id]]"))
 assert js('!wf.S.world.displayPositions[apple(7).id] && apple(7).x===apple(7).home[0]')
 assert js('JSON.stringify([count(),wf.S.gold,wf.S.bounty])')==proof
 print('owner request, sleep, detection, restocking and inventory OK')
 restore()
 js('wf.S.opts.fp=false;wf.G.player.x=-1.22;wf.G.camYaw=0;wf.G.camPitch=.92;wf.G.camDist=3;wf.step(24)')
 p.keyboard.down('z')
 aim(7)
 p.keyboard.press('r')
 p.keyboard.up('z')
 assert js('!wf.S.world.displayPositions[apple(7).id] && apple(7).x===apple(7).home[0]')
 assert js('JSON.stringify([count(),wf.S.gold,wf.S.bounty])')==proof
 print('voluntary return OK')
 restore()
 js('wf.S.opts.fp=false;wf.G.player.x=-1.22;wf.G.camYaw=0;wf.G.camPitch=.92;wf.G.camDist=3;wf.step(24)')
 p.keyboard.down('z')
 # Carry away from the original slot, then place on the woven mat.
 aim(7)
 p.mouse.down()
 p.mouse.move(2,2)
 p.keyboard.down('s')
 js('wf.step(14)')
 p.keyboard.up('s')
 js('wf.step(16)')
 print('walk',js('[wf.G.player.z,apple(7).mesh.position,apple(7).z]'))
 assert js('wf.G.player.z>1 && Math.abs(apple(7).mesh.position.z-wf.G.player.z+.48)<.02 && apple(7).z<0')
 assert js('wf.R.save() && wf.S.world.displayPositions[apple(7).id].z<0')
 js('wf.G.player.x=-.46;wf.G.player.z=1.44;wf.G.camPitch=1.12;wf.step(28)')
 p.mouse.move(*js('''()=>{const v=wf.G.cam.position.clone().set(-1.07,.035,1.44).project(wf.G.cam);
 return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]}'''))
 js('wf.step(2)')
 p.mouse.up()
 p.keyboard.up('z')
 print('floor',js('wf.S.world.displayPositions'))
 assert js('wf.S.world.displayPositions[apple(7).id].surface==="floor" && wf.R.save()')
 restore()
 js('wf.G.camYaw=0;wf.G.camPitch=1.12;wf.G.camDist=3;wf.step(30)')
 assert js('apple(7).y<.05 && apple(7).turn===1 && apple(7).z>1 && apple(7).owner==="odda"')
 p.keyboard.down('z')
 aim(7)
 p.mouse.down()
 js('Object.assign(wf.G.player,{x:0,z:3.2,yaw:0});wf.step(12)')
 p.keyboard.press('e')
 assert js('wf.G.cell.id==="in_store" && Math.abs(apple(7).mesh.position.z-apple(7).z)<.001')
 p.mouse.up()
 assert js('count()')==before+1 and js('wf.S.gold')==200-price
 js('wf.G.player.x=-.46;wf.G.player.z=1.44;wf.step(30)')
 print('carry, mat save, ownership and unpaid exit OK')
 js('wf.step(15);wf.G.player.sneak=true;wf.step(24)')
 aim(7)
 p.keyboard.press('e')
 p.keyboard.up('z')
 assert js('count()')==before+2 and js('wf.S.gold')==200-price
 assert js('!apple(7).mesh.visible && !wf.S.world.displayPositions[apple(7).id] && wf.S.inv.find(i=>i.id==="f_apple").s===1')
 print('purchase, duplicate, funds, theft OK')
 js('wf.G.player.sneak=false;wf.step(18);wf.X.talk(wf.G.ents.find(e=>e.key==="odda"))')
 js('''[...document.querySelectorAll('#modal button, #modal .row, #modal .pick')].find(b=>b.textContent.includes('Trade')).click()''')
 label=js("document.querySelector('[data-a=display]')?.innerText")
 print(label)
 assert label and '×6' in label
 js("document.querySelector('[data-a=display]').click()")
 assert js('count()')==before+3 and js('list().filter(o=>o.mesh.visible).length')==5
 p.keyboard.press('Escape')
 js("wf.step(3);wf.S.opts.art=false;wf.X.artSync()")
 assert js('wf.G.cell.roomBase.visible && !wf.G.cell.roomAsset.visible')
 js("wf.S.opts.art=true;wf.X.artSync();wf.step(3)")
 assert js('list().filter(o=>o.mesh.visible).length')==5
 js('Object.assign(wf.G.player,{x:0,z:3.2,yaw:0});wf.step(3);wf.Gm.interact()')
 print('exit',js("wf.G.cell.id"))
 assert js('wf.G.cell.id==="vale"')
 js("wf.Gm.enterCell('in_store',{x:-1.88,z:.05,yaw:Math.PI});wf.step(4)")
 assert js('list().filter(o=>o.mesh.visible).length===5 && wf.R.save()')
 restore()
 assert js('count()')==before+3 and js('list().filter(o=>o.mesh.visible).length===5 && !apple(7).mesh.visible && !apple(8).mesh.visible && wf.G.cell.loose[10].mesh.visible')
 print('trade, fallback, exit, reentry and reload OK')
 # Reload an old-format save in which only the original apple is gone.
 js('''const s=wf.S;
 for(const id in s.world.taken) if(id.startsWith("in_store/store/"))delete s.world.taken[id];
 s.world.taken.in_store_i10=1;wf.R.save()''')
 restore()
 assert js('!wf.G.cell.loose[10].mesh.visible && list().every(o=>o.mesh.visible)')
 print('legacy taken ID independent')
 p.route('**/objects/in_store.objects.json',lambda route:route.fulfill(status=200,json={'stage':'draft'}))
 restore()
 assert js('!wf.G.cell.display && wf.G.cell.roomAsset.visible && !wf.G.cell.loose[10].mesh.visible')
 print('draft rejected, original HD asset restored')
 # Use a fresh, deterministic witness situation. No other NPC can report this.
 js('setupOwner();wf.S.npc.odda ||= {};delete wf.S.npc.odda.sawTheft;owner().asleep=true')
 assert js('!wf.Gm.commit("theft",2,undefined,undefined,{item:"f_apple",owner:"odda"}) && !wf.S.npc.odda.sawTheft')
 js('owner().asleep=false')
 assert js('wf.Gm.commit("theft",2,undefined,undefined,{item:"f_apple",owner:"odda"}) && wf.S.npc.odda.sawTheft.item==="f_apple"')
 js('wf.X.talk(owner())')
 assert js('document.querySelector("#modal").innerText.includes("saw you steal")')
 print('theft witness memory OK')
 assert not errors and js('!(window.wfErrors||[]).length && !(window.wfArtErrors||[]).length')
 b.close()
