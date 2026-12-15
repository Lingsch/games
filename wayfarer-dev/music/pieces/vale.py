"""Wayfarer: the Vale. Home: a G major jig in 6/8 for whistle and fiddle, harp, guitar and bodhrán.
The Call in G: D - G - E - D (up a fourth, up a sixth, a step down)."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

P = Piece('Wayfarer - The Vale', bpm=96, meter=(6, 8), seed=41)     # dotted quarter = 64
P.room = dict(rt60=1.8, hf_rt60=0.9, predelay=0.016, size=1.0)
B = P.bar
CHK = 3

P.part('harp', 'harp', -0.4, -25, rev=.3)
P.part('gtr', 'guitar', 0.45, -28, rev=.18, human=(0.006, 0.07))
P.part('mando', 'mandolin', -0.5, -30, rev=.18, human=(0.006, 0.07))
P.part('whistle', 'whistle', 0.12, -21, rev=.24)
P.part('fiddle', 'fiddle', 0.28, -21.5, rev=.24)
P.part('lowwh', 'lowwhistle', -0.2, -22, rev=.3)
P.part('acc', 'accordion', -0.15, -27, rev=.22)
P.part('strings', 'violins', -0.3, -29, rev=.35)
P.part('vla', 'violas', 0.2, -30, rev=.35)
P.part('vc', 'cellos', 0.35, -27, rev=.3)
P.part('pizz', 'upright', 0.3, -27, rev=.2, human=(0.007, 0.06))
P.part('bodhran', 'bodhran', 0.1, -26, rev=.18, human=(0.006, 0.08))
P.part('glock', 'glock', -0.1, -32, rev=.35)

A_MEL = "G4/1 E5/.5 D5/1 B4/.5 | C5/.5 E5/.5 C5/.5 G4/1 A4/.5 | G4/.5 B4/.5 D5/.5 G5/1 D5/.5 | E5/1 D5/.5 B4/.5 A4/.5 F#4/.5 | G4/1 E5/.5 D5/1 B4/.5 | C5/1 E5/.5 G5/1 E5/.5 | D5/.5 E5/.5 D5/.5 B4/.5 A4/.5 F#4/.5 | G4/2.5 D4/.5"
A_PROG = ['G', 'C', 'G', 'D', 'G', 'C', 'D', 'G']
B_MEL = "E5/1 C6/.5 B5/1 G5/.5 | A5/1 G5/.5 E5/1 C5/.5 | D5/.5 E5/.5 F#5/.5 A5/1 F#5/.5 | E5/2.5 B4/.5 | E5/1 C6/.5 B5/1 G5/.5 | A5/1 C6/.5 E6/1 C6/.5 | C6/1 A5/.5 F#5/1 D5/.5 | G5/3"
B_PROG = [('Em', 3), ('C', 3), ('D', 3), ('Em', 3), ('Em', 3), ('Am', 3), ('Am', 1.5), ('D', 1.5), ('G', 3)]
C_MEL = "C5/1.5 A5/1~ G5/.5 | E5/3 | F5/1.5 D5/1.5 | G5/3 | C5/1.5 A5/1~ G5/.5 | F5/1 E5/.5 D5/1.5 | D5/1.5 B4/1.5 | C5/3"
C_PROG = ['C', 'Am', 'F', 'G', 'C', 'F', 'G', 'C']

def strum(b, prog, v=.45, pattern=(0, 1, 1.5, 2.5)):
    """Guitar in 6/8: a down-strum on 1, lighter strokes after."""
    t = b
    for item in prog:
        sym, L = item if isinstance(item, tuple) else (item, 3)
        vc = voicing(sym, 50, 67, 4)
        for st in pattern:
            if st >= L: break
            down = st in (0, 1.5); order = vc if down else vc[::-1]
            for j, m in enumerate(order): P.n('gtr', t + st + j * (0.022 if down else 0.015), m, .9, v * (1 if st == 0 else .7 if down else .5))
        t += L

def harp_6_8(b, prog, v=.45, lo=50, hi=79):
    t = b
    for item in prog:
        sym, L = item if isinstance(item, tuple) else (item, 3)
        P.arp('harp', t, [(sym, L)], [0, 2, 4, 5, 4, 2], lo, hi, step=.5, v=v)
        t += L

def bass(b, prog, v=.6):
    t = b
    for item in prog:
        sym, L = item if isinstance(item, tuple) else (item, 3)
        r = bass_of(sym, 40, 52); P.n('pizz', t, r, 1, v)
        if L >= 3: P.n('pizz', t + 1.5, r + 7 if r + 7 <= 55 else r - 5, 1, v * .8)
        t += L

# ================= intro: bars 1-2 =================
harp_6_8(B(1), ['G', 'D'], v=.42)
strum(B(1), ['G', 'D'], v=.35)
P.mel('whistle', B(2, 2.5), "D5/.5", v=.6)

# ================= A1: bars 3-10, the whistle =================
P.mel('whistle', B(3), A_MEL, v=.66, oct=1, check=CHK)
harp_6_8(B(3), A_PROG, v=.45)
strum(B(3), A_PROG, v=.4)
bass(B(3), A_PROG, v=.55)
P.hits('bodhran', B(3), 'x..x..', step=.5, v=.45, bars=8)

# ================= A2: bars 11-18, whistle and fiddle =================
P.mel('fiddle', B(10, 2.5), "D4/.5", v=.6)
P.mel('fiddle', B(11), A_MEL, v=.68, check=CHK)
P.mel('whistle', B(11), A_MEL, v=.6, oct=1, check=CHK)
P.chords('acc', B(11), [(c, 3) for c in A_PROG], 55, 67, n=3, v=.42)
harp_6_8(B(11), A_PROG, v=.45)
strum(B(11), A_PROG, v=.45)
bass(B(11), A_PROG, v=.6)
P.hits('bodhran', B(11), 'x.ox.o', step=.5, v=.52, bars=8)

# ================= B: bars 19-26, the fiddle sings in E minor =================
P.mel('fiddle', B(18, 2.5), "B4/.5", v=.68)
P.mel('fiddle', B(19), B_MEL, v=.72, check=CHK)
P.mel('vc', B(19), "E3/3 | C3/3 | D3/3 | E3/3 | E3/3 | A2/3 | A2/1.5 D3/1.5 | G2/3", v=.55, check=CHK)
P.chords('strings', B(19), B_PROG, 59, 72, n=3, v=.42)
P.chords('vla', B(19), B_PROG, 52, 64, n=2, v=.4)
harp_6_8(B(19), B_PROG, v=.42)
P.hits('bodhran', B(19), 'x..x.o', step=.5, v=.48, bars=8)
P.mel('lowwh', B(23), "B4/3 | C5/3 | A4/1.5 F#4/1.5 | G4/3", v=.42, check=CHK)

# ================= A3: bars 27-34, everyone =================
P.mel('fiddle', B(26, 2.5), "D4/.5", v=.75)
P.mel('fiddle', B(27), A_MEL, v=.78, check=CHK)
P.mel('whistle', B(27), A_MEL, v=.7, oct=1, check=CHK)
P.chords('acc', B(27), [(c, 3) for c in A_PROG], 55, 67, n=3, v=.5)
P.chords('strings', B(27), [(c, 3) for c in A_PROG], 62, 74, n=3, v=.45)
P.chords('vla', B(27), [(c, 3) for c in A_PROG], 52, 64, n=2, v=.42)
harp_6_8(B(27), A_PROG, v=.5)
strum(B(27), A_PROG, v=.5)
for k, c in enumerate(A_PROG):
    P.chords('mando', B(27 + k), [(c, 3)], 62, 74, n=3, v=.45, art='trem')
bass(B(27), A_PROG, v=.65)
P.hits('bodhran', B(27), 'xooxoo', step=.5, v=.58, bars=8)
P.mel('glock', B(27), "G6/1 E7/.5 D7/1.5 | r/3 | r/3 | r/3 | G6/1 E7/.5 D7/1.5 | r/3 | r/3 | G6/3", v=.38, check=CHK)

# ================= C: bars 35-42, the fields (C major), low whistle and harp =================
P.mel('lowwh', B(34, 2.5), "G4/.5", v=.6)
P.mel('lowwh', B(35), C_MEL, v=.62, check=CHK)
harp_6_8(B(35), C_PROG, v=.4, lo=48, hi=76)
P.chords('strings', B(35), [(c, 3) for c in C_PROG], 60, 72, n=3, v=.32)
P.mel('vc', B(35), "C3/3 | A2/3 | F2/3 | G2/3 | C3/3 | F2/3 | G2/3 | C3/1.5 D3/1.5", v=.45, check=CHK)

# ================= A4: bars 43-50, home again =================
P.mel('whistle', B(42, 2.5), "D5/.5", v=.7)
P.mel('whistle', B(43), A_MEL, v=.72, oct=1, check=CHK)
P.mel('fiddle', B(43), A_MEL, v=.75, check=CHK)
P.chords('acc', B(43), [(c, 3) for c in A_PROG], 55, 67, n=3, v=.48)
P.chords('strings', B(43), [(c, 3) for c in A_PROG], 62, 74, n=3, v=.42)
harp_6_8(B(43), A_PROG, v=.48)
strum(B(43), A_PROG, v=.48)
bass(B(43), A_PROG, v=.62)
P.hits('bodhran', B(43), 'x.ox.o', step=.5, v=.55, bars=8)

# ================= ending: bars 51-53, the Call =================
P.mel('whistle', B(51), "G5/1.5 E6/1~ D6/.5 | D6/6", v=.6)
P.chords('strings', B(51), [('G', 9)], 62, 74, n=3, v=.4)
P.chords('acc', B(51), [('G', 6)], 55, 67, n=3, v=.38)
harp_6_8(B(51), ['G', 'G'], v=.4)
P.n('harp', B(53), 'G2', 3, .5); P.n('harp', B(53), 'D3', 3, .4); P.n('harp', B(53), 'G3', 3, .4); P.n('harp', B(53), 'B3', 3, .4)
P.n('vc', B(51), 'G2', 9, .45); P.n('pizz', B(51), 'G2', 1, .55)

P.dynamics = [(B(1), -5), (B(3), -4), (B(11), -2.5), (B(19), -2.5), (B(27), 0), (B(34, 3), 0), (B(35), -4.5), (B(42, 3), -4), (B(43), -1), (B(51), -3), (B(54), -4)]
P.night(keep=['harp', 'lowwh', 'whistle', 'fiddle', 'strings', 'vla', 'vc', 'acc', 'glock'])

if __name__ == '__main__':
    if 'day' in sys.argv or len(sys.argv) == 1: P.render('/home/claude/music/out/vale.wav')
    if 'night' in sys.argv: P.render('/home/claude/music/out/vale_night.wav', variant='night')
