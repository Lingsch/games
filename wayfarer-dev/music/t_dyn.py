import sys, numpy as np, soundfile as sf, pyloudnorm as pyln
x, sr = sf.read(sys.argv[1]); m = pyln.Meter(sr, block_size=3.0)
out = []
for i in range(0, len(x) - 3 * sr, sr * 3):
    L = m.integrated_loudness(x[i:i + 3 * sr]) if np.max(np.abs(x[i:i+3*sr])) > 1e-4 else -70
    out.append(f'{i // sr}s:{L:.0f}')
print(' '.join(out))
side = (x[:, 0] - x[:, 1]) / 2; mid = (x[:, 0] + x[:, 1]) / 2
print('side/mid dB', 20 * np.log10(np.std(side) / np.std(mid)), 'corr', np.corrcoef(x[:, 0], x[:, 1])[0, 1])
