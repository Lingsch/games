"""Wayfarer: short calls. Victory after a fight, a quest done, a level gained. Each is the Call (A - D - B - A) in a few seconds."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

def victory():
    P = Piece('Wayfarer - Victory', bpm=112, meter=(4, 4), seed=71)
    P.room = dict(rt60=2.2, hf_rt60=1.0, predelay=0.02, size=1.2)
    B = P.bar
    P.part('horns', 'horns', -0.2, -19, rev=.4); P.part('vln', 'violins', 0.2, -21, rev=.35); P.part('vla', 'violas', -0.1, -24, rev=.35)
    P.part('vc', 'cellos', 0.3, -23, rev=.3); P.part('whistle', 'whistle', 0.15, -21, rev=.3); P.part('harp', 'harp', -0.4, -24, rev=.3)
    P.part('timp', 'timpani', -0.15, -21, rev=.35); P.part('cym', 'cymbal', 0.2, -26, rev=.3); P.part('bodhran', 'bodhran', 0.1, -24, rev=.2)
    P.part('choir', 'choir_f', 0, -24, rev=.45)
    P.mel('horns', B(1, 3.5), "A3/.5 | D4/.5 B4/.75~ A4/.25 D5/2.5", v=.85)
    P.mel('vln', B(1, 3.5), "A4/.5 | D5/.5 B5/.75~ A5/.25 D6/2.5", v=.8)
    for part, lo, hi in [('vla', 55, 67), ('choir', 62, 74)]: P.chords(part, B(2, 2), [('D', 3)], lo, hi, n=3, v=.75)
    P.n('vc', B(2, 2), 'D3', 3, .75); P.n('vc', B(2, 2), 'A2', 3, .6)
    P.mel('whistle', B(2, 2), "A5/.25 B5 A5 B5 A5/.25 D6/2.25", v=.7)
    P.arp('harp', B(2, 2), [('D', 1)], [0, 1, 2, 3, 4, 5, 6, 7], 50, 86, step=.125, v=.6)
    P.n('harp', B(2, 3), 'D2', 2, .6)
    P.n('timp', B(1, 3.5), 'A2', .5, .6); P.n('timp', B(2, 2), 'D2', 1, .9); P.n('timp', B(2, 3), 'D2', 1.5, .5, art='roll')
    P.n('cym', B(2, 2), 60, 1, .7)
    P.hits('bodhran', B(1, 3.5), 'xoxo', step=.125, v=.6)
    P.dynamics = []
    return P

def quest():
    P = Piece('Wayfarer - Quest Done', bpm=88, meter=(4, 4), seed=72)
    P.room = dict(rt60=2.4, hf_rt60=1.1, predelay=0.02, size=1.2)
    B = P.bar
    P.part('whistle', 'whistle', 0.1, -20, rev=.35); P.part('harp', 'harp', -0.35, -23, rev=.35); P.part('glock', 'glock', 0.3, -27, rev=.4)
    P.part('vln', 'violins', -0.2, -26, rev=.4); P.part('vc', 'cellos', 0.3, -26, rev=.35)
    P.mel('whistle', B(1), "A5/.5 D6/.75 B6/.75~ A6/2", v=.68)
    P.arp('harp', B(1), [('D', 2), ('G/D', 1), ('D', 2)], [0, 2, 4, 6, 7, 6, 4, 2], 50, 81, step=.25, v=.5)
    P.chords('vln', B(1, 2), [('G/D', 1), ('D', 2.5)], 62, 74, n=3, v=.45)
    P.n('vc', B(1), 'D3', 5, .5)
    P.mel('glock', B(1, 3), "D6/.5 A6/.5 D7/2", v=.4)
    return P

def level():
    P = Piece('Wayfarer - Level', bpm=100, meter=(4, 4), seed=73)
    P.room = dict(rt60=2.2, hf_rt60=1.1, predelay=0.02, size=1.1)
    B = P.bar
    P.part('harp', 'harp', -0.3, -22, rev=.35); P.part('glock', 'glock', 0.3, -24, rev=.4); P.part('whistle', 'whistle', 0, -22, rev=.35)
    P.part('vln', 'violins', 0, -27, rev=.4)
    P.arp('harp', B(1), [('D', 1.5)], [0, 1, 2, 3, 4, 5, 6, 7, 8], 50, 90, step=1 / 6, v=.55)
    P.mel('glock', B(1, 1.5), "A6/.25 D7/1.5", v=.45)
    P.mel('whistle', B(1, 1.5), "A5/.25 D6/1.5", v=.6)
    P.chords('vln', B(1, 1.5), [('D', 2)], 62, 79, n=4, v=.45)
    return P

if __name__ == '__main__':
    for name, fn in [('victory', victory), ('quest', quest), ('level', level)]:
        P = fn(); P.render(f'/home/claude/music/out/sting_{name}.wav', lufs_target=-17.0, tail=3.0)
