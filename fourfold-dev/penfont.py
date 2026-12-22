# Fourfold dev: the game's own lettering. Every letter is a pen path; a broad nib held at one slant is dragged along it, and the shape it leaves is the letter.
import re, math, sys
from shapely.geometry import MultiPoint, Polygon
from shapely.ops import unary_union
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
W, T, ANG = 138, 30, math.radians(31)
c, s = math.cos(ANG), math.sin(ANG)
NIB = [(W/2*c - T/2*s, W/2*s + T/2*c), (-W/2*c - T/2*s, -W/2*s + T/2*c), (-W/2*c + T/2*s, -W/2*s - T/2*c), (W/2*c + T/2*s, W/2*s - T/2*c)]
D = {
# small letters
'a': 'M95 395 C150 465 318 490 318 335 L318 38 M318 282 C230 285 88 262 88 148 C88 22 236 22 318 122',
'b': 'M92 706 L92 96 M92 338 C170 482 392 474 392 250 C392 34 196 8 92 96',
'c': 'M352 392 C286 482 88 470 88 246 C88 14 288 20 366 118',
'd': 'M362 706 L362 38 M362 392 C276 482 84 474 84 248 C84 22 262 14 362 122',
'e': 'M106 236 L356 296 C356 488 88 502 88 240 C88 8 292 22 372 112',
'f': 'M338 640 C282 720 150 704 150 556 L150 38 M36 436 L300 436',
'g': 'M362 392 C276 482 84 474 84 256 C84 40 262 30 362 138 M362 462 L362 -40 C362 -214 160 -212 88 -132',
'h': 'M92 706 L92 38 M92 326 C170 470 360 500 360 306 L360 38',
'i': 'M92 462 L92 38 M72 668 L112 604',
'j': 'M116 462 L116 -44 C116 -178 28 -196 -24 -158 M96 668 L136 604',
'k': 'M92 706 L92 38 M352 462 L104 226 M166 284 L372 38',
'l': 'M92 706 L92 128 C92 38 148 22 206 62',
'm': 'M92 462 L92 38 M92 326 C158 462 330 498 330 306 L330 38 M330 326 C396 462 568 498 568 306 L568 38',
'n': 'M92 462 L92 38 M92 326 C170 470 360 500 360 306 L360 38',
'o': 'M242 462 C36 462 36 38 242 38 M242 462 C448 462 448 38 242 38',
'p': 'M92 462 L92 -196 M92 338 C170 482 392 474 392 250 C392 34 196 8 92 96',
'q': 'M362 392 C276 482 84 474 84 248 C84 22 262 14 362 122 M362 462 L362 -196',
'r': 'M92 462 L92 38 M92 318 C138 450 224 492 306 426',
's': 'M322 398 C258 482 92 462 98 356 C106 236 334 272 332 146 C328 14 136 14 66 106',
't': 'M146 590 L146 140 C146 24 236 18 304 82 M36 436 L292 436',
'u': 'M92 462 L92 176 C92 2 272 14 360 142 M360 462 L360 38',
'v': 'M70 462 L218 52 L366 462',
'w': 'M70 462 L200 52 L330 430 L460 52 L590 462',
'x': 'M82 462 L360 38 M352 462 L78 38',
'y': 'M78 462 L222 88 M366 462 L196 -36 C160 -142 92 -186 22 -158',
'z': 'M80 436 L342 436 L84 62 L358 62',
# capitals
'A': 'M58 38 L280 662 L502 38 M136 226 L424 226',
'B': 'M100 662 L100 38 M100 636 C400 692 404 378 132 368 M132 368 C478 392 448 -2 100 62',
'C': 'M470 536 C382 698 88 694 88 350 C88 4 390 12 482 164',
'D': 'M100 662 L100 38 M100 636 C576 700 576 -2 100 62',
'E': 'M100 662 L100 62 M100 636 L404 636 M100 356 L356 356 M100 62 L416 62',
'F': 'M100 662 L100 38 M100 636 L404 636 M100 350 L352 350',
'G': 'M470 536 C382 698 88 694 88 350 C88 4 380 10 470 142 M320 318 L470 318 L470 38',
'H': 'M100 662 L100 38 M456 662 L456 38 M100 356 L456 356',
'I': 'M100 662 L100 38',
'J': 'M266 662 L266 190 C266 14 112 12 44 112',
'K': 'M100 662 L100 38 M436 662 L116 332 M196 412 L462 38',
'L': 'M100 662 L100 62 L408 62',
'M': 'M78 38 L122 662 L336 196 L550 662 L594 38',
'N': 'M100 38 L100 662 L464 38 L464 662',
'O': 'M302 662 C10 662 10 38 302 38 M302 662 C594 662 594 38 302 38',
'P': 'M100 662 L100 38 M100 636 C456 700 456 272 116 306',
'Q': 'M302 662 C10 662 10 38 302 38 M302 662 C594 662 594 38 302 38 M308 170 L528 -76',
'R': 'M100 662 L100 38 M100 636 C444 700 444 288 116 316 M236 306 L468 38',
'S': 'M416 552 C340 700 92 676 98 516 C106 314 434 402 430 192 C424 -4 146 2 64 148',
'T': 'M40 636 L472 636 M256 636 L256 38',
'U': 'M94 662 L94 240 C94 -4 448 -4 448 240 L448 662',
'V': 'M46 662 L256 52 L466 662',
'W': 'M46 662 L196 52 L364 590 L532 52 L682 662',
'X': 'M64 662 L452 38 M448 662 L60 38',
'Y': 'M46 662 L246 334 L446 662 M246 334 L246 38',
'Z': 'M66 636 L436 636 L70 62 L450 62',
# figures
'0': 'M240 662 C26 662 26 38 240 38 M240 662 C454 662 454 38 240 38',
'1': 'M112 508 L258 650 L258 38',
'2': 'M84 528 C134 694 404 694 392 502 C382 338 176 240 78 62 L414 62',
'3': 'M88 570 C158 692 384 680 372 520 C364 404 268 372 190 370 C304 372 402 318 402 200 C402 2 152 -2 66 134',
'4': 'M318 662 L66 214 L446 214 M322 420 L322 38',
'5': 'M388 636 L144 636 L122 388 C224 456 412 410 410 218 C408 4 150 -2 66 128',
'6': 'M386 612 C258 694 86 566 86 252 C86 -6 414 -2 402 220 C392 440 160 436 96 264',
'7': 'M66 636 L416 636 L186 38',
'8': 'M240 366 C62 436 82 662 240 662 C398 662 418 436 240 366 C40 288 60 38 240 38 C420 38 440 288 240 366',
'9': 'M380 440 C310 256 72 262 72 476 C72 704 394 702 388 440 C382 132 236 14 90 92',
# marks
'.': 'M54 82 L94 30', ',': 'M84 66 C98 18 66 -48 24 -84', "'": 'M78 690 L58 556', '\u2019': 'M96 690 C108 646 82 588 44 560', '\u2018': 'M44 690 C32 646 58 588 96 560',
'"': 'M78 690 L58 556 M226 690 L206 556', '\u201c': 'M44 690 C32 646 58 588 96 560 M190 690 C178 646 204 588 242 560', '\u201d': 'M96 690 C108 646 82 588 44 560 M242 690 C254 646 228 588 190 560',
'!': 'M84 662 L84 240 M64 82 L104 30', '?': 'M74 560 C126 694 350 684 344 520 C338 398 214 366 214 226 M194 82 L234 30', '-': 'M60 262 L262 262', '\u2013': 'M60 262 L380 262', '\u2014': 'M60 262 L560 262', '\u2212': 'M60 300 L352 300',
'+': 'M56 300 L372 300 M214 458 L214 142', '%': 'M150 640 C40 640 40 430 150 430 M150 640 C260 640 260 430 150 430 M470 270 C360 270 360 60 470 60 M470 270 C580 270 580 60 470 60 M486 662 L134 38',
':': 'M54 440 L94 388 M54 100 L94 48', ';': 'M64 440 L104 388 M94 84 C108 36 76 -30 34 -66', '(': 'M236 706 C46 530 46 170 236 -6', ')': 'M66 706 C256 530 256 170 66 -6', '/': 'M286 706 L54 -6',
'&': 'M430 38 L120 520 C120 700 330 700 330 540 C330 400 80 360 80 190 C80 -10 360 0 440 280', '\u00d7': 'M66 430 L306 170 M300 430 L62 170', '=': 'M56 390 L372 390 M56 210 L372 210', '*': 'M150 690 L150 470 M60 620 L240 540 M240 620 L60 540', '#': 'M190 662 L130 38 M390 662 L330 38 M50 450 L470 450 M40 240 L460 240',
}
WID = {'i': 184, 'l': 218, 'I': 200, '1': 392, ' ': 252}
LSB = 31
def pts(d, n=22):
    out, cur, st = [], None, []
    tk = re.findall(r'[MLC]|-?\d+', d); i = 0; cmd = None
    while i < len(tk):
        if tk[i] in 'MLC': cmd = tk[i]; i += 1
        if cmd == 'M':
            if len(st) > 1: out.append(st)
            cur = (int(tk[i]), int(tk[i+1])); i += 2; st = [cur]; cmd = 'L'
        elif cmd == 'L': cur = (int(tk[i]), int(tk[i+1])); i += 2; st.append(cur)
        else:
            a, b, e = [(int(tk[i+2*k]), int(tk[i+2*k+1])) for k in range(3)]; i += 6; p = cur
            for k in range(1, n+1):
                t = k/n; u = 1-t; st.append((u**3*p[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*e[0], u**3*p[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*e[1]))
            cur = e
    if len(st) > 1: out.append(st)
    return out
def shape(d):
    H = []
    for st in pts(d):
        for p, q in zip(st, st[1:]): H.append(MultiPoint([(p[0]+x, p[1]+y) for x, y in NIB] + [(q[0]+x, q[1]+y) for x, y in NIB]).convex_hull)
    return unary_union(H).buffer(7, join_style=1, quad_segs=2).buffer(-7, join_style=1, quad_segs=2).simplify(1.4)
order = ['.notdef', 'space']; cmap = {32: 'space'}; glyphs = {}; adv = {}
pen = TTGlyphPen(None); pen.moveTo((60, 0)); pen.lineTo((60, 700)); pen.lineTo((400, 700)); pen.lineTo((400, 0)); pen.closePath(); glyphs['.notdef'] = pen.glyph(); adv['.notdef'] = (460, 60); glyphs['space'] = TTGlyphPen(None).glyph(); adv['space'] = (WID[' '], 0)
for ch, d in D.items():
    g = shape(d); x0, y0, x1, y1 = g.bounds; dx = LSB - x0; wide = x1 - x0 + 2*LSB
    if ch.isdigit(): wide = 500; dx = (wide - (x1 - x0))/2 - x0
    name = 'u%04X' % ord(ch); order.append(name); cmap[ord(ch)] = name; pen = TTGlyphPen(None)
    for P in ([g] if g.geom_type == 'Polygon' else list(g.geoms)):
        for k, R in enumerate([P.exterior] + list(P.interiors)):
            L = [(round(x + dx), round(y)) for x, y in list(R.coords)[:-1]]
            area = sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(L, L[1:]+L[:1]))
            if (area > 0) == (k == 0): L.reverse()
            pen.moveTo(L[0]); [pen.lineTo(p) for p in L[1:]]; pen.closePath()
    glyphs[name] = pen.glyph(); adv[name] = (round(wide), LSB)
# pairs that would stand too far apart
KERN = {('T', 'aceoqsuvwyrmnp'): -70, ('V', 'aceoqs'): -48, ('W', 'aceoqs'): -30, ('Y', 'aceoqsu'): -66, ('F', 'aeo'): -34, ('P', 'aeo'): -30, ('L', 'TVWY'): -60, ('A', 'TVWY'): -52, ('TVWY', 'A'): -52, ('r', 'aceoqd'): -22, ('f', 'aceo'): -20, ('v', 'aeo'): -16, ('w', 'aeo'): -12, ('y', 'aeo'): -16, ('k', 'eo'): -14, ('o', 'vwxy'): -10, ('t', 'aeo'): -12}
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(adv); fb.setupHorizontalHeader(ascent=800, descent=-250); fb.setupNameTable({'familyName': 'Fourfold Hand', 'styleName': 'Bold', 'copyright': 'Drawn for Fourfold'}); fb.setupOS2(sTypoAscender=800, sTypoDescender=-250, sTypoLineGap=0, usWinAscent=800, usWinDescent=260, sxHeight=500, sCapHeight=700, usWeightClass=700); fb.setupPost()
rows = [f"pos {cmap[ord(a)]} {cmap[ord(b)]} {k};" for (L, R), k in KERN.items() for a in L for b in R]
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
addOpenTypeFeaturesFromString(fb.font, 'feature kern {\n' + '\n'.join(rows) + '\n} kern;')
fb.save('/home/claude/ff/hand.ttf'); fb.font.flavor = 'woff2'; fb.font.save(sys.argv[1])
