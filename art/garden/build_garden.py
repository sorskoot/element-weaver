"""Builds the garden shelter around the worktable. Run headless:

    blender --background --factory-startup --python art/garden/build_garden.py

Blender space: metres, Z up, the player sits at -Y and looks along +Y. The table comes from art/garden-worktable.blend.
Collections prefixed NEAR ship as geometry, FAR only exists to be painted into the backdrop panorama.
"""
import math
import os

import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.dirname(HERE)
rng = np.random.default_rng(37)

SUN_FROM = Vector((-0.74, 0.26, 0.68)).normalized()
NEAR_RADIUS = 10.0
EYE = Vector((0, -1.35, 1.55))


def srgb(h):
    h = h.lstrip('#')
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


# ---------------------------------------------------------------- scene helpers
def collection(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


class Builder:
    """Accumulates triangles/quads with albedo, bent normal and grain coordinates."""

    def __init__(self):
        self.v, self.f, self.c, self.b, self.g = [], [], [], [], []
        self.n = 0

    def add(self, v, f, col, bent=None, grain=None):
        v = np.asarray(v, float)
        k = len(v)
        self.v.append(v)
        self.f.extend([tuple(int(i) + self.n for i in q) for q in f])
        col = np.asarray(col, float)
        self.c.append(np.broadcast_to(col, (k, 3)))
        self.b.append(np.broadcast_to(np.zeros(3) if bent is None else np.asarray(bent, float), (k, 3)))
        self.g.append(np.zeros((k, 3)) if grain is None else np.asarray(grain, float))
        self.n += k

    def build(self, name, mat, coll, smooth=False):
        me = bpy.data.meshes.new(name)
        me.from_pydata(np.concatenate(self.v).tolist(), [], self.f)
        rgba = np.ones((self.n, 4), np.float32)
        rgba[:, :3] = np.concatenate(self.c)
        a = me.color_attributes.new('Albedo', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', rgba.ravel())
        for key, src in (('bent', self.b), ('grain', self.g)):
            a = me.attributes.new(key, 'FLOAT_VECTOR', 'POINT')
            a.data.foreach_set('vector', np.concatenate(src).astype(np.float32).ravel())
        me.materials.append(mat)
        me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
        me.update()
        o = bpy.data.objects.new(name, me)
        coll.objects.link(o)
        return o


def nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    out = t.nodes.new('ShaderNodeOutputMaterial')

    def n(kind, **kw):
        x = t.nodes.new('ShaderNode' + kind)
        for k, val in kw.items():
            if k.startswith('i_'):
                x.inputs[k[2:].replace('_', ' ')].default_value = val
            else:
                setattr(x, k, val)
        return x
    return m, t, n, out, t.links.new


def leaf_material():
    m, t, n, out, link = nodes('Leaf')
    col = n('Attribute', attribute_name='Albedo')
    bent = n('Attribute', attribute_name='bent')
    geo = n('NewGeometry')
    mix = n('Mix', data_type='VECTOR')
    mix.inputs[0].default_value = 0.68
    link(geo.outputs['Normal'], mix.inputs[4])
    link(bent.outputs['Vector'], mix.inputs[5])
    nrm = n('VectorMath', operation='NORMALIZE')
    link(mix.outputs[1], nrm.inputs[0])
    d, tr = n('BsdfDiffuse'), n('BsdfTranslucent')
    warm = n('Mix', data_type='RGBA', blend_type='MULTIPLY')
    warm.inputs[0].default_value = 1
    warm.inputs[7].default_value = (1.25, 1.15, 0.45, 1)
    link(col.outputs['Color'], warm.inputs[6])
    link(col.outputs['Color'], d.inputs['Color'])
    link(warm.outputs[2], tr.inputs['Color'])
    link(nrm.outputs[0], d.inputs['Normal'])
    s = n('MixShader')
    s.inputs[0].default_value = 0.42
    link(d.outputs[0], s.inputs[1])
    link(tr.outputs[0], s.inputs[2])
    link(s.outputs[0], out.inputs[0])
    return m


def solid_material(name, kind):
    """Albedo attribute modulated by a procedural surface: wood, stone, clay, enamel, ground or bark."""
    m, t, n, out, link = nodes(name)
    col = n('Attribute', attribute_name='Albedo')
    grain = n('Attribute', attribute_name='grain')
    pos = n('NewGeometry')
    b = n('BsdfPrincipled', i_Roughness=0.85)
    b.inputs['Specular IOR Level'].default_value = 0.15

    def tex(scale, src, detail=5, rough=0.6, dist=0.0):
        mp = n('VectorMath', operation='MULTIPLY')
        mp.inputs[1].default_value = scale
        link(src, mp.inputs[0])
        x = n('TexNoise', i_Scale=1.0, i_Detail=detail, i_Roughness=rough, i_Distortion=dist)
        link(mp.outputs[0], x.inputs['Vector'])
        return x.outputs[0]

    def ramp(src, a, b_, lo, hi):
        r = n('MapRange', i_From_Min=a, i_From_Max=b_, i_To_Min=lo, i_To_Max=hi)
        link(src, r.inputs[0])
        return r.outputs[0]

    def mul(x, y):
        q = n('Math', operation='MULTIPLY')
        link(x, q.inputs[0])
        link(y, q.inputs[1])
        return q.outputs[0]

    P, G = pos.outputs['Position'], grain.outputs['Vector']
    if kind == 'wood':
        streak = ramp(tex((1.6, 34, 34), G, 7, 0.62, 0.35), 0.3, 0.7, 0.62, 1.28)
        fine = ramp(tex((7, 190, 190), G, 3), 0.3, 0.7, 0.84, 1.12)
        blot = ramp(tex((1.2, 4, 4), G, 3), 0.3, 0.7, 0.82, 1.16)
        f = mul(mul(streak, fine), blot)
        bump = 0.25
    elif kind == 'stone':
        f = mul(ramp(tex((5, 5, 5), P, 8, 0.65), 0.3, 0.7, 0.62, 1.3), ramp(tex((38, 38, 38), P, 4), 0.3, 0.7, 0.86, 1.12))
        bump = 0.6
    elif kind == 'bark':
        f = ramp(tex((16, 16, 2.0), P, 6, 0.7, 0.6), 0.32, 0.68, 0.4, 1.4)
        bump = 0.9
    elif kind == 'ground':
        f = mul(ramp(tex((2.2, 2.2, 2.2), P, 6, 0.65), 0.3, 0.7, 0.72, 1.25), ramp(tex((34, 34, 34), P, 5, 0.75), 0.3, 0.7, 0.55, 1.4))
        bump = 0.8
    elif kind == 'clay':
        f = mul(ramp(tex((9, 9, 9), P, 6), 0.3, 0.7, 0.8, 1.16), ramp(tex((3, 3, 60), P, 3), 0.3, 0.7, 0.92, 1.07))
        bump = 0.25
    else:
        f = ramp(tex((14, 14, 14), P, 7, 0.7), 0.3, 0.7, 0.78, 1.16)
        b.inputs['Roughness'].default_value = 0.45
        b.inputs['Specular IOR Level'].default_value = 0.4
        bump = 0.1
    vm = n('VectorMath', operation='SCALE')
    link(col.outputs['Color'], vm.inputs[0])
    link(f, vm.inputs['Scale'])
    link(vm.outputs[0], b.inputs['Base Color'])
    bp = n('Bump', i_Strength=bump, i_Distance=0.01)
    link(f, bp.inputs['Height'])
    link(bp.outputs[0], b.inputs['Normal'])
    link(b.outputs[0], out.inputs[0])
    return m


# ---------------------------------------------------------------- terrain
PATH_Y = np.array([1.5, 2.6, 4.0, 5.6, 7.5, 9.5, 12, 15, 19, 24, 32])
PATH_X = np.array([.85, 1.02, 1.22, 1.12, 0.78, 0.55, 0.75, 1.5, 2.6, 3.2, 3.0])


def path_x(y):
    y = np.asarray(y, float)
    k = np.array([-0.5, 0, 0.5])
    return sum(np.interp(y + d, PATH_Y, PATH_X) for d in k) / 3


def height(x, y):
    d = abs(x - float(path_x(y))) if y > 1 else 9
    side = min(1, max(0, (d - 0.75) / 2.5))
    r = math.hypot(x, y)
    far = min(1, max(0, (r - 3) / 9))
    n = noise.noise(Vector((x * 0.35, y * 0.35, 1.3)))
    rise = max(0, r - 15) * 0.075 * min(1, max(0, (d - 3) / 9))
    return rise - 0.14 + side * (0.14 + 0.32 * far + 0.22 * n * far) + 0.03 * noise.noise(Vector((x * 1.7, y * 1.7, 0)))


# ---------------------------------------------------------------- foliage
GREENS = [srgb(c) for c in ('#5f8f35', '#7aa83c', '#4c7d35', '#93b548', '#3f6f3a')]
DEEP = [srgb(c) for c in ('#3f7040', '#4f7f3f', '#5f8d43', '#356243')]
LIME = [srgb(c) for c in ('#9cbc4c', '#b4c85a', '#83a944')]


def unit(v):
    return v / (np.linalg.norm(v) + 1e-9)


def leaf(B, base, direction, face, length, width, col, bent, fold=0.18, droop=0.12, detailed=False, rounded=False):
    d = unit(np.asarray(direction, float))
    s = np.cross(d, face)
    if np.linalg.norm(s) < 1e-3:
        s = np.cross(d, [1, 0.2, 0])
    s = unit(s)
    up = np.cross(s, d)
    base = np.asarray(base, float)
    tip = base + d * length - up * droop * length
    dark, light = col * 0.72, col * 1.16
    if detailed:
        a = base + d * length * 0.30
        c = base + d * length * 0.62 - up * droop * length * 0.4
        v = [base + up * 0, a - s * width * 0.52 + up * fold * width, a, a + s * width * 0.52 + up * fold * width,
             c - s * width * 0.36 + up * fold * width * .7, c, c + s * width * 0.36 + up * fold * width * .7, tip]
        f = [(0, 2, 1), (0, 3, 2), (1, 2, 5, 4), (2, 3, 6, 5), (4, 5, 7), (5, 6, 7)]
        cols = [dark, col, dark, col, light, col * .85, light, light]
    elif rounded:
        a, c = base + d * length * 0.28, base + d * length * 0.68 - up * droop * length * 0.4
        h, k = s * width * 0.46, s * width * 0.42
        lift = up * fold * width
        v = [base, a + h + lift, c + k + lift, tip, c - k + lift, a - h + lift]
        f = [(0, 1, 5), (1, 2, 4, 5), (2, 3, 4)]
        cols = [dark, col, light, light, light * .95, col * .92]
    else:
        m = base + d * length * 0.45
        v = [base, m - s * width * 0.5 + up * fold * width, tip, m + s * width * 0.5 + up * fold * width]
        f = [(0, 3, 2), (0, 2, 1)]
        cols = [dark, col, light, col]
    B.add(v, f, cols, bent)


def shrub(B, center, radii, count, size, palette, core=True, aspect=0.55, lower=-0.15, rounded=False):
    c, r = np.asarray(center, float), np.asarray(radii, float)
    seed = rng.uniform(0, 100)
    if core:
        # A dark heart stops the garden behind from sparkling through the leaves.
        me = bpy.data.meshes.new('tmp')
        import bmesh
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2 if count > 300 else 1, radius=1)
        v = np.array([x.co[:] for x in bm.verts])
        f = [tuple(q.index for q in p.verts) for p in bm.faces]
        bm.free()
        bpy.data.meshes.remove(me)
        k = np.array([1 + 0.32 * noise.noise(Vector(q * 2.3) + Vector((seed, 0, 0))) for q in v])[:, None]
        B.add(c + v * r * k * 0.8, f, palette[0] * 0.5, v)
    tone = palette[rng.integers(len(palette))]
    for _ in range(count):
        d = unit(rng.normal(size=3))
        d[2] = abs(d[2]) if d[2] < lower else d[2]
        lump = 1 + 0.32 * noise.noise(Vector(d * 2.3) + Vector((seed, 0, 0)))
        depth = rng.uniform(0.78, 1.04)
        p = c + d * r * lump * depth
        out = unit(d / r)
        grow = unit(out * 0.75 + rng.normal(size=3) * 0.55 + np.array([0, 0, 0.25]))
        col = (tone * 0.55 + palette[rng.integers(len(palette))] * 0.45) * rng.uniform(0.82, 1.15)
        col = col * (0.62 + 0.38 * np.clip((depth - 0.78) / 0.2, 0, 1)) * (0.8 + 0.28 * max(0, d[2]))
        leaf(B, p, grow, out + rng.normal(size=3) * 0.35, size * rng.uniform(0.7, 1.3), size * aspect * rng.uniform(.8, 1.2), col, out, rounded=rounded)


def fern(B, center, fronds, length, palette=GREENS, pairs=15, lean=None):
    c = np.asarray(center, float)
    a0 = rng.uniform(0, 6.28)
    for i in range(fronds):
        a = a0 + i * 2.399 + rng.normal() * 0.15
        L = length * rng.uniform(0.75, 1.1)
        out = np.array([math.cos(a), math.sin(a), 0])
        if lean is not None:
            out = unit(out + np.asarray(lean) * 0.5)
        rise = rng.uniform(0.75, 1.25)
        col = palette[rng.integers(len(palette))] * rng.uniform(0.85, 1.2)
        side = unit(np.cross(out, [0, 0, 1]))
        pts = []
        for k in range(pairs + 1):
            u = k / pairs
            pts.append(c + out * L * (0.15 * u + 0.72 * u ** 1.5) + np.array([0, 0, 1]) * L * rise * (0.95 * u - 0.72 * u ** 2.4))
        pts = np.array(pts)
        for k in range(1, pairs + 1):
            u = k / pairs
            t = unit(pts[k] - pts[k - 1])
            nrm = unit(np.cross(side, t))
            if nrm[2] < 0:
                nrm = -nrm
            w = L * 0.27 * (math.sin(math.pi * min(1, 0.16 + u * 0.86)) ** 0.8) + 0.008
            shade = col * (0.7 + 0.45 * u)
            for sgn in (-1, 1):
                leaf(B, pts[k], side * sgn * 0.92 + t * 0.5, nrm, w, L / pairs * 1.12, shade * rng.uniform(.92, 1.08), nrm * 0.8 + out * 0.2, 0.1, 0.22)
        for k in range(0, pairs, 3):
            j = min(pairs, k + 3)
            w = 0.006
            B.add([pts[k] - side * w, pts[k] + side * w, pts[j] + side * w * .6, pts[j] - side * w * .6], [(0, 1, 2, 3)], col * .6, [0, 0, 1])


def spire(B, base, h, petals, width, stem=GREENS[2], start=0.35, n=46):
    base = np.asarray(base, float)
    lean = np.array([rng.normal() * 0.07, rng.normal() * 0.07, 1])
    w = 0.004
    top = base + lean * h
    B.add([base - [w, 0, 0], base + [w, 0, 0], top], [(0, 1, 2)], stem, [0, -0.5, 0.5])
    for i in range(n):
        u = start + (1 - start) * i / n
        a = i * 2.399
        out = np.array([math.cos(a), math.sin(a), 0.35])
        s = width * (1.15 - (u - start) / (1 - start) * 0.85)
        leaf(B, base + lean * h * u, out, [0, 0, 1], s, s * 0.8, petals[rng.integers(len(petals))] * (0.75 + .5 * u), out, .25, .1)


def grass(B, x, y, n, h, palette=LIME):
    for _ in range(n):
        px, py = x + rng.normal() * 0.09, y + rng.normal() * 0.09
        z = height(px, py) - 0.02
        a = rng.uniform(0, 6.28)
        L = h * rng.uniform(0.55, 1.2)
        d = np.array([math.cos(a), math.sin(a), 0]) * rng.uniform(0.1, 0.6)
        s = np.array([-math.sin(a), math.cos(a), 0]) * 0.007
        p = np.array([px, py, z])
        m = p + d * L * 0.35 + [0, 0, L * 0.6]
        t = p + d * L + [0, 0, L]
        c = palette[rng.integers(len(palette))] * rng.uniform(0.75, 1.05)
        B.add([p - s, p + s, m + s * .8, m - s * .8, t], [(0, 1, 2, 3), (3, 2, 4)], [c * .5, c * .5, c, c, c * 1.2], [0, 0, 1])


def daisy(B, x, y, h, size=0.03):
    z = height(x, y)
    p = np.array([x, y, z])
    t = p + [rng.normal() * .04, rng.normal() * .04, h]
    w = np.array([0.003, 0, 0])
    B.add([p - w, p + w, t], [(0, 1, 2)], GREENS[1], [0, 0, 1])
    f = unit(np.array([rng.normal() * .3, -0.8, 0.7]))
    s = unit(np.cross(f, [0, 0, 1]))
    q = np.cross(s, f)
    for i in range(7):
        a = i * 6.283 / 7
        leaf(B, t, s * math.cos(a) + q * math.sin(a), f, size, size * .6, srgb('#f3eee0'), f, .05, .05)
    B.add([t + f * .004 + (s * math.cos(a) + q * math.sin(a)) * size * .3 for a in np.arange(5) * 1.2566], [(0, 1, 2, 3, 4)], srgb('#e2b53c'), f)


def vine(B, stem_pts, spacing, size, outward, palette=GREENS):
    pts = np.asarray(stem_pts, float)
    for a, b in zip(pts[:-1], pts[1:]):
        t = unit(b - a)
        s = unit(np.cross(t, outward)) * 0.006
        B.add([a - s, a + s, b + s, b - s], [(0, 1, 2, 3)], srgb('#5d5230'), outward)
        for _ in range(max(1, int(np.linalg.norm(b - a) / spacing))):
            p = a + (b - a) * rng.random()
            o = unit(np.asarray(outward, float) + rng.normal(size=3) * 0.55)
            d = unit(np.array([0, 0, -1.0]) + o * 0.45 + rng.normal(size=3) * 0.45)
            q = p + o * rng.uniform(0.01, 0.06)
            sz = size * rng.uniform(0.55, 1.25)
            leaf(B, q, d, o, sz, sz * .92, palette[rng.integers(len(palette))] * rng.uniform(.85, 1.2), o, .16, .15, True)


# ---------------------------------------------------------------- solids
def board(B, a, b, w, t, col, up=(0, 0, 1), bevel=0.008):
    """A chamfered plank from a to b, `w` wide and `t` thick, with grain running along it."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = b - a
    L = np.linalg.norm(d)
    d /= L
    s = unit(np.cross(d, up))
    u = np.cross(s, d)
    e = bevel
    prof = [(-w / 2 + e, -t / 2), (w / 2 - e, -t / 2), (w / 2, -t / 2 + e), (w / 2, t / 2 - e), (w / 2 - e, t / 2), (-w / 2 + e, t / 2), (-w / 2, t / 2 - e), (-w / 2, -t / 2 + e)]
    off = rng.uniform(0, 50, 3)
    v, g = [], []
    for k, (along, inset) in enumerate(((0, e), (e, 0), (L - e, 0), (L, e))):
        for (x, y) in prof:
            x2 = x - math.copysign(min(inset, abs(x)), x)
            y2 = y - math.copysign(min(inset, abs(y)), y)
            v.append(a + d * along + s * x2 + u * y2)
            g.append(off + [along, x2, y2])
    f = [tuple(range(7, -1, -1)), tuple(range(24, 32))]
    for k in range(3):
        for i in range(8):
            j = (i + 1) % 8
            f.append((k * 8 + i, k * 8 + j, k * 8 + 8 + j, k * 8 + 8 + i))
    f = [q[::-1] for q in f]
    B.add(v, f, np.asarray(col) * rng.uniform(0.86, 1.12), grain=g)


def lathe(B, prof, origin, col, seg=32):
    o = np.asarray(origin, float)
    v = [o + [r * math.cos(6.28318 * i / seg), r * math.sin(6.28318 * i / seg), z] for r, z in prof for i in range(seg)]
    f = [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i) for k in range(len(prof) - 1) for i in range(seg)]
    B.add(v, f, col)


def tube(B, pts, radii, col, seg=10, cap=True):
    pts = np.asarray(pts, float)
    n = len(pts)
    radii = np.broadcast_to(radii, n)
    v, ref = [], None
    for i in range(n):
        t = unit(pts[min(n - 1, i + 1)] - pts[max(0, i - 1)])
        s = unit(np.cross(t, [0.13, 0.31, 0.94]) if ref is None else ref - t * np.dot(ref, t))
        ref = s
        q = np.cross(t, s)
        v += [pts[i] + radii[i] * (s * math.cos(6.28318 * k / seg) + q * math.sin(6.28318 * k / seg)) for k in range(seg)]
    f = [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for i in range(n - 1) for k in range(seg)]
    if cap:
        f += [tuple(range(seg - 1, -1, -1)), tuple(range((n - 1) * seg, n * seg))]
    B.add(v, f, col)


def rock(B, center, radii, col, sub=2, moss=0.0):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    v = np.array([x.co[:] for x in bm.verts])
    f = [tuple(q.index for q in p.verts) for p in bm.faces]
    bm.free()
    s = rng.uniform(0, 100)
    k = np.array([1 + .42 * noise.noise(Vector(p * 1.1) + Vector((s, 0, 0))) + .12 * noise.noise(Vector(p * 3) + Vector((0, s, 0))) for p in v])
    v = v * k[:, None]
    v = np.sign(v) * np.abs(v) ** 0.86
    top = np.clip((v[:, 2] - 0.25) * 2 + np.array([noise.noise(Vector(p * 2.2) + Vector((s, s, 0))) for p in v]), 0, 1) * moss
    cols = np.asarray(col) * (1 - top[:, None]) + srgb('#7b9440') * top[:, None]
    B.add(np.asarray(center) + v * np.asarray(radii), f, cols)


def clip(poly, p, q):
    """Keeps the part of a polygon nearer to p than q."""
    m, d = (p + q) / 2, q - p
    out = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        da, db = np.dot(a - m, d), np.dot(b - m, d)
        if da <= 0:
            out.append(a)
        if da * db < 0:
            out.append(a + (b - a) * da / (da - db))
    return out


def paving(B, y0, y1, spacing, col):
    pts = []
    y = y0
    row = 0
    while y < y1:
        half = 0.52
        k = 3 if row % 2 else 2
        for i in range(k):
            x = float(path_x(y)) + (i - (k - 1) / 2) * 2 * half / k * 1.12
            pts.append(np.array([x, y]) + rng.normal(size=2) * spacing * 0.11)
        y += spacing * rng.uniform(.85, 1.05)
        row += 1
    for i, p in enumerate(pts):
        cx = float(path_x(p[1]))
        poly = [np.array(q) for q in ((p[0] - .45, p[1] - .4), (p[0] + .45, p[1] - .4), (p[0] + .45, p[1] + .4), (p[0] - .45, p[1] + .4))]
        for j, q in enumerate(pts):
            if j != i and np.linalg.norm(p - q) < 1.2:
                poly = clip(poly, p, q)
        poly = [np.array([np.clip(q[0], cx - .66, cx + .66), q[1]]) for q in poly]
        cen = np.mean(poly, axis=0)
        if len(poly) < 3:
            continue
        ring = []
        for k in range(len(poly)):
            a, b = poly[k], poly[(k + 1) % len(poly)]
            if np.linalg.norm(a - b) > 0.06:
                ring += [a * .8 + b * .2, a * .2 + b * .8]
        ring = np.array([cen + (q - cen) * max(0, 1 - 0.035 / (np.linalg.norm(q - cen) + 1e-6)) for q in ring])
        z = height(*cen) + rng.uniform(0.035, 0.06)
        tilt = rng.normal(size=2) * 0.02
        n = len(ring)

        def lift(r, dz):
            return [[q[0], q[1], z + dz + np.dot(q - cen, tilt)] for q in r]
        v = lift(ring, -.09) + lift(ring, -.012) + lift(cen + (ring - cen) * .93, 0)
        f = [(a * n + k, a * n + (k + 1) % n, (a + 1) * n + (k + 1) % n, (a + 1) * n + k) for a in range(2) for k in range(n)]
        f.append(tuple(range(2 * n, 3 * n)))
        B.add(v, f, np.asarray(col) * rng.uniform(.82, 1.14) * (1 + rng.normal(size=3) * .03))


# ================================================================ build
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'Element Weaver | Garden'
LEAF = leaf_material()
WOOD, STONE, CLAY, ENAMEL, GROUND, BARK = (solid_material(n, k) for n, k in (('Shelter timber', 'wood'), ('Stone', 'stone'), ('Terracotta', 'clay'), ('Enamel', 'enamel'), ('Ground', 'ground'), ('Bark', 'bark')))
SOLID, FOL, FAR = collection('NEAR solids'), collection('NEAR foliage'), collection('FAR backdrop')

# ---- shelter: open to the garden, clear above and around the player
timber, deckc, dark = srgb('#8c6446'), srgb('#8f7257'), srgb('#745238')
B = Builder()
posts = [(-1.62, 1.72), (1.78, 1.55), (-2.55, -2.3), (2.55, -2.3), (-2.62, 1.72), (2.75, 1.55)]
for i, (x, y) in enumerate(posts):
    w = 0.21 if i < 2 else 0.17
    board(B, (x, y, -.2), (x, y, 2.62), w, w, timber, up=(0, 1, 0), bevel=.014)
    if i < 2:
        board(B, (x, y, -.02), (x, y, .13), w + .06, w + .06, dark, up=(0, 1, 0), bevel=.012)
board(B, (-2.95, 1.72, 2.7), (0.1, 1.64, 2.7), .17, .2, timber, bevel=.012)
board(B, (0.1, 1.64, 2.7), (3.1, 1.55, 2.7), .17, .2, timber, bevel=.012)
board(B, (-2.95, -2.3, 2.7), (2.95, -2.3, 2.7), .17, .2, timber, bevel=.012)
for (x, y), s in (((-1.62, 1.72), 1), ((1.78, 1.55), -1)):
    board(B, (x + s * .07, y, 2.15), (x + s * .5, y, 2.62), .09, .1, timber, up=(0, 1, 0))
for x in np.linspace(-2.7, 2.7, 8):
    board(B, (x, -2.75, 2.86), (x, 2.12, 2.86), .1, .13, dark, bevel=.008)
for i, y in enumerate(np.arange(-2.7, 2.2, .3)):
    board(B, (-3.05, y, 2.955), (3.05, y, 2.955), .296, .03, deckc * .8, bevel=.004)
for i, x in enumerate(np.arange(-2.95, 3.0, .168)):
    board(B, (x, -2.75, -.02), (x, 1.98 + rng.uniform(-.015, .015), -.02), .16, .035, deckc, bevel=.005)
board(B, (-3.05, 1.99, -.11), (3.05, 1.99, -.11), .13, .035, dark, up=(0, 1, 0))
# Nothing but shade shows through the gaps between the boards.
B.add([(-3, -2.7, -.06), (3, -2.7, -.06), (3, 1.95, -.06), (-3, 1.95, -.06)], [(0, 1, 2, 3)], srgb('#2a1d14'))
# low rail behind the player
for z in (.45, .85):
    board(B, (-2.55, -2.3, z), (2.55, -2.3, z), .05, .1, timber)
# side bench
bx0, bx1, bz = -2.42, -1.74, .60
for i, x in enumerate(np.linspace(bx0 + .085, bx1 - .085, 4)):
    board(B, (x, -1.0, bz), (x, 1.56, bz), .165, .045, srgb('#a87a4c'), bevel=.007)
for y in (-.85, .3, 1.42):
    for x in (bx0 + .08, bx1 - .08):
        board(B, (x, y, 0), (x, y, bz - .02), .075, .075, timber, up=(0, 1, 0))
    board(B, (bx0 + .04, y, bz - .06), (bx1 - .04, y, bz - .06), .06, .08, timber)
board(B, (bx1 - .05, -.95, bz - .07), (bx1 - .05, 1.5, bz - .07), .035, .1, timber)
B.build('Shelter', WOOD, SOLID)

top = bz + .023
# ---- terracotta pot
pot = np.array([-1.98, .72, top])
B = Builder()
lathe(B, [(0, 0), (.105, 0), (.112, .012), (.158, .2), (.176, .2), (.183, .212), (.184, .25), (.176, .262), (.160, .262), (.152, .235), (0, .232)], pot, srgb('#b8643c'), 36)
pot2 = np.array([2.32, .72, 0])
lathe(B, [(r * 1.45, z * 1.35) for r, z in ((0, 0), (.105, 0), (.112, .012), (.158, .2), (.176, .2), (.183, .212), (.184, .25), (.176, .262), (.160, .262), (.152, .235), (0, .232))], pot2, srgb('#a8623f'), 32)
B.build('Pot', CLAY, SOLID, True)
B = Builder()
lathe(B, [(.222, .318), (.1, .33), (0, .335)], pot2, srgb('#3b2a1e'), 16)
lathe(B, [(.153, .236), (.08, .246), (0, .25)], pot, srgb('#3b2a1e'), 16)
B.build('Soil', GROUND, SOLID, True)

# ---- watering can
can = np.array([-1.95, 1.3, top])
teal, gold = srgb('#2f6f6b'), srgb('#b59355')
B = Builder()
lathe(B, [(0, 0), (.118, 0), (.126, .008), (.126, .02), (.120, .028), (.110, .2), (.116, .206), (.116, .22), (.108, .226), (.088, .252), (.05, .268), (.0, .272)], can, teal, 32)
sd = unit(np.array([.86, -.5, 0]))
tube(B, [can + sd * .1 + [0, 0, .05], can + sd * .17 + [0, 0, .09], can + sd * .235 + [0, 0, .17], can + sd * .29 + [0, 0, .25]], [.03, .024, .018, .016], teal, 12)
rose = can + sd * .285 + [0, 0, .243]
rd = unit(sd * .8 + np.array([0, 0, .62]))
tube(B, [rose, rose + rd * .03, rose + rd * .055, rose + rd * .062], [.018, .044, .05, .046], teal, 20)
tube(B, [can - sd * .108 + [0, 0, .04], can - sd * .16 + [0, 0, .06], can - sd * .19 + [0, 0, .12], can - sd * .165 + [0, 0, .185], can - sd * .108 + [0, 0, .2]], .0105, teal, 8)
arc = [can + sd * .088 * math.cos(a) + np.array([0, 0, .235 + .155 * math.sin(a)]) for a in np.linspace(0, math.pi, 13)]
tube(B, arc, .012, teal, 8)
# stencilled sprig, facing the player
face = unit(np.array([.55, -.83, 0]))
side = np.cross([0, 0, 1], face)


def on_can(u, z):
    a = u / .114
    n = face * math.cos(a) + side * math.sin(a)
    return can + n * (.1205 - z * .0465) + np.array([0, 0, z]), n


for cu in (0, .078, -.078):
    k = 1 if cu == 0 else .7
    for du, dz, ln, tx, tz in [(0, 0, .05, 0, 1)] + [(s * .004, .012 + .02 * j, .034 - .005 * j, s * .8, .75) for j in range(3) for s in (-1, 1)]:
        p, n = on_can(cu + du * k, .075 + dz * k)
        tang = np.cross([0, 0, 1], n)
        leaf(B, p + n * .002, tang * tx + np.array([0, 0, tz]), n, ln * k, .014 * k, gold, n, 0, 0)
B.build('Watering can', ENAMEL, SOLID, True)

# ---- path, stones and wall
B = Builder()
paving(B, 2.3, 11.5, .42, srgb('#a89f8c'))
B.build('Paving', STONE, SOLID)
grey, warmgrey = srgb('#86817a'), srgb('#9a9080')
B = Builder()
near_rocks = [(2.35, 5.2, .52, .36), (2.95, 4.9, .27, .18), (.18, 3.5, .30, .24), (-.1, 3.9, .2, .15), (1.95, 3.35, .2, .13), (.0, 6.7, .3, .2), (-3.1, 3.2, .42, .28), (4.4, 2.6, .4, .3), (3.6, 7.4, .5, .3), (-4.4, -1.5, .5, .35), (4.3, -2.2, .4, .3)]
for x, y, r, h in near_rocks:
    rock(B, (x, y, height(x, y) + h * .35), (r, r * .8, h), warmgrey if rng.random() > .5 else grey, 3 if r > .28 else 2, .85)
B.build('Rocks', STONE, SOLID, True)
B = Builder()
for lvl in range(4):
    for i in range(8 - lvl):
        x = 1.95 + (i + lvl * .5) * .33 + rng.normal() * .02
        y = 8.6 + .16 * (x - 1.9) + rng.normal() * .03
        rock(B, (x, y, height(1.9, 8.6) + .1 + lvl * .2), (.19, .17, .125), warmgrey * rng.uniform(.8, 1.15), 2, .5 if lvl > 2 else .15)
B.build('Dry stone wall', STONE, SOLID, True)

# ---- near ground on a grid that is log-polar around the player, so its texels are spent where they are seen
B = Builder()
AN, RN = 144, 30
angs = np.linspace(0, 1, AN + 1)


def ground_angle(u):
    """0..1 to a full turn, with 68% of the range spent on the 150 degrees ahead."""
    w = math.radians(75)
    if u < .16:
        return -math.pi + u / .16 * (math.pi - w)
    if u > .84:
        return w + (u - .84) / .16 * (math.pi - w)
    return -w + (u - .16) / .68 * 2 * w


gv, guv = [], []
for j in range(RN + 1):
    v_ = j / RN
    r = 1.2 * (11.6 / 1.2) ** v_
    for u in angs:
        a = ground_angle(u)
        x, y = r * math.sin(a), r * math.cos(a) + .3
        gv.append((x, y, height(x, y) - (.25 if -2.7 < y < 1.9 and abs(x) < 2.95 else 0)))
        guv.append((u, v_))
gf = [(j * (AN + 1) + i, j * (AN + 1) + i + 1, (j + 1) * (AN + 1) + i + 1, (j + 1) * (AN + 1) + i) for j in range(RN) for i in range(AN)]


def ground_colour(x, y):
    d = abs(x - float(path_x(y))) if y > 1.5 else 9
    n = .5 + .5 * noise.noise(Vector((x * .8, y * .8, 4)))
    g = srgb('#7f9a3e') * (1 - n) + srgb('#a5ae52') * n
    e = srgb('#8a7448')
    k = np.clip(1 - (d - .5) / .5, 0, 1)
    return g * (1 - k) + e * k


B.add(gv, gf, [ground_colour(p[0], p[1]) for p in gv])
go = B.build('Near ground', GROUND, SOLID, True)
uv = go.data.uv_layers.new(name='UVMap')
idx = np.zeros(len(go.data.loops), int)
go.data.loops.foreach_get('vertex_index', idx)
uv.data.foreach_set('uv', np.array(guv, np.float32)[idx].ravel())

# ---- near foliage. Front of house is dense, behind the player it thins out.
B = Builder()
fern_spots = [(-1.0, 2.45, .72, 13), (-.45, 2.75, .6, 11), (-1.35, 3.0, .7, 11), (2.15, 2.55, .74, 13), (2.75, 3.0, .7, 11), (2.6, 2.15, .6, 10), (1.75, 4.55, .5, 9), (-.15, 4.6, .5, 9),
              (-2.6, 2.7, .7, 11), (3.6, 2.2, .7, 11), (3.4, .6, .65, 10), (-3.5, .8, .65, 10), (3.3, 4.2, .6, 9), (-3.4, -1.6, .6, 9), (3.5, -1.4, .6, 9), (.35, 2.35, .36, 9), (-2.0, 4.2, .6, 9), (2.5, 6.6, .5, 8), (0.1, 8.0, .45, 8)]
for x, y, L, n in fern_spots:
    fern(B, (x, y, height(x, y)), n, L, GREENS if rng.random() > .35 else LIME)
fern(B, pot2 + [0, 0, .3], 13, .5, GREENS)
B.build('Ferns', LEAF, FOL)
B = Builder()
shrubs = [(-.75, 3.7, .62, .52, DEEP), (-1.7, 3.5, .7, .7, GREENS), (-.2, 3.05, .34, .28, GREENS), (-2.7, 3.7, .8, .95, GREENS), (-1.1, 5.0, .75, .62, LIME), (-2.3, 5.4, .9, .95, DEEP), (-.45, 6.0, .5, .4, GREENS),
          (-3.7, 5.2, 1.0, 1.3, LIME), (-1.4, 7.0, .8, .65, GREENS), (-3.0, 7.6, 1.1, 1.1, LIME), (-.6, 8.4, .6, .45, LIME), (2.9, 3.8, .55, .5, GREENS), (3.6, 3.3, .75, .85, DEEP), (3.4, 5.6, .7, .55, GREENS), (4.5, 4.6, .95, 1.05, GREENS),
          (2.2, 7.4, .5, .4, LIME), (4.6, 6.9, .95, .85, DEEP), (3.2, 9.3, .9, .85, GREENS), (5.6, 8.4, 1.1, 1.15, LIME), (-4.0, 2.0, .85, 1.0, DEEP), (4.5, 1.2, .85, .95, GREENS), (-4.3, -.3, .8, .8, GREENS), (4.6, -1.2, .8, .75, DEEP),
          (-3.9, -3.4, .9, .8, GREENS), (-1.5, -4.2, .85, .65, DEEP), (1.2, -4.4, .9, .7, GREENS), (3.8, -3.8, .95, .85, LIME), (2.45, 2.95, .4, .34, GREENS), (-1.75, 2.35, .42, .42, DEEP), (3.1, 1.5, .4, .5, GREENS)]
for x, y, r, h, pal in shrubs:
    dist = math.hypot(x, y + 1.3)
    ahead = y > 1.5
    size = .055 + .0085 * dist
    n = int((1250 if ahead else 900) * (r * h) ** .5 / (size / .1) ** 1.1)
    shrub(B, (x, y, height(x, y) + h * .42), (r, r * .85, h * .72), n, size * 1.2, pal, aspect=.68, rounded=ahead and dist < 7.5)
B.build('Shrubs', LEAF, FOL)
B = Builder()
blue = [srgb(c) for c in ('#6478c8', '#7d8edb', '#5566b4')]
for x, y in ((.05, 3.35), (.22, 3.25), (-.15, 3.45), (.4, 3.4), (.12, 3.6), (-.35, 3.3)):
    spire(B, (x, y, height(x, y)), rng.uniform(.68, .92), blue, .058, n=60)
for x, y in ((3.0, 6.3), (3.2, 6.2), (2.85, 6.5), (3.4, 6.6)):
    spire(B, (x, y, height(x, y)), rng.uniform(.8, 1.0), [srgb('#8d86b8'), srgb('#a59cc6')], .055)
for _ in range(16):
    x, y = [(rng.uniform(2.3, 3.5), rng.uniform(5.5, 8)), (rng.uniform(-1.7, -.9), rng.uniform(2.6, 3.0)), (rng.uniform(1.95, 2.3), rng.uniform(1.95, 2.3))][rng.integers(3)]
    daisy(B, x, y, rng.uniform(.45, .8), .035)
for _ in range(330):
    y = rng.uniform(2.1, 9.6)
    s = 1 if rng.random() > .5 else -1
    x = float(path_x(y)) + s * (.62 + abs(rng.normal()) * .7)
    grass(B, x, y, 5, .13 + .012 * y)
for _ in range(60):
    a = rng.uniform(1.9, 4.4)
    r = rng.uniform(3.4, 7)
    grass(B, r * math.sin(a), r * math.cos(a), 5, .2)
B.build('Flowers and grass', LEAF, FOL)
B = Builder()
# ivy on the two garden posts and along the beam
for (px, py), flip in (((-1.62, 1.72), 1), ((1.78, 1.55), -1)):
    for (ox, oy, out) in ((flip * .11, -.02, (flip, -.3, 0)), (0, -.11, (0, -1, .1)), (flip * .06, -.11, (flip * .4, -1, 0))):
        z0 = {1: .95, -1: 1.05}[flip] + rng.uniform(-.1, .45)
        zs = np.arange(2.62, z0, -.14)
        pts = [(px + ox + .035 * math.sin(z * 5 + ox * 40) * (oy < -.05), py + oy + .035 * math.sin(z * 4) * (oy > -.05), z) for z in zs]
        vine(B, pts, .028, .088, out)
    for k in range(5):
        x = px + flip * (.16 + k * .15)
        L = [.75, .5, .3, .38, .2][k] * rng.uniform(.8, 1.15)
        pts = [(x + .02 * math.sin(q * 9 + k), py - .1 - .02 * math.sin(q * 7), 2.62 - q) for q in np.arange(0, L + .1, .1)]
        vine(B, pts, .03, .085, (0, -1, 0), LIME if k % 2 else GREENS)
vine(B, [(x, 1.58 - .01 * x, 2.68 + .04 * math.sin(x * 6)) for x in np.arange(-2.6, 2.8, .2)], .045, .085, (0, -1, .1))
vine(B, [(x, 1.56 - .01 * x, 2.57 + .03 * math.sin(x * 5)) for x in np.arange(-2.6, 2.8, .2)], .07, .08, (0, -1, -.1), LIME)
B.build('Ivy', LEAF, FOL)
B = Builder()
herb = [srgb(c) for c in ('#7fae55', '#9cc062', '#6a9c55')]
for _ in range(40):
    a, r = rng.uniform(0, 6.28), rng.uniform(0, .12)
    b0 = pot + [r * math.cos(a), r * math.sin(a), .24]
    lean = np.array([math.cos(a) * r * 1.7, math.sin(a) * r * 1.7, 1])
    h = rng.uniform(.14, .30) * (1.15 - r * 2)
    for k in range(9):
        u = (k + 1) / 9
        for s in (0, math.pi):
            q = a + k * 1.57 + s
            o = np.array([math.cos(q), math.sin(q), .5])
            leaf(B, b0 + lean * h * u, o, [0, 0, 1], .046 * (1.15 - .4 * u), .034, herb[rng.integers(3)] * (.7 + .45 * u), unit(o + lean * .4), .12, .15)
lav = [srgb(c) for c in ('#b9a0f0', '#c9b4f7', '#a088e0')]
for _ in range(20):
    a, r = rng.uniform(-1.6, 1.9), rng.uniform(.02, .12)
    spire(B, pot + [r * math.cos(a), r * math.sin(a), .24], rng.uniform(.32, .46), lav, .021, start=.6, n=30)
B.build('Herbs', LEAF, FOL)

# ================================================================ far garden (panorama only)
def far_ok(x, y, clear):
    if math.hypot(x, y) < NEAR_RADIUS:
        return False
    return y < 1 or abs(x - float(path_x(y))) > clear


protos = []
# Distant foliage is painted lighter so it reads as pastel shapes through the haze.
FAR_GREENS = [srgb(c) for c in ('#8fb552', '#a5c25c', '#7da552', '#b9c868')]
FAR_DEEP = [srgb(c) for c in ('#6f9c62', '#84ab66', '#5f8f63')]
FAR_LIME = [srgb(c) for c in ('#c3cf6c', '#d3d57c', '#aabf5c')]
for i, pal in enumerate((FAR_GREENS, FAR_DEEP, FAR_LIME)):
    for k in range(2):
        B = Builder()
        shrub(B, (0, 0, 0), (1, 1, .82), 2300, .17, pal, lower=-.9)
        o = B.build(f'Clump {i}{k}', LEAF, FAR)
        FAR.objects.unlink(o)
        protos.append(o.data)


def clump(x, y, z, s, kind=None):
    o = bpy.data.objects.new('Clump', protos[rng.integers(6) if kind is None else kind * 2 + rng.integers(2)])
    o.location = (x, y, z)
    o.rotation_euler = (rng.normal() * .2, rng.normal() * .2, rng.uniform(0, 6.28))
    o.scale = (s * rng.uniform(.85, 1.2), s * rng.uniform(.85, 1.2), s * rng.uniform(.7, 1))
    FAR.objects.link(o)


trunks = Builder()


def tree(x, y, r, h, crown, kind=None, lean=0):
    z = height(x, y) - .2
    pts = [(x + lean * (k / 7) ** 1.5 * h * .1 + .04 * h * noise.noise(Vector((x, k * .5, y))), y, z + h * .84 * k / 7) for k in range(8)]
    rad = [r * 1.9, r * 1.15, r, r * .92, r * .85, r * .72, r * .55, r * .3]
    pts.insert(1, (x, y, z + h * .035))
    rad.insert(1, r * 1.35)
    tube(trunks, pts, rad, srgb('#7a5f49') * rng.uniform(.8, 1.15), 14)
    for _ in range(6):
        a = rng.uniform(0, 6.28)
        u = rng.uniform(.5, .85)
        p = np.array([x, y, z + h * u])
        d = np.array([math.cos(a), math.sin(a), .4])
        L = crown * rng.uniform(.7, 1.2)
        tube(trunks, [p, p + d * L * .5 + [0, 0, -.05 * L], p + d * L], [r * .42, r * .27, r * .1], srgb('#7a5f49') * .9, 8)
    for _ in range(int(22 + crown * 11)):
        d = unit(rng.normal(size=3)) * rng.uniform(.45, 1)
        big_ = rng.random() < .6
        clump(x + d[0] * crown * (1 if big_ else 1.2), y + d[1] * crown * (1 if big_ else 1.2), z + h * .78 + d[2] * h * (.3 if big_ else .4), crown * (rng.uniform(.27, .42) if big_ else rng.uniform(.12, .22)), kind)


big = [(7.2, 13.5, .5, 11, 3.6), (11.0, 14.5, .55, 12, 3.8), (4.9, 19, .42, 11, 3.2), (-4.4, 13.0, .36, 8.5, 3.0), (-10.5, 17.0, .42, 9, 3.4), (-1.6, 21, .3, 8, 2.6), (13.5, 9, .5, 11, 3.6), (-7.0, 21, .4, 11, 3.6), (-4.2, 29, .4, 12, 3.8), (8.6, 22, .5, 12, 3.8), (6.8, 30, .4, 12, 3.6), (-9.5, 25, .4, 12, 3.8), (-14.5, 13, .45, 10, 3.6)]
for t in big:
    tree(*t)
placed = [(t[0], t[1]) for t in big]
tries = 0
while len(placed) < 190 and tries < 9000:
    tries += 1
    a = rng.uniform(-math.pi, math.pi)
    r = rng.uniform(14, 62)
    x, y = r * math.sin(a), r * math.cos(a)
    # keep a bright clearing at the end of the path
    if not far_ok(x, y, 4.2) or (abs(x - 2) < 5.5 and 10 < y < 34) or min(math.hypot(x - p, y - q) for p, q in placed) < 3.1:
        continue
    h = rng.uniform(7, 12)
    # Keep the crown's shadow off the path and planting in front of the shelter.
    sx, sy = x - SUN_FROM.x / SUN_FROM.z * h * .8, y - SUN_FROM.y / SUN_FROM.z * h * .8
    if -5 < sx < 7 and -2 < sy < 14:
        continue
    placed.append((x, y))
    tree(x, y, rng.uniform(.17, .4), h, rng.uniform(2, 3.2), 2 if x < -2 and rng.random() < .6 else None)
trunks.build('Trunks', BARK, FAR, True)
for _ in range(620):
    a = rng.uniform(-math.pi, math.pi)
    r = rng.uniform(10.6, 45)
    x, y = r * math.sin(a), r * math.cos(a)
    if not far_ok(x, y, 2.2 + max(0, y - 10) * .13 if y > 0 else 0):
        continue
    s = rng.uniform(.5, 1.15) * (1 + r * .012)
    clump(x, y, height(x, y) + s * .25, s)
for _ in range(420):
    a, r = rng.uniform(-math.pi, math.pi), rng.uniform(26, 66)
    x, y = r * math.sin(a), r * math.cos(a)
    if far_ok(x, y, 3.5 + max(0, y - 20) * .08 if y > 0 else 0):
        s = rng.uniform(1.4, 3.4)
        clump(x, y, height(x, y) + s * .3, s)
# leaves outside the left eave break the sunlight into dapples
for _ in range(44):
    p = Vector((-.75 + rng.uniform(-1.3, .95), rng.uniform(-1.7, 1.7), .5)) + SUN_FROM * rng.uniform(3.9, 5.2)
    o = bpy.data.objects.new('Dapple', protos[rng.integers(6)])
    o.location = p
    o.rotation_euler = tuple(rng.uniform(0, 6.28, 3))
    o.scale = (rng.uniform(.13, .27),) * 3
    o.visible_camera = False
    FAR.objects.link(o)
B = Builder()
paving(B, 11.5, 26, .5, srgb('#a89f8c'))
B.build('Far paving', STONE, FAR)
B = Builder()
xs = np.concatenate([-np.geomspace(90, 14, 30), np.linspace(-13.6, 13.6, 69), np.geomspace(14, 90, 30)])
N = len(xs)
fv = [(x, y, height(x, y) - .03) for y in xs for x in xs]
ff = [(j * N + i, j * N + i + 1, (j + 1) * N + i + 1, (j + 1) * N + i) for j in range(N - 1) for i in range(N - 1)]
# The near ground covers the middle; overlapping it here would bake it black.
outer = [q for q in ff if min(math.hypot(fv[k][0], fv[k][1] - .3) for k in q) > 10.4]
B.add(fv, outer, [ground_colour(p[0], p[1]) for p in fv])
B.build('Far ground', GROUND, FAR, True)
# The backdrop stage swaps this in for the near ground, so the two meet without a gap.
B = Builder()
B.add(fv, [q for q in ff if q not in set(outer)], [ground_colour(p[0], p[1]) for p in fv])
B.build('Far ground inner', GROUND, FAR, True).hide_render = True
B = Builder()
for _ in range(9000):
    y = rng.uniform(9, 30)
    grass(B, float(path_x(y)) + rng.normal() * (1.5 + y * .12), y, 2, .2)
B.build('Far grass', LEAF, FAR)

# ================================================================ table, light, cameras
with bpy.data.libraries.load(os.path.join(ART, 'garden-worktable.blend')) as (src, dst):
    dst.collections = [c for c in src.collections if c[:2] in ('01', '02', '03', '04')]
TABLE = collection('TABLE source')
for c in dst.collections:
    TABLE.children.link(c)
for m in bpy.data.materials:
    if m.name in ('Sage wool', 'Pressed wool', 'Raised nap', 'Pressed seam'):
        t = m.node_tree
        b = next(q for q in t.nodes if q.type == 'BSDF_PRINCIPLED')
        i = b.inputs['Base Color']
        tint = t.nodes.new('ShaderNodeMix')
        tint.data_type, tint.blend_type = 'RGBA', 'MULTIPLY'
        tint.inputs[0].default_value = 1
        tint.inputs[7].default_value = (.92, .86, .62, 1)
        if i.links:
            t.links.new(i.links[0].from_socket, tint.inputs[6])
        else:
            tint.inputs[6].default_value = i.default_value
        t.links.new(tint.outputs[2], i)
# The game prints the score on the table plane, so the easel lies flat under it.
easel = bpy.data.objects['Score | easel']
bpy.data.objects.remove(bpy.data.objects['Easel support'])
for o in list(bpy.data.objects):
    if o.name.startswith(('Leaf inlay', 'Pin')):
        bpy.data.objects.remove(o)
easel.rotation_euler = (0, 0, 0)
easel.scale = (1, 1, 1)
bpy.context.view_layer.update()
pq = bpy.data.objects['Plaque']
corners = np.array([pq.matrix_world @ Vector(q) for q in pq.bound_box])
lo, hi = corners.min(0), corners.max(0)
want_lo, want_hi = np.array([-.915, .714, .5]), np.array([-.525, .915, .5065])
s = (want_hi - want_lo) / (hi - lo)
shift = Matrix.Translation(Vector(want_lo)) @ Matrix.Diagonal((*s, 1)) @ Matrix.Translation(-Vector(lo))
easel.matrix_world = shift @ easel.matrix_world
bpy.context.view_layer.update()
print('EASEL', [tuple(round(q, 3) for q in o.dimensions) for o in (pq, bpy.data.objects['Score card'])])
for name in ('Tray lining',):
    bpy.data.objects[name].material_slots[0].material = bpy.data.materials['Oak | quartersawn']

sun = bpy.data.lights.new('Sun', 'SUN')
sun.energy, sun.angle, sun.color = 11, math.radians(1.3), (1, .80, .52)
so = bpy.data.objects.new('Sun', sun)
so.rotation_euler = SUN_FROM.to_track_quat('Z', 'Y').to_euler()
scene.collection.objects.link(so)
# A very soft second sun from behind the player opens up the backlit leaves.
front = bpy.data.lights.new('Front sky', 'SUN')
front.energy, front.angle, front.color = 2.2, math.radians(70), (1, .93, .78)
fo = bpy.data.objects.new('Front sky', front)
fo.rotation_euler = Vector((.25, -.85, .5)).to_track_quat('Z', 'Y').to_euler()
scene.collection.objects.link(fo)
# The backdrop gets extra front light of its own: it is a painting, and it should glow.
far_light = bpy.data.lights.new('Backdrop glow', 'SUN')
far_light.energy, far_light.angle, far_light.color = 5.5, math.radians(50), (1, .92, .70)
flo = bpy.data.objects.new('Backdrop glow', far_light)
flo.rotation_euler = Vector((-.55, -.75, .6)).to_track_quat('Z', 'Y').to_euler()
scene.collection.objects.link(flo)
flo.light_linking.receiver_collection = FAR
# Broad, soft bounce from the player's side keeps the shaded felt readable.
for name, loc, target, size, energy, colr in (('Fill', (1.2, -3.2, 2.5), (0, 0, .5), 3.2, 78, (1, .90, .76)), ('Garden bounce', (-1.2, 3.4, 2.3), (0, 0, .5), 2.6, 62, (1, .92, .74))):
    li = bpy.data.lights.new(name, 'AREA')
    li.energy, li.size, li.color = energy, size, colr
    lo = bpy.data.objects.new(name, li)
    lo.location = loc
    lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    lo.visible_camera = False
    scene.collection.objects.link(lo)
w = bpy.data.worlds.new('Sky')
w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .74, 1.0, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 1.5
scene.world = w

cam = bpy.data.cameras.new('Desktop')
cam.angle = math.radians(66)
cam.clip_end = 300
co = bpy.data.objects.new('Desktop', cam)
co.location = (0, -1.72, 1.66)
co.rotation_euler = (math.radians(90 - 27), 0, 0)
scene.collection.objects.link(co)
pano = bpy.data.cameras.new('Panorama')
pano.type = 'PANO'
pano.panorama_type = 'EQUIRECTANGULAR'
pano.clip_end = 300
po = bpy.data.objects.new('Panorama', pano)
po.location = EYE
po.rotation_euler = (math.radians(90), 0, 0)
scene.collection.objects.link(po)
scene.camera = co

scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == 'OPTIX'
scene.cycles.device = 'GPU'
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ART, 'garden-environment.blend'), compress=True)
tri = {}
for c in (SOLID, FOL):
    for o in c.objects:
        o.data.calc_loop_triangles()
        tri[o.name] = len(o.data.loop_triangles)
print('TRIS', sum(tri.values()), tri)
