"""Wayfarer: main theme. D major, heroic folk. The motif ("the Call") is its first four notes: A - D - B - A,
up a fourth, up a sixth, a step down. Every land carries it in its own mode."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

P = Piece('Wayfarer - Main Theme', bpm=96, meter=(4, 4), seed=3)
P.room = dict(rt60=2.4, hf_rt60=1.1, predelay=0.024, size=1.2)
B = P.bar
CHK = 4

# ---- parts: (instrument, pan, loudness while playing, reverb send)
P.part('wind', 'wind', 0, -36, rev=.2, night=True)
P.part('harp', 'harp', -0.45, -25, rev=.3, human=(0.006, 0.06))
P.part('mando', 'mandolin', 0.5, -29, rev=.18, human=(0.008, 0.07))
P.part('whistle', 'whistle', 0.15, -21, rev=.25, human=(0.006, 0.05))
P.part('fiddle', 'fiddle', 0.3, -22, rev=.22, human=(0.006, 0.05))
P.part('vln_mel', 'violins', -0.15, -21, rev=.3, human=(0.01, 0.04))
P.part('vln_pad', 'violins', -0.3, -29, rev=.35, human=(0.015, 0.04))
P.part('vla', 'violas', 0.2, -30, rev=.35, human=(0.015, 0.04))
P.part('vc', 'cellos', 0.35, -27, rev=.3, human=(0.012, 0.04))
P.part('cb', 'basses', 0.4, -28, rev=.3, human=(0.012, 0.04))
P.part('pizz', 'upright', 0.3, -28, rev=.2, human=(0.008, 0.06))
P.part('horns', 'horns', -0.25, -23, rev=.45, human=(0.012, 0.04))
P.part('choir', 'choir_f', 0.0, -26, rev=.45, human=(0.015, 0.04))
P.part('choirm', 'choir_m', 0.0, -28, rev=.45, human=(0.015, 0.04))
P.part('glock', 'glock', -0.1, -31, rev=.35)
P.part('timp', 'timpani', -0.15, -25, rev=.35, human=(0.006, 0.05))
P.part('bodhran', 'bodhran', 0.1, -26, rev=.2, human=(0.007, 0.08))
P.part('taiko', 'taiko', 0.0, -26, rev=.3, human=(0.006, 0.05))
P.part('cym', 'cymbal', -0.2, -31, rev=.3)

THEME = "D4/1 B4/1.5~ A4/.5 F#4/1 | G4/1.5~ F#4/.5 E4/1 D4/1 | F#4/1 B4/1.5~ A4/.5 F#4/.5~ E4/.5 | E4/3 r/.5 A3/.5 | D4/1 B4/1.5~ A4/.5 D5/1 | E5/1.5~ D5/.5 B4/1 G4/1 | A4/1.5~ B4/.5 A4/.5~ G4/.5 E4/1 | D4/3 r/1"
THEME_W = "D5/1 ^D6B5/1.5~ A5/.5 F#5/1 | ^A5G5/1.5~ F#5/.5 E5/1 D5/1 | F#5/1 B5/1.5~ A5/.5 F#5/.5~ E5/.5 | E5/3 r/1 | D5/1 B5/1.5~ A5/.5 D6/1 | ^F#6E6/1.5~ D6/.5 B5/1 G5/1 | A5/1.5~ B5/.5 A5/.5~ G5/.5 E5/1 | D5/3 r/1"
DESCANT = "F#5/2~ A5/2 | B5/2~ G5/2 | D6/2~ B5/1 A5/1 | C#6/3 r/1 | A5/2~ F#5/2 | G5/2~ B5/2 | C#6/1.5~ B5/.5 A5/1 G5/1 | F#5/3 r/1"
PROG_A = 'D G Bm A D Em7 A7 D'
PROG_A_E = 'E A C#m B E F#m7 B7 E'

# ================= intro: bars 1-4 =================
P.n('wind', B(1), 60, 4 * 5.5, .8)
P.arp('harp', B(1), 'Dadd9 Dadd9 G/D A', [0, 2, 4, 5, 6, 5, 4, 2], 50, 81, step=.5, v=.45)
P.n('vc', B(1), 'D3', 12, .45); P.n('cb', B(1), 'D2', 12, .45); P.n('vc', B(4), 'A2', 4, .5); P.n('cb', B(4), 'A1', 4, .5)
P.mel('horns', B(1, 4.5), "A3/.5 | D4/1 B4/1.5~ A4/1.5", v=.55)
P.mel('vln_pad', B(3), "[D5 A5]/4 | [C#5 E5 A5]/4", v=.35)
P.mel('whistle', B(3), "D5/1 B5/1.5~ A5/1.5 | r/4", v=.5)
P.n('timp', B(4), 'A2', 4, .3, art='roll')
P.n('cym', B(4), 60, 4, .5, art='swell')

# ================= A1: bars 5-12, the whistle =================
P.mel('whistle', B(5), THEME_W, v=.66, check=CHK)
P.arp('harp', B(5), PROG_A, [0, 2, 4, 5, 6, 5, 4, 2], 50, 81, step=.5, v=.5)
P.chords('vln_pad', B(5), PROG_A, 62, 76, n=3, v=.38)
P.chords('vla', B(5), PROG_A, 55, 67, n=2, v=.35)
P.bassline('vc', B(5), PROG_A, [(0, 2), ('f', 2)], lo=43, hi=55, v=.55)
P.bassline('cb', B(5), PROG_A, [(0, 4)], lo=33, hi=45, v=.5)
for b in range(5, 13):
    P.chords('mando', B(b, 2), [(c, .5) for c in [PROG_A.split()[b - 5]]], 62, 74, n=3, v=.42)
    P.chords('mando', B(b, 4), [(c, .5) for c in [PROG_A.split()[b - 5]]], 62, 74, n=3, v=.38)
P.hits('bodhran', B(5), 'x...o...x...o.o.', step=.25, v=.5, bars=8)

# ================= A2: bars 13-20, strings take the tune =================
P.mel('vln_mel', B(12, 4.5), "A4/.5", v=.6)
P.mel('vln_mel', B(13), THEME, v=.72, oct=1, check=CHK)
P.mel('whistle', B(13), DESCANT, v=.5, check=CHK)
P.arp('harp', B(13), PROG_A, [0, 2, 4, 5, 6, 5, 4, 2], 50, 81, step=.5, v=.5)
P.chords('horns', B(13), PROG_A, 55, 67, n=3, v=.45)
P.chords('vla', B(13), PROG_A, 55, 67, n=2, v=.4)
P.bassline('vc', B(13), PROG_A, [(0, 2), ('f', 1), (0, 1)], lo=43, hi=55, v=.6)
P.bassline('cb', B(13), PROG_A, [(0, 4)], lo=33, hi=45, v=.55)
P.hits('bodhran', B(13), 'x.-ox.-ox.-ox-o-', step=.25, v=.55, bars=8)
P.n('timp', B(13), 'D2', 1, .5); P.n('timp', B(17), 'D2', 1, .5); P.n('timp', B(19), 'A2', 1, .45)
for b in range(13, 21):
    c = PROG_A.split()[b - 13]
    P.chords('mando', B(b, 2), [(c, .5)], 62, 74, n=3, v=.42); P.chords('mando', B(b, 4), [(c, .5)], 62, 74, n=3, v=.38)

# ================= B: bars 21-28, the road darkens (B minor) =================
PROG_B = 'G/B G D A G/B G Em7 Asus4'   # the minor-sixth call (B up to G) sits on G over B, not against F#
P.mel('vln_mel', B(20, 4.5), "F#4/.5", v=.7)
P.mel('vln_mel', B(21), "B4/1 G5/1.5~ F#5/.5 D5/1 | E5/1.5~ D5/.5 B4/1 G4/1 | A4/1 D5/1.5~ E5/.5 F#5/1 | E5/3 r/.5 F#4/.5 | B4/1 G5/1.5~ F#5/.5 D5/1 | G5/1.5~ F#5/.5 E5/1 D5/1 | E5/1.5~ F#5/.5 G5/1 B5/1 | A5/2 G5/.5 F#5/.5 E5/.5 A4/.5", v=.78, check=CHK)
P.mel('horns', B(21), "G3/2~ B3/2 | D4/2~ B3/2 | A3/2~ D4/2 | C#4/4 | D4/2~ G4/2 | G4/2~ D4/2 | E4/2~ G4/2 | A4/2~ E4/2", v=.6, check=CHK)
P.chords('choir', B(21), PROG_B, 62, 74, n=3, v=.55)
P.chords('choirm', B(21), PROG_B, 50, 62, n=3, v=.55)
for b in range(21, 29):
    c = PROG_B.split()[b - 21]; r = bass_of(c, 38, 50)
    for k in range(8): P.n('vc', B(b, 1 + k * .5), r, .5, .62 + .06 * (k % 2 == 0), art='stacc')
    P.n('cb', B(b), r - 12, 4, .6)
P.hits('bodhran', B(21), 'x.oxo.oxx.oxo.ox', step=.25, v=.62, bars=8)
P.hits('taiko', B(21), 'x...o...', step=.5, v=.55, bars=8, x={'f': 62})
P.n('timp', B(28), 'A2', 3.5, .55, art='roll'); P.n('cym', B(28), 60, 4, .6, art='swell')

# ================= A3: bars 29-36, everyone =================
P.mel('vln_mel', B(29), THEME, v=.92, oct=1, check=CHK)
P.mel('horns', B(28, 4.5), "A3/.5", v=.85)
P.mel('horns', B(29), THEME, v=.88, check=CHK)
P.mel('whistle', B(29), DESCANT, v=.62, check=CHK)
P.chords('choir', B(29), PROG_A, 62, 76, n=3, v=.7)
P.chords('choirm', B(29), PROG_A, 50, 62, n=3, v=.65)
P.chords('vla', B(29), PROG_A, 55, 67, n=3, v=.55)
P.arp('harp', B(29), PROG_A, [0, 2, 4, 6, 8, 6, 4, 2], 50, 86, step=.5, v=.62)
P.bassline('vc', B(29), PROG_A, [(0, 1), ('f', 1), ('o', 1), ('f', 1)], lo=43, hi=55, v=.7)
P.bassline('cb', B(29), PROG_A, [(0, 2), (0, 2)], lo=33, hi=45, v=.7)
for b in range(29, 37):
    c = PROG_A.split()[b - 29]
    P.chords('mando', B(b), [(c, 4)], 62, 76, n=3, v=.5, art='trem')
    P.n('timp', B(b), bass_of(c, 38, 47), 1, .62 if b % 2 else .5)
P.hits('bodhran', B(29), 'x.-ox.-ox.-ox-o-', step=.25, v=.62, bars=8)
P.hits('taiko', B(29), 'x.......', step=.5, v=.6, bars=8, x={'f': 58})
P.n('cym', B(29), 60, 1, .65)
P.mel('glock', B(29), "D6/1 B6/1.5 A6/.5 r/1 | r/4 | r/4 | r/4 | D6/1 B6/1.5 A6/.5 D7/1 | r/4 | r/4 | D6/3 r/1", v=.4, check=CHK)

# ================= C: bars 37-44, a dance on the road (D mixolydian) =================
PROG_C = 'D C G D D C G A'
REEL = ("A4/.5 D5 B5 A5 F#5 D5 A4 D5 | E5 G5 C6 G5 E5 C5 G4 C5 | B4 D5 G5 B5 A5 G5 E5 D5 | E5 F#5 D5 A4 F#4/1 A4/1 | "
        "A4/.5 D5 B5 A5 F#5 D5 A4 D5 | E5 G5 C6 G5 E5 G5 E5 C5 | D5 G5 B5 D6 B5 G5 A5 B5 | C#6/1 A5/.5 E5 C#5 E5 A5/1")
P.parts['fiddle']['swing'] = .56; P.parts['mando']['swing'] = .56; P.parts['bodhran']['swing'] = .56; P.parts['pizz']['swing'] = .56
P.mel('fiddle', B(37), REEL, v=.78, check=CHK)
P.mel('whistle', B(41), "A5/4 | G5/4 | B5/4 | C#6/4", v=.45, check=CHK)
P.arp('harp', B(37), PROG_C, [0, 2, 4, 2], 50, 74, step=1, v=.4)
P.chords('vln_pad', B(37), PROG_C, 62, 74, n=2, v=.3)
for b in range(37, 45):
    c = PROG_C.split()[b - 37]
    for bt in (1.5, 2.5, 3.5, 4.5): P.chords('mando', B(b, bt), [(c, .5)], 62, 74, n=3, v=.45 if bt in (2.5, 4.5) else .35)
    r = bass_of(c, 38, 50); P.n('pizz', B(b), r, 1, .7); P.n('pizz', B(b, 3), r + 7 if c != 'A' else r - 5, 1, .6)
P.hits('bodhran', B(37), 'x-ox-ox-x-ox-oxo', step=.25, v=.6, bars=8)

# ================= bar 45: up a step =================
P.mel('vln_pad', B(45), "B3/.5 C#4 D#4 E4 F#4 G#4 A4 B4", v=.6)
P.mel('vla', B(45), "B3/.5 C#4 D#4 E4 F#4 G#4 A4 B4", v=.55, oct=-1)
P.n('vc', B(45), 'B2', 4, .65); P.n('cb', B(45), 'B1', 4, .65)
P.n('timp', B(45), 'B2', 3.5, .6, art='roll'); P.n('cym', B(45), 60, 4, .65, art='swell')
P.chords('horns', B(45), 'B7', 55, 67, n=3, v=.6)

# ================= A4: bars 46-53, in E =================
P.mel('vln_mel', B(45, 4.5), "B4/.5", v=.9)
P.mel('vln_mel', B(46), THEME, v=.98, oct=1, tr=2, check=CHK)
P.mel('horns', B(45, 4.5), "B3/.5", v=.9)
P.mel('horns', B(46), THEME, v=.95, tr=2, check=CHK)
P.mel('whistle', B(46), DESCANT, v=.68, tr=2, check=CHK)
P.mel('fiddle', B(46), THEME, v=.7, oct=1, tr=2, check=CHK)
P.chords('choir', B(46), PROG_A_E, 64, 78, n=3, v=.78)
P.chords('choirm', B(46), PROG_A_E, 52, 64, n=3, v=.72)
P.chords('vla', B(46), PROG_A_E, 57, 69, n=3, v=.62)
P.arp('harp', B(46), PROG_A_E, [0, 2, 4, 6, 8, 6, 4, 2], 52, 88, step=.5, v=.66)
P.bassline('vc', B(46), PROG_A_E, [(0, 1), ('f', 1), ('o', 1), ('f', 1)], lo=40, hi=52, v=.75)
P.bassline('cb', B(46), PROG_A_E, [(0, 2), (0, 2)], lo=28, hi=40, v=.75)
for b in range(46, 54):
    c = PROG_A_E.split()[b - 46]
    P.chords('mando', B(b), [(c, 4)], 64, 78, n=3, v=.55, art='trem')
    P.n('timp', B(b), bass_of(c, 40, 47), 1, .7 if b % 2 == 0 else .55)
P.hits('bodhran', B(46), 'x.-ox.-ox.-ox-o-', step=.25, v=.66, bars=8)
P.hits('taiko', B(46), 'x...x...', step=.5, v=.62, bars=8, x={'f': 58})
P.n('cym', B(46), 60, 1, .72)
P.mel('glock', B(46), "E6/1 C#7/1.5 B6/.5 r/1 | r/4 | r/4 | r/4 | E6/1 C#7/1.5 B6/.5 E7/1 | r/4 | r/4 | E6/3 r/1", v=.42, check=CHK)

# ================= coda: bars 54-57 =================
P.set_tempo(B(54), 96, 74)
P.mel('horns', B(53, 4.5), "B3/.5 | E4/1 C#5/1.5~ B4/.5 G#4/1", v=.75)
P.chords('vln_pad', B(54), 'E', 64, 76, n=3, v=.45, dur=4)
P.chords('vla', B(54), 'E', 57, 69, n=3, v=.45, dur=4)
P.n('vc', B(54), 'E3', 4, .55); P.n('cb', B(54), 'E2', 4, .55)
P.mel('vln_mel', B(54, 4.5), "B4/.5 | E5/1 C#6/1.5~ B5/1.5", v=.7)
P.chords('choir', B(55), 'A/E', 64, 76, n=3, v=.5); P.n('cb', B(55), 'E2', 4, .55); P.n('vc', B(55), 'A2', 4, .5)
P.arp('harp', B(55, 3), [('E', 2)], [0, 1, 2, 3, 4, 5, 6, 7], 52, 88, step=.25, v=.55)
P.set_tempo(B(56), 74, 70)
for part, lo, hi, n_, v in [('vln_mel', 68, 83, 3, .85), ('vln_pad', 64, 76, 3, .75), ('vla', 57, 69, 3, .7), ('horns', 56, 68, 3, .85), ('choir', 64, 76, 3, .8), ('choirm', 52, 64, 3, .75)]:
    P.chords(part, B(56), 'E', lo, hi, n=n_, v=v, dur=8)
P.n('vc', B(56), 'E3', 8, .75); P.n('cb', B(56), 'E2', 8, .8); P.n('timp', B(56), 'E2', 1, .85); P.n('taiko', B(56), 60, 1, .8, x={'f': 55})
P.n('cym', B(56), 60, 1, .7)
P.mel('whistle', B(56), "B5/2~ E6/6", v=.6)
P.n('harp', B(56), 'E2', 8, .6); P.n('harp', B(56), 'B2', 8, .5); P.n('harp', B(56, 1.05), 'E3', 8, .5)
P.n('timp', B(57), 'E2', 3.5, .45, art='roll')

# the shape: hushed start, growing to the B section, everyone at A3, a lighter dance, then the lift into E
P.dynamics = [(B(1), -9), (B(5), -6), (B(13), -4.5), (B(21), -4), (B(28, 4), -0.5), (B(29), 0), (B(36, 4), 0), (B(37), -2.5), (B(44, 4), -2.5),
              (B(45), -3), (B(46), 0.5), (B(53, 4), 0.5), (B(54), -2), (B(55, 4), -2), (B(56), 0.5), (B(58), 0)]

if __name__ == '__main__':
    import os
    os.makedirs('/home/claude/music/out', exist_ok=True)
    P.render('/home/claude/music/out/main_theme.wav')
