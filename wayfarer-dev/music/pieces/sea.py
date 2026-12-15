"""Wayfarer: the sea. Sailing music (the Call in G, wide as the water) and three shanties for the boats and the Salt Coast."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

def boat():
    P = Piece('Wayfarer - The Open Sea', bpm=87, meter=(6, 8), seed=101); B = P.bar
    P.room = dict(rt60=2.5, hf_rt60=1.1, predelay=0.025, size=1.3)
    P.part('waves', 'waves', 0, -34, rev=.1); P.part('harp', 'harp', -0.4, -24, rev=.32); P.part('vln', 'violins', -0.2, -21, rev=.32)
    P.part('vpad', 'violins', -0.35, -28, rev=.38); P.part('vc', 'cellos', 0.35, -25, rev=.3); P.part('cb', 'basses', 0.4, -27, rev=.3)
    P.part('horns', 'horns', -0.25, -22, rev=.42); P.part('whistle', 'whistle', 0.15, -22, rev=.28); P.part('choir', 'choir_f', 0, -26, rev=.45)
    P.part('lowwh', 'lowwhistle', 0.2, -22, rev=.32); P.part('timp', 'timpani', -0.15, -26, rev=.35); P.part('cym', 'cymbal', 0.2, -30, rev=.3)
    P.part('glock', 'glock', -0.1, -31, rev=.4)
    A = "G4/1.5 E5/1~ D5/.5 | C5/1.5 E5/1.5 | D5/1 B4/.5 G4/1.5 | A4/3 | G4/1.5 E5/1~ D5/.5 | G5/1.5 E5/1.5 | E5/1.5 F#5/1.5 | G5/3"
    AP = [('G', 3), ('C', 3), ('G/B', 3), ('D', 3), ('G', 3), ('Em', 3), ('Am7', 1.5), ('D', 1.5), ('G', 3)]
    Bm = "B4/1.5 G5/1~ F#5/.5 | E5/1.5 C5/1.5 | D5/1 E5/.5 D5/1.5 | A4/3 | B4/1.5 G5/1~ F#5/.5 | E5/1 G5/.5 C6/1.5 | C#6/1.5 A5/1.5 | D6/1.5 r/1.5"
    BP = [('Em', 3), ('C', 3), ('G', 3), ('D', 3), ('Em', 3), ('C', 3), ('A7', 3), ('D', 3)]
    DESC = "D6/3 | E6/3 | D6/3 | D6/3 | D6/3 | B5/3 | C6/1.5 A5/1.5 | B5/3"
    def waves_of_harp(b, prog, v=.45):
        t = b
        for sym, L in prog: P.arp('harp', t, [(sym, L)], [0, 2, 4, 6, 4, 2], 43, 81, step=.5, v=v); t += L
    def roll(b, prog, v=.5):          # cellos rocking like a hull: root, fifth, octave, fifth
        t = b
        for sym, L in prog:
            r = bass_of(sym, 38, 50); tones = [m for m in range(r, r + 13) if m % 12 in chord_pcs(sym)]
            for k in range(int(L * 2)): P.n('vc', t + k * .5, tones[[0, 1, 2, 1, 2, 1][k % 6] % len(tones)], .5, v * (1 if k % 3 == 0 else .75))
            t += L
    P.n('waves', B(1), 60, 47 * 3, .7)
    waves_of_harp(B(1), [('G', 3), ('D', 3)], .4); P.n('cb', B(1), 'G1', 3, .4); P.n('cb', B(2), 'D2', 3, .4)
    P.mel('vln', B(2, 2.5), "D4/.5", v=.6)
    # A: violins, harp, rolling cellos
    P.mel('vln', B(3), A, v=.72, check=3); waves_of_harp(B(3), AP); roll(B(3), AP); P.bassline('cb', B(3), AP, [(0, 3)], lo=31, hi=43, v=.5)
    # A': horns take it, violins above, whistle on top
    P.mel('horns', B(10, 2.5), "D4/.5", v=.75)
    P.mel('horns', B(11), A, v=.8, check=3); P.mel('vln', B(11), A, v=.7, oct=1, check=3); P.mel('whistle', B(11), DESC, v=.5, check=3)
    waves_of_harp(B(11), AP); roll(B(11), AP, .55); P.bassline('cb', B(11), AP, [(0, 3)], lo=31, hi=43, v=.55)
    P.n('timp', B(11), 'G2', 1, .5); P.n('timp', B(15), 'G2', 1, .45)
    # B: E minor, the wind gets up
    P.mel('vln', B(18, 2.5), "B4/.5", v=.75)
    P.mel('vln', B(19), Bm, v=.78, check=3); P.chords('choir', B(19), BP, 62, 74, n=3, v=.5); P.chords('horns', B(19), BP, 55, 67, n=3, v=.45)
    waves_of_harp(B(19), BP); roll(B(19), BP, .6); P.bassline('cb', B(19), BP, [(0, 3)], lo=31, hi=43, v=.6)
    P.n('cym', B(26), 60, 3, .5, art='swell'); P.n('timp', B(26), 'D2', 2.5, .5, art='roll')
    # C: a calm sea, low whistle and harp
    P.mel('lowwh', B(26, 2.5), "D4/.5", v=.55)
    P.mel('lowwh', B(27), A, v=.6, check=3); waves_of_harp(B(27), AP, .38); P.chords('vpad', B(27), AP, 59, 71, n=3, v=.3)
    P.bassline('cb', B(27), AP, [(0, 3)], lo=31, hi=43, v=.4)
    # A'': everyone, full sail
    P.mel('horns', B(34, 2.5), "D4/.5", v=.85)
    P.mel('horns', B(35), A, v=.9, check=3); P.mel('vln', B(35), A, v=.85, oct=1, check=3); P.mel('whistle', B(35), DESC, v=.6, check=3)
    P.chords('choir', B(35), AP, 62, 74, n=3, v=.6); waves_of_harp(B(35), AP, .55); roll(B(35), AP, .65); P.bassline('cb', B(35), AP, [(0, 3)], lo=31, hi=43, v=.62)
    P.mel('glock', B(35), "G6/1.5 E7/1.5 | r/3 | r/3 | r/3 | G6/1.5 E7/1.5 | r/3 | r/3 | G6/3", v=.38, check=3)
    P.n('cym', B(35), 60, 1, .55); P.n('timp', B(35), 'G2', 1, .6)
    # coda
    P.mel('horns', B(42, 2.5), "D4/.5 | G4/1.5 E5/1~ D5/.5 | D5/6", v=.6)
    P.chords('vpad', B(43), [('G', 9)], 62, 74, n=3, v=.4); P.n('vc', B(43), 'G2', 9, .45); P.n('cb', B(43), 'G1', 9, .45)
    waves_of_harp(B(43), [('G', 3), ('G', 3), ('G', 3)], .38)
    P.dynamics = [(B(1), -5), (B(3), -3.5), (B(11), -1.5), (B(19), -1), (B(27), -5), (B(35), 0), (B(43), -3), (B(47), -5)]
    return P

def shanty1():
    """Haul Away for Saltmarrow: G mixolydian work song. The accordion calls the Call (D - G - E - D), the men haul back."""
    P = Piece('Wayfarer - Haul Away for Saltmarrow', bpm=100, meter=(4, 4), seed=102); B = P.bar
    P.room = dict(rt60=1.6, hf_rt60=0.8, predelay=0.014, size=0.9)
    P.part('acc', 'accordion', 0.1, -21, rev=.2); P.part('acclh', 'accchords', -0.1, -28, rev=.2); P.part('men', 'choir_m', 0, -21, rev=.32)
    P.part('fiddle', 'fiddle', 0.3, -23, rev=.22); P.part('whistle', 'whistle', -0.2, -24, rev=.24); P.part('vc', 'cellos', 0.3, -27, rev=.25)
    P.part('bodhran', 'bodhran', 0.1, -25, rev=.15); P.part('stomp', 'stomp', 0, -24, rev=.2); P.part('clap', 'clap', 0.2, -29, rev=.25)
    P.part('waves', 'waves', 0, -38, rev=.1)
    CALL1, RESP1 = "D4/1 G4/1 E5/1.5 D5/.5 | C5/1 B4/1 A4/2", "G4/1 A4/1 B4/1 G4/1 | F4/2 G4/2"
    CALL2, RESP2 = "D4/1 G4/1 E5/1.5 D5/.5 | E5/1 D5/1 C5/2", "B4/1 A4/1 G4/1 E4/1 | F4/2 G4/2"
    PROG = [('G', 4), ('Am', 4), ('G', 4), ('F', 2), ('G', 2), ('G', 4), ('C', 4), ('Em', 4), ('F', 2), ('G', 2)]
    P.n('waves', B(1), 60, 4 * 36, .6)
    def verse(b, call_part, resp_parts, full=0):
        P.mel(call_part, b, CALL1, v=.75 + .05 * full); P.mel(call_part, b + 16, CALL2, v=.75 + .05 * full)
        for rp, o in resp_parts:
            P.mel(rp, b + 8, RESP1, v=.72 + .05 * full, oct=o); P.mel(rp, b + 24, RESP2, v=.72 + .05 * full, oct=o)
        t = b
        for sym, L in PROG:
            r = bass_of(sym, 43, 55); vc = voicing(sym, 55, 67, 3)
            for k in range(int(L)):
                P.n('acclh', t + k, r if k % 2 == 0 else r + 7 - (12 if r + 7 > 55 else 0), .45, .5); P.n('acclh', t + k + .5, vc[0], .4, .35)
                for m in vc[1:]: P.n('acclh', t + k + .5, m, .4, .35)
            t += L
        for k in range(8):
            P.n('stomp', b + 4 * k, 60, .5, .65); P.n('stomp', b + 4 * k + 2, 60, .5, .55)
            if full: P.n('clap', b + 4 * k + 1, 60, .5, .5); P.n('clap', b + 4 * k + 3, 60, .5, .55)
    verse(B(1), 'acc', [('men', 0)])
    verse(B(9), 'acc', [('men', 0)]); P.hits('bodhran', B(9), 'x.ox.ox.', step=.5, v=.5, bars=8)
    verse(B(17), 'acc', [('men', 0), ('fiddle', 1)], full=1); P.hits('bodhran', B(17), 'x-ox-oxox-ox-oxo', step=.25, v=.58, bars=8)
    P.mel('whistle', B(17), "G5/4 | A5/4 | B5/4 | A5/2 G5/2 | G5/4 | G5/4 | G5/4 | A5/2 G5/2", v=.45)
    P.bassline('vc', B(17), PROG, [(0, 2), ('f', 2)], lo=43, hi=55, v=.55)
    verse(B(25), 'acc', [('men', 0), ('fiddle', 1), ('whistle', 1)], full=1); P.hits('bodhran', B(25), 'x-ox-oxox-ox-oxo', step=.25, v=.62, bars=8)
    P.bassline('vc', B(25), PROG, [(0, 1), ('f', 1)], lo=43, hi=55, v=.6)
    P.mel('acc', B(33), "D4/1 G4/1 E5/1.5 D5/.5 | D5/4 | [B4 D5 G5]/4", v=.7); P.chords('men', B(34), [('G', 8)], 50, 62, n=3, v=.6)
    P.n('stomp', B(35), 60, .5, .7)
    P.dynamics = [(B(1), -4), (B(9), -2.5), (B(17), -1), (B(25), 0), (B(33), -1), (B(36), -3)]
    return P

def shanty2():
    """The Grey Admiral: E dorian, slow and heavy. The men sing the Call with the dorian's bright sixth (B - E - C# - B)."""
    P = Piece('Wayfarer - The Grey Admiral', bpm=74, meter=(4, 4), seed=103); B = P.bar
    P.room = dict(rt60=2.0, hf_rt60=0.85, predelay=0.018, size=1.0)
    P.part('men', 'choir_m', 0, -21, rev=.35); P.part('hum', 'hum_m', 0, -25, rev=.35); P.part('acc', 'accordion', 0.15, -22, rev=.22)
    P.part('lowwh', 'lowwhistle', -0.2, -23, rev=.3); P.part('vc', 'cellos', 0.3, -25, rev=.3); P.part('cb', 'basses', 0.35, -27, rev=.3)
    P.part('frame', 'frame', -0.1, -25, rev=.25); P.part('bell', 'shipbell', -0.4, -29, rev=.45); P.part('waves', 'waves', 0, -36, rev=.1)
    MEL = "E4/1 C#5/1.5 B4/.5 G4/1 | A4/1 F#4/1 D4/2 | E4/1 G4/1 B4/1 A4/1 | F#4/3.5 B3/.5 | E4/1 C#5/1.5 B4/.5 E5/1 | D5/1 B4/1 G4/2 | A4/1.5 G4/.5 F#4/1 D4/1 | E4/3.5 B3/.5"
    PROG = ['Em', 'D', 'Em', 'Bm', 'Em', 'G', 'D', 'Em']
    P.n('waves', B(1), 60, 4 * 36, .6); P.n('bell', B(1), 'E5', 4, .35)
    P.mel('hum', B(2, 4.5), "B3/.5", v=.6, oct=-1)
    P.mel('hum', B(3), MEL, v=.62, oct=-1, check=4); P.n('vc', B(3), 'E2', 32, .4)
    for k in range(8): P.n('frame', B(3 + k), 60, 1, .55, x={'f': 56})
    P.mel('men', B(11), MEL, v=.72, check=4); P.chords('acc', B(11), [(c, 4) for c in PROG], 52, 64, n=3, v=.42)
    P.bassline('vc', B(11), [(c, 4) for c in PROG], [(0, 2), ('f', 2)], lo=40, hi=52, v=.55)
    for k in range(8): P.n('frame', B(11 + k), 60, 1, .6, x={'f': 56}); P.n('frame', B(11 + k, 3), 60, 1, .45, x={'f': 56})
    P.mel('acc', B(19), MEL, v=.75, check=4); P.mel('lowwh', B(19), MEL, v=.55, oct=1, check=4)
    P.chords('men', B(19), [(c, 4) for c in PROG], 47, 59, n=3, v=.55); P.bassline('cb', B(19), [(c, 4) for c in PROG], [(0, 4)], lo=28, hi=40, v=.5)
    P.bassline('vc', B(19), [(c, 4) for c in PROG], [(0, 2), ('f', 2)], lo=40, hi=52, v=.6)
    for k in range(8): P.n('frame', B(19 + k), 60, 1, .65, x={'f': 56}); P.n('frame', B(19 + k, 3), 60, 1, .5, x={'f': 56})
    P.n('bell', B(19), 'E5', 4, .35)
    P.mel('men', B(27), MEL, v=.82, check=4); P.mel('acc', B(27), MEL, v=.7, oct=1, check=4)
    P.bassline('cb', B(27), [(c, 4) for c in PROG], [(0, 4)], lo=28, hi=40, v=.6); P.bassline('vc', B(27), [(c, 4) for c in PROG], [(0, 2), ('f', 2)], lo=40, hi=52, v=.65)
    for k in range(8): P.n('frame', B(27 + k), 60, 1, .7, x={'f': 56}); P.n('frame', B(27 + k, 3), 60, 1, .55, x={'f': 56})
    P.mel('hum', B(35), "E3/8", v=.5); P.n('bell', B(35), 'E5', 4, .35)
    P.dynamics = [(B(1), -5), (B(3), -4), (B(11), -2), (B(19), -1), (B(27), 0), (B(35), -4), (B(37), -6)]
    return P

def shanty3():
    """Leave the Salt Behind: a D major waltz for the evening, the Call (A - D - B - A) in three-four."""
    P = Piece('Wayfarer - Leave the Salt Behind', bpm=120, meter=(3, 4), seed=104); B = P.bar
    P.room = dict(rt60=1.8, hf_rt60=0.9, predelay=0.015, size=0.95)
    P.part('acc', 'accordion', 0.1, -21, rev=.22); P.part('fiddle', 'fiddle', 0.3, -22, rev=.24); P.part('whistle', 'whistle', -0.2, -23, rev=.25)
    P.part('gtr', 'guitar', -0.4, -27, rev=.2); P.part('hum', 'hum_m', 0, -27, rev=.35); P.part('vc', 'cellos', 0.3, -27, rev=.28)
    P.part('bodhran', 'bodhran', 0.1, -28, rev=.15); P.part('waves', 'waves', 0, -38, rev=.1)
    MEL = ("D4/1 B4/1.5 A4/.5 | F#4/2 E4/1 | D4/1 F#4/1 A4/1 | B4/3 | A4/1 B4/1.5 A4/.5 | G4/2 E4/1 | F#4/1 E4/1 D4/1 | E4/2 A3/1 | "
           "D4/1 B4/1.5 A4/.5 | F#4/2 A4/1 | D5/1 B4/1 G4/1 | A4/3 | G4/1 B4/1 D5/1 | F#4/2 A4/1 | E4/1 F#4/1 E4/1 | D4/3")
    PROG = ['D', 'D', 'D', 'G', 'D', 'Em', 'D', 'A', 'D', 'D', 'G', 'D', 'G', 'D', 'A', 'D']
    def waltz(b, v=.45):
        for k, sym in enumerate(PROG):
            r = bass_of(sym, 40, 52); vc = voicing(sym, 55, 67, 3)
            P.n('gtr', b + 3 * k, r, 1, v)
            for j in (1, 2):
                for i, m in enumerate(vc): P.n('gtr', b + 3 * k + j + i * .015, m, .8, v * .6)
    P.n('waves', B(1), 60, 3 * 52, .5)
    P.mel('acc', B(1, 3), "A3/1", v=.65)
    P.mel('acc', B(2), MEL, v=.7, check=3); waltz(B(2))
    P.mel('fiddle', B(17, 3), "A3/1", v=.65)
    P.mel('fiddle', B(18), MEL, v=.72, check=3); P.mel('whistle', B(18), MEL, v=.55, oct=1, check=3)
    P.chords('acc', B(18), [(c, 3) for c in PROG], 55, 67, n=3, v=.4); waltz(B(18), .5)
    P.bassline('vc', B(18), [(c, 3) for c in PROG], [(0, 3)], lo=38, hi=50, v=.5)
    P.mel('acc', B(33, 3), "A3/1", v=.75)
    P.mel('acc', B(34), MEL, v=.78, check=3); P.mel('fiddle', B(34), MEL, v=.68, oct=1, check=3); P.chords('hum', B(34), [(c, 3) for c in PROG], 50, 62, n=3, v=.45)
    waltz(B(34), .52); P.bassline('vc', B(34), [(c, 3) for c in PROG], [(0, 3)], lo=38, hi=50, v=.55)
    P.hits('bodhran', B(34), 'x.o', step=1, v=.42, bars=16)
    P.mel('whistle', B(50), "A5/1 B5/1.5 A5/.5 | A5/6", v=.5); P.chords('acc', B(50), [('D', 9)], 55, 67, n=3, v=.4); P.n('gtr', B(50), 'D3', 3, .45)
    P.dynamics = [(B(1), -4), (B(18), -2), (B(34), 0), (B(50), -3), (B(53), -5)]
    return P

if __name__ == '__main__':
    which = sys.argv[1:] or ['boat', 'shanty1', 'shanty2', 'shanty3']
    for w in which:
        P = globals()[w](); P.render(f'/home/claude/music/out/{w}.wav')
