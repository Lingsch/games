# Runs the real game in a headless browser with its own loop stopped, steps it by hand, and takes pictures.
import sys, base64, json, time, os
sys.path.insert(0,'/home/claude/llbake')
from pw import B
INIT="""(()=>{ const raf=window.requestAnimationFrame.bind(window); window.__q=[]; window.requestAnimationFrame=f=>{ if(window.__free) return raf(f); window.__q.push(f); return window.__q.length; }; window.__errs=[]; addEventListener('error',e=>window.__errs.push('ERR '+(e.error&&e.error.stack||e.message).slice(0,900))); addEventListener('unhandledrejection',e=>window.__errs.push('REJ '+(e.reason&&e.reason.stack||String(e.reason)).slice(0,900))); const ce=console.error; console.error=(...a)=>{ window.__errs.push(a.map(x=>x&&x.stack||String(x)).join(' ').slice(0,900)); ce(...a); }; })()"""
class Play(B):
    def __init__(s,w=1280,h=720,mobile=False,dsf=1,save=None,path=None):
        path=path or os.environ.get('LLPATH','/games/luckluster/'); super().__init__(w,h,8790,mobile,dsf); s.c.add_init_script(INIT)
        s.pg.goto(s.base+path); s.wait('window.__LL')
    def wait(s,js,T=60000):
        try: s.pg.wait_for_function(js,timeout=T,polling=100)
        except Exception as e: print('WAIT', js, s.log[:14], s.pg.evaluate('window.__errs')); raise SystemExit(1)
    def start(s,region='duhrmarrow',tier=1,horde=False,partner=None,level=6,fam=None,spells=('firebolt','galeblade','shard'),defs=('firering','windward'),floor=1,look=None):
        r=s.pg.evaluate("""async ([region,tier,horde,partner,level,fam,spells,defs,floor,look])=>{ const {S,G,UI,RD}=__LL; const st=await import('./js/state.js'), gm=await import('./js/game.js');
          S.meta=st.newMeta(); S.char=st.newChar('Rod',look||RD.tidy({race:'human',hair:1,skin:1})); if(fam) S.char.equip.familiar={id:1,slot:'familiar',rar:1,tier:1,aff:{},fam:{kind:fam,lvl:3,xp:0},name:'x'}; S.settings.bright=.45; S.char.level=level; S.char.build={attack:[...spells],def:[...defs],ranks:Object.fromEntries([...spells,...defs].map(k=>[k,3])),ups:{}};
          try { await RD.fetchFor(region,[...(horde||partner?['p']:[]),...(fam?['fam']:[])]); await RD.setHero(S.char.look); } catch(e){ return 'fetch '+e.message; }
          gm.startRun(region,tier,horde,partner); if(floor>1){ S.run.floor=floor-1; G.stair={x:0,z:0}; gm.descend(); } UI.beginRunView(false); document.getElementById('modal').classList.add('hide'); G.pause=0; return 'ok'; }""",[region,tier,horde,partner,level,fam,list(spells),list(defs),floor,look])
        return r
    def step(s,n=1,dt=1/30,draw_last=True,js=''):
        # n game steps; only the last one is painted
        return s.pg.evaluate("""([n,dt,js])=>{ const {S,G,UI,RD}=__LL; window.__t=(window.__t||0); const f=new Function('G','S','RD','i',js||''); const V=window.__view, gm=window.__gm; for(let i=0;i<n;i++){ __t+=dt; f(G,S,RD,i); gm.update(dt,window.__inp||{mx:0,mz:0,aim:false,aimA:0}); G.events.length=0; if(i<n-1){ V.draw(); RD.dropFrame(); } else { V.draw(); RD.frame(__t,G.P,0); } } return [G.foes.length,RD.R.gl.info.render.calls,RD.R.gl.info.render.triangles]; }""",[n,dt,js])
    def ready(s): s.pg.evaluate("async()=>{ window.__view=await import('./js/view.js'); window.__gm=await import('./js/game.js'); }")
    def shot(s,path,q=88):
        s.pg.screenshot(path=path,type='jpeg',quality=q)
    def errs(s): return s.pg.evaluate('window.__errs'), [l for l in s.log if 'favicon' not in l and 'google' not in l][:14]
