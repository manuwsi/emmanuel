# trace.py : a whole interval session as a long exposure of the watch's light — eight efforts, seven recoveries, the fifth too fast.
# Stroboscopic points along the swing of the arm: tight and fast in effort, loose and slow in recovery. Simulated, not photographed.
import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H, vertical, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3] == 'v', sys.argv[4]
S = 2                                    # drawn at twice the size, then reduced: clean points
L = (H if vertical else W) * S; T = (W if vertical else H) * S      # L: along time, T: across
rng = np.random.default_rng(7)
NEUTRAL, ROSE, BLUE = (236, 233, 226), (244, 150, 160), (128, 168, 232)
m = L * 0.045; e_w = (L - 2 * m) / (8 + 7 * 0.62); r_w = e_w * 0.62
layers = {c: Image.new('L', (L, T), 0) for c in ('n', 'r', 'b')}
draw = {c: ImageDraw.Draw(layers[c]) for c in layers}
def dot(c, x, y, r, a):
    draw[c].ellipse((x - r, y - r, x + r, y + r), fill=int(max(0, min(255, a))))
x = m; mid = T * 0.5
def swing(c, x0, w, cyc, amp, lanes, gap, strobe, bright, lift=0.0):
    n = int(w / S * 2.2)                               # dense enough to read as a continuous streak
    for k in range(n):
        u = k / n; ph = 2 * math.pi * cyc * u + 0.4
        s = math.sin(ph); depth = 0.5 + 0.5 * math.cos(ph - 0.9)        # the arm comes towards the lens, then goes away
        px = x0 + u * w; py = mid + lift - amp * s * (0.92 + 0.08 * math.sin(ph * 0.23))
        env = min(1, u / 0.05, (1 - u) / 0.05); slow = abs(s) ** 4
        for j in range(-lanes, lanes + 1):             # each lit point of the screen leaves its own line
            fall = 1 - (abs(j) / (lanes + 1)) ** 1.6
            dot(c, px, py + j * gap * (0.55 + 0.75 * depth), S * (0.55 + 0.5 * depth), bright * env * fall * (0.34 + 0.5 * depth + 0.3 * slow) * (0.75 + 0.25 * rng.random()))
        if k % strobe == 0:                            # and the flash of the stroboscope freezes it, point by point
            dot(c, px, py, S * (1.4 + 2.2 * depth), bright * env * (1.5 + 0.9 * depth))
for rep in range(8):
    fast = rep == 4
    swing('r' if fast else 'n', x, e_w, 8.5 if fast else 6.5, T * (0.31 if fast else 0.24), 5, S * 6.5, 7 if fast else 9, 150 if fast else 128)
    x += e_w
    if rep < 7:
        swing('b', x, r_w, 1.6, T * 0.07, 3, S * 5.5, 13, 84, lift=T * 0.03)
        x += r_w
acc = np.zeros((T // S, L // S, 3), np.float32)
for c, col in (('n', NEUTRAL), ('r', ROSE), ('b', BLUE)):
    core = layers[c].resize((L // S, T // S), Image.LANCZOS)
    near = core.filter(ImageFilter.GaussianBlur(2.2)); far = core.filter(ImageFilter.GaussianBlur(22)); haze = core.filter(ImageFilter.GaussianBlur(110))
    g = (np.asarray(core, np.float32) * 1.25 + np.asarray(near, np.float32) * 1.1 + np.asarray(far, np.float32) * (2.2 if c == 'r' else 1.1) + np.asarray(haze, np.float32) * (3.6 if c == 'r' else 1.3)) / 255
    acc += g[..., None] * np.array(col, np.float32)
acc = 255 * (1 - np.exp(-acc / 255 * 1.25))          # the film saturates gently
acc += rng.normal(0, 1.6, acc.shape)                  # a fine grain
img = np.clip(acc + 3, 3, 255).astype(np.uint8)       # the room is #030303, like the page
im = Image.fromarray(img)
if vertical: im = im.transpose(Image.ROTATE_270)
im.save(out, quality=93, subsampling=0); print(out, im.size)
