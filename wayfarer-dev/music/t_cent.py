import sys; sys.path.insert(0, '/home/claude/music')
from score import *
import inst
N = int(3 * SR)
def one(k, m, d=1.5, v=0.75):
    y = np.asarray(inst.INSTRUMENTS[k]([dict(t=0.1, d=d, m=midi(m), v=v)], N)); y = y.mean(axis=0) if y.ndim == 2 else y
    early = k in ('harp','mandolin','guitar','marimba','kalimba')
    seg = y[int((0.12 if early else 0.4) * SR):int((0.42 if early else 1.4) * SR)]
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; f = np.fft.rfftfreq(len(seg), 1 / SR)
    A = np.sqrt(S); f0 = hz(midi(m)); hs = []
    for kk in range(1, 40):
        fk = kk * f0
        if fk > 16000: break
        w = (f > fk * 0.97) & (f < fk * 1.03); hs.append((fk, np.sqrt(S[w].sum()) if w.any() else 0))
    hs = np.array(hs); c = np.sum(hs[:, 0] * hs[:, 1]) / np.sum(hs[:, 1])
    tone = np.sum(hs[:, 1] ** 2); allp = np.sum(S); nz = 10 * np.log10(max(allp - tone, 1e-20) / allp)
    # energy above 3 kHz relative
    hi = 10 * np.log10(np.sum(S[f > 3000]) / np.sum(S) + 1e-12)
    return c, hi, nz
for k, m, target in [('whistle','A5','1200-1700 @A5'),('flute','A4','800-1200'),('fiddle','A4','1500-2500'),('violins','A4','1200-2000'),('violas','A3','900-1500'),('cellos','A3','700-1200'),
                     ('horns','A3','400-800'),('accordion','A4','1500-2500'),('choir_f','A4','900-1300'),('choir_m','A3','600-1000'),('harp','A4','600-1000'),('mandolin','A4','1500-2500'),('panflute','A4','700-1000'),('ocarina','A4','450-600')]:
    c, hi, nz = one(k, m)
    print(f'{k:10s} {m:4s} harmonic centroid {c:7.0f} Hz  (typical {target})   >3k {hi:6.1f} dB   noise {nz:6.1f} dB')
