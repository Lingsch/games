# the guild street at phone size: a new wizard (doors locked), a grown guild, and the three endings
import sys,time; sys.path.insert(0,'/home/claude/llbake')
from pw import B
from PIL import Image
b=B(390,844,8790,True,1.5); pg=b.pg; pg.set_default_timeout(90000); pg.goto(b.base+sys.argv[1]); pg.wait_for_function('window.__LL'); time.sleep(2); ims=[]
def shot(): time.sleep(2.2); pg.screenshot(path='/tmp/_s.png'); ims.append(Image.open('/tmp/_s.png').convert('RGB').resize((390,844),Image.LANCZOS))
pg.evaluate("""async()=>{ const {S,UI,RD}=__LL, st=await import('./js/state.js'); S.meta=st.newMeta(); S.char=st.newChar('Rod',RD.tidy({race:'human',hair:1,skin:1})); st.newDoors(); st.newWear(); st.save(); UI.showGuild(); }"""); shot()
SET="""async([end])=>{ const {S,UI}=__LL, st=await import('./js/state.js'), T=await import('./js/street.js'); S.meta.glvl=8; S.meta.gold=900; S.meta.returns=20; S.meta.deaths=6; S.meta.stranger=1; for(const k of ['duhrmarrow','brannoch','glasmuir','vhalkenn','teskaroth','aurmouth']) S.meta.cleared[k]=2; S.meta.ending=end; st.newDoors(); st.newWear(); S.toasts.length=0; UI.showGuild(); }"""
for e in (None,'guild','chair','broken'):
    pg.evaluate(SET,[e]); time.sleep(.5); pg.evaluate("()=>{ __LL.S.toasts.length=0; document.getElementById('toasts').innerHTML=''; }"); shot()
pg.evaluate("async()=>{ const T=await import('./js/street.js'); T.townScroll(18); }"); shot()
print([l for l in b.log if 'google' not in l and 'favicon' not in l and 'GPU stall' not in l][:4]); S=Image.new('RGB',(390*len(ims),844)); [S.paste(im,(390*i,0)) for i,im in enumerate(ims)]; S.save(sys.argv[2],quality=88); b.close()
