exec(open('common.py').read())
exec(open('hall.py').read())
exec(open('interior.py').read())
exec(open('equipment.py').read())
exec(open('roofs.py').read())
for index,k in enumerate(sites):
 if k not in os.getenv('ONLY',k).split():continue
 for level in ['near','far']:
  begin(k,level)
  roofline()
  back_gallery()
  if k in depths:village()
  finish('tideline/'+mode+'/'+key)
