"""Wayfarer: the Red Reach (the west). Frontier canyons in A minor: a whistled Call (E - A - F - E, the sixth fallen flat)
over a galloping guitar and hooves, the harmonica, a high lonely fiddle; underground, a glassy hum where the makers' machines sleep."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

P = Piece('Wayfarer - The Red Reach', bpm=84, meter=(4, 4), seed=51)
P.room = dict(rt60=2.6, hf_rt60=1.0, predelay=0.03, size=1.4)      # canyon walls: a long, open echo
B = P.bar
CHK = 4

P.part('wind', 'wind', 0, -35, rev=.2)
P.part('gtr', 'guitar', 0.35, -25, rev=.25, swing=.62, human=(0.006, 0.07))
P.part('whistling', 'whistling', -0.1, -21, rev=.35)
P.part('harm', 'harmonica', 0.15, -22, rev=.28)
P.part('fiddle', 'fiddle', -0.3, -23, rev=.3)
P.part('glass', 'glass', 0, -27, rev=.45)
P.part('strings', 'violins', -0.3, -29, rev=.35)
P.part('vc', 'cellos', 0.3, -27, rev=.3)
P.part('cb', 'basses', 0.35, -29, rev=.3)
P.part('horns', 'horns', -0.25, -24, rev=.45)
P.part('choir', 'choir_mu', 0, -28, rev=.45)
P.part('hooves', 'block', 0.4, -29, rev=.2, human=(0.004, 0.07))
P.part('tom', 'tom', -0.1, -27, rev=.3)
P.part('timp', 'timpani', -0.15, -26, rev=.35)
P.part('cym', 'cymbal', 0.2, -31, rev=.3)

A_MEL = "A4/1.5 F5/1~ E5/1.5 | D5/.5 E5/.5 D5/1 B4/1 G4/1 | A4/1.5 C5/.5 A4/1 F4/1 | E4/3 r/.5 E4/.5 | A4/1.5 F5/1~ E5/1.5 | G5/1.5 E5/.5 C5/1 E5/1 | D5/1.5 C5/.5 B4/1 G#4/1 | A4/3.5 E4/.5"
# the flat sixth lands on D minor over an A pedal, then settles to A minor: the frontier's plagal sigh
A_PROG = [('Dm/A', 2.5), ('Am', 1.5), ('G', 4), ('F', 4), ('E', 4), ('Dm/A', 2.5), ('Am', 1.5), ('C', 4), ('Dm', 2), ('E', 2), ('Am', 4)]
B_MEL = "E4/1 A4/1 F5/2 | D5/2 Bb4/2 | C5/1 B4/1 A4/2 | F4/4 | E4/1 A4/1 F5/2 | G5/2 F5/1 D5/1 | E5/2 D5/1 B4/1 | A4/4"
B_PROG = [('Dm/A', 4), ('Bb', 4), ('Am', 4), ('Bb', 4), ('Dm/A', 4), ('Bb', 4), ('E7', 4), ('Am', 4)]

def gallop(b, prog, v=.5):
    """Boom-chick: bass on the beat (root, fifth), the chord on the off-beat."""
    t = b
    for sym, L in prog:
        r = bass_of(sym, 40, 52); vc = voicing(sym, 52, 67, 4); k = 0
        root, _, bpc = chord(sym)
        if root != bpc:      # over a pedal: alternate the bass with the chord's own root
            alt = min([m for m in range(r - 7, r + 8) if m % 12 == root], key=lambda m: abs(m - r))
        else: alt = r + 7 if r + 7 <= 52 else r - 5
        while k < L - 1e-6:
            bassn = r if int(k) % 2 == 0 else alt
            P.n('gtr', t + k, bassn, .5, v)
            for j, m in enumerate(vc): P.n('gtr', t + k + .5 + j * .012, m, .4, v * .62)
            k += 1
        t += L

def hooves(b, bars, v=.5):
    for k in range(bars):
        for beat in range(4):
            P.n('hooves', b + k * 4 + beat, 'G5', .3, v * .9)
            P.n('hooves', b + k * 4 + beat + 1 / 3, 'C6', .3, v * .5)
            P.n('hooves', b + k * 4 + beat + 2 / 3, 'G5', .3, v * .7)

# ================= intro: bars 1-4 =================
P.n('wind', B(1), 60, 4 * 40, .7)
P.arp('gtr', B(1), [('Am', 4), ('Dm/A', 2.5), ('Am', 1.5), ('Am', 4), ('E', 4)], [0, 2, 4, 3, 5, 3, 4, 2], 52, 76, step=.5, v=.38)
P.mel('whistling', B(1, 4.5), "E4/.5 | A4/1.5 F5/1~ E5/1.5 | E5/4", v=.55)
P.n('vc', B(1), 'A2', 12, .4); P.n('vc', B(4), 'E2', 4, .45)
hooves(B(4), 1, v=.35)

# ================= A1: bars 5-12, whistling =================
P.mel('whistling', B(5), A_MEL, v=.68, check=CHK)
gallop(B(5), A_PROG, v=.5)
hooves(B(5), 8, v=.45)
P.bassline('vc', B(5), A_PROG, [(0, 2), ('o', 2)], lo=40, hi=52, v=.5)

# ================= A2: bars 13-20, the harmonica =================
P.mel('harm', B(12, 4.5), "E4/.5", v=.65)
P.mel('harm', B(13), A_MEL, v=.7, check=CHK)
P.mel('whistling', B(13), "C6/4 | B5/4 | A5/4 | G#5/4 | A5/4 | G5/4 | F5/2 E5/2 | E5/4", v=.42, check=CHK)
gallop(B(13), A_PROG, v=.52)
hooves(B(13), 8, v=.5)
P.chords('strings', B(13), A_PROG, 57, 69, n=3, v=.38)
P.bassline('vc', B(13), A_PROG, [(0, 2), ('o', 2)], lo=40, hi=52, v=.55)
P.n('cym', B(20), 60, 4, .45, art='swell')

# ================= B: bars 21-28, underground: the makers' machines =================
P.mel('whistling', B(21), B_MEL, v=.6, check=CHK)
P.chords('glass', B(21), B_PROG, 57, 76, n=4, v=.55)
P.chords('choir', B(21), B_PROG, 45, 57, n=3, v=.45)
P.n('cb', B(21), 'A1', 24, .5); P.n('vc', B(21), 'A2', 24, .4); P.n('cb', B(27), 'E1', 4, .5); P.n('vc', B(27), 'E2', 4, .4); P.n('cb', B(28), 'A1', 4, .5); P.n('vc', B(28), 'A2', 4, .4)
for k in range(8):
    pt = 'E1' if k == 6 else 'A1'
    P.n('tom', B(21 + k), pt, 1, .6); P.n('tom', B(21 + k, 1.5), pt, .5, .4)        # a heartbeat in the rock
P.mel("fiddle", B(25), "r/2 D6/2 | F6/4 | E6/4 | E6/4", v=.38, check=CHK)
P.n('cym', B(28), 60, 4, .5, art='swell'); P.n('timp', B(28), 'E2', 3.5, .5, art='roll')

# ================= A3: bars 29-36, the whole frontier =================
P.mel('harm', B(28, 4.5), "E4/.5", v=.75)
P.mel('harm', B(29), A_MEL, v=.78, check=CHK)
P.mel('fiddle', B(29), A_MEL, v=.72, oct=1, check=CHK)
P.chords('horns', B(29), A_PROG, 52, 64, n=3, v=.55)
P.chords('strings', B(29), A_PROG, 60, 72, n=3, v=.45)
gallop(B(29), A_PROG, v=.58)
hooves(B(29), 8, v=.55)
P.bassline('vc', B(29), A_PROG, [(0, 1), ('o', 1), (0, 1), ('o', 1)], lo=40, hi=52, v=.62)
P.bassline('cb', B(29), A_PROG, [(0, 4)], lo=28, hi=40, v=.55)
for k in (29, 31, 33, 35): P.n('timp', B(k), 'A2' if k != 31 else 'F2', 1, .55)
P.n('cym', B(29), 60, 1, .55)

# ================= outro: bars 37-40 =================
P.arp('gtr', B(37), [('Am', 4), ('Dm/A', 2.5), ('Am', 1.5), ('E', 4), ('Am', 4)], [0, 2, 4, 3, 5, 3, 4, 2], 52, 76, step=.5, v=.35)
P.mel('whistling', B(37, 4.5), "E4/.5 | A4/1.5 F5/1~ E5/1.5 | E5/4 | A4/4", v=.5)
P.n('vc', B(38), 'A2', 4, .4); P.n('vc', B(39), 'E2', 4, .4); P.n('vc', B(40), 'A2', 4, .4)
hooves(B(37), 2, v=.35)

P.dynamics = [(B(1), -6), (B(5), -4), (B(13), -2.5), (B(21), -3.5), (B(28, 4), -1.5), (B(29), 0), (B(36, 4), 0), (B(37), -5), (B(41), -7)]
P.night(keep=['wind', 'gtr', 'whistling', 'harm', 'glass', 'strings', 'vc', 'cb', 'choir', 'fiddle'])

if __name__ == '__main__':
    if 'day' in sys.argv or len(sys.argv) == 1: P.render('/home/claude/music/out/red_reach.wav')
    if 'night' in sys.argv: P.render('/home/claude/music/out/red_reach_night.wav', variant='night')
