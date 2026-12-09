#!/usr/bin/env python3
"""Draws the Wayfarer home-screen icon in code (no downloaded art): sky, sun, a swirl of cloud, two hills,
a road, a red-roofed cottage and a small traveller. Usage: icon.py OUTDIR"""
import sys, math
from PIL import Image, ImageDraw
S = 2048; out = sys.argv[1]
img = Image.new('RGB', (S, S)); d = ImageDraw.Draw(img)
INK = (34, 52, 60)
def lerp(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
for y in range(S): d.line([(0, y), (S, y)], fill=lerp((47, 142, 226), (188, 232, 246), min(1, y / (S * .62))))
u = S / 512
def E(cx, cy, rx, ry, fill, outline=None, w=0): d.ellipse([(cx - rx) * u, (cy - ry) * u, (cx + rx) * u, (cy + ry) * u], fill=fill, outline=outline, width=round(w * u))
def Pg(pts, fill, outline=None, w=0):
    P = [(x * u, y * u) for x, y in pts]; d.polygon(P, fill=fill)
    if outline: d.line(P + [P[0]], fill=outline, width=round(w * u), joint='curve'); [E(x, y, w / 2, w / 2, outline) for x, y in pts]
def thick(pts, w, fill):
    P = [(x * u, y * u) for x, y in pts]; d.line(P, fill=fill, width=round(w * u), joint='curve'); [E(x, y, w / 2, w / 2, fill) for x, y in (pts[0], pts[-1])]
# sun with a soft ring
E(392, 118, 74, 74, (255, 240, 170)); E(392, 118, 56, 56, (255, 222, 96))
# cloud: three puffs and a curl
for cx, cy, rx, ry in [(120, 150, 78, 30), (178, 128, 54, 32), (86, 132, 40, 24), (232, 152, 40, 20)]: E(cx, cy, rx, ry, (255, 255, 255))
thick([(150 + math.cos(a) * (10 + a * 2.2), 140 + math.sin(a) * (6 + a * 1.5)) for a in [i * .3 for i in range(18)]], 5, (196, 226, 244))
# hills
def hill(base, amp, ph, col, k=1.0): Pg([(x, base - amp * math.sin((x / 512) * math.pi * k + ph) - amp * .35 * math.sin(x / 512 * math.pi * 3.1 + ph * 2)) for x in range(0, 513, 8)] + [(512, 512), (0, 512)], col)
hill(318, 46, .5, (124, 204, 116)); hill(392, 52, 2.2, (70, 166, 84), 1.3); hill(470, 30, .9, (52, 140, 72), 1.7)
# road, wider as it comes toward us
road = [(332, 352), (318, 380), (286, 404), (250, 432), (226, 468), (214, 512)]
for i in range(len(road) - 1): thick([road[i], road[i + 1]], 16 + i * 6, (243, 226, 178))
# cottage
Pg([(288, 290), (378, 290), (378, 356), (288, 356)], (255, 246, 222), INK, 9)
Pg([(270, 296), (333, 232), (396, 296)], (206, 70, 58), INK, 9)
Pg([(322, 320), (346, 320), (346, 356), (322, 356)], (124, 78, 46), INK, 7)
Pg([(296, 306), (312, 306), (312, 322), (296, 322)], (255, 214, 110), INK, 5)
# the traveller: cloak, head, hat, staff
thick([(186, 398), (176, 470)], 6, (112, 72, 40))
Pg([(206, 416), (232, 416), (242, 470), (196, 470)], (48, 142, 96), INK, 7)
E(219, 402, 15, 15, (246, 204, 166), INK, 6)
Pg([(196, 391), (242, 391), (222, 364)], (232, 166, 28), INK, 6)
img = img.resize((512, 512), Image.LANCZOS)
for n in (512, 192, 180): (img if n == 512 else img.resize((n, n), Image.LANCZOS)).save(f'{out}/icon-{n}.png', optimize=True)
print('icons written to', out)
