# Ikon planet ungu. Jalankan: blender -b -P scripts/icon.py
import bpy, numpy as np

S = 512
SS = 3  # supersampling
n = S * SS
y, x = np.mgrid[0:n, 0:n].astype(np.float32)
x = (x + 0.5) / n * 2 - 1
y = 1 - (y + 0.5) / n * 2

def render(bg=None, scale=1.0):
    X, Y = x / scale, y / scale
    rgb = np.zeros((n, n, 3), np.float32)
    a = np.zeros((n, n), np.float32)

    def paint(mask, color):
        nonlocal rgb, a
        m = mask.astype(np.float32)[..., None]
        rgb = rgb * (1 - m) + color * m
        a = np.maximum(a, m[..., 0])

    c, s = np.cos(np.radians(-22)), np.sin(np.radians(-22))
    u, v = X * c - Y * s, X * s + Y * c  # sumbu cincin yang dimiringkan
    e = np.sqrt((u / 0.98) ** 2 + (v / 0.30) ** 2)
    ring = (e > 0.80) & (e < 1.0)
    ring_col = np.array([0.80, 0.70, 1.0]) * np.ones((n, n, 3))
    ring_col = ring_col * (0.8 + 0.2 * np.cos((e - 0.8) * 30))[..., None]

    paint(ring & (v > 0), ring_col * 0.75)  # setengah belakang

    R = 0.64
    r2 = X ** 2 + Y ** 2
    ball = r2 < R ** 2
    z = np.sqrt(np.clip(R ** 2 - r2, 0, None)) / R
    light = np.clip((-X / R) * 0.55 + (Y / R) * 0.55 + z * 0.63, 0, 1)
    dark, mid, hi = np.array([0.14, 0.04, 0.36]), np.array([0.49, 0.23, 0.93]), np.array([0.87, 0.78, 1.0])
    col = np.where((light < 0.6)[..., None], dark + (mid - dark) * (light / 0.6)[..., None], mid + (hi - mid) * ((light - 0.6) / 0.4)[..., None])
    band = 1 + 0.12 * np.sin(v * 17 + np.sin(u * 4) * 1.6)
    paint(ball, np.clip(col * band[..., None], 0, 1))

    paint(ring & (v <= 0), ring_col)  # setengah depan

    if bg is not None:
        rgb = np.array(bg) * (1 - a[..., None]) + rgb * a[..., None]
        a = np.ones_like(a)
    pre = (rgb * a[..., None]).reshape(S, SS, S, SS, 3).mean((1, 3))
    al = a.reshape(S, SS, S, SS).mean((1, 3))
    out = np.dstack([pre / np.maximum(al, 1e-6)[..., None], al])
    return np.clip(out, 0, 1).astype(np.float32)

def save(arr, path):
    img = bpy.data.images.new('i', S, S, alpha=True)
    img.pixels = arr[::-1].ravel()
    img.filepath_raw = bpy.path.abspath(path)
    img.file_format = 'PNG'
    img.save()

import os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
save(render(), root + '/app/icon.png')
save(render(bg=(0.02, 0.008, 0.047), scale=0.86), root + '/app/apple-icon.png')
