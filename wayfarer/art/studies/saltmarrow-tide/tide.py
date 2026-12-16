exec(open('common.py').read())
exec(open('hall.py').read())
exec(open('interior.py').read())
for index,k in enumerate(sites):
 if k not in os.getenv('ONLY',k).split():continue
 begin(k,'room')
 built_floor();walls();furnish()
 finish('interiors/'+key)
