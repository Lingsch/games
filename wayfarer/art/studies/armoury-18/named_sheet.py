import json
t={'gildedhand':(0xffe9a0,0x6c4b2b,0xffc830),'kelloath':(0xd8e8ff,0x6c4b2b,0x3a62a8),'stroud':(0xe8eef4,0x6c4b2b,0x1f3f6a),'stariron':(0x9ae8f0,0x6c4b2b,0x2a3a4a),'cinderblade':(0xff8a30,0x6c4b2b,0x2a2a30),'pipsword':(0xb8824a,0x8a5a34,0xd9a441),'magsknife':(0xd8dfe6,0x3a2a20,0xd9a441),'greyfang':(0xe8e4d8,0x5a5a62,0x8a8a92),'tidebreaker':(1,1,1),'reckoning':(0x8a8f9c,0x6c4b2b,0xd9a441),'hummer':(1,1,1),'bonemaul':(0xe8e0c8,0x6c4b2b,0x7a6a8a),'merrow':(0x7ad8e8,0x6c4b2b,0xe8e0c8),'moonspear':(0xe8f0ff,0x6c4b2b,0x5a6a9a),'corwinstick':(1,1,1,0xff9040),'oakstaff':(1,1,1,0x8cf06a),'clatter':(1,1,1)}
L=[]
for k,v in t.items():
    o={'t':[*v,0x7fe0ff][:4],'p':.18,'roll':-.65}
    if k in('merrow','moonspear'):o.update(at=[0,1.24,0],R=.30)
    if k in('corwinstick','oakstaff'):o.update(at=[.02,1.2,0],R=.22,roll=0)
    if k=='clatter':o.update(roll=0)
    L.append([k,o])
    if k in('gildedhand','kelloath','stroud','stariron','cinderblade','pipsword'):L.append([k,dict(o,at=[0,.06,0],R=.20)])
json.dump(L,open('named_list.json','w'))
