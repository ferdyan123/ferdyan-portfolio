# Pasang screenshot HP ke bingkai iPhone yang sama dengan gambar SwimTrack (latar transparan).
# blender -b -P scripts/mockup-iphone.py -- <folder-sumber> <folder-tujuan> IMG_1=nama ...
import os
import struct
import subprocess
import sys
import tempfile
import zlib

import bpy
import numpy as np

FRAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/projects/swimtrack/dashboard.png')
X0, Y0, X1, Y1 = 566.3, 104.4, 1353.7, 1816.4  # area layar di kanvas 1920x1920
RADIUS, POWER = 150, 2.5  # sudut layar (superellipse)
ISLAND = (838, 133, 1082, 203)


def load(path):
    img = bpy.data.images.load(path)
    w, h = img.size
    data = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(data)
    bpy.data.images.remove(img)
    return (data.reshape(h, w, 4)[::-1] * 255).round()


def rounded(shape, x0, y0, x1, y1, r, n, ss=4):
    """Mask kotak bersudut bulat, antialias lewat supersampling."""
    h, w = shape
    mask = np.zeros(shape, dtype=np.float32)
    left, top, right, bottom = int(x0), int(y0), int(np.ceil(x1)), int(np.ceil(y1))
    xs = left + (np.arange((right - left) * ss) + 0.5) / ss
    ys = top + (np.arange((bottom - top) * ss) + 0.5) / ss
    dx = np.maximum(np.maximum(x0 + r - xs, xs - (x1 - r)), 0) / r
    dy = np.maximum(np.maximum(y0 + r - ys, ys - (y1 - r)), 0) / r
    inside = (dx[None, :] ** n + dy[:, None] ** n <= 1)
    inside &= (xs[None, :] >= x0) & (xs[None, :] <= x1) & (ys[:, None] >= y0) & (ys[:, None] <= y1)
    mask[top:bottom, left:right] = inside.reshape(bottom - top, ss, right - left, ss).mean(axis=(1, 3))
    return mask[..., None]


def save_png(path, rgba):
    h, w, _ = rgba.shape
    raw = rgba.astype(np.uint8)
    up = raw.copy()
    up[1:] -= raw[:-1]  # filter "Up" supaya file kecil
    lines = np.concatenate([np.full((h, 1), 2, np.uint8), up.reshape(h, w * 4)], axis=1)
    chunk = lambda tag, body: struct.pack('>I', len(body)) + tag + body + struct.pack('>I', zlib.crc32(tag + body))
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
                + chunk(b'IDAT', zlib.compress(lines.tobytes(), 9)) + chunk(b'IEND', b''))


src, out, *pairs = sys.argv[sys.argv.index('--') + 1:]
os.makedirs(out, exist_ok=True)
frame = load(FRAME)
shape = frame.shape[:2]
screen = rounded(shape, X0, Y0, X1, Y1, RADIUS, POWER)
island = rounded(shape, *ISLAND, (ISLAND[3] - ISLAND[1]) / 2, 2)

# buang bayangan lembut di luar ponsel
shadow = (frame[..., :3].max(axis=2) < 12) & (frame[..., 3] < 250)
frame[shadow] = 0

sx, sy = int(X0), int(Y0)
sw, sh = int(np.ceil(X1)) - sx, int(np.ceil(Y1)) - sy
for pair in pairs:
    source, name = pair.split('=')
    with tempfile.TemporaryDirectory() as tmp:
        small = os.path.join(tmp, 'screen.png')
        subprocess.run(['sips', '--resampleHeight', str(sh), os.path.join(src, source + '.PNG'), '--out', small],
                       check=True, capture_output=True)
        shot = load(small)
    crop = (shot.shape[1] - sw) // 2
    assert shot.shape[0] == sh and crop >= 0, f'rasio {source} tidak cocok: {shot.shape}'
    layer = np.zeros_like(frame)
    layer[sy:sy + sh, sx:sx + sw] = shot[:, crop:crop + sw]
    layer[..., 3] = 255
    result = frame * (1 - screen) + layer * screen
    result = result * (1 - island) + frame * island
    save_png(os.path.join(out, name + '.png'), result.round())
    print('OK', name)
