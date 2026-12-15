"""Wayfarer: the Cinderlands (the east). Volcano and forge in D Phrygian dominant: taiko, anvils, a men's chant of the Call
(A - D - B-flat - A, the sixth fallen flat), low horns; the Titan King and the Lava Hydra in the middle (B-flat, C, D)."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

P = Piece('Wayfarer - The Cinderlands', bpm=88, meter=(4, 4), seed=61)
P.room = dict(rt60=2.3, hf_rt60=0.9, predelay=0.022, size=1.3)
B = P.bar
CHK = 4

P.part('rumble', 'rumble', 0, -38, rev=.15)
P.part('drone', 'drone', 0, -30, rev=.25)
P.part('men', 'choir_mo', 0, -22, rev=.38, human=(0.012, 0.04))
P.part('menah', 'choir_m', 0, -25, rev=.42, human=(0.015, 0.04))
P.part('women', 'choir_f', 0, -27, rev=.45, human=(0.015, 0.04))
P.part('horns', 'horns', -0.25, -22, rev=.42)
P.part('lowwh', 'lowwhistle', 0.25, -24, rev=.32)
P.part('vc', 'cellos', 0.3, -26, rev=.3)
P.part('vla', 'violas', -0.2, -28, rev=.3)
P.part('cb', 'basses', 0.35, -27, rev=.3)
P.part('taiko', 'taiko', 0, -23, rev=.3, human=(0.005, 0.06))
P.part('taikohi', 'taiko', 0.3, -28, rev=.3, human=(0.005, 0.07))
P.part('anvil', 'anvil', -0.4, -29, rev=.35, human=(0.004, 0.06))
P.part('frame', 'frame', 0.2, -29, rev=.25)
P.part('timp', 'timpani', -0.15, -26, rev=.35)
P.part('gong', 'gong', 0, -28, rev=.4)

A_MEL = "D4/1.5 Bb4/1~ A4/1.5 | G4/1.5 Bb4/.5 G4/1 Eb4/1 | F#4/1 G4/.5 A4/.5 D5/1 A4/1 | G4/1.5 F#4/.5 Eb4/1 D4/1 | D4/1.5 Bb4/1~ A4/1.5 | Bb4/1 C5/.5 D5/.5 Eb5/1.5 D5/.5 | C5/1 Bb4/1 A4/1 F#4/1 | D4/3.5 A3/.5"
A_PROG = [('Gm/D', 2.5), ('D', 1.5), ('Eb', 4), ('D', 4), ('Cm', 3), ('D', 1), ('Gm/D', 2.5), ('D', 1.5), ('Gm', 2), ('Cm', 2), ('Eb', 2), ('D', 2), ('D', 4)]
DESC = "D5/4 | Eb5/4 | F#5/4 | G5/3 F#5/1 | D5/4 | D5/2 Eb5/2 | C5/2 A4/2 | D5/4"
B_MEL = "D4/2 Bb4/2 | A4/2 G4/2 | F#4/4 | r/3 A3/1 | D4/2 Bb4/2 | C5/2 E5/2 | Eb5/2 Bb4/1 C5/1 | D5/4"
B_PROG = ['Bb', 'C', 'D', 'D', 'Bb', 'C', 'Eb', 'D']

def drums(b, bars, big, small, anv, v=.6):
    for k in range(bars):
        P.hits('taiko', b + k * 4, big, step=.25, v=v, x={'f': 54})
        if small: P.hits('taikohi', b + k * 4, small, step=.25, v=v * .8, x={'f': 92})
        if anv:
            for j, ch in enumerate(anv):
                if ch in 'xo': P.n('anvil', b + k * 4 + j * .25, 'A5' if ch == 'x' else 'D6', .25, v * (0.8 if ch == 'x' else 0.6))

def ostinato(b, prog, part='vc', lo=38, hi=50, v=.6):
    """Low strings hammering eighths: root, root, octave, root ..."""
    t = b
    for item in prog:
        sym, L = item if isinstance(item, tuple) else (item, 4)
        r = bass_of(sym, lo, hi)
        for k in range(int(L * 2)):
            P.n(part, t + k * .5, r + (12 if k % 4 == 2 else 0), .5, v * (1.0 if k % 2 == 0 else .8), art='stacc')
        t += L

# ================= intro: bars 1-4 =================
P.n('rumble', B(1), 60, 42 * 4, .7)
P.n('drone', B(1), 'D2', 16, .5); P.n('drone', B(1), 'A2', 16, .3)
for k in range(4):
    P.n('taiko', B(1 + k), 60, 1, .45, x={'f': 54}); P.n('taiko', B(1 + k, 3), 60, 1, .35, x={'f': 54})
    P.n('anvil', B(1 + k, 2), 'A5', .25, .4); P.n('anvil', B(1 + k, 4.5), 'D6', .25, .3)
P.n('gong', B(1), 'D2', 4, .4)

# ================= A1: bars 5-12, the men's chant =================
P.mel('men', B(4, 4.5), "A3/.5", v=.6, oct=-1)
P.mel('men', B(5), A_MEL, v=.68, oct=-1, check=CHK)
drums(B(5), 8, 'x.......x...x...', '..x...x...x...x.', '....x.......x..o', v=.55)
ostinato(B(5), A_PROG, 'vc', v=.55)
P.n('drone', B(5), 'D2', 32, .42)

# ================= A2: bars 13-20, the horns =================
P.mel('horns', B(12, 4.5), "A3/.5", v=.7)
P.mel('horns', B(13), A_MEL, v=.78, check=CHK)
P.chords('menah', B(13), A_PROG, 45, 57, n=3, v=.5)
drums(B(13), 8, 'x..x..x.x...x.x.', '..x...x...x...x.', '....x...o...x.ox', v=.62)
ostinato(B(13), A_PROG, 'vc', v=.62)
P.bassline('cb', B(13), A_PROG, [(0, 4)], lo=26, hi=38, v=.55)
for k in (13, 15, 17, 19): P.n('timp', B(k), 'D2', 1, .55)
P.n('timp', B(20), 'A2', 3.5, .55, art='roll')

# ================= B: bars 21-28, the Titan and the Hydra =================
P.n('gong', B(21), 'D2', 4, .6)
P.mel('horns', B(21), B_MEL, v=.85, check=CHK)
P.chords('menah', B(21), [(c, 4) for c in B_PROG], 47, 59, n=3, v=.62)
P.chords('women', B(21), [(c, 4) for c in B_PROG], 62, 74, n=3, v=.55)
for k, c in enumerate(B_PROG):
    r = bass_of(c, 38, 50)
    for j in range(16): P.n('vla', B(21 + k) + j * .25, r + 12 + [0, 0, 7, 0][j % 4], .25, .55 if j % 4 == 0 else .42, art='stacc')
ostinato(B(21), [(c, 4) for c in B_PROG], 'vc', v=.66)
P.bassline('cb', B(21), [(c, 4) for c in B_PROG], [(0, 4)], lo=26, hi=38, v=.6)
drums(B(21), 8, 'x.x.x.x.xxx.x.xx', 'x...x...x...x.x.', '..x...x...x...xo', v=.68)
P.n('timp', B(28), 'A2', 3.5, .6, art='roll')

# ================= A3: bars 29-36, everything =================
P.n('gong', B(29), 'D2', 4, .55)
P.mel('horns', B(28, 4.5), "A3/.5", v=.85)
P.mel('horns', B(29), A_MEL, v=.88, check=CHK)
P.mel('men', B(29), A_MEL, v=.7, oct=-1, check=CHK)
P.mel('lowwh', B(29), DESC, v=.58, check=CHK)
P.chords('women', B(29), A_PROG, 62, 74, n=3, v=.5)
drums(B(29), 8, 'x..x..x.x..xx.x.', '..x...x...x.x.x.', '....x...o...x.ox', v=.68)
ostinato(B(29), A_PROG, 'vc', v=.68)
P.bassline('cb', B(29), A_PROG, [(0, 4)], lo=26, hi=38, v=.62)
for k in range(29, 37): P.n('timp', B(k), 'D2' if k % 2 else 'A2', 1, .6)

# ================= outro: bars 37-42 =================
P.mel('lowwh', B(37), "r/3.5 A3/.5 | D4/1.5 Bb4/1~ A4/1.5 | A4/4 | r/4 | [D4 F#4 A4]/8", v=.5)
P.n('drone', B(37), 'D2', 24, .45); P.n('drone', B(37), 'A2', 24, .3)
P.chords('menah', B(38), [('Gm/D', 2.5), ('D', 1.5), ('D', 4), ('D', 4)], 45, 57, n=3, v=.42)
for k in range(37, 41):
    P.n('taiko', B(k), 60, 1, .42, x={'f': 54}); P.n('anvil', B(k, 2), 'A5', .25, .3)
P.n('gong', B(41), 'D2', 4, .4)

P.dynamics = [(B(1), -6), (B(5), -4), (B(13), -2), (B(21), -1), (B(28, 4), 0), (B(29), 0), (B(36, 4), 0), (B(37), -5), (B(43), -7)]
P.night(keep=['rumble', 'drone', 'men', 'menah', 'lowwh', 'vc', 'cb', 'women', 'gong', 'horns'])

if __name__ == '__main__':
    if 'day' in sys.argv or len(sys.argv) == 1: P.render('/home/claude/music/out/cinderlands.wav')
    if 'night' in sys.argv: P.render('/home/claude/music/out/cinderlands_night.wav', variant='night')
