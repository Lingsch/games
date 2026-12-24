"""Wayfarer: under the water. Under (G Lydian; nothing in it is ever quite at rest) for any water that one dives in, and The Low Part (A minor),
which the sea-folk of Shellhome sing in the lower town. The low part is all there is of it at first. It is the half of a song. When the one who used
to sing the other half has been told that the door is open, there are two of them (lowpart2)."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *

def under():
    P = Piece('Wayfarer - Under', bpm=56, meter=(3, 4), seed=701); B = P.bar; P.room = dict(rt60=4.2, hf_rt60=.9, predelay=.05, size=1.7)
    P.part('glass', 'glass', .1, -23, rev=.6); P.part('hum', 'hum_f', 0, -22.5, rev=.55); P.part('harp', 'harp', -.3, -22.5, rev=.5); P.part('cel', 'celesta', .35, -26, rev=.55); P.part('kal', 'kalimba', .25, -26, rev=.45)
    P.part('vc', 'cellos', .3, -25, rev=.45); P.part('cb', 'basses', .35, -29, rev=.35); P.part('fu', 'choir_fu', -.1, -26, rev=.6); P.part('drone', 'drone', 0, -31, rev=.4); P.part('waves', 'waves', 0, -36, rev=.2); P.part('low', 'lowwhistle', -.15, -24, rev=.55)
    PA = [('G', 3), ('A/G', 3), ('Bm', 3), ('Em', 3), ('G', 3), ('A', 3), ('D', 3), ('D', 3)]
    A = "D4/1~ G4/1~ E5/1 | C#5/3 | D5/1~ B4/1~ F#4/1 | G4/3 | D4/1~ G4/1~ D5/1 | E5/2~ C#5/1 | F#5/3 | A4/3"
    PB = [('Em', 3), ('Bm', 3), ('G', 3), ('D', 3), ('Em', 3), ('A', 3), ('G', 3), ('G', 3)]
    Bm = "B5/1~ G5/1~ E5/1 | F#5/3 | G5/1~ D5/1~ B4/1 | A4/3 | E5/1~ G5/1~ B5/1 | C#6/2~ A5/1 | B5/3 | r/3"
    rise = arp(P, 'harp', [0, 1, 2, 3, 4, 5], 43, 76, step=.5, v=.42); IP = [('G', 3), ('A/G', 3), ('G', 3), ('G', 3)]
    def bed(b, prog, f=1.0): P.chords('glass', b, prog, 55, 72, n=3, v=.36 * f); P.bassline('cb', b, prog, [(0, 3)], lo=28, hi=40, v=.4 * f)
    P.n('drone', B(1), 'G2', 52 * 3, .34); P.n('waves', B(1), 60, 52 * 3, .5)
    b = B(1); rise(b, IP, .7); bed(b, IP, .8); P.mel('cel', B(3), "r/3 | r/1 D6/1 G6/1", v=.34)
    b = B(5); rise(b, PA, .85); bed(b, PA); P.mel('hum', b, A, v=.62, check=3)
    b = B(13); rise(b, PA, .95); bed(b, PA); P.mel('low', b, A, v=.56, check=3); P.mel('vc', b, "G2/3 | G2/3 | B2/3 | E3/2 D3/1 | B2/3 | C#3/3 | D3/3 | F#3/2 E3/1", v=.46, check=3); P.chords('fu', b, PA, 59, 74, n=3, v=.34)
    b = B(21); bed(b, PB); P.arp('kal', b, PB, [0, 2, 4, 3, 5, 4], 59, 83, step=.5, v=.36); P.mel('cel', b, Bm, v=.44, check=3); P.mel('hum', b, "r/3 | D5/2 B4/1 | r/3 | F#4/2 A4/1 | r/3 | E5/2 C#5/1 | D5/3 | G4/3", v=.46, check=3); P.bassline('vc', b, PB, [(0, 3)], lo=40, hi=52, v=.42)
    b = B(29); rise(b, PA, 1.0); bed(b, PA, 1.05); P.mel('hum', b, A, v=.68, check=3); P.mel('low', b, A, v=.5, oct=0, check=3); P.chords('fu', b, PA, 59, 74, n=3, v=.42); P.mel('cel', b, "r/3 | r/1 E6/1 A6/1 | r/3 | r/1 B5/1 E6/1 | r/3 | r/1 C#6/1 E6/1 | r/3 | r/1 D6/1 F#6/1", v=.3, check=3); P.bassline('vc', b, PA, [(0, 2), ('f', 1)], lo=40, hi=52, v=.44)
    b = B(37); bed(b, PB, .9); P.arp('harp', b, PB, [0, 2, 4, 5, 4, 2], 50, 79, step=.5, v=.36); P.mel('low', b, Bm, v=.5, oct=-1, check=3)
    CP = [('G', 3), ('A/G', 3), ('G', 3), ('A/G', 3), ('G', 6)]; b = B(45); rise(b, CP, .6); bed(b, CP, .8); P.mel('hum', b, "D4/1~ G4/1~ E5/1 | C#5/3 | D4/1~ G4/1~ D5/1 | C#5/3 | B4/6", v=.5)
    P.dynamics = [(B(1), -6), (B(5), -4), (B(13), -2.5), (B(21), -3), (B(29), 0), (B(37), -2.5), (B(45), -4), (B(51), -8)]; return P

L1 = "A3/2~ C4/1 | C4/2~ A3/1 | G3/2~ C4/1 | B3/3 | A3/1~ B3/1~ C4/1 | A3/2~ F3/1 | G3/1~ A3/1~ B3/1 | G#3/3 | A3/2~ E4/1 | D4/2~ A3/1 | C4/1~ A3/1~ F3/1 | E3/3 | F3/1~ A3/1~ D4/1 | C4/2~ A3/1 | B3/2~ G#3/1 | A3/3"
H1 = "r/1 E4/1~ A4/1 | F5/2~ E5/1 | E5/1~ D5/1~ C5/1 | D5/3 | r/1 A4/1~ E5/1 | C5/2~ A4/1 | B4/1~ D5/1~ G5/1 | E5/2~ D5/1 | r/1 E5/1~ A5/1 | A5/1~ F5/1~ D5/1 | A4/1~ C5/1~ F5/1 | G5/2~ E5/1 | F5/1~ D5/1~ A4/1 | E5/2~ C5/1 | D5/1~ B4/1~ G#4/1 | A4/3"
P1 = [('Am', 3), ('F', 3), ('C', 3), ('G', 3), ('Am', 3), ('F', 3), ('G', 3), ('E', 3), ('Am', 3), ('Dm', 3), ('F', 3), ('C', 3), ('Dm', 3), ('Am', 3), ('E', 3), ('Am', 3)]
L2 = "E4/2~ D4/1 | C4/3 | A3/2~ C4/1 | G3/3 | F3/1~ A3/1~ C4/1 | B3/2~ G3/1 | A3/1~ G#3/1~ B3/1 | E3/3"
H2 = "G5/2~ F5/1 | E5/3 | F5/2~ A5/1 | E5/3 | r/1 C5/1~ F5/1 | D5/2~ B4/1 | C5/1~ B4/1~ D5/1 | G#4/3"
P2 = [('C', 3), ('Am', 3), ('F', 3), ('C', 3), ('F', 3), ('G', 3), ('E', 3), ('E', 3)]

def lowpart(two=False):
    P = Piece('Wayfarer - ' + ('Both Parts' if two else 'The Low Part'), bpm=62, meter=(3, 4), seed=711); B = P.bar; P.room = dict(rt60=3.8, hf_rt60=.95, predelay=.045, size=1.6)
    P.part('eir', 'hum_f', -.05, -20.5, rev=.5); P.part('siv', 'choir_fu', .2, -22, rev=.55); P.part('siv2', 'hum_f', .25, -23, rev=.5); P.part('men', 'hum_m', -.25, -26, rev=.5); P.part('all', 'choir_mu', 0, -27, rev=.6)
    P.part('harp', 'harp', .35, -24, rev=.45); P.part('glass', 'glass', 0, -27, rev=.6); P.part('vc', 'cellos', .3, -27, rev=.4); P.part('cb', 'basses', .35, -30, rev=.35); P.part('bell', 'shipbell', -.4, -33, rev=.65); P.part('drone', 'drone', 0, -33, rev=.4)
    IP = [('Am', 3), ('F', 3), ('Am', 3), ('E', 3)]; CP = [('Am', 3), ('F', 3), ('Am', 3), ('Am', 6)]; drops = lambda b, pr, f=1.0: P.arp('harp', b, pr, [0, 2, 4, None, 3, None], 52, 76, step=.5, v=.38 * f) if False else arp(P, 'harp', [0, 2, 4, 3, 5, 3], 45, 74, step=.5, v=.36)(b, pr, f)
    def bed(b, pr, f=1.0): P.chords('glass', b, pr, 57, 73, n=3, v=.32 * f); P.bassline('cb', b, pr, [(0, 3)], lo=28, hi=40, v=.38 * f)
    end = 1 + 4 + 16 + 4 + 16 + 8 + 16 + 5; P.n('drone', B(1), 'A1', (end - 1) * 3, .3)
    for k in range(1, end - 2, 8): P.n('bell', B(k), 'A4', 6, .26)
    b = B(1); drops(b, IP, .7); bed(b, IP, .7)
    b = B(5); P.mel('eir', b, L1, v=.68, check=3); bed(b, P1, .7); P.arp('harp', b, P1, [0], 57, 69, step=3, v=.3)      # nobody but her, and there are places where one waits for somebody else
    b = B(21); drops(b, IP, .8); bed(b, IP, .8)
    b = B(25); P.mel('eir', b, L1, v=.72, check=3); P.mel('men', b, L1, v=.5, oct=-1, check=3); drops(b, P1, .8); bed(b, P1, .9)
    if two: P.mel('siv', b, H1, v=.56, check=3); P.mel('siv2', b, H1, v=.46, check=3)
    b = B(41); P.mel('eir', b, L2, v=.72, check=3); P.chords('all', b, P2, 48, 62, n=3, v=.36); drops(b, P2, .9); bed(b, P2); P.bassline('vc', b, P2, [(0, 3)], lo=40, hi=52, v=.4)
    if two: P.mel('siv', b, H2, v=.58, check=3); P.mel('siv2', b, H2, v=.48, check=3)
    b = B(49); P.mel('eir', b, L1, v=.80, check=3); P.mel('men', b, L1, v=.6, oct=-1, check=3); P.chords('all', b, P1, 48, 62, n=3, v=.42); drops(b, P1, 1.0); bed(b, P1, 1.05); P.bassline('vc', b, P1, [(0, 3)], lo=40, hi=52, v=.44)
    if two: P.mel('siv', b, H1, v=.66, check=3); P.mel('siv2', b, H1, v=.54, check=3)
    b = B(65); drops(b, CP, .6); bed(b, CP, .7); P.mel('eir', b, "A3/2~ C4/1 | C4/2~ A3/1 | A3/9", v=.5)
    if two: P.mel('siv2', b, "r/1 E4/1~ A4/1 | F5/2~ E5/1 | E5/9", v=.4)
    P.dynamics = [(B(1), -7), (B(5), -4.5), (B(21), -5), (B(25), -2), (B(41), -1.5), (B(49), 0), (B(65), -4), (B(69), -9)]; return P

ALL = dict(under=under, lowpart=lowpart, lowpart2=lambda: lowpart(True))
if __name__ == '__main__':
    for k in sys.argv[1:] or list(ALL): ALL[k]().render(f'/home/claude/music/out/{ "under_water" if k == "under" else k }.wav')
