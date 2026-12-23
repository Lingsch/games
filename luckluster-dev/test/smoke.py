# load the page as a player would, from its real address; start a wizard, reach the gate, depart, look for errors
import sys,time; sys.path.insert(0,'/home/claude/llbake')
from pw import B
b=B(390,844,8790,True,1); pg=b.pg; pg.set_default_timeout(90000); pg.goto(b.base+sys.argv[1]); pg.wait_for_function('window.__LL'); time.sleep(3)
print(pg.inner_text('#title')[-40:].replace('\n',' ')); pg.click('#tNew'); pg.wait_for_selector('#cGo'); time.sleep(1); pg.click('#cGo'); pg.wait_for_selector('#gToGate'); time.sleep(2); pg.click('#gToGate'); time.sleep(2); pg.click('#gGo'); pg.wait_for_selector('#modal [data-o]'); pg.click('#modal [data-o]'); time.sleep(1); pg.click('#modal [data-o]'); time.sleep(6)
pg.screenshot(path='/tmp/smoke.png'); print(pg.evaluate("()=>{const {G,RD}=__LL,v=new RD.THREE.Vector3(G.P.x,1,G.P.z).project(RD.R.cam); return [G.on,G.foes.length,Math.round((v.x*.5+.5)*innerWidth),Math.round((-v.y*.5+.5)*innerHeight)]}")); print([l for l in b.log if 'google' not in l and 'favicon' not in l and 'GPU stall' not in l][:6]); b.close()
