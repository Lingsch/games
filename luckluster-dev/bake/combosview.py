v='/home/claude/games/luckluster/js/view.js'; q=open(v).read()
a="  tide: ['x_blood', 5, 0, '#4ac8ff', 1.6],"
assert q.count(a)==1
q=q.replace(a,"""  thunderchain: ['x_bolt', 5.4, 3], frozenthunder: ['x_ice', 4.4, 3, '#a8d0ff', 1.3], overture: ['x_echo', 3.0, 0], illumination: ['x_glyph', 5.4, 2, '#ffe08a', 1.4], sentencing: ['x_chain', 5.6, 3], blackice: ['x_boulder', 1.2, 1, '#3a3478', 1], sawmill: ['x_gear', 2.5, 2], compounding: ['x_shackle', 5.8, 1], sunlance: ['x_lance', 6, 3, '#ffd050', 1.5], zerohour: ['x_hour', 2.8, 1],
"""+a)
open(v,'w').write(q)
