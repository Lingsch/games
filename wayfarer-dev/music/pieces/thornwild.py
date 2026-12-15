"""Wayfarer: the Thornwild (the south). Jungle and river in E minor pentatonic, 12/8, three against two: marimbas, log drums,
shakers and a bell pattern; the Call on the pan flute (D - G - E - D); a temple in the middle where the sixth falls flat and the
women of the temples chant it (B - E - C - B) over a waking god."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

P = Piece('Wayfarer - The Thornwild', bpm=114, meter=(12, 8), seed=33)     # dotted quarter = 76
P.room = dict(rt60=1.5, hf_rt60=0.7, predelay=0.012, size=0.8)
B = P.bar
CHK = 6

P.part('river', 'waves', 0, -36, rev=.1)
P.part('rain', 'rainstick', 0.2, -31, rev=.3)
P.part('drone', 'drone', 0, -31, rev=.3)
P.part('kal', 'kalimba', 0.35, -27, rev=.3, human=(0.006, 0.08))
P.part('marlo', 'marimba', -0.25, -25, rev=.2, human=(0.006, 0.06))
P.part('marhi', 'marimba', 0.2, -25, rev=.2, human=(0.006, 0.07))
P.part('pan', 'panflute', 0.05, -20, rev=.3, human=(0.008, 0.05))
P.part('oca', 'ocarina', -0.3, -24, rev=.32, human=(0.008, 0.05))
P.part('choir', 'choir_fu', 0.0, -25, rev=.4, human=(0.015, 0.04))
P.part('chant', 'choir_fo', 0.0, -23, rev=.38, human=(0.012, 0.04))
P.part('men', 'choir_mo', 0.0, -27, rev=.4, human=(0.012, 0.04))
P.part('vc', 'cellos', 0.3, -29, rev=.3)
P.part('log', 'logdrum', -0.15, -26, rev=.18, human=(0.006, 0.08))
P.part('bellp', 'block', 0.4, -32, rev=.15, human=(0.004, 0.06))
P.part('shaker', 'shaker', 0.5, -32, rev=.15, human=(0.005, 0.1))
P.part('frame', 'frame', -0.1, -27, rev=.25, human=(0.006, 0.07))
P.part('taiko', 'taiko', 0.0, -25, rev=.35)
P.part('gong', 'gong', -0.2, -29, rev=.4)

BELL = 'x.x.xx.x.x.x'          # the twelve-eight bell pattern that every part leans on

def groove(b0, prog, bars_per=1, lo_v=.6, hi_v=.55, log=True, bell=True, shake=True, kal=False):
    """Marimbas, log drums, bell and shaker for len(prog) bars."""
    for k, sym in enumerate(prog):
        b = B(b0 + k); pcs = chord_pcs(sym); r = bass_of(sym, 40, 52)
        for pos, iv in [(0, 0), (3, 7), (6, 12), (9, 7)]:
            P.n('marlo', b + pos * .5, r + iv, .5, lo_v * (1 if pos in (0, 6) else .8))
        tones = [m for m in range(59, 80) if m % 12 in pcs]
        seq = [0, 2, 1, 3, 2, 1, 4]
        for j, pos in enumerate([i for i, c in enumerate(BELL) if c == 'x']):
            P.n('marhi', b + pos * .5, tones[seq[j] % len(tones)], .5, hi_v * (1.1 if j == 0 else .9))
        if kal:
            kt = [m for m in range(71, 91) if m % 12 in pcs]
            for j in range(12):
                if j % 3 != 1: P.n('kal', b + j * .5, kt[[4, 3, 2, 3, 1, 2][j % 6] % len(kt)], .5, .45 if j % 3 == 0 else .35)
        if log:      # two tongues of the log drum, tuned to the chord's root and fifth
            lr = bass_of(sym, 50, 61); hi = lr + 7
            for pos, m, vv in [(0, lr, .75), (3, hi, .5), (6, lr, .7), (8, hi, .5), (10, hi, .55), (11, lr, .4)]:
                P.n('log', b + pos * .5, m, .5, vv)
        if bell: P.hits('bellp', b, BELL, step=.5, pitch='C6', v=.45)
        if shake: P.hits('shaker', b, 'x-ox-ox-ox-o', step=.5, v=.5)

MELODY = "G4/1.5 E5/1~ D5/.5 B4/1.5 G4/1.5 | A4/1 B4/.5 A4/1 G4/.5 E4/3 | G4/1.5 E5/1~ D5/.5 E5/1.5 G5/1.5 | A5/1 G5/.5 E5/1 D5/.5 E5/3 | G4/1.5 E5/1~ D5/.5 B4/1.5 A4/1.5 | G4/1 A4/.5 C5/1 D5/.5 E5/3 | D5/1 E5/.5 D5/1 B4/.5 A4/1.5 G4/1.5 | E4/5.5 D4/.5"
PROG = ['Em', 'D', 'C', 'D', 'Em', 'C', 'Am', 'Em']

# ================= intro: bars 1-4 =================
P.n('river', B(1), 60, 40 * 6, .6)
P.n('rain', B(1), 60, 5, .6); P.n('rain', B(3), 60, 5, .5)
P.n('drone', B(1), 'E2', 4 * 6, .5); P.n('drone', B(1), 'B2', 4 * 6, .35)
for b in (1, 2, 3, 4):
    kt = [m for m in range(71, 91) if m % 12 in chord_pcs('Em')]
    for j in range(12):
        if j % 3 != 1: P.n('kal', B(b) + j * .5, kt[[4, 3, 2, 3, 1, 2][j % 6] % len(kt)], .5, .38 if j % 3 == 0 else .3)
P.hits('shaker', B(3), 'x-ox-ox-ox-o', step=.5, v=.4, bars=2)
P.n('log', B(4), 'E3', .5, .6); P.n('log', B(4, 4), 'B3', .5, .5); P.n('log', B(4, 5), 'B3', .5, .5); P.n('log', B(4, 6), 'E3', .5, .55)
P.mel('oca', B(2), "r/4.5 D4/.5 G4/1 | E5/3 D5/3", v=.45)

# ================= A1: bars 5-12, the pan flute =================
P.mel('pan', B(4, 6.5), "D4/.5", v=.65)
P.mel('pan', B(5), MELODY, v=.7, check=CHK)
groove(5, PROG)
P.n('drone', B(5), 'E2', 8 * 6, .4)

# ================= A2: bars 13-20, the river widens =================
P.mel('pan', B(13), MELODY, v=.72, check=CHK)
P.mel('oca', B(13), "B4/6 | A4/3 F#4/3 | G4/6 | F#4/3 A4/3 | B4/6 | E4/3 G4/3 | A4/3 C5/3 | B4/6", v=.45, check=CHK)
groove(13, PROG, kal=True)
for k, sym in enumerate(PROG):
    for m in voicing(sym, 59, 72, 3): P.n('choir', B(13 + k), m, 6, .5)
    P.n('frame', B(13 + k), 60, .5, .6, x={'f': 72}); P.n('frame', B(13 + k, 4), 60, .5, .5, x={'f': 72})
    P.n('vc', B(13 + k), bass_of(sym, 40, 52), 6, .45)

# ================= the temple: bars 21-28, E phrygian, the women chant =================
# over an E pedal: the flat sixth (C) is at home, and each call falls back to B on an E chord at the end of its bar
TPROG = [[('Am/E', 4.5), ('E', 1.5)], [('F', 6)], [('Am/E', 4.5), ('E', 1.5)], [('F', 6)], [('Am', 4.5), ('E', 1.5)], [('G', 6)], [('F', 6)], [('E', 6)]]
P.n('gong', B(21), 'E2', 6, .65)
for k, segs in enumerate(TPROG):
    b = B(21 + k); sym = segs[0][0]
    for pos, iv in [(0, 0), (3, 7), (6, 0), (9, 7)]: P.n('marlo', b + pos * .5, 40 + iv, .5, .65)      # the god's pedal: E, always
    P.n('taiko', b, 60, 1, .75, x={'f': 56}); P.n('taiko', b + 3, 60, 1, .55, x={'f': 56}); P.n('taiko', b + 4.5, 60, .5, .45, x={'f': 64})
    P.hits('shaker', b, 'x-ox-ox-ox-o', step=.5, v=.42)
    for pos, m, vv in [(0, 'E3', .7), (6, 'E3', .65), (9, 'B3', .5)]: P.n('log', b + pos * .5, m, .5, vv)
    t = b
    for s2, L2 in segs:
        for m in voicing(s2, 50, 62, 3): P.n('men', t, m, L2, .5)
        t += L2
P.mel('chant', B(20, 6), "B3/1 | E4/2 C5/2.5~ B4/1.5 | r/6 | E4/2 C5/2.5~ B4/1.5 | A4/3 F4/3 | E4/2 C5/2.5~ B4/1.5 | D5/3 B4/3 | C5/3 A4/3 | B4/6", v=.62)
P.mel('vc', B(21), "E3/6 | F3/6 | E3/6 | F3/6 | A2/4.5 E2/1.5 | G2/6 | F3/6 | E2/6", v=.55, check=CHK)
P.n('drone', B(21), 'E2', 8 * 6, .55)
P.n('gong', B(25), 'E2', 6, .5); P.n('gong', B(28), 'E2', 6, .6)

# ================= A3: bars 29-36, everything =================
P.mel('pan', B(28, 6.5), "D4/.5", v=.8)
P.mel('pan', B(29), MELODY, v=.82, check=CHK)
P.mel('chant', B(29), MELODY, v=.6, check=CHK)
P.mel('oca', B(29), "B4/6 | A4/3 F#4/3 | G4/6 | F#4/3 A4/3 | B4/6 | E4/3 G4/3 | A4/3 C5/3 | B4/6", v=.5, oct=1, check=CHK)
groove(29, PROG, kal=True, lo_v=.68, hi_v=.6)
for k, sym in enumerate(PROG):
    for m in voicing(sym, 59, 72, 3): P.n('choir', B(29 + k), m, 6, .55)
    for m in voicing(sym, 47, 59, 3): P.n('men', B(29 + k), m, 6, .5)
    P.n('taiko', B(29 + k), 60, 1, .7, x={'f': 58}); P.n('taiko', B(29 + k, 4), 60, 1, .5, x={'f': 58})
    P.n('frame', B(29 + k, 2.5), 60, .5, .5, x={'f': 72}); P.n('frame', B(29 + k, 5.5), 60, .5, .55, x={'f': 72})
    P.n('vc', B(29 + k), bass_of(sym, 40, 52), 6, .55)
P.n('gong', B(29), 'E2', 6, .5)

# ================= outro: bars 37-40 =================
for b in range(37, 41):
    kt = [m for m in range(71, 91) if m % 12 in chord_pcs('Em')]
    for j in range(12):
        if j % 3 != 1: P.n('kal', B(b) + j * .5, kt[[4, 3, 2, 3, 1, 2][j % 6] % len(kt)], .5, .36 if j % 3 == 0 else .28)
P.hits('shaker', B(37), 'x-ox-ox-ox-o', step=.5, v=.36, bars=2)
P.n('log', B(37), 'E3', .5, .55); P.n('log', B(38), 'E3', .5, .45)
P.mel('oca', B(37), "r/4.5 D4/.5 G4/1 | E5/3 D5/3 | B4/6 | [E4 B4]/6", v=.48)
P.n('drone', B(37), 'E2', 4 * 6, .4)
P.n('rain', B(38), 60, 6, .5)

P.dynamics = [(B(1), -7), (B(5), -4), (B(13), -2.5), (B(21), -2), (B(28, 6), -0.5), (B(29), 0), (B(36, 6), 0), (B(37), -6), (B(41), -8)]

P.night(keep=['river', 'rain', 'drone', 'kal', 'marlo', 'pan', 'oca', 'choir', 'chant', 'men', 'vc', 'gong'])

if __name__ == '__main__':
    if 'day' in sys.argv or len(sys.argv) == 1: P.render('/home/claude/music/out/thornwild.wav')
    if 'night' in sys.argv: P.render('/home/claude/music/out/thornwild_night.wav', variant='night')
