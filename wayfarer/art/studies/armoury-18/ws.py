import sys,json,subprocess
# ws.py OUT.png file.json W H COLS [optsjson] [only,names]
out,f,w,h,c=sys.argv[1:6];o=json.loads(sys.argv[6]) if len(sys.argv)>6 else {};only=sys.argv[7].split(',') if len(sys.argv)>7 else None
D=[k for q in f.split(',') for k in json.load(open(q))]
if only:D=[k for k in D if k in only]
L=[[k,{**dict(p=.12,a=.3),**o}] for k in D]
r=subprocess.run(['python3','sheet.py',out,f,json.dumps(L),w,h,c],capture_output=True,text=True);print(len(L),'\n'.join(x for x in (r.stdout+r.stderr).split('\n') if 'ERR' in x)[:600]);print(' | '.join(D))
