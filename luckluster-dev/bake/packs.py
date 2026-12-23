# build the figure packs: packs.py [names...]
import sys,base64; sys.path.insert(0,'/home/claude/llbake')
from bk import *
P={'r1':(['rg1'],'rat bones bones2 drowned ghoul wight bogwight moth mother beast gaoler boss'),'r2':(['rg2'],'wolf hound ashwraith troll cinderwing thornling cmother giant ashmother stag'),'r3':(['rg2'],'glassmite gspider shardwing lenswraith mirrorwright cgolem maiden pgolem shardbeast wyrm colossus'),
 'r4':(['rg1','rg3'],'sram crow gharpy thunderling chanter rimebound cairn thunderram bellringer rimegiant choir'),'r5':(['rg1','rg3'],'leaf inkling ghound scribe tome oeye sentinel proofreader inkmother theindex archivist'),'r7':(['rgo'],'bristler dawnfox seedling puffseed mossback strider firstfolk whitehart firstwolf mossking oldoak'),'r8':(['rgo'],'rockcrab spineback moonjelly reefeel coralman tidesinger lureeye oldclaw bellmother reefking leviathan'),'r9':(['rgo'],'ticker counter hollowgiant underworm openeye tallymark borrower secondcounter wasbefore openaccount firstcounter'),
 'r6':(['rg1','rg3'],'debtor coinling giltmoth misrew collector sealwraith keeper lgolem bailiff auditor firstdebtor founder')}
for k in (sys.argv[1:] or P): f,i=P[k]; print('==',k); bake(f,i.split(),f'/home/claude/games/luckluster/art/{k}.bin')
