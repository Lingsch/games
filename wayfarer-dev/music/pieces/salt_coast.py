"""Wayfarer: the Salt Coast (Saltmarrow, the north). D dorian sea song in 6/8: the Call (A - D - B - A) as a shanty,
sung by sailors, carried by the accordion; a dark middle for the Gravelord, where the sixth falls flat (B to B-flat)."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

P = Piece('Wayfarer - The Salt Coast', bpm=78, meter=(6, 8), seed=21)     # 6/8, dotted quarter = 52
P.room = dict(rt60=1.9, hf_rt60=0.8, predelay=0.016, size=1.0)
B = P.bar
CHK = 3

P.part('waves', 'waves', 0, -33, rev=.1)
P.part('wind', 'wind', 0, -38, rev=.15)
P.part('bell', 'shipbell', -0.35, -27, rev=.45)
P.part('acc', 'accordion', 0.1, -21, rev=.22, human=(0.007, 0.05))
P.part('acclh', 'accchords', -0.1, -28, rev=.2, human=(0.008, 0.06))
P.part('lowwh', 'lowwhistle', -0.25, -23, rev=.28)
P.part('fiddle', 'fiddle', 0.3, -23, rev=.25)
P.part('hum', 'hum_m', 0.0, -24, rev=.35, human=(0.015, 0.04))
P.part('men', 'choir_mu', 0.0, -25, rev=.4, human=(0.015, 0.04))
P.part('menah', 'choir_m', 0.0, -24, rev=.4, human=(0.015, 0.04))
P.part('vc', 'cellos', 0.3, -26, rev=.3)
P.part('cb', 'basses', 0.35, -27, rev=.3)
P.part('gtr', 'guitar', -0.4, -29, rev=.18, human=(0.006, 0.07))
P.part('bodhran', 'bodhran', 0.1, -25, rev=.18, human=(0.006, 0.08))
P.part('stomp', 'stomp', 0.0, -26, rev=.25, human=(0.01, 0.06))
P.part('clap', 'clap', 0.2, -30, rev=.3, human=(0.01, 0.08))
P.part('frame', 'frame', -0.1, -26, rev=.35)
P.part('timp', 'timpani', -0.1, -27, rev=.35)

SHANTY = "D4/1.5 B4/1~ A4/.5 | G4/1 E4/.5 C4/1 E4/.5 | F4/1 E4/.5 D4/1 A3/.5 | D4/2.5 A3/.5 | D4/1.5 B4/1~ A4/.5 | C5/1.5 A4/1~ G4/.5 | A4/1 B4/.5 A4/1 G4/.5 | E4/1 F4/.5 D4/1.5"
PROG = [('Dm', 3), ('C', 3), ('Dm', 3), ('Dm', 3), ('Dm', 3), ('F', 1.5), ('C', 1.5), ('G', 3), ('Am', 1.5), ('Dm', 1.5)]
DARK = "D3/1.5 Bb3/1~ A3/.5 | F3/1.5 D3/1.5 | G3/1 Bb3/.5 A3/1 G3/.5 | E3/1.5 C#3/1 A2/.5 | D3/1.5 Bb3/1~ A3/.5 | D4/1.5 C4/1~ Bb3/.5 | Bb3/1.5 A3/1.5 | D3/2.5 A3/.5"
PROG_D = [('Gm/D', 3), ('Bb', 3), ('C', 3), ('A', 3), ('Gm/D', 3), ('Bb', 3), ('Gm', 1.5), ('A', 1.5), ('Dm', 3)]   # the flat sixth sits on Gm over D

def lefthand(b0, prog, v=.5):
    """Accordion left hand: bass on 1 and 4, chord on the eighths between (oom-pa-pa)."""
    b = b0
    for sym, L in prog:
        r = bass_of(sym, 38, 50); vc = voicing(sym, 53, 65, 3)
        t = b
        while t < b + L - 1e-6:
            P.n('acclh', t, r if int(round((t - b) / 1.5)) % 2 == 0 else r + 7 - (12 if r + 7 > 50 else 0), .45, v)
            for k in (0.5, 1.0):
                for m in vc: P.n('acclh', t + k, m, .4, v * .7)
            t += 1.5
        b += L

# ================= intro: bars 1-4 =================
P.n('waves', B(1), 60, 48 * 3, .7)
P.n('wind', B(1), 60, 3 * 14, .6); P.n('wind', B(20), 60, 3 * 12, .8)
P.n('vc', B(1), 'D3', 12, .45); P.n('cb', B(1), 'D2', 12, .45); P.n('cb', B(1), 'A2', 12, .3)
P.n('bell', B(1), 'A5', 3, .5); P.n('bell', B(3), 'A5', 3, .4)
P.mel('lowwh', B(2, 2.5), "A3/.5 | D4/1.5 B4/1~ A4/.5 | A4/3", v=.55)

# ================= verse 1: bars 5-12, the men humming =================
P.mel('hum', B(4, 2.5), "A3/.5", v=.55, oct=-1)
P.mel('hum', B(5), SHANTY, v=.6, oct=-1, check=CHK)
lefthand(B(5), PROG, v=.42)
for k in range(8):
    P.n('stomp', B(5 + k), 60, .5, .6); P.n('stomp', B(5 + k, 2.5), 60, .5, .45)
P.n('vc', B(5), 'D3', 24, .4); P.n('cb', B(5), 'D2', 24, .4)
P.n('bell', B(9), 'A5', 3, .3)

# ================= verse 2: bars 13-20, the accordion sings =================
P.mel('acc', B(12, 2.5), "A3/.5", v=.68)
P.mel('acc', B(13), SHANTY, v=.72, check=CHK)
P.chords('men', B(13), PROG, 48, 62, n=3, v=.5)
lefthand(B(13), PROG, v=.48)
P.mel('lowwh', B(17), "A4/3 | G4/1.5 E4/1.5 | D4/1.5 F4/1.5 | A4/3", v=.45, check=CHK)
P.bassline('vc', B(13), PROG, [(0, 1.5), ('f', 1.5)], lo=38, hi=50, v=.55)
P.hits('bodhran', B(13), 'x.ox.o', step=.5, v=.5, bars=8)
for k in range(8):
    P.n('stomp', B(13 + k), 60, .5, .62); P.n('stomp', B(13 + k, 2.5), 60, .5, .48)

# ================= the Gravelord: bars 21-28, the sixth falls flat =================
P.mel('menah', B(20, 2.5), "A2/.5", v=.6)
P.mel('menah', B(21), DARK, v=.66, check=CHK)
P.mel('vc', B(20, 2.5), "A2/.5", v=.6)
P.mel('vc', B(21), DARK, v=.62, check=CHK)
for sym, b in zip(['Gm/D', 'Bb', 'C', 'A', 'Gm/D', 'Bb', 'Gm', 'Dm'], range(21, 29)):
    P.n('cb', B(b), bass_of(sym, 26, 38), 3, .6)
P.chords('acc', B(21), PROG_D, 50, 62, n=3, v=.42)
for b, bp in zip(range(21, 29), ['D5', 'D5', 'G4', 'A4', 'D5', 'D5', 'A4', 'D5']):     # the knell, on a note the chord holds
    P.n('bell', B(b), bp, 3, .32 if b % 2 else .4)
    P.n('frame', B(b), 60, 1, .7, x={'f': 58})
    P.n('frame', B(b, 2.5), 60, .5, .45, x={'f': 58})
P.n('timp', B(28), 'A2', 3, .55, art='roll')
P.n('waves', B(21), 60, 3 * 8, .55)

# ================= verse 3: bars 29-36, all hands =================
P.mel('acc', B(28, 2.5), "A3/.5", v=.82)
P.mel('acc', B(29), SHANTY, v=.86, check=CHK)
P.mel('fiddle', B(28, 2.5), "A4/.5", v=.7)
P.mel('fiddle', B(29), SHANTY, v=.74, oct=1, check=CHK)
P.chords('menah', B(29), PROG, 48, 62, n=3, v=.68)
P.mel('hum', B(29), SHANTY, v=.55, oct=-1, check=CHK)
lefthand(B(29), PROG, v=.55)
P.bassline('vc', B(29), PROG, [(0, 1.5), ('f', 1.5)], lo=38, hi=50, v=.65)
P.bassline('cb', B(29), PROG, [(0, 3)], lo=26, hi=38, v=.6)
P.hits('bodhran', B(29), 'xooxoo', step=.5, v=.62, bars=8)
for k in range(8):
    P.n('stomp', B(29 + k), 60, .5, .7); P.n('stomp', B(29 + k, 2.5), 60, .5, .55)
    P.n('clap', B(29 + k, 2.5), 60, .5, .55)
for sym, L, b in [(s_, l_, B(29) + sum(x[1] for x in PROG[:i])) for i, (s_, l_) in enumerate(PROG)]:
    vc = voicing(sym, 50, 64, 4)
    for st in [0, 1.5] if L >= 3 else [0]:
        for j, m in enumerate(vc): P.n('gtr', b + st + j * 0.03, m, 1.4, .5)
P.mel('lowwh', B(33), "A4/1.5 D5/1.5 | C5/1.5 E5/1.5 | D5/1.5 B4/1.5 | A4/3", v=.5, check=CHK)
P.n('bell', B(29), 'A5', 3, .45)
P.n('timp', B(29), 'D2', 1, .55)

# ================= verse 4: bars 37-44, the sea calms =================
P.mel('lowwh', B(36, 2.5), "A3/.5", v=.55)
P.mel('lowwh', B(37), SHANTY, v=.58, check=CHK)
P.mel('fiddle', B(41), "A4/3 | G4/3 | A4/1.5 B4/1.5 | A4/3", v=.45, check=CHK)
P.chords('hum', B(37), PROG, 48, 60, n=3, v=.42)
lefthand(B(37), PROG, v=.38)
P.hits('bodhran', B(37), 'x..x..', step=.5, v=.42, bars=8)

# ================= outro: bars 45-48 =================
P.mel('acc', B(44, 2.5), "A3/.5 | D4/1.5 B4/1~ A4/.5 | A4/3 | [D4 F4 A4 B4]/6", v=.5)
P.n('vc', B(45), 'D3', 12, .4); P.n('cb', B(45), 'D2', 12, .4)
P.n('bell', B(47), 'A5', 3, .35)
P.n('waves', B(43), 60, 3 * 7, .6)

P.dynamics = [(B(1), -7), (B(5), -5.5), (B(13), -3.5), (B(21), -2.5), (B(28, 3), -1), (B(29), 0), (B(36, 3), 0), (B(37), -4.5), (B(45), -6), (B(49), -7)]

P.night(keep=['waves', 'wind', 'bell', 'acc', 'acclh', 'lowwh', 'hum', 'men', 'menah', 'vc', 'cb'])

if __name__ == '__main__':
    if 'day' in sys.argv or len(sys.argv) == 1: P.render('/home/claude/music/out/salt_coast.wav')
    if 'night' in sys.argv: P.render('/home/claude/music/out/salt_coast_night.wav', variant='night')
