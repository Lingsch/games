import sys,time; sys.path.insert(0,'/home/claude/llbake')
from pw import B
from PIL import Image
b=B(1280,720,8790,False,1); pg=b.pg; pg.set_default_timeout(90000); pg.goto(b.base+'/games/luckluster/'); pg.wait_for_function('window.__LL'); time.sleep(3); ims=[]
pg.evaluate("()=>{ const s=document.createElement('style'); s.textContent='.rgs-hint{display:none!important}'; document.head.appendChild(s); }")
pg.evaluate("""async()=>{ const {S,UI,RD}=__LL, st=await import('./js/state.js'); S.meta=st.newMeta(); S.meta.glvl=8; S.meta.gold=2140; S.meta.returns=24; S.meta.deaths=11; for(const k of ['duhrmarrow','brannoch','glasmuir','vhalkenn','teskaroth','aurmouth']) S.meta.cleared[k]=1; S.char=st.newChar('Rod',RD.tidy({v:3,race:'human',skin:1,hair:1,eye:1,style:1,beard:0,cloth:0,robe:0,hat:2,cloak:0,staff:0})); st.newDoors(); st.newWear(); st.save(); UI.showGuild(); }""")
for e in ('guild','chair','broken'):
    pg.evaluate("e=>{ __LL.S.meta.ending=e; __LL.S.toasts.length=0; __LL.UI.showGuild(); }",e)
    pg.evaluate("async()=>{ const T=await import('./js/street.js'); const g=T.PLACES[1].x-T.PLACES[0].x; T.townGo(null); const c=T.townCam(); T.townScroll(g*4.5-c); }"); time.sleep(6); pg.evaluate("()=>{ __LL.S.toasts.length=0; document.getElementById('toasts').innerHTML=''; }"); pg.screenshot(path='/tmp/_e.png'); ims.append(Image.open('/tmp/_e.png').convert('RGB').resize((960,540)))
for k in ('apoth','count','rewind'): pg.evaluate("k=>__LL.UI.showGuild(k)",k); time.sleep(2.5); print(k,pg.inner_text('#tName'))
print([l for l in b.log if 'google' not in l and 'favicon' not in l and 'GPU stall' not in l][:4]); S=Image.new('RGB',(960,540*3)); [S.paste(im,(0,540*i)) for i,im in enumerate(ims)]; S.save('/tmp/ends.jpg',quality=86); b.close()
