"""Source spans in the adjacent pinned generators. Letters identify loop variables.
A span is an assembly, including its fittings. Unselected geometry stays fixed.
"""
owners=dict(zip('inn smithy houseB houseB2 watch temple houseC houseD bank registrar wenlock houseE store tanner hobb sadmiralty ssaltcellar schandler sforge schapel swrights scompany squiet shome srose shouseA shouseB shouseC shouseD'.split(),'marta hetta mtallow bryn watch maren edwin mott mott tally wenlock nan odda bram hobb admiral brina tamsin gorm oona wright rook sable nobody rose cobb merrin dunstan peg'.split()))
helpers='bench table barrel crate wheel lantern garden pitcher scroll book feather boot cog bottle rug pip boat gameboard cloth curtain hanging mug urn shades cat bird'.split()
rules={}
def spans(pack,s):
 r=rules[pack]={}
 for entry in s.split():
  loc,kind,*args=entry.split(':')
  a,*b=map(int,loc.split('-'))
  for line in range(a,(b or [a])[0]+1):
   assert line not in r
   r[line]=(kind,args[0] if args else '')
spans('street','''
83-90:lantern:x 104:cup:j 105:cider:j 106:cup:j 109-110:loaf:j 125-131:chalkboard
159-164:stand:sj 167-173:reliquary:i 178:candle:sj 179:flame:sj 180:saucer:sj 202-203:balance 206-208:pan:s 209:weight:sj 215:strongbox:i 216-223:lid:i 239:inkwell
249-252:bin:i 259-263:fruit:ijk 266-267:cabinet:x 269-270:drawer:xi 279-280:bolt:ij 284-286:broom:j
328:horseshoe:j 331:ingot:i 332:upper_ingot:i 335:water 372-374:letter:j 428-431:drawer:ji
472-476:hide 489:dye:j 490:paddle:j 494-496:roll:j 564-571:orrery 573-576:orrery
''')
spans('coast','''
166:bell:s 167:clapper:s 168:bell:s 195:candle:sk 196:flame:sk
232-233:table 234:teapot 236-237:cup:dx 238:tea:dx 240-241:stool:s 249-257:telescope
286-287:book:i 293-294:water 297:stream 351-357:cart 360-361:flowers:i 363-365:mailbox 366-367:letter 368:mailbox
408:net 410-421:net 425-433:trap:k 437-439:buoy:i 445:coil:j 446-447:bucket
462-466:shutter:sj 475-482:vane 485-489:windsock 504:tray:si 505:brine:si 507-508:tray:si 511-516:salt:m 519:ripple:xx
544:jar:i 545-546:cover:i 563:wheel:s 564:axle 565-566:crank 568-570:drum 571:coil 585-586:hank:j 590-592:bobbin:j
''')
spans('port','''
102:board:i 104:plank:ji 112:flag:i 126-136:wagon 142:ingot:ji 151:pulley 153:sling 154:crate 155:sling
176-178:bin:k 183:salt:k 186-190:sack:i 194-197:balance 202-203:pan:j 204:weight 205:sample
208-209:tray:i 210-212:crystals:i 234-241:fire 243-249:anvil 256-258:horseshoe:i 261:water 265-266:log:ik
''')
spans('chandler','54-64:medallion 66-72:table 75-77:coil:x 81-85:storm_lamp:i 90-93:float:i')
spans('inn','77-79:door 121-130:sign 140-142:chest 186-190:table:i 192-196:stool:iaq 197-198:runner:i 229-231:key:i 235-240:herbs:x 261-262:log:jk 268-270:notice:xi')
spans('coal','38-42:door 90:rim:a 99-101:order:k 119:ingot:xj')
spans('civic','65-68:door 110-112:letter:k 129-134:carpet 157-158:stand:sy 195-197:drawer:xjk 201-202:daybook:xjk')
spans('trades','49-54:door 98:paper:kjn 99-100:letter:kj 101:seal:kj 135-138:strap:k 149-152:roll:xk 155-156:swatch:j 195-196:ticket:a 200-202:spool:xk')
spans('homes1','49-54:door 74:saucer:x 75:candle:x 76:flame:x 83:checker:ij 87-88:card:i 158-159:book:ji 162-163:scroll:j 206:bouquet 210:reed:j 215:coil')
spans('homes2','49-54:door 74:saucer:x 75:candle:x 76:flame:x 102-106:abacus 109:bead:jt 140-143:pigment:ji 146-147:spool:i 166-177:topiary:s 199-204:bench 217:dye:j 220:paddle:j')
