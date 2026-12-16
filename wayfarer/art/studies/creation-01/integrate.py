"""Apply the creator to a disposable Build 16.19 development checkout."""
from pathlib import Path
import sys
root=Path(sys.argv[1])/'js'
files={f:(root/(f+'.js')).read_text() for f in ('charmodels','chars','screens','game')}
def patch(f,a,b):
 if files[f].count(a)!=1:raise ValueError(f+' '+a)
 files[f]=files[f].replace(a,b)
if 'creation.js' in files['charmodels']:raise ValueError('Use an unmodified target')
files['charmodels']="import {clean,forms,sculpt,bindFace} from './creation.js';\n"+files['charmodels']
patch('charmodels','export function templateFor(L, gear = {}) {',"""const portraitCache=new Map()
export function portraitFor(L,gear={}){
  const o=clean(L.creation)
  if(!o||L.kind||L.quayCourier||!on())return null
  const f=forms.find(form=>form.k===o.form)
  if(f.inGame==='human'){
    const kit=humanFor({...L,people:'human'},gear)
    return kit?bindFace(sculpt(kit,o,useLite())):null
  }
  const m=f.models.find(v=>v.f===o.variant)
  const path=useLite()&&m.lite?m.lite:m.f
  const found=portraitCache.get(path)
  if(found?.ready)return bindFace(sculpt(found,o,useLite()))
  if(!found){
    portraitCache.set(path,{pending:true})
    loader.load(BASE+path,g=>{
      try{
        const tpl=finish([raw(g)],'portrait')
        tpl.file=path
        portraitCache.set(path,tpl)
        for(const [k,v] of portraitCache)if(portraitCache.size>5&&!v.pending&&k!==path)portraitCache.delete(k)
        if(S.look?.creation?.variant===o.variant)X.regear?.()
      }catch(e){failed(e)}
    },undefined,failed)
    function failed(e){
      portraitCache.set(path,{failed:true})
      ;(window.wfArtErrors||=[]).push(path+' '+String(e))
      if(S.look?.creation?.variant===o.variant)X.toast?.('Model unavailable. Showing the original character.')
    }
  }
  return null
}
export function templateFor(L, gear = {}) {
  const made=portraitFor(L,gear)
  if(made)return made
""")
patch('charmodels','  return { P: T.P, N: T.N, C, CW:',"""  if(T.creation){
    const start=T.people==='portrait'?0:T.creation.first*3
    C.set(T.C.subarray(start),start)
  }
  return { P: T.P, N: T.N, C, CW:""")
files['chars']="import {express} from './creation.js';\n"+files['chars']
patch('chars','  root.scale.setScalar(L.h);',"""  root.scale.setScalar(NT?.creation?.scale ?? L.h);""")
patch('chars',"return { kind: 'human', root, body, B, mat, face, L, gear, rest, height: 1.72 * L.h","return { kind: 'human', creation:NT?.creation, root, body, B, mat, face, L, gear, rest, height: 1.72 * L.h")
patch('chars','export function setFace(m, name) {',"export function setFace(m, name) { if(m.creation)return express(m,name);")
files['screens']="import {studio} from './studio.js';\n"+files['screens']
patch('screens','function creation() {',"""function creation() {
  const portrait=studio();G.portrait=portrait.state""")
patch('screens','leave = () => { G.creator = false;', 'leave = () => { G.portrait=null; G.creator = false;')
patch('screens',"const look = () => ({ seed: 'face'", "const look = () => ({ creation:portrait.save(), seed: 'face'")
patch('screens',"if (cr.step === 0) b = `<div", "if (cr.step === 0) b = portrait.raceList()+`<div")
patch('screens','    const c = card({ title: ttl, body: b, noX: true, cls:',"""    if(cr.step===1){
      ttl=portrait.state.classic?'Classic appearance':portrait.name()
      const human=groupHuman()
      function groupHuman(){
        return '<p class="dim">Skin</p>'+sw(SKIN.human,'humanSkin',hex)+'<p class="dim">Hair</p>'+chips(11,'style')+sw(HAIR,'hair',hex)+'<p class="dim">Beard</p>'+chips(3,'beard',['None','Moustache','Full'])+'<p class="dim">Tunic</p>'+sw(TOPC,'top',hex)+'<p class="dim">Trousers</p>'+sw(LEGC,'legs',hex)
      }
      b=portrait.mode()+(portrait.state.classic?b:portrait.page(human))
    }
    if(cr.step===3&&portrait.save())b+='<p class="dim">Appearance · '+portrait.name()+'</p>'
    const c = card({ title: ttl, body: b, noX: true, cls:""")
patch('screens','    bind(c, { set: d => { const v = d.id;',"""    bind(c, { studio:d=>{
      portrait.change(d.k,+d.id)
      if(d.k==='form'){
        const origin=({'01-courier':'human','04-grael':'grael','07-varr':'varr','08-sallow':'sallow'})[portrait.save().form]
        if(origin){cr.people=origin;cr.skin=0}
      }
      if(!['turn','tab','view'].includes(d.k))apply(d.k==='form')
      keepScroll(c,draw)
    },set: d => { const v = d.id;""")
patch('screens',"if (d.k === 'people') { cr.skin = 0;", "if (d.k === 'people') { portrait.follow(v);cr.skin = 0;")
patch('screens',"const cr = { step: 0, people:", "const cr = { humanSkin:0,step: 0, people:")
patch('screens','skin: SKIN[cr.people][cr.skin % SKIN[cr.people].length]',"skin: portrait.save()?.form==='01-courier'?SKIN.human[cr.humanSkin]:SKIN[cr.people][cr.skin % SKIN[cr.people].length]")
patch('screens',"beard: cr.female || cr.people !== 'human' ? 0 : cr.beard","beard: portrait.save()?.form==='01-courier'?cr.beard:cr.female || cr.people !== 'human' ? 0 : cr.beard")
files['game']="import {frame as portraitFrame} from './studio.js';\n"+files['game']
patch('game','  const wide = innerWidth > 760, h = p.model.L.h,',"""  if(G.portrait&&p.model.creation){
    portraitFrame(cam,p,G.portrait,innerWidth>760)
    backdrop(dt,c,p.x,p.z);return
  }
  const wide = innerWidth > 760, h = p.model.L.h,""")
for f in ['creation','studio']:files[f]=Path(f+'.js').read_text()
for f,s in files.items():(root/(f+'.js')).write_text(s)
