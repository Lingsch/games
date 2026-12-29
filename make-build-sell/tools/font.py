"""Original 5 by 7 display face, built with fontTools."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.agl import UV2AGL
import string
data="""0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 0e04040404040e 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191915131311 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f
0e11131519110e 040c040404040e 0e11010204081f 1e01010e01011e 02060a121f0202 1f101e0101011e 0e10101e11110e 1f010204080808 0e11110e11110e 0e11110f01010e
00000000000000 040f140e051e04 00000404040800 00000000000404 0000001f000000 0004041f040400 01010204081010 0c0c0102041818 0c120c15120916 00040000040000 0e110102040004 04040404040004 00000000040408 04080000000000 04040000000000 0000110a040a11 02040808080402 08040202020408 0000000e000000 00000004000000""".split()
chars=string.ascii_uppercase+string.digits+" $,.\u002d+/%&:?!;’'×()−·"
assert len(chars)==len(data)
glyph={};metrics={};cmap={}
for c,s in list(zip(chars,data))+[('#','0a0a1f0a1f0a0a')]:
    name=UV2AGL.get(ord(c),'uni%04X'%ord(c))
    pen=TTGlyphPen(None)
    w=3 if c in " .,;’':·" else 5
    for y,row in enumerate(bytes.fromhex(s)):
        for x in range(5):
            if row & (16>>x):
                a,b=100*(x-(1 if w<5 else 0)),(6-y)*100
                pen.moveTo((a,b));pen.lineTo((a,b+100));pen.lineTo((a+100,b+100));pen.lineTo((a+100,b));pen.closePath()
    glyph[name]=pen.glyph();metrics[name]=(100*(w+1),glyph[name].coordinates and min(x for x,y in glyph[name].coordinates) or 0 if hasattr(glyph[name],'coordinates') else 0)
    cmap[ord(c)]=name
    if c.isalpha():cmap[ord(c.lower())]=name
glyph['.notdef']=TTGlyphPen(None).glyph();metrics['.notdef']=(600,0)
fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(['.notdef']+list(glyph)[:-1]);fb.setupCharacterMap(cmap);fb.setupGlyf(glyph);fb.setupHorizontalMetrics(metrics);fb.setupHorizontalHeader(ascent=860,descent=-160);fb.setupNameTable({'familyName':'Relay','styleName':'Regular'});fb.setupOS2(sTypoAscender=860,sTypoDescender=-160,usWinAscent=860,usWinDescent=160);fb.setupPost();fb.setupMaxp();fb.save('relay.ttf')
