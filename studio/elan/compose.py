# compose.py : lays the three renders on the exact ground of their phase. The night one gets the trail a long exposure would leave:
# the light of the screen, drawn out along the swing of the arm, ending where the watch is.
import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = '/home/claude/emmanuel/public/elan/'
def flat(src, bg, name, crop=None):
    a = Image.open(src).convert('RGBA'); b = Image.new('RGBA', a.size, bg + (255,)); b.alpha_composite(a); b = b.convert('RGB')
    b.save(OUT + name + '.jpg', quality=92, subsampling=0); print(name, b.size)
    if crop:
        x0, y0, w, h = crop; b.crop((x0, y0, x0 + w, y0 + h)).save(OUT + name + '-portrait.jpg', quality=90, subsampling=0)
    return b
def night(src):
    a = Image.open(src).convert('RGBA'); W, H = a.size; arr = np.asarray(a).astype(np.float32)
    # where the screen is: the rose, opaque pixels
    m = (arr[..., 3] > 200) & (arr[..., 0] > 110) & (arr[..., 0] > arr[..., 2] * 1.15)
    ys, xs = np.nonzero(m); cx, cy = xs.mean(), ys.mean(); rx, ry = (xs.max() - xs.min()) / 2, (ys.max() - ys.min()) / 2
    print('screen at', round(cx), round(cy), 'half-size', round(rx), round(ry))
    S = 2; L = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(L); rng = np.random.default_rng(3)
    n = 5200; x0 = -0.04 * W
    for k in range(n):
        u = k / n                                           # 0 far on the left, 1 at the watch
        px = x0 + (cx - x0) * (u ** 0.9)
        amp = H * 0.30 * (1 - u) ** 0.7 + ry * 0.05         # the swing of the arm, dying out as the arm stops
        ph = 2 * math.pi * 3.4 * u ** 0.85 + 0.6
        py = cy + H * 0.02 * (1 - u) - amp * math.sin(ph)
        depth = 0.5 + 0.5 * math.cos(ph - 0.8); slow = abs(math.sin(ph)) ** 4
        spread = ry * (0.5 + 0.5 * u) * (0.55 + 0.45 * depth)   # the trail is as tall as the screen that drew it
        lanes = 13
        for j in range(-lanes, lanes + 1):
            f = j / lanes; fall = (1 - f * f) ** 0.5
            al = (26 + 60 * depth + 70 * slow) * fall * (0.25 + 0.75 * u ** 1.4) * (0.7 + 0.3 * rng.random())
            r = S * (0.7 + 0.9 * depth) * (0.8 + 0.6 * u)
            d.ellipse((px * S - r, (py + f * spread) * S - r, px * S + r, (py + f * spread) * S + r), fill=int(min(255, al)))
    core = L.resize((W, H), Image.LANCZOS)
    g = (np.asarray(core, np.float32) * 1.1 + np.asarray(core.filter(ImageFilter.GaussianBlur(3)), np.float32) * 1.2 + np.asarray(core.filter(ImageFilter.GaussianBlur(28)), np.float32) * 2.0 + np.asarray(core.filter(ImageFilter.GaussianBlur(120)), np.float32) * 2.6) / 255
    trail = g[..., None] * np.array((238, 132, 144), np.float32) + (g[..., None] ** 2.2) * np.array((40, 70, 70), np.float32)
    trail = 255 * (1 - np.exp(-trail / 255 * 1.15)) + rng.normal(0, 1.5, (H, W, 3))
    base = np.clip(trail + 3, 3, 255)
    al = arr[..., 3:4] / 255
    out = base * (1 - al) + arr[..., :3] * al
    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)); im.save(OUT + 'r-night.jpg', quality=92, subsampling=0); print('r-night', im.size)
    px0 = int(min(max(cx - 1050, 0), W - 1620)); im.crop((px0, 0, px0 + 1620, H)).save(OUT + 'r-night-portrait.jpg', quality=90, subsampling=0)
    return im
n = night('f-night.png')
e = flat('f-macro.png', (243, 243, 241), 'r-effort', crop=(1110, 0, 1620, 2160))
r = flat('f-rest.png', (237, 241, 246), 'r-rest', crop=(1900, 0, 1620, 2160))
S = Image.new('RGB', (1280, 720 * 3 + 12), (60, 60, 60))
for i, im in enumerate((n, e, r)): S.paste(im.resize((1280, 720), Image.LANCZOS), (0, i * 726))
S.save('finals.jpg', quality=88)
