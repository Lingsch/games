"""Wayfarer: the fallen Vale. The Vale's jig, slowed to a walk and turned to G minor; a low whistle, harp and cellos,
a bell that has nobody left to ring it properly, and wind."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

P = Piece('Wayfarer - The Vale, Fallen', bpm=62, meter=(6, 8), seed=42)
P.room = dict(rt60=2.8, hf_rt60=1.1, predelay=0.03, size=1.3)
B = P.bar
CHK = 3

P.part('wind', 'wind', 0, -33, rev=.2)
P.part('bell', 'bell', -0.35, -28, rev=.5)
P.part('harp', 'harp', -0.35, -25, rev=.38)
P.part('lowwh', 'lowwhistle', 0.15, -21, rev=.35)
P.part('vc', 'cellos', 0.3, -25, rev=.38)
P.part('vln', 'violins', -0.2, -29, rev=.45)
P.part('choir', 'choir_fu', 0, -29, rev=.5)

MEL = "G4/1 Eb5/.5 D5/1 Bb4/.5 | C5/.5 Eb5/.5 C5/.5 G4/1 A4/.5 | G4/.5 Bb4/.5 D5/.5 G5/1 D5/.5 | D5/1 C5/.5 Bb4/.5 A4/.5 F#4/.5 | G4/1 Eb5/.5 D5/1 Bb4/.5 | C5/1 Eb5/.5 G5/1 Eb5/.5 | D5/.5 Eb5/.5 D5/.5 Bb4/.5 A4/.5 F#4/.5 | G4/3"
PROG = ['Gm', 'Cm', 'Gm', 'D', 'Gm', 'Cm', 'D', 'Gm']

P.n('wind', B(1), 60, 22 * 3, .8)
P.n('bell', B(1), 'G4', 3, .45); P.n('bell', B(2, 1.5), 'G4', 3, .25)
P.n('vc', B(1), 'G2', 6, .4)

P.mel('lowwh', B(3), MEL, v=.6, check=CHK)
P.arp('harp', B(3), [(c, 3) for c in PROG], [0, 2, 4, 2, 3, 2], 43, 67, step=.5, v=.4)
P.mel('vc', B(3), "G2/3 | C3/3 | G2/3 | D3/3 | G2/3 | C3/3 | D3/3 | G2/3", v=.42, check=CHK)

P.mel('vc', B(11), MEL, v=.55, oct=-1, check=CHK)
P.mel('lowwh', B(11), "D5/3 | Eb5/3 | D5/3 | F#5/3 | G5/3 | G5/3 | F#5/3 | G5/3", v=.45, check=CHK)
P.chords('vln', B(11), [(c, 3) for c in PROG], 62, 74, n=3, v=.35)
P.arp('harp', B(11), [(c, 3) for c in PROG], [0, 2, 4, 2, 3, 2], 43, 67, step=.5, v=.38)
P.n('bell', B(11), 'G4', 3, .3); P.n('bell', B(15), 'G4', 3, .25)

P.mel('lowwh', B(19), "G4/1 Eb5/.5 D5/1.5 | D5/3 | r/3 | G4/3", v=.45)
P.chords('choir', B(19), [('Gm', 6), ('D', 3), ('Gm', 3)], 55, 67, n=3, v=.35)
P.n('vc', B(19), 'G2', 6, .35); P.n('vc', B(21), 'D2', 3, .35); P.n('vc', B(22), 'G2', 3, .35)
P.n('bell', B(21), 'D4', 3, .3)

P.dynamics = [(B(1), -3), (B(3), -2), (B(11), 0), (B(19), -3), (B(23), -5)]
P.night_tempo = 1.0
P.night(keep=['wind', 'bell', 'harp', 'lowwh', 'vc', 'vln', 'choir'])

if __name__ == '__main__':
    P.render('/home/claude/music/out/vale_fallen.wav')
