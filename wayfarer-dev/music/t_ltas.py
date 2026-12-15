import sys, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); m = x.mean(axis=1)
S = np.zeros(8193); n = 0
for i in range(0, len(m) - 16384, 8192):
    seg = m[i:i + 16384] * np.hanning(16384); S += np.abs(np.fft.rfft(seg)) ** 2; n += 1
S /= n; f = np.fft.rfftfreq(16384, 1 / sr)
bands = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]
ref = None; out = []
for c in bands:
    w = (f >= c / np.sqrt(2)) & (f < c * np.sqrt(2)); L = 10 * np.log10(S[w].sum() + 1e-20)
    if c == 1000: ref = L
    out.append((c, L))
print(' '.join(f'{c}:{L - ref:+.1f}' for c, L in out))
# a well-balanced orchestral/folk mix is roughly: 63:+4..+8 125:+4..+8 250:+3..+6 500:+1..+3 1k:0 2k:-3..-5 4k:-7..-10 8k:-12..-16
