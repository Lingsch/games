import sys; sys.path.insert(0, '/home/claude/music')
from score import *
import inst, soundfile as sf, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
exec(open('t_inst.py').read().split("for k, notes")[0])
names = sys.argv[1].split(',')
fig, axs = plt.subplots(len(names), 1, figsize=(12, 2.6 * len(names)))
for ax, k in zip(np.atleast_1d(axs), names):
    y = np.asarray(inst.INSTRUMENTS[k](tests[k], N)); y = y.mean(axis=0) if y.ndim == 2 else y
    y = y / (np.max(np.abs(y)) + 1e-9)
    ax.specgram(y, NFFT=2048, Fs=SR, noverlap=1792, cmap='magma', vmin=-110, vmax=-10); ax.set_ylim(0, 9000); ax.set_title(k, fontsize=9)
plt.tight_layout(); plt.savefig(sys.argv[2], dpi=70)
