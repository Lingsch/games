import sys; sys.path.insert(0,'/home/claude/llbake')
from play import Play
p=Play(480,270); p.ready()
print('\n'.join(p.ev("""async()=>{ const {S,RD}=__LL, st=await import('./js/state.js'), C=await import('./js/contracts.js'), D=await import('./js/data.js'); S.meta=st.newMeta(); S.meta.glvl=8; for(const k of D.ALL_LANDS) S.meta.cleared[k]=1; S.char=st.newChar('Rod',RD.tidy({})); const out=new Set(); for(let i=0;i<60;i++){ S.meta.board=[]; S.meta.contracts=[]; st.fillContracts(Math.random,true); for(const c of S.meta.board) out.add(st.specOf(c).text); } return [...out].sort(); }""")[:140])); print(p.errs()[0][:2]); p.close()
