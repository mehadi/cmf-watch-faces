# numpy helpers shared by the compositing steps; run with Blender's own python3
import numpy as np, zlib, struct
def png(f, a):
    a = np.asarray(a); h, w, c = a.shape; raw = b''.join(b'\0' + a[y].tobytes() for y in range(h))
    ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    open(f, 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2 if c == 3 else 6, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 6)) + ch(b'IEND', b''))
def blur(a, s):   # gaussian by FFT-free separable convolution
    r = int(3 * s + 1); k = np.exp(-np.arange(-r, r + 1) ** 2 / 2 / s / s); k /= k.sum()
    f = lambda m: np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 0, m)
    return f(f(a).swapaxes(0, 1)).swapaxes(0, 1)
def bloom(a, sc):  # lens veil: tight halo, wide haze. sizes in watch px
    out = a * .86
    for s, w in ((1.6, .07), (5, .040), (16, .022), (46, .012)):
        q = max(1, int(s * sc / 4)); h, wd = a.shape[0] // q * q, a.shape[1] // q * q
        d = a[:h, :wd].reshape(h // q, q, wd // q, q, 3).mean((1, 3)); b = blur(d, s * sc / q)
        yy = np.clip((np.arange(a.shape[0]) + .5) / q - .5, 0, b.shape[0] - 1.001); xx = np.clip((np.arange(a.shape[1]) + .5) / q - .5, 0, b.shape[1] - 1.001)
        y0, x0 = yy.astype(int), xx.astype(int); fy, fx = (yy - y0)[:, None, None], (xx - x0)[None, :, None]
        out = out + w * ((b[y0][:, x0] * (1 - fx) + b[y0][:, x0 + 1] * fx) * (1 - fy) + (b[y0 + 1][:, x0] * (1 - fx) + b[y0 + 1][:, x0 + 1] * fx) * fy)
    return out
M = np.array([[.93, .055, .015], [.038, .917, .045], [.014, .07, .916]])   # film crosstalk: hot orange drifts to peach, not to flat red
def tone(a, ev=0.):
    a = np.maximum(a, 0) * 2 ** ev @ M.T
    x = np.maximum(0, a - .0006); y = x * (2.51 * x * .9 + .03) / (x * (2.43 * x * .9 + .59) + .14)   # filmic shoulder and toe
    y = np.clip(y, 0, 1); return np.where(y <= .0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - .055)
def down(a, sc):
    sc = int(sc); return a if sc == 1 else a.reshape(a.shape[0] // sc, sc, a.shape[1] // sc, sc, -1).mean((1, 3))
def u8(a): return (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)

if __name__ == '__main__':   # python3 comp.py RENDERS SCALE ASSETS : adds the light passes and cuts the layers
    import sys, os
    R, sc, A = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    ld = lambda n: np.load(f'{R}/{n}.npy').astype(np.float32); EV = 0.
    REP = {0: 't0d1full', 1: 't1d5full', 2: 't2d3full', 3: 't3d6full'}; F = [ld(REP[p]) for p in range(4)]
    ENVG, COLG = 1.3, .6; env = ld('env') * ENVG; col = [ld(f's{s}all') * COLG for s in (0, 1)]; lamp = [ld(n) * 2.6 for n in ('n0', 'n1')]
    base = env + sum(F) + .55 * sum(col)
    def feather(box, f):
        x, y, w, h = [v * sc for v in box]; f *= sc; g = lambda n: np.clip(np.minimum(np.arange(n) + .5, n - np.arange(n) - .5) / f, 0, 1)
        s = lambda t: t * t * (3 - 2 * t); m = np.zeros((466 * sc, 466 * sc, 1), np.float32); m[y:y + h, x:x + w, 0] = np.outer(s(g(h)), s(g(w))); return m
    env = env * (1 + .7 * feather((420, 196, 26, 74), 6) * np.clip((env.mean(2, keepdims=True) - .022) / .015, 0, 1))   # the right-hand label sits in shadow: lift its paint only
    base = env + sum(F) + .55 * sum(col)
    fin = lambda a: down(tone(bloom(a, sc), EV), sc)
    def save(name, im, box=None):
        os.makedirs(os.path.dirname(f'{A}/{name}.png'), exist_ok=True)
        if box: x, y, w, h = box; im = im[y:y + h, x:x + w]
        png(f'{A}/{name}.png', u8(im))
    BG = fin(base + lamp[0] * .5 + lamp[1] * .5); save('bg', BG)
    def cell(name, lin, box, f=2):   # last px blend into the plate so no seam can show
        m = down(feather(box, f), sc); save(name, fin(lin) * m + BG * (1 - m), box)
    both = base + lamp[0] * .5 + lamp[1] * .5
    TB = [(104, 14, 126, 192), (236, 14, 126, 192), (104, 260, 126, 192), (236, 260, 126, 192)]; AB = [(b[0] + 20, b[1] + (38 if p < 2 else 21), 86, 134) for p, b in enumerate(TB)]
    for p, n in enumerate((3, 10, 6, 10)):
        m = feather(TB[p], 9)
        for d in range(n):
            cell(f't{p}/{d}', both + m * (ld(f't{p}d{d}') - F[p]), TB[p])
            a = down(tone(np.maximum(bloom(ld(f'a{p}d{d}') * .30, sc) - .006, 0)), sc); x, y, w, h = AB[p]; e = down(feather(AB[p], 6), sc); save(f'a{p}/{d}', a * e, AB[p])
    def fade(k):   # the glow thins out over the last segment instead of ending in a cut
        y = (np.arange(466 * sc) + .5) / sc; y0 = 233 + 100.9 - 201.8 * k / 15; t = np.clip((y0 - y) / 13.45, 0, 1); return (.85 * (1 - t) ** 2)[:, None, None].astype(np.float32)
    for s, x in ((0, 50), (1, 380)):
        box = (x, 124, 36, 232); m = feather(box, 5); g = [ld(f's{s}g{k}') * COLG for k in range(15)]; acc = 0
        for lv in range(16):
            t = acc + (g[lv] * fade(lv) if 0 < lv < 15 else 0); cell(f's{s}/{lv}', both + m * (t - .55 * col[s]), box)
            if lv < 15: acc = acc + g[lv]
    for e in (0, 1): cell(f'n/{e}', base + lamp[e], (208, 208, 50, 50))
    for k in range(7): save(f'w/{k}', fin(np.where(feather((108, 206, 47, 54), .01) > 0, ld(f'w{k}') * ENVG, env) - env + both), (111, 219, 42, 28))
    for k in range(10):
        c = ld(f'c{k}') * ENVG; i = fin(np.where(feather((155, 206, 220, 54), .01) > 0, c, env) - env + both)
        cut = lambda x: i[219:247, x:x + 16]
        save(f'd/{k}', (cut(156) + cut(172)) / 2); save(f'h/{k}', (cut(276) + cut(292) + cut(308)) / 3)
