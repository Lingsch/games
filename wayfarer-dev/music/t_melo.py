import sys, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); m = x.mean(axis=1); t0, t1 = float(sys.argv[2]), float(sys.argv[3])
lo, hi = int(sys.argv[4]), int(sys.argv[5])        # MIDI range to search
names = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
out = []
for t in np.arange(t0, t1, 0.25):
    seg = m[int(t * sr):int(t * sr) + 4096] * np.hanning(4096)
    S = np.abs(np.fft.rfft(seg, 16384)); f = np.fft.rfftfreq(16384, 1 / sr)
    best, bm = -1, None
    for mm in range(lo, hi + 1):
        f0 = 440 * 2 ** ((mm - 69) / 12); sc = 0
        for k, w in [(1, 1.0), (2, .5), (3, .3)]:
            i = int(round(f0 * k / (sr / 16384))); sc += w * S[max(0, i - 2):i + 3].max()
        if sc > best: best, bm = sc, mm
    out.append(f'{names[bm % 12]}{bm // 12 - 1}')
print(' '.join(out))
