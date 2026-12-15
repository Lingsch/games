import sys, time; sys.path.insert(0, '/home/claude/music')
from score import *
import inst
N = int(6 * SR)
def ph(ms, d=0.5, v=0.8, slur=False):
    return [dict(t=0.2 + i * d, d=d, m=midi(m), v=v, slur=slur) for i, m in enumerate(ms)]
tests = {
 'whistle': ph(['D5','E5','F#5','A5','B5','A5'], .4, .8, True), 'fiddle': ph(['D4','A4','B4','A4','F#4'], .5, .8, True),
 'violins': ph(['D4','F#4','A4'], 1.5), 'cellos': ph(['D3','A2'], 2), 'harp': ph(['D3','A3','D4','F#4','A4','D5'], .25),
 'mandolin': ph(['D4','F#4','A4'], .4), 'accordion': ph(['D4','E4','F4','G4','A4'], .4, .8, True), 'choir_m': ph(['D3','A3'], 2),
 'choir_f': ph(['D4','A4'], 2), 'horns': ph(['A3','D4','B4','A4'], .7, .9, True), 'marimba': ph(['G3','B3','D4','G4','D5'], .2),
 'kalimba': ph(['G4','B4','D5'], .3), 'glock': ph(['D6','A5'], .5), 'bell': ph(['D4'], 3), 'timpani': ph(['D2','A2'], .8),
 'bodhran': ph([60]*8, .25), 'taiko': ph([60]*3, .6), 'logdrum': ph(['D3','A3','D3'], .3), 'shaker': ph([60]*12, .17),
 'stomp': ph([60]*4, .5), 'clap': ph([60]*4, .5), 'panflute': ph(['E5','G5','A5','B5'], .5, .8, True), 'ocarina': ph(['G4','A4','B4'], .5, .8, True),
 'upright': ph(['D2','A2','D3'], .5), 'waves': [dict(t=0, d=5.5, m=60, v=.8)], 'wind': [dict(t=0, d=5.5, m=60, v=.8)], 'gong': ph(['D2'], 3),
 'cymbal': [dict(t=0.2, d=2.0, m=60, v=.8, art='swell')], 'rainstick': [dict(t=0.2, d=3, m=60, v=.8)], 'hum_m': ph(['D3'], 3), 'drone': ph(['D2'], 4), 'pad': ph(['D4'], 3), 'guitar': ph(['E2','B2','E3','G#3'], .3),
}
for k, notes in tests.items():
    t = time.time(); y = inst.INSTRUMENTS[k](notes, N)
    y = np.asarray(y); bad = not np.all(np.isfinite(y))
    print(f'{k:10s} {y.shape} rms {20*np.log10(rms(y)+1e-12):6.1f} peak {20*np.log10(np.max(np.abs(y))+1e-12):6.1f} {time.time()-t:5.2f}s {"NAN!" if bad else ""}')
