"""Repeating surface textures for the garden, and which Blender material uses which.

    blender -b --factory-startup -P art/garden/tiles.py [-- name ...]

Writes assets/textures/garden/*.png. Any of these may be replaced by hand-made art: keep the file name and make it tile,
then run the bake's export stage again so the lightmaps pick up its average colour.
"""
import os
import sys

import numpy as np

FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'assets', 'textures', 'garden')

# name: metres covered by one repeat (along the grain, across it) and pixels. These are kept small because they cannot be
# streamed, see shaders/Lightmapped.frag. The engine stops at 256 px mips, so a repeat that covers fewer than about 256
# screen pixels would shimmer: distant surfaces need the larger repeats.
TILES = {
    'oak': ((.7, .35), (1024, 1024)),
    'felt': ((.35, .35), (1024, 1024)),
    'timber': ((1.4, .8), (1024, 1024)),
    'stone': ((1.0, 1.0), (1024, 1024)),
    'ground': ((1.8, 1.8), (1024, 1024)),
}
NAMES = list(TILES)
# Blender material: tile, and the axis its grain follows. 'box' projects along the dominant axis, 'top' from above.
SURFACES = {
    'Oak | quartersawn': ('oak', 0), 'Oak | cross rails': ('oak', 1), 'Oak | turned': ('oak', 2),
    'Sage wool': ('felt', 'top'), 'Pressed wool': ('felt', 'top'), 'Pressed seam': ('felt', 'top'), 'Raised nap': ('felt', 'top'),
    'Shelter timber': ('timber', 0), 'Stone': ('stone', 'box'), 'Ground': ('ground', 'top'),
}


def path(name):
    return os.path.join(FOLDER, f'garden_{name}.png')


def field(name, seed, fu, fv, falloff=1.8, angle=0.0):
    """Noise that repeats exactly, because it only contains whole waves. fu and fv are cycles per metre."""
    (su, sv), (w, h) = TILES[name]
    ku, kv = np.meshgrid(np.fft.rfftfreq(w) * w, np.fft.fftfreq(h) * h)
    x, y = ku / su, kv / sv
    c, s = np.cos(angle), np.sin(angle)
    r2 = ((x * c + y * s) / fu) ** 2 + ((y * c - x * s) / fv) ** 2
    amp = (1 + r2) ** -falloff
    # The slowest waves would make the repeat obvious; the lightmap carries that variation instead.
    amp[np.hypot(ku, kv) < 2.5] = 0
    g = np.random.default_rng(seed)
    f = np.fft.irfft2(amp * np.exp(2j * np.pi * g.random(ku.shape)), s=(h, w))
    return (f / f.std()).astype(np.float32)


def strands(name, seed, length, width, count=9):
    """Fibres or blades: thin streaks in several directions, the strongest on top."""
    return np.max([field(name, seed + i, 1 / length, 1 / width, 1.6, np.pi * (i + .3) / count) for i in range(count)], 0) - 1.5


def colour(mean, shift, t):
    """Moves an sRGB colour towards or away from its shadow tone."""
    return np.array(mean, np.float32) + t[..., None] * np.array(shift, np.float32)


def wood(n, seed, mean, shift):
    t = .75 * field(n, seed, .9, 26) + .45 * field(n, seed + 1, 3, 120) + .18 * field(n, seed + 2, 8, 420)
    pores = np.clip(field(n, seed + 3, 22, 650, 1.5) - 1.5, 0, 1.2)
    return colour(mean, shift, np.clip(t, -2.6, 2.2) - pores * 1.1)


def make(name):
    if name == 'oak':
        return wood(name, 1, (.80, .56, .35), (.062, .070, .058))
    if name == 'timber':
        return wood(name, 5, (.78, .62, .48), (.048, .052, .050))
    if name == 'felt':
        t = .75 * strands(name, 10, .012, .0011) + .5 * field(name, 30, 330, 330) + .3 * field(name, 31, 30, 30)
        return colour((.76, .80, .68), (.034, .034, .034), np.clip(t, -3, 3))
    if name == 'stone':
        t = .8 * field(name, 40, 14, 14, 1.0) + .5 * field(name, 41, 130, 130)
        return colour((.76, .74, .69), (.055, .055, .052), np.clip(t, -3, 2.5)) - np.clip(field(name, 42, 60, 60) - 1.7, 0, 1)[..., None] * .12
    t = .8 * strands(name, 50, .07, .008) + .6 * field(name, 70, 14, 14, 1.1)
    return colour((.72, .76, .46), (.070, .070, .055), np.clip(t, -2.5, 2.5))


if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import imaging
    os.makedirs(FOLDER, exist_ok=True)
    for tile in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else NAMES):
        imaging.save_png(path(tile), np.clip(make(tile), 0, 1))
        print('TILE', tile)
