"""Run with Python Playwright and Chromium. Set CHROMIUM to use a local binary.
Load the shipped DOM and input modules on localhost, without booting cloud sync.
The meshes, standard gamepad and dual-action prop hooks are fixtures.
"""
import os
import re
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test(browser):
    page = browser.new_page(viewport={"width": 960, "height": 600})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    html = (root / "wayfarer/index.html").read_text().split("<script>")[0]
    html = re.sub(r'<link[^>]*rel="modulepreload"[^>]*>', '', html)
    url = f"http://127.0.0.1:{server.server_port}/wayfarer/"
    page.route(url, lambda route: route.fulfill(content_type="text/html", body=html))
    page.goto(url)
    results = page.evaluate("""async () => {
      const {G, S, X} = await import('./js/core.js');
      const R = await import('./js/rules.js'), T = await import('./js/three.js');
      const ui = await import('./js/ui.js'), obj = await import('./js/objects.js');
      const {tagMark} = await import('./js/inscriptions.js');
      ui.initInput();
      R.newGame({people:'human',calling:'sellsword'});
      S.opts.art=true;
      const checks=[];
      function check(ok,label) { if(!ok) throw Error(label); checks.push(label); }
      const cam=G.cam=new T.PerspectiveCamera(50, 1.6, .01, 100);
      const room=new T.Group();
      const cell=G.cell={id:tagMark.cell,roomAsset:room,cutaway:[10,10,10,10,10],loose:[],display:new Map()};
      const c=document.getElementById('c');
      G.renderer={domElement:c};
      G.player={x:0,y:0,z:-.4,fx:[],hp:60,mp:60,st:60};
      const thing=new T.Mesh(new T.BoxGeometry(.16,.04,.15),new T.MeshBasicMaterial());
      thing.position.set(0,1.098,-1);
      const apple={id:'apple-test',kind:'display',item:'f_apple',mesh:thing,origin:thing.position.clone(),
        x:0,y:1.098,z:-1,turn:0,home:[0,1.098,-1],movable:true,owner:'odda'};
      const ground=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial());
      ground.rotation.x=-Math.PI/2;
      ground.position.set(0,1.098,-1);
      room.add(ground,thing);
      cell.display.set(thing,apple);
      cam.position.set(0,3,-.99);
      cam.lookAt(thing.position);
      const pad={mapping:'standard',index:0,axes:[0,0,0,0],connected:true,
        buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>pad.connected?[pad]:[]});
      const frame=(bits=[],x=0,y=0)=>{
        pad.buttons.forEach((v,i)=>v.pressed=bits.includes(i));
        pad.axes[2]=x; pad.axes[3]=y;
        ui.pollPad(1/60);
        if(!G.menu){ ui.poll(); obj.pointDisplay(); }
      };
      const press=b=>{frame([b]);frame();};
      const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
      const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      frame();
      frame([4]);
      check(G.focus?.ob===apple && G.input.precise,'LB targets the mesh');
      frame([4,7]);
      frame([4,7,15]);
      for(let n=0;n<10;n++)frame([4,7],1);
      check(!G.input.atk && !G.input.atkDown && !G.menu,'drag consumes attack and map');
      frame([4]);
      check(apple.turn===1 && apple.x>.2 && S.world.displayPositions?.[apple.id]?.turn===1,
        'RT release commits rotated object on counter');
      frame([4,1]);
      check(apple.x===0 && !obj.canReturn(apple) && !G.input.roll,'B restores without dodge');
      frame();frame([4]);frame([4,7]);frame([4,7],1);
      frame([7]);frame([7]);
      check(!G.input.precise && !G.input.atk && thing.position.x===0,'LB first cancels without combat');
      frame();frame([4]);frame([4,7]);frame([4,7],1);
      pad.connected=false;frame();
      check(thing.position.x===0 && !G.input.precise && !G.input.atk,'disconnect rolls back movement');
      pad.connected=true;frame([7]);check(!G.input.atk,'reconnect requires neutral');
      frame();frame([7]);check(G.input.atk && G.input.atkDown,'ordinary attack after release');frame();
      key('keydown','KeyZ');frame([4]);frame();
      check(G.input.precise,'keyboard aim survives releasing LB');
      key('keyup','KeyZ');check(!G.input.precise,'Z release');
      frame([4]);frame([4,3]);frame();
      await settle();
      check(G.menu==='examine' && document.querySelector('#modal canvas[data-ready]') && !G.input.cast,
        'Y opens real 3D viewer without casting');
      press(1);frame();
      check(!G.menu && !G.input.roll, 'exit viewer without dodge');
      const before=R.itemCount('f_apple');
      S.world.allMine=true;
      frame([4,2]);frame([4,2]);frame();
      check(R.itemCount('f_apple')===before+1 && !thing.visible && S.world.taken[apple.id],
        'one aimed X transfers one owned apple');
      G.player.act=null;
      const tag={id:tagMark.id,kind:'item',r:2,mesh:thing,item:tagMark.item,x:0,y:1.098,z:-1};
      cell.display.clear();cell.loose.push(tag);
      thing.visible=true;
      frame([4]);frame([4,3]);frame();
      await settle();
      check(!S.world.flags.tagInscription,'opening viewer alone reveals no clue');
      press(7);await settle();
      check(!S.world.flags.tagInscription,'zoom alone reveals no clue');
      for(let n=0;n<55;n++)frame([],0,-1);
      await settle();
      check(S.world.flags.tagInscription?.source===tag.id,'stick turn and trigger zoom record hidden inscription');
      press(1);frame();
      G.focus={thing:{}};
      let used=0,lifted=0;
      X.thingInfo=()=>({two:'Lift'});X.useThing=()=>used++;X.useTwo=()=>lifted++;
      press(2);
      check(used===1 && !lifted,'tap X uses');
      frame([2]);await new Promise(r=>setTimeout(r,355));frame([2]);frame([2]);frame();
      check(used===1 && lifted===1,'hold X lifts once');
      frame([2]);G.focus={thing:{}};frame();
      check(used===1 && lifted===1,'changed target cancels');
      frame([2]);window.dispatchEvent(new Event('blur'));frame();
      check(used===1 && lifted===1,'lost focus cancels');
      press(8);
      check(G.menu==='shortcuts' && document.activeElement.matches('[data-i]'),'View focuses quick action');
      press(1);frame();
      check(!G.menu && !G.input.roll,'close quick actions');
      S.hot[0]={t:'spell',id:'test'};
      const {SPELLS}=await import('./js/data.js');
      S.hot[0].id=Object.keys(SPELLS)[0];
      press(8);frame([0]);
      check(G.input.cast && S.spell===S.hot[0].id && !G.menu && !G.input.jumpTap,'quick cast once without jump');
      frame();check(!G.input.cast,'no delayed cast');
      const panel=ui.card({title:'Options',body:'<select><option>1</option><option disabled>2</option><option>3</option></select><input type="range" min="0" max="5" value="2">'});
      ui.bind(panel,{});ui.open(panel);frame();
      const select=panel.querySelector('select'), slider=panel.querySelector('input');
      select.focus();press(15);
      check(select.selectedIndex===2,'skip disabled option');
      press(13);press(14);
      check(slider.value==='1','adjust range');
      press(1);frame();
      key('keydown','KeyW');ui.poll();check(G.input.my===1,'keyboard movement');
      key('keyup','KeyW');ui.poll();check(G.input.my===0,'keyboard stops');
      const {GLTFLoader}=await import('./js/gltf/GLTFLoader.js');
      const {MeshoptDecoder}=await import('./js/gltf/meshopt_decoder.module.js');
      const store=G.cell={id:'in_store',loose:[],cutaway:[10,10,10,10,10]};
      const shop=await obj.loadRoom(new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),store);
      store.roomAsset=shop.scene;
      store.display=shop.nodes;
      obj.syncDisplay(store);
      const all=[...shop.nodes.values()];
      check(all.length===8,'eight individual meshes from shipped store');
      for(const [i,o] of all.entries()) {
        Object.assign(G.player,{x:o.x,y:o.y-1.3,z:o.z+.3});
        const at=new T.Box3().setFromObject(o.mesh,true).getCenter(new T.Vector3());
        cam.position.copy(at).add(new T.Vector3(0,.32,.07));
        cam.lookAt(at);
        frame([4]);
        check(G.focus?.ob===o,'target stock mesh '+(i+1));
        frame();
      }
      await import('./js/screens.js');
      const oldRandom=Math.random;
      let opened=0;
      function lock() {
        Math.random=()=>.5;
        try { X.lockpick({name:'Practice chest'},{lvl:1},ok=>{if(ok)opened++;}); }
        finally { Math.random=oldRandom; }
        frame();
      }
      R.addItem('lockpick',2);
      lock();press(15);
      check(document.getElementById('lockA').value==='3','D-pad sets lock angle');
      press(14);frame([0]);pad.connected=false;frame();
      await new Promise(r=>setTimeout(r,750));
      check(!opened && G.menu==='lock','disconnect cancels lock pressure');
      pad.connected=true;frame();frame([7]);
      for(let n=0;n<100 && !opened;n++)await settle();
      check(opened===1 && !G.menu && !X.padLock,'holding trigger opens real lock and removes listener');
      frame([7]);check(!G.input.atk,'no attack through opened lock');
      frame();lock();press(1);
      check(!G.menu && !X.padLock && opened===1,'B leaves without unlocking');
      frame();lock();key('keydown','Space');
      for(let n=0;n<100 && opened===1;n++)await settle();
      key('keyup','Space');
      check(opened===2 && !G.menu,'keyboard still opens lock');
      frame();
      const refresh=()=>{
        const card=ui.card({title:'Settings',body:'<button data-a="video" data-id="1">Video</button>'});
        ui.bind(card,{video:refresh});ui.open(card,{name:'menu'});
      };
      refresh();frame();press(13);press(13);
      const initial=document.activeElement;
      press(0);
      check(initial!==document.activeElement && document.activeElement.dataset.a==='video','redraw keeps same action focused');
      press(1);frame();
      G.focus={thing:{}};key('keydown','KeyE');G.focus={thing:{}};key('keyup','KeyE');
      check(used===1 && lifted===1,'keyboard release never substitutes another object');
      S.opts.art=false;
      frame([4,1,2,3,7]);
      check(!G.input.precise && !G.input.atk && !G.input.roll && !G.input.cast && used===1,
        'unavailable art reserves aim chords without attacks or use');
      frame([7,3]);check(!G.input.castHeld && !G.input.atk,'unavailable aim release stays safe');
      frame();
      let cancelled=0;
      X.cancelCast=()=>cancelled++;
      G.player.aim=.85;
      frame([4]);
      check(!G.player.aim && cancelled===1,'LB interrupts drawn bow and charging spell');
      frame();
      frame([7]);G.player.aim=.75;pad.connected=false;frame();
      check(!G.player.aim,'disconnect cancels a drawn bow');
      pad.connected=true;frame();
      frame([3]);pad.connected=false;frame();
      check(cancelled===2,'disconnect cancels charged cast');
      const timing=await import('./js/performance.js');
      timing.readyAt(4230);timing.readyAt(9999);
      G.ents=Array.from({length:3},()=>({x:4,z:2,npc:true}));
      G.combatT=0;G.threat=0;G.paused=false;
      for(const time of [1,11,21,91,101])timing.frameTiming(time);
      check(timing.timings()[0].median===10 && timing.timings()[0].p95===70,'town median and slow frames');
      G.combatT=5;
      for(let n=1;n<=750;n++) timing.frameTiming(101+n*20);
      check(timing.timings()[1].n===600 && timing.timings()[1].p95===20,'fight samples are bounded');
      G.combatT=0;G.ents=[];
      timing.suspendTiming();
      timing.frameTiming(50000);timing.frameTiming(50013);
      check(timing.timings()[2].n===1 && timing.timings()[2].median===13,'suspension excludes hidden time');
      X.menu('system');
      timing.frameTiming(50019);timing.frameTiming(50036);
      check(timing.timings()[3].median===17,'paused menu measures input cadence separately');
      document.querySelector('[data-a="performance"]').click();
      const panelText=document.getElementById('modal').textContent;
      check(G.menu==='performance' && panelText.includes('4.23 s') && panelText.includes('10.0 / 70.0 ms'),'system card shows timings');
      document.querySelector('[data-a="clear"]').click();
      check(timing.timings().every(t=>t.n===0),'clear all samples');
      document.querySelector('[data-a="back"]').click();
      check(G.menu==='menu' && document.querySelector('[data-a="performance"]'),'return to System');
      timing.frameTiming(60000);timing.frameTiming(60020);c.width+=24;timing.frameTiming(61000);
      check(timing.timings().every(t=>!t.n),'resolution change starts clean');
      return checks;
    }""")
    assert not errors, errors
    print(len(results), 'passed', *results, sep='\n')


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                    args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
                test(browser)
                browser.close()
        finally:
            server.shutdown()
