# the guild on a phone held sideways
import sys,time; sys.path.insert(0,'/home/claude/llbake')
from pw import B
from PIL import Image
path=sys.argv[1]; b=B(844,390,8790,True,1); pg=b.pg; pg.set_default_timeout(90000); pg.goto(b.base+path); pg.wait_for_function('window.__LL'); time.sleep(2); ims=[]
def shot(): time.sleep(1.2); pg.screenshot(path='/tmp/_l.png'); ims.append(Image.open('/tmp/_l.png').convert('RGB').copy())
pg.click('#tNew'); pg.wait_for_selector('#cGo'); shot(); pg.click('[data-page="head"]'); shot(); pg.click('[data-page="dress"]'); shot(); pg.click('#cGo'); pg.wait_for_selector('#gToGate'); time.sleep(2); shot()
pg.evaluate("""async()=>{ const {S,UI}=__LL, st=await import('./js/state.js'); S.meta.gold=700; S.meta.glvl=6; S.meta.returns=9; S.meta.deaths=4; for(const k of ['duhrmarrow','brannoch','glasmuir']) S.meta.cleared[k]=2; st.fillContracts(Math.random,true); st.newDoors(); st.save(); }""")
for k in ('gate','board','records','vault'): pg.evaluate("k=>__LL.UI.showGuild(k)",k); time.sleep(1.5); shot()
print(pg.evaluate("()=>{ const g=document.getElementById('gBody').getBoundingClientRect(); return [g.top,g.height]; }"),[l for l in b.log if 'google' not in l and 'favicon' not in l and 'GPU stall' not in l][:4])
S=Image.new('RGB',(844*2,390*4)); [S.paste(im,((i%2)*844,(i//2)*390)) for i,im in enumerate(ims)]; S.save(sys.argv[2],quality=86); b.close()
