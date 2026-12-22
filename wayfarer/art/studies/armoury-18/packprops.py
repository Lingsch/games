# packprops.py: every prop into art/props (props.bin for the towns, deep.bin for underground, far.bin for the Far Lands, land_NAME.bin for the house and the landmark of each): gzip round [length][names and places][one squeezed model after another] (js/props.js)
import json,base64,struct,gzip,os,numpy as np
D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0);out='/home/claude/games/wayfarer/art/props';os.makedirs(out,exist_ok=True)
LANDS='frost storm isles plains sands canyon jungle river fen peaks fire sky elder dead machine under shire empire giant bright market dream godbones hive'.split()
FILES=[('props',('p_furn','p_out','p_street','p_birds','p_wild'),None),('deep',('p_dun','p_delve'),None),('far',('p_far2','p_far3'),None),('wild',('p_wild',),None)]+[('land_'+z,('p_far','p_civic'),('h_'+z,'c_'+z)) for z in LANDS]+[('town_'+k,('p_town',),('t_'+k,)) for k in 'halwick hollin gullsend bramble cragwick blackwater shellhome ironwater dustwell hollow redmesa landing itzala moontemple cragholm lastember deepforge'.split()]
for file,mods,only in FILES:
  T={};B=[];off=0;tri=0
  for f in mods:
    F=f'/home/claude/hd/{f}.json'
    if not os.path.exists(F):continue
    for k,d in json.load(open(F)).items():
        if only and k not in only or f=='p_wild' and (file=='wild')==(k in('n_hay','m_pier','n_wheats','n_turnips','n_furrow')):continue      # the haycock and the mine's pillar go with the furniture, which is always there
        b={q:base64.b64decode(d[q]) for q in 'pinzc'};nv=len(b['p'])//6;ix=np.frombuffer(b['i'],'<u2').astype(int);seen=np.full(nv,-1);o=[]
        for v in ix:
            if seen[v]<0:seen[v]=len(o);o.append(v)
        o=np.array(o);ix=seen[ix];nv=len(o);ni=len(ix);p=(np.round(np.frombuffer(b['p'],'<u2').reshape(-1,3)[o]/8.)*8).clip(0,65535);n=(np.round(np.frombuffer(b['n'],'i1').reshape(-1,3)[o]/2.)*2).clip(-127,127);c=(np.round(np.frombuffer(b['c'],'u1').reshape(-1,3)[o]/2.)*2).clip(0,255);z=np.frombuffer(b['z'],'u1')[o]
        h=json.dumps(dict(lo=d['lo'],sz=d['sz'],nv=nv,ni=ni),separators=(',',':')).encode();h+=b' '*(-len(h)%4);P=D(p).astype('<i2').T.copy().view('u1').reshape(3,-1,2);I=D(ix.reshape(-1,1)).astype('<i2').copy().view('u1').reshape(-1,2)
        r=b''.join([struct.pack('<I',len(h))+h,P[:,:,0].tobytes(),P[:,:,1].tobytes(),I[:,0].tobytes(),I[:,1].tobytes(),D(n).astype('u1').T.tobytes(),D(c).astype('u1').T.tobytes(),z.tobytes()]);r+=b'\0'*(-len(r)%4);T[k]=[off,len(r)];off+=len(r);B.append(r);tri+=ni//3
  if not T:continue
  j=json.dumps(T,separators=(',',':')).encode();j+=b' '*(-len(j)%4);z=gzip.compress(struct.pack('<I',len(j))+j+b''.join(B),9,mtime=0);open(out+f'/{file}.bin','wb').write(z);print(file,len(T),'props',tri,'tris',len(z)//1024,'KB')
