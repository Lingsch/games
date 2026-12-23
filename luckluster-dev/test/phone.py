import sys,json,time; sys.path.insert(0,'/home/claude/llbake')
from pw import B
def errs(): 
    r=[l for l in b.log if (l.startswith(('error','PAGEERR','warning','HTTP4','HTTP5'))) and 'sync.js' not in l and 'favicon' not in l and 'google' not in l and 'GPU stall' not in l]; b.log.clear(); return r
AUDIT="""()=>{ const W=innerWidth,H=innerHeight,out={small:[],covered:[],offx:[],scroll:[]};
 const vis=e=>{ const r=e.getBoundingClientRect(),c=getComputedStyle(e); return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none'&&!e.closest('.hide'); };
 const name=e=>((e.id?'#'+e.id:'')||'')+' '+(e.innerText||e.getAttribute('data-k')||e.getAttribute('data-def')||e.className||e.tagName).toString().replace(/\\s+/g,' ').slice(0,28)+(e.getAttribute('data-k')?' ['+e.getAttribute('data-k')+'='+e.getAttribute('data-v')+']':'');
 const modal=document.getElementById('modal'), mopen=modal&&!modal.classList.contains('hide');
 for(const e of document.querySelectorAll('button,input,[data-atk],[data-def],.slot,.item,.sell,#mini')){ if(!vis(e)||(mopen&&!modal.contains(e))||e.id==='mini') continue; const r=e.getBoundingClientRect();
   let cl={l:0,t:0,r:W,b:H}; for(let p=e.parentElement;p;p=p.parentElement){ const c=getComputedStyle(p); if(/auto|scroll|hidden/.test(c.overflow+c.overflowY+c.overflowX)){ const q=p.getBoundingClientRect(); cl={l:Math.max(cl.l,q.left),t:Math.max(cl.t,q.top),r:Math.min(cl.r,q.right),b:Math.min(cl.b,q.bottom)}; } }
   const cx=r.left+r.width/2, cy=r.top+r.height/2, inview=cx>=cl.l&&cx<=cl.r&&cy>=cl.t&&cy<=cl.b;
   if(r.width<39.5||r.height<39.5) out.small.push(name(e)+' '+Math.round(r.width)+'x'+Math.round(r.height));
   if(inview){ const t=document.elementFromPoint(cx,cy); if(t&&t!==e&&!e.contains(t)) out.covered.push(name(e)+' under '+(t.id||t.className||t.tagName)); }
   if(inview&&(r.left<-1||r.right>W+1)) out.offx.push(name(e)+' '+Math.round(r.left)+'..'+Math.round(r.right)); }
 for(const p of document.querySelectorAll('#gBody,.box .bd,.box,#tPanel,.tabs,#tBar,.opts')){ if(!vis(p)) continue; const c=getComputedStyle(p), r=p.getBoundingClientRect(); const o=[];
   if(p.scrollHeight>p.clientHeight+2) o.push('v '+p.scrollHeight+'/'+p.clientHeight+' '+c.overflowY); if(p.scrollWidth>p.clientWidth+2) o.push('h '+p.scrollWidth+'/'+p.clientWidth+' '+c.overflowX); if(r.bottom>H+1||r.top<-1||r.right>W+1||r.left<-1) o.push('outside viewport '+[r.left,r.top,r.right,r.bottom].map(Math.round)); if(o.length) out.scroll.push((p.id||p.className)+': '+o.join(', ')); }
 return out; }"""
def shot(n):
    time.sleep(1.5); pg.screenshot(path=f'/tmp/qa/ph_{n}.png'); print(n,json.dumps(pg.evaluate(AUDIT)),errs(),flush=True)
def tap(sel,idx=0):
    pg.wait_for_selector(sel,state='attached',timeout=90000); e=pg.query_selector_all(sel)[idx]; e.scroll_into_view_if_needed(timeout=60000); r=e.bounding_box(); x,y=r['x']+r['width']/2,r['y']+r['height']/2
    ok=e.evaluate("(e,[x,y])=>{const t=document.elementFromPoint(x,y); return t===e||e.contains(t)?true:(t&&(t.id||t.className))}",[x,y])
    if ok is not True: print('TAP COVERED',sel,idx,'by',ok)
    pg.touchscreen.tap(x,y); time.sleep(1)
b=B(390,844,8790,True,1); pg=b.pg; pg.set_default_timeout(90000)
pg.goto(b.base+'/t60/luckluster/'); pg.wait_for_function('window.__LL'); time.sleep(3); shot('01_title')
tap('#tNew'); pg.wait_for_selector('#cGo'); time.sleep(2); shot('02_creator_people')
look=lambda: pg.evaluate("JSON.stringify(__LL.UI.view.look)")
a=look(); tap('[data-race]',1); print('people changed',a!=look()); shot('03_race')
tap('[data-page="head"]'); shot('04_head'); a=look(); tap('[data-k="hat"]',1); print('hat changed',a!=look(),look()); shot('05_hat')
tap('[data-page="dress"]'); a=look(); tap('[data-k="cloth"]',3); print('cloth changed',a!=look()); shot('06_cloth')
a=look(); tap('#cRand'); print('surprise changed',a!=look(),look()); shot('07_surprise')
tap('#cGo'); pg.wait_for_function("__LL.UI.view.screen==='guild'"); time.sleep(4); shot('08_rewind')
tap('#gToGate'); time.sleep(3); shot('09_gate')
tap('#gGo'); pg.wait_for_function("__LL.UI.view.screen==='run' && __LL.G.on && document.querySelector('#modal [data-o]')"); shot('10_rune1')
tap('#modal [data-o]'); shot('11_rune2'); tap('#modal [data-o]'); shot('12_run')
cdp=b.c.new_cdp_session(pg)
def touch(t,pts): cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in pts]})
pos=lambda: pg.evaluate("[+__LL.G.P.x.toFixed(2),+__LL.G.P.z.toFixed(2),__LL.G.P.mana|0,__LL.G.casts,+__LL.G.t.toFixed(1),__LL.G.shots.length]")
a=pos(); touch('touchStart',[(0,(90,600))]); touch('touchMove',[(0,(150,600))]); time.sleep(3); m=pos(); 
touch('touchStart',[(0,(150,600)),(1,(300,600))]); touch('touchMove',[(0,(150,600)),(1,(300,540))]); time.sleep(4); shot('13_cast'); c=pos(); touch('touchEnd',[]); print('drag before',a,'after move',m,'after cast',c,errs())
tap('#pauseB'); shot('14_pause'); g=pg.evaluate('__LL.G.t'); time.sleep(2); print('paused frozen',g==pg.evaluate('__LL.G.t'))
tap('#pBag'); shot('15_bag'); tap('#pBack'); tap('#pBuild'); shot('16_build'); tap('#pBack'); tap('#pRes'); g=pg.evaluate('__LL.G.t'); time.sleep(3); print('resumed',pg.evaluate('__LL.G.t')>g, pg.evaluate("document.getElementById('modal').classList.contains('hide')"),errs())
def lvl(n,tag):
    pg.evaluate("""n=>{const {S,G,UI}=__LL; UI.closeModal(); S.meta.glvl=5; G.st.lucky=n-4; S.run.rerolls=2; S.run.bans=2; S.run.picks=[1]; UI.view.offers=null; G.pause=1; UI.levelUpModal(); }""",n)
    k=len(pg.query_selector_all('#modal [data-o]')); print(tag,'offers',k); shot(tag)
    info=pg.evaluate("""()=>{const bd=document.querySelector('#modal .bd'),ft=document.querySelector('#modal .ft').getBoundingClientRect(),box=document.querySelector('#modal .box').getBoundingClientRect(); return {bd:[bd.scrollHeight,bd.clientHeight,getComputedStyle(bd).overflowY],ft:[ft.top,ft.bottom],box:[box.left,box.top,box.right,box.bottom],H:innerHeight,offer:[...document.querySelectorAll('#modal [data-o]')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.height),e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2]})}}"""); print(json.dumps(info))
    pg.evaluate("document.querySelector('#modal .bd').scrollTop=1e5"); time.sleep(1); pg.screenshot(path=f'/tmp/qa/ph_{tag}_bottom.png')
    pg.evaluate("document.querySelector('#modal .bd').scrollTop=0")
for n in (4,5):
    lvl(n,f'20_lvl{n}_portrait')
tap('#lRe'); print('reroll ->',pg.evaluate('__LL.S.run.rerolls'),len(pg.query_selector_all('#modal [data-o]')))
tap('#lBan'); tap('#modal [data-o]',4); print('ban ->',pg.evaluate('__LL.S.run.bans'))
tap('#modal [data-o]',len(pg.query_selector_all('#modal [data-o]'))-1); print('last offer taken, modal hidden:',pg.evaluate("document.getElementById('modal').classList.contains('hide')"),errs())
pg.set_viewport_size({'width':844,'height':390}); time.sleep(3); shot('30_run_landscape')
for n in (4,5): lvl(n,f'31_lvl{n}_landscape')
tap('#modal [data-o]',4); print('landscape 5th tapped, hidden:',pg.evaluate("document.getElementById('modal').classList.contains('hide')"),errs())
tap('#pauseB'); shot('32_pause_landscape')
b.close(); print('DONE')
