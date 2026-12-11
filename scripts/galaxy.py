# Latar galaksi (prosedural): blender -b -P scripts/galaxy.py
import bpy, os, numpy as np
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'space')
rng = np.random.default_rng(7)
G = rng.random((256, 256))

def noise(x, y):
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - xi, y - yi
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = G[xi % 256, yi % 256], G[(xi + 1) % 256, yi % 256]
    c, d = G[xi % 256, (yi + 1) % 256], G[(xi + 1) % 256, (yi + 1) % 256]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

def fbm(x, y, n=6):
    s, a = 0, 0.5
    for i in range(n):
        s = s + a * noise(x * 2 ** i + 17 * i, y * 2 ** i + 5 * i); a *= 0.52
    return s

def col(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])

def mix(img, color, a):
    a = np.clip(a, 0, 1)[..., None]
    return img * (1 - a) + col(color) * a

def add(img, color, a):   # screen blend
    a = np.clip(a, 0, 1)[..., None]
    return 1 - (1 - img) * (1 - col(color) * a)

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

def stars(img, count):
    h, w, _ = img.shape
    ys, xs = rng.integers(2, h - 2, count), rng.integers(2, w - 2, count)
    b = rng.random(count) ** 3
    for dy, dx, k in ((0, 0, 1), (0, 1, .45), (1, 0, .45)):
        img[ys + dy, xs + dx] += (b * k)[:, None] * 0.95
    yy, xx = np.mgrid[-24:25, -24:25]
    glow = np.exp(-(xx ** 2 + yy ** 2) / 22) + 0.5 * (np.exp(-np.abs(xx) / 7 - np.abs(yy)) + np.exp(-np.abs(yy) / 7 - np.abs(xx)))
    for _ in range(max(4, count // 400)):
        y, x = rng.integers(30, h - 30), rng.integers(30, w - 30)
        img[y - 24:y + 25, x - 24:x + 25] += glow[..., None] * col('E9D5FF') * rng.uniform(.3, .8)
    return np.clip(img, 0, 1)

def save(img, name):
    h, w, _ = img.shape
    im = bpy.data.images.new(name, w, h)
    rgba = np.ones((h, w, 4), np.float32); rgba[..., :3] = img[::-1]
    im.pixels.foreach_set(rgba.ravel())
    im.filepath_raw = os.path.join(OUT, name); im.file_format = 'JPEG'; im.save()

# ---------- Hero: planet gelap, cincin galaksi, nebula ----------
W, H = 2200, 1400
Y, X = np.mgrid[0:H, 0:W].astype(float)
nx, ny = X / H, Y / H
img = np.zeros((H, W, 3)) + col('07040F')

warp = fbm(nx * 2.2, ny * 2.2)
cloud = fbm(nx * 3 + warp * 2.4, ny * 3 + warp * 2.4)
corner = np.exp(-((nx - 1.35) ** 2 + (ny - 0.08) ** 2) / 0.22) + 0.8 * np.exp(-((nx - 0.05) ** 2 + (ny - 0.3) ** 2) / 0.16)
img = add(img, '3B1578', smooth(.35, .75, cloud) * 0.55)
img = add(img, '8B2BD9', smooth(.42, .72, cloud) * corner)
img = add(img, 'E9B8FF', smooth(.56, .78, cloud) * corner * 0.8)

cx, cy, R = W * 0.5, H * 0.83, H * 0.19
ang = np.radians(-17)
dx, dy = X - cx, Y - cy
u = (dx * np.cos(ang) + dy * np.sin(ang)) / R
v = (-dx * np.sin(ang) + dy * np.cos(ang)) / R / 0.36
r = np.hypot(u, v); th = np.arctan2(v, u)
sw = th + np.log(r + .2) * 2.6
band = fbm(r * 5.5 + fbm(np.cos(sw) * 2, np.sin(sw) * 2) * 2.2, (np.cos(sw) + 2) * 1.3, 6)
disk = smooth(.8, 1.5, r) * np.exp(-((r - 1.2) / 2.3) ** 2)
img = add(img, '6D28D9', disk * smooth(.25, .7, band) * 1.1)
img = add(img, 'B47CFF', disk * smooth(.45, .72, band))
img = add(img, 'F3E8FF', np.exp(-((r - 1.45) / .8) ** 2) * smooth(.52, .74, band))
# inti terang di kiri belakang planet
core = np.exp(-(((u + 1.05) / 1.1) ** 2 + ((v + .25) / 1.5) ** 2))
img = add(img, 'C9A2FF', core * 0.9)
img = add(img, 'FFFFFF', core ** 2.4)
img = stars(img, 2600)

# planet
px, py = dx / R, dy / R
d = np.hypot(px, py)
img = add(img, 'B794F6', np.exp(-np.abs(d - 1) / 0.06) * (d > 1) * 0.75)
nz = np.sqrt(np.clip(1 - d ** 2, 0, 1))
surf = fbm(px / (nz + .55) * 3.4 + 40, py / (nz + .55) * 3.4 + 40, 7)
planet = np.zeros_like(img) + col('0D0620')
planet = add(planet, '3A1670', smooth(.44, .72, surf) * 0.7)
side = np.clip((-px * 0.85 + py * 0.15), 0, 1)
planet = add(planet, '9D5CF0', side ** 2 * d ** 5)
planet = add(planet, 'F5EBFF', side ** 3 * d ** 18)
planet = add(planet, '8B5CF6', d ** 30 * 0.6)
cover = np.clip((1 - d) * R / 1.5, 0, 1)[..., None]
img = img * (1 - cover) + planet * cover

# awan gelap di bawah, tepi tersinari
edge = fbm(nx * 4.5 + 9, ny * 4.5 + 9, 7)
low = smooth(.78, 1.04, ny + (edge - .5) * .55) * smooth(.18, .6, np.abs(nx - W / H / 2))
img = add(img, '7C3AED', smooth(.1, .4, low) * (1 - smooth(.4, .8, low)) * 0.6)
img = mix(img, '0A0516', smooth(.3, .6, low))
save(img, 'hero.jpg')

# ---------- Perjalanan: galaksi spiral tampak atas ----------
S = 1400
Y, X = np.mgrid[0:S, 0:S].astype(float)
x, y = (X / S - .5) * 2, (Y / S - .5) * 2
r = np.hypot(x, y); th = np.arctan2(y, x)
tw = th - np.log(r + .06) * 3.2
dust = fbm(np.cos(tw) * 3 + r * 7, np.sin(tw) * 3 + r * 7, 7)
arm = (0.5 + 0.5 * np.cos(2 * tw + (dust - .5) * 3)) ** 2.2
fade = 1 - smooth(.55, .98, r)
g = np.zeros((S, S, 3)) + col('07040F')
g = add(g, '4C1D95', fade * (0.25 + arm) * smooth(.25, .65, dust))
g = add(g, 'A674F5', fade * arm * smooth(.42, .72, dust))
g = add(g, 'F3E8FF', fade * arm * smooth(.58, .76, dust) * 0.9)
g = add(g, 'D8B4FE', np.exp(-(r / .2) ** 2))
g = add(g, 'FFFFFF', np.exp(-(r / .08) ** 2))
pts = rng.random((S, S))
g = add(g, 'FFFFFF', (pts > .9965) * fade * (0.2 + arm))
save(g, 'galaxy.jpg')
