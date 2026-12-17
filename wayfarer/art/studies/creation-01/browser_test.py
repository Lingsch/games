"""Run with Playwright and Chromium against a disposable local game copy."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import os,sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
class Static(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(Path(sys.argv[1]).resolve().parent),**kw)
server=ThreadingHTTPServer(('127.0.0.1',0),Static)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport=dict(width=1024,height=740),device_scale_factor=.6)
 p.set_default_timeout(60000)
 missing=[]
 p.on('response',lambda r:missing.append(r.url) if '/art/chars/' in r.url and r.status>=400 else None)
 p.on('pageerror',lambda e:print(str(e)[:180],flush=True))
 p.on('console',lambda m:print(m.text[:220],flush=True) if m.type=='error' and 'Failed to load' not in m.text else None)
 p.on('requestfailed',lambda r: print('failed',r.url,flush=True))
 p.on('response',lambda r: print('404',r.url,flush=True) if r.status==404 and r.url.endswith('js') else None)
 p.route('**/sync.js',lambda r:r.fulfill(status=200,body='',content_type='application/javascript'))
 p.goto('http://127.0.0.1:%d/wayfarer/'%server.server_port,wait_until='domcontentloaded')
 def click(a,k=None,i=0):
  selector='[data-a="'+a+'"]'+('' if not k else '[data-k="'+k+'"][data-id="'+str(i)+'"]')
  p.locator(selector).first.evaluate('(el)=>el.click()')
 p.wait_for_function('!!window.wf')
 click('neu')
 assert p.locator('[data-k=form]').count()==16
 print('creator',flush=True)
 click('studio','form',11)
 p.wait_for_function("wf.G.player.model.creation?.form==='12-kobold'")
 click('next')
 steps = ([('tab',2),('cutEye',3),('size',4),('pupil',3),('iris',4),('turn',2),('tab',10),('look',2),('browShape',1),('noseShape',2),('mouthShape',3),('cheekShape',4),('tab',11),('years',4),('scar',1),('specks',2),('finish',3),('tab',12),('growth',3),('mantlePattern',2),('mark',5),('markPigment',4),('markStrength',1),('tab',1),('jaw',0),('mood',1)] +
 [('tab',5),('horns',3),('antenna',1),('gills',2),('tab',6),('tattoo',1),('wings',2),('tab',7),('ruin',3),('tab',3),('bearing',2),('tab',8),('coat',3),('cloth',2),('border',1),('tab',9),('mantle',3),('belt',4),('badge',1)])
 p.evaluate("""steps=>{for(const [k,i] of steps)document.querySelector('[data-a="studio"][data-k="'+k+'"][data-id="'+i+'"]').click()}""",steps)
 print(p.evaluate('wf.S.look.creation'),flush=True)
 p.set_viewport_size(dict(width=390,height=844))
 click('studio','view',0)
 click('studio','turn',0)
 assert p.evaluate("document.querySelector('.card').getBoundingClientRect().width<=innerWidth")
 click('next');click('next')
 p.locator('#crName').fill('Rill')
 click('next')
 p.wait_for_function("!!localStorage.getItem('wayfarer-1')")
 print(p.evaluate('JSON.parse(localStorage.getItem("wayfarer-1")).look.creation'),flush=True)
 assert p.evaluate("JSON.parse(localStorage.getItem('wayfarer-1')).look.creation.jaw===-2")
 assert p.evaluate("!window.wfErrors?.length")
 p.reload(wait_until='domcontentloaded')
 p.wait_for_function('!!window.wf')
 click('cont')
 p.wait_for_function("wf.G.player?.model.creation?.form==='12-kobold'")
 assert p.evaluate('[1,2,3,4].every((n,i)=>wf.S.look.creation[["browShape","noseShape","mouthShape","cheekShape"][i]]===n)')
 assert p.evaluate('[3,2,5,4,1].every((n,i)=>wf.S.look.creation[["growth","mantlePattern","mark","markPigment","markStrength"][i]]===n)')
 assert p.evaluate('[4,1,2,3].every((n,i)=>wf.S.look.creation[["years","scar","specks","finish"][i]]===n)')
 assert p.evaluate('wf.S.look.creation.cutEye===3&&wf.S.look.creation.bearing===2&&wf.S.look.creation.coat===3&&wf.S.look.creation.belt===4&&wf.S.look.creation.iris===4&&wf.S.look.creation.ruin===3&&wf.S.look.creation.wings===2&&!window.wfErrors?.length')
 print('PASS new journey, customize, mobile width, save, reload',flush=True)
 p.evaluate("""async()=>{
  const g=await import('./js/game.js'),land={seed:19,gx:2,gy:8,zone:'isles'}
  window.samples=Array.from({length:8},(_,i)=>g.spawnMob('traveller',wf.G.player.x+i,wf.G.player.z+4,{seed:i,resident:[land,i,i===7?'lich':'']}))
 }""")
 p.wait_for_function("samples.every(e=>e.model.creation?.form===e.model.Lk.creation.form)")
 print(p.evaluate("({ruin:samples[7].model.creation.ruin,errors:window.wfArtErrors?.slice(0,3)})"),flush=True)
 assert not missing,missing
 assert p.evaluate("samples[7].model.creation.ruin===1 && !window.wfErrors?.length")
 print('PASS eight traveller spawns including corruption',flush=True)
 b.close()
server.shutdown()
