"""Bakes garden-environment.blend to three unlit models.

    blender -b art/garden-environment.blend -P art/garden/bake_garden.py -- <stage> [quality]

Stages: panorama, solids, foliage, table (each caches arrays in the system temp folder), then export.
Solid surfaces are drawn as lightmap (UV 0) x repeating texture (UV 1) by shaders/Lightmapped.frag. The lightmap holds
everything that does not repeat: light, shadow, haze and the colour of each plank or stone. Foliage keeps its light in
vertex colours. The repeating textures come from tiles.py.
"""
import json
import math
import os
import struct
import sys
import tempfile
import time

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import imaging  # noqa: E402
import tiles  # noqa: E402
from grade import grade, haze  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(HERE))
CACHE = os.path.join(tempfile.gettempdir(), 'ew_garden_bake')
os.makedirs(CACHE, exist_ok=True)
args = sys.argv[sys.argv.index('--') + 1:]
T0 = time.time()
STAGE, Q = args[0], float(args[1]) if len(args) > 1 else 1.0
scene = bpy.context.scene
if bpy.context.mode != 'OBJECT':
    # The file may have been saved while editing a mesh.
    bpy.ops.object.mode_set(mode='OBJECT')
EYE = np.array(bpy.data.objects['Panorama'].location)
ATLAS = 4096  # table lightmap
SOLID_ATLAS = 2048
GROUND_ROWS = 512  # bottom strip of the solids lightmap
LIGHTMAP_FACTOR = 1.6  # brightest lightmap value; must match lightmapFactor on the materials in ElementWeaver.wlp
PANO_LOW, PANO_HIGH = math.radians(-14), math.radians(50)
FRONT, SHARE = math.radians(75), .68  # 68% of the backdrop width covers the 150 degrees ahead
SOLIDS = bpy.data.collections['NEAR solids']
FOLIAGE = bpy.data.collections['NEAR foliage']
FAR = bpy.data.collections['FAR backdrop']
TABLE = bpy.data.collections['TABLE source']
BOARD_SCALE = .15


def cache(name):
    return os.path.join(CACHE, name)


def warp(u):
    """Backdrop u (0..1) to azimuth."""
    m = (1 - SHARE) / 2
    return np.interp(u, [0, m, 1 - m, 1], [-math.pi, -FRONT, FRONT, math.pi])


def select(objs, active):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active


def visible(o, flag):
    o.visible_camera = flag


def viewpoints():
    g = np.random.default_rng(5)
    p = np.stack([g.uniform(-1.9, 1.9, 70), g.uniform(-2.2, 1.5, 70), g.uniform(.75, 2.1, 70)], -1)
    return [Vector(EYE)] + [Vector(q) for q in p]


def cull(obj, bvh, views):
    """Drops faces no plausible head position can see: shrub backs, board undersides."""
    me = obj.data
    co = [v.co.copy() for v in me.vertices]
    import bmesh
    keep = np.zeros(len(me.polygons), bool)
    for i, p in enumerate(me.polygons):
        if p.area > 10:
            keep[i] = True
            continue
        if obj.name.startswith('Near ground'):
            # Only the ground under the deck can go: a hole anywhere else shows sky through the planting.
            keep[i] = not all(abs(co[k].x) < 2.85 and -2.6 < co[k].y < 1.85 for k in p.vertices)
            continue
        n, vs = p.normal, [co[k] for k in p.vertices]
        c = sum(vs, Vector()) / len(vs)
        two_sided = obj.name.startswith('Leaves')
        probes = [c] + [c.lerp(v, .8) for v in vs]
        for w in views:
            d0 = w - c
            if not two_sided and d0.dot(n) <= 0:
                continue
            hit = False
            for q in probes if p.area > .004 else probes[:1]:
                d = w - q
                L = d.length
                d /= L
                if bvh.ray_cast(q + d * .004, d, L - .01)[0] is None:
                    hit = True
                    break
            if hit:
                keep[i] = True
                break
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.flatnonzero(~keep)], context='FACES')
    bm.to_mesh(me)
    bm.free()
    print('CULL', obj.name, len(keep), '->', int(keep.sum()))


def scene_bvh():
    v, f = [], []
    dg = bpy.context.evaluated_depsgraph_get()
    for c in (SOLIDS, FOLIAGE, TABLE):
        for o in c.all_objects:
            if o.type != 'MESH':
                continue
            e = o.evaluated_get(dg)
            m = e.to_mesh()
            n = len(v)
            v += [o.matrix_world @ x.co for x in m.vertices]
            f += [[n + k for k in p.vertices] for p in m.polygons]
            e.to_mesh_clear()
    return BVHTree.FromPolygons(v, f)


def joined(objs, name, density=None):
    copies = []
    for o in objs:
        c = o.copy()
        c.data = o.data.copy()
        bpy.context.scene.collection.objects.link(c)
        a = c.data.attributes.new('density', 'FLOAT', 'FACE')
        a.data.foreach_set('value', np.full(len(c.data.polygons), (density or {}).get(o.name, 1.0), np.float32))
        a = c.data.attributes.new('part', 'INT', 'FACE')
        a.data.foreach_set('value', np.full(len(c.data.polygons), list(objs).index(o), np.int32))
        copies.append(c)
    select(copies, copies[0])
    bpy.ops.object.join()
    j = bpy.context.view_layer.objects.active
    j.name = name
    return j


def unwrap(o, box, angle=62):
    """Smart UVs, equalised, weighted by the density attribute, packed into a box of the atlas."""
    me = o.data
    while me.uv_layers:
        me.uv_layers.remove(me.uv_layers[0])
    me.uv_layers.new(name='UVMap')
    select([o], o)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(angle), island_margin=0)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    n = len(me.loops)
    uv = np.empty(n * 2, np.float32)
    me.uv_layers[0].uv.foreach_get('vector', uv)
    uv = uv.reshape(-1, 2)
    d = np.empty(len(me.polygons), np.float32)
    me.attributes['density'].data.foreach_get('value', d)
    tot = np.empty(len(me.polygons), int)
    me.polygons.foreach_get('loop_total', tot)
    uv *= np.repeat(d, tot)[:, None]
    me.uv_layers[0].uv.foreach_set('vector', uv.ravel())
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='ADD', margin=.0011, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    me.uv_layers[0].uv.foreach_get('vector', uv.ravel())
    out = np.empty(n * 2, np.float32)
    me.uv_layers[0].uv.foreach_get('vector', out)
    out = out.reshape(-1, 2)
    out = out * [box[2] - box[0], box[3] - box[1]] + [box[0], box[1]]
    me.uv_layers[0].uv.foreach_set('vector', out.astype(np.float32).ravel())


def shelf_pack(o, box, gap=6):
    """Packs the current islands into a long, thin box at one even scale. Blender only packs squares."""
    me = o.data
    n = len(me.loops)
    uv = np.empty(n * 2, np.float32)
    me.uv_layers[0].uv.foreach_get('vector', uv)
    uv = uv.reshape(-1, 2).astype(np.float64)
    vi = np.empty(n, int)
    me.loops.foreach_get('vertex_index', vi)
    parent = list(range(len(me.polygons)))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    seen, owner = {}, np.empty(n, int)
    for f in me.polygons:
        for k in f.loop_indices:
            owner[k] = f.index
            key = (vi[k], round(uv[k, 0], 5), round(uv[k, 1], 5))
            parent[find(f.index)] = find(seen.setdefault(key, f.index))
    root = np.array([find(a) for a in range(len(parent))])[owner]
    W, H = (box[2] - box[0]) * ATLAS, (box[3] - box[1]) * ATLAS
    tall = H > W
    if tall:
        W, H = H, W
    items = []
    for i in np.unique(root):
        k = np.flatnonzero(root == i)
        q = uv[k] - uv[k].min(0)
        if q[:, 1].max() > q[:, 0].max():
            q = q[:, ::-1]
        items.append((k, q, *q.max(0)))
    items.sort(key=lambda t: -t[3])

    def place(scale):
        x = y = row = 0
        spots = []
        for _, _, w, h in items:
            w, h = w * scale + gap, h * scale + gap
            if x + w > W:
                x, y, row = 0, y + row, 0
            if w > W or y + h > H:
                return None
            spots.append((x, y))
            x, row = x + w, max(row, h)
        return spots
    lo, hi = 0, 1e6
    for _ in range(50):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if place(mid) else (lo, mid)
    for (k, q, _, _), at in zip(items, place(lo)):
        t = (q * lo + at + np.array([gap / 2, gap / 2])) / ATLAS
        uv[k] = (t[:, ::-1] if tall else t) + [box[0], box[1]]
    me.uv_layers[0].uv.foreach_set('vector', uv.astype(np.float32).ravel())
    print('SHELF', o.name, len(items), 'largest', [(round(w * lo), round(h * lo)) for _, _, w, h in items[:12]], 'longest', sorted((round(w * lo) for _, _, w, _ in items), reverse=True)[:8])


def bake_target(o, w, h, name):
    img = bpy.data.images.new(name, w, h, float_buffer=True, is_data=True)
    for m in {s.material for s in o.material_slots}:
        t = m.node_tree
        x = t.nodes.get('BakeTarget') or t.nodes.new('ShaderNodeTexImage')
        x.name = 'BakeTarget'
        x.image = img
        t.nodes.active = x
        for q in t.nodes:
            q.select = q == x
    return img


def pixels(img):
    a = np.empty(img.size[0] * img.size[1] * 4, np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(img.size[1], img.size[0], 4)


def settings(samples):
    imaging.gpu()
    scene.cycles.samples = max(8, int(samples * Q))
    scene.cycles.use_adaptive_sampling = False
    scene.render.bake.view_from = 'ABOVE_SURFACE'
    scene.render.bake.margin = 6
    scene.view_settings.view_transform = 'Raw'


def leave_detail_to_tiles():
    """Evens out the fine procedural detail the repeating textures supply, so it is not baked a second time."""
    for name in tiles.SURFACES:
        t = bpy.data.materials[name].node_tree
        for x in t.nodes:
            if x.type == 'VALTORGB':
                mid = tuple(x.color_ramp.evaluate(.5))
                for e in x.color_ramp.elements:
                    e.color = mid
            elif x.type == 'BUMP' and name != 'Stone':
                x.inputs['Strength'].default_value = 0
            elif x.type == 'MAP_RANGE':
                scale = x.inputs[0].links[0].from_node.inputs['Vector'].links[0].from_node.inputs[1].default_value
                if max(scale) > 30:
                    x.inputs['To Min'].default_value = x.inputs['To Max'].default_value = (x.inputs['To Min'].default_value + x.inputs['To Max'].default_value) / 2


def corner_values(me, name, li, vi):
    a = me.attributes[name]
    v = np.empty(len(a.data) * 3, np.float32)
    a.data.foreach_get('vector', v)
    return v.reshape(-1, 3)[li if a.domain == 'CORNER' else vi]


def tile_coordinates(me, li, vi, pi, pos):
    """The tile of each triangle (-1 for none) and its repeating texture coordinates per corner."""
    material = np.empty(len(me.polygons), np.int32)
    me.polygons.foreach_get('material_index', material)
    material = material[pi]
    tile, uv = np.full(len(pi), -1), np.zeros((len(pi), 3, 2))
    own = next((corner_values(me, n, li, vi) for n in ('part_co', 'grain') if n in me.attributes), pos).reshape(-1, 3, 3)
    world = pos.reshape(-1, 3, 3)
    for slot, m in enumerate(me.materials):
        name, axis = tiles.SURFACES.get(m.name, (None, None))
        k = np.flatnonzero(material == slot)
        if name is None or not len(k):
            continue
        co = (own if isinstance(axis, int) else world)[k]
        facing = np.abs(np.cross(co[:, 1] - co[:, 0], co[:, 2] - co[:, 0]))
        if axis == 'top':
            u, v = np.zeros(len(k), int), np.ones(len(k), int)
        elif axis == 'box':
            drop = facing.argmax(1)
            u, v = np.where(drop == 0, 1, 0), np.where(drop == 2, 1, 2)
        else:
            b, c = [i for i in range(3) if i != axis]
            u, v = np.full(len(k), axis), np.where(facing[:, b] > facing[:, c], c, b)
        size = tiles.TILES[name][0]
        row = np.arange(len(k))
        tile[k] = tiles.NAMES.index(name)
        uv[k] = np.stack([co[row, :, u] / size[0], co[row, :, v] / size[1]], -1)
    return tile, uv.reshape(-1, 2).astype(np.float32)


def bake_tile_map(o, img):
    """Which tile covers each lightmap texel: 0 where nothing was baked, 1 for no tile, then the tiles in order."""
    for s in o.material_slots:
        name = tiles.SURFACES.get(s.material.name, (None,))[0]
        m = bpy.data.materials.new('Tile map')
        m.use_nodes = True
        t = m.node_tree
        t.nodes.clear()
        e, out = t.nodes.new('ShaderNodeEmission'), t.nodes.new('ShaderNodeOutputMaterial')
        e.inputs['Color'].default_value = (1, 1, 1, 1)
        e.inputs['Strength'].default_value = 1 if name is None else 2 + tiles.NAMES.index(name)
        t.links.new(e.outputs[0], out.inputs[0])
        s.material = m
    size = img.size[0]
    target = bake_target(o, size, size, 'tile map')
    scene.cycles.samples = 1
    select([o], o)
    bpy.ops.object.bake(type='EMIT', use_selected_to_active=False)
    return np.round(pixels(target)[..., 0]).astype(np.uint8)


def arrays(o, uv=True):
    """Triangle soup with per-corner attributes, welded later."""
    me = o.data
    me.calc_loop_triangles()
    n = len(me.loop_triangles)
    li = np.empty(n * 3, int)
    me.loop_triangles.foreach_get('loops', li)
    vi = np.empty(n * 3, int)
    me.loop_triangles.foreach_get('vertices', vi)
    pi = np.empty(n, int)
    me.loop_triangles.foreach_get('polygon_index', pi)
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', co)
    mw = np.array(o.matrix_world)
    p = co.reshape(-1, 3)[vi] @ mw[:3, :3].T + mw[:3, 3]
    out = {'pos': p.astype(np.float32), 'poly': pi, 'vi': vi}
    if uv:
        u = np.empty(len(me.loops) * 2, np.float32)
        me.uv_layers[0].uv.foreach_get('vector', u)
        out['uv'] = u.reshape(-1, 2)[li]
        out['tile'], out['tile_uv'] = tile_coordinates(me, li, vi, pi, out['pos'])
    if 'part' in me.attributes:
        part = np.empty(len(me.polygons), np.int32)
        me.attributes['part'].data.foreach_get('value', part)
        out['part'] = part[pi]
    return out


# ================================================================ stages
def stage_panorama():
    W = int(8192 * min(1, max(Q, .25)))
    H = W // 2
    for c in (SOLIDS, FOLIAGE, TABLE):
        for o in c.all_objects:
            o.visible_camera = False
    SOLIDS.objects['Near ground'].hide_render = True
    SOLIDS.objects['Paving'].visible_camera = True
    FAR.objects['Far ground inner'].hide_render = False
    scene.camera = bpy.data.objects['Panorama']
    s = scene.render
    s.use_border, s.use_crop_to_border = True, True
    lo, hi = .5 + (PANO_LOW - .02) / math.pi, .5 + (PANO_HIGH + .02) / math.pi
    s.border_min_x, s.border_max_x, s.border_min_y, s.border_max_y = 0, 1, lo, hi
    rgb, z, _ = imaging.render(W, H, 64)
    h = z.shape[0]
    img = imaging.finish(rgb, z, scene.camera, 1.45)
    np.save(cache('pano.npy'), img.astype(np.float32))
    np.save(cache('pano_range.npy'), np.array([lo, hi]))
    print('PANO', img.shape, h)


DENSITY = {'Shelter': 1.0, 'Pot': 2.6, 'Soil': 1.0, 'Watering can': 2.9, 'Paving': .75, 'Rocks': .45, 'Dry stone wall': .38}


def stage_solids():
    settings(192)
    far_garden(False)
    leave_detail_to_tiles()
    names = [n for n in DENSITY]
    src = [SOLIDS.objects[n] for n in names]
    # Each solid gets its own shading target; leaves keep casting shadows on it.
    j = joined(src, 'Solids', DENSITY)
    views, bvh = viewpoints(), scene_bvh()
    cull(j, bvh, views)
    # The roof and far boards need fewer texels than the bench beside the player.
    me = j.data
    d = np.empty(len(me.polygons), np.float32)
    me.attributes['density'].data.foreach_get('value', d)
    cz = np.empty(len(me.polygons) * 3, np.float32)
    me.polygons.foreach_get('center', cz)
    cz = cz.reshape(-1, 3)
    shelter = d == 1.0
    d[shelter & (cz[:, 2] > 2.5)] = .5
    areas = np.empty(len(me.polygons), np.float32)
    me.polygons.foreach_get('area', areas)
    d[areas > 10] = .01  # the shade under the deck is one flat tone
    d[shelter & (cz[:, 1] < -1.9)] = .5
    d[shelter & (cz[:, 0] < -1.7) & (cz[:, 0] > -2.45) & (abs(cz[:, 2] - .6) < .04)] = 1.5
    me.attributes['density'].data.foreach_set('value', d)
    unwrap(j, (.002, GROUND_ROWS / SOLID_ATLAS + .002, .999, .999))
    g = SOLIDS.objects['Near ground'].copy()
    g.data = g.data.copy()
    scene.collection.objects.link(g)
    n = len(g.data.loops)
    uv = np.empty(n * 2, np.float32)
    g.data.uv_layers[0].uv.foreach_get('vector', uv)
    uv = uv.reshape(-1, 2) * [1 - 2 / SOLID_ATLAS, (GROUND_ROWS - 24) / SOLID_ATLAS] + [1 / SOLID_ATLAS, 8 / SOLID_ATLAS]
    g.data.uv_layers[0].uv.foreach_set('vector', uv.astype(np.float32).ravel())
    for a, v in (('density', 1.0),):
        g.data.attributes.new(a, 'FLOAT', 'FACE').data.foreach_set('value', np.full(len(g.data.polygons), v, np.float32))
    g.data.attributes.new('part', 'INT', 'FACE').data.foreach_set('value', np.full(len(g.data.polygons), len(names), np.int32))
    cull(g, bvh, views)
    select([j, g], j)
    bpy.ops.object.join()
    for o in SOLIDS.objects:
        o.hide_render = True
    size = int(SOLID_ATLAS * min(1, max(Q, .25)))
    img = bake_target(j, size, size, 'solids')
    far_garden(True)
    select([j], j)
    bpy.ops.object.bake(type='COMBINED')
    light = pixels(img).copy()
    scene.cycles.samples = 1
    bpy.ops.object.bake(type='POSITION')
    pos = pixels(img)
    d = np.linalg.norm(pos[..., :3] - EYE, axis=-1)
    az = np.arctan2(pos[..., 0] - EYE[0], pos[..., 1] - EYE[1])
    az = np.where(np.abs(az) > math.pi / 2, np.sign(az) * math.pi - az, az)
    np.save(cache('solids.npy'), grade(haze(light[..., :3], d, az)).astype(np.float32))
    np.savez(cache('solids_mesh.npz'), **arrays(j))
    np.save(cache('solids_tiles.npy'), bake_tile_map(j, img))


def stage_foliage():
    settings(192)
    src = list(FOLIAGE.objects)
    j = joined(src, 'Leaves')
    cull(j, scene_bvh(), viewpoints())
    for o in src:
        o.hide_render = True
    me = j.data
    a = me.color_attributes.new('Bake', 'FLOAT_COLOR', 'CORNER')
    me.color_attributes.active_color = a
    select([j], j)
    scene.render.bake.target = 'VERTEX_COLORS'
    bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
    a = me.color_attributes['Bake']
    c = np.empty(len(me.loops) * 4, np.float32)
    a.data.foreach_get('color', c)
    c = c.reshape(-1, 4)[:, :3]
    out = arrays(j, uv=False)
    li = np.empty(len(me.loop_triangles) * 3, int)
    me.loop_triangles.foreach_get('loops', li)
    # Average each vertex so neighbouring triangles agree and the mesh welds.
    vi = np.empty(len(me.loops), int)
    me.loops.foreach_get('vertex_index', vi)
    acc = np.zeros((len(me.vertices), 3))
    cnt = np.bincount(vi, minlength=len(me.vertices))[:, None]
    np.add.at(acc, vi, np.minimum(c, 6))
    c = (acc / np.maximum(cnt, 1))[vi].astype(np.float32)
    p = out['pos']
    d = np.linalg.norm(p - EYE, axis=-1)
    az = np.arctan2(p[:, 0] - EYE[0], p[:, 1] - EYE[1])
    az = np.where(np.abs(az) > math.pi / 2, np.sign(az) * math.pi - az, az)
    out['col'] = grade(haze(c[li], d, az)).astype(np.float32)
    np.savez(cache('foliage.npz'), **out)
    print('FOLIAGE', len(li) // 3)


def separate(o, mask):
    """Moves the masked faces into their own object."""
    import bmesh
    other = o.copy()
    other.data = o.data.copy()
    scene.collection.objects.link(other)
    for obj, drop in ((o, mask), (other, ~mask)):
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bm.faces.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.flatnonzero(drop)], context='FACES')
        bm.to_mesh(obj.data)
        bm.free()
    return other


def split_ring(o):
    """Cuts a frame at its corners: unrolled in one piece, its length would limit the scale of every other island."""
    import bmesh
    co = np.array([v.co[:] for v in o.data.vertices])
    mid = (co.min(0) + co.max(0)) / 2
    bm = bmesh.new()
    bm.from_mesh(o.data)

    def quarter(f):
        x, y, _ = f.calc_center_median() - Vector(mid)
        return (x > 0) if abs(x) > abs(y) else 2 + (y > 0)
    bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len({quarter(f) for f in e.link_faces}) > 1])
    bm.to_mesh(o.data)
    bm.free()


def grain_coordinates(me, frame):
    """Texture coordinates per face corner. On the sides of a frame they run around it, like bent wood, because straight
    grain would show dark end-grain bands wherever a side turns a corner."""
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    vi = np.empty(len(me.loops), int)
    me.loops.foreach_get('vertex_index', vi)
    out = co[vi].copy()
    if frame:
        lo, hi = co.min(0), co.max(0)
        mid, half = (lo + hi) / 2, (hi - lo).max() / 2
        for f in me.polygons:
            if abs(f.normal.z) > .5:
                continue
            k = list(f.loop_indices)
            d = out[k] - mid
            outward = f.normal.x * d[0, 0] + f.normal.y * d[0, 1] > 0
            around = np.stack([np.abs(np.arctan2(d[:, 1], d[:, 0])) * half, np.full(len(k), .11 if outward else .37), d[:, 2]], -1)
            # The cross rails run their grain along Y instead of X.
            cross = 'cross' in me.materials[f.material_index].name
            out[k] = around[:, [1, 0, 2]] if cross else around
    return out


def far_garden(on):
    """Thousands of backdrop instances slow every operator down, so they only join in for the light."""
    bpy.context.view_layer.layer_collection.children['FAR backdrop'].exclude = not on


# Table parts from the felt upwards. The tray floor is left out: the rim and label overhang it, so it needs its own
# texels or they would show up on it a second time.
LAYERS = ('Felt', 'Cell', 'Rolled', 'Braid', 'Carved tray', 'Plaque', 'Score card', 'Next tab')


def stage_table():
    settings(256)
    far_garden(False)
    leave_detail_to_tiles()
    dg = bpy.context.evaluated_depsgraph_get()
    high, low = [], []
    for o in list(TABLE.all_objects):
        # The game draws all lettering itself, which stays crisp at any distance.
        if o.type == 'FONT':
            o.hide_render = True
            continue
        if o.type != 'MESH':
            continue
        e = o.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(e, depsgraph=dg)
        # Joining the parts moves their origin, and the wood grain follows it, so each part carries its own coordinates.
        me.attributes.new('part_co', 'FLOAT_VECTOR', 'CORNER').data.foreach_set('vector', grain_coordinates(me, o.name.startswith(('Rolled', 'Carved'))).ravel())
        h = bpy.data.objects.new('H ' + o.name, me)
        h.matrix_world = o.matrix_world
        scene.collection.objects.link(h)
        o.hide_render = True
        high.append(h)
        # Thin reliefs only survive as texture on the surface beneath them.
        if o.name.startswith(('Plait', 'Leaf inlay', 'Pin', 'Walnut peg', 'Inset brass')):
            continue
        l = bpy.data.objects.new('L ' + o.name, me.copy())
        l.matrix_world = o.matrix_world
        scene.collection.objects.link(l)
        l.data.calc_loop_triangles()
        n = len(l.data.loop_triangles)
        small = max(l.dimensions) < .1
        ratio = .09 if small else {828: .26, 1020: .5}.get(n, 1)
        if ratio < 1:
            m = l.modifiers.new('d', 'DECIMATE')
            m.ratio = ratio
            select([l], l)
            bpy.ops.object.modifier_apply(modifier='d')
        if o.name == 'Braid ground':
            l.location.z += .0035
        low.append(l)
    for m in {q.material for h in high for q in h.material_slots if q.material}:
        t = m.node_tree
        for link in [k for k in t.links if k.from_node.type == 'TEX_COORD' and k.from_socket.name == 'Object']:
            a = t.nodes.new('ShaderNodeAttribute')
            a.attribute_name = 'part_co'
            t.links.new(a.outputs['Vector'], link.to_socket)
    print('LOW', len(low), round(time.time() - T0))
    # Work in world space so the density test and export stay simple.
    select(low, low[0])
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    flat, detail, frame = [], [], []
    for l in low:
        n = l.name[2:]
        if n.startswith(('Rolled', 'Braid', 'Carved', 'Felt', 'Plaque', 'Tray')):
            split_ring(l)
        if n.startswith(('Felt', 'Cell', 'Braid', 'Underside', 'Tray', 'Carved', 'Plaque', 'Score', 'Next')):
            # Undersides that rest on something are never seen and would eat most of the texture.
            normals = np.empty(len(l.data.polygons) * 3, np.float32)
            l.data.polygons.foreach_get('normal', normals)
            up = normals.reshape(-1, 3)[:, 2]
            bpy.data.objects.remove(separate(l, up > .3 if n.startswith('Underside') else up < -.3))
        (flat if n.startswith(LAYERS) else frame if n.startswith(('Apron', 'Tapered', 'Underside')) else detail).append(l)
    size = int(ATLAS * min(1, max(Q, .25)))
    TOP = 3328 / 4096
    # Everything seen from above shares one top-down projection, so the felt gets even texels and no seams.
    # Later layers overwrite the texels of whatever they cover.
    flat.sort(key=lambda l: next(i for i, k in enumerate(LAYERS) if l.name[2:].startswith(k)))
    top = joined(flat, 'Table top')
    nz = np.empty(len(top.data.polygons) * 3, np.float32)
    top.data.polygons.foreach_get('normal', nz)
    side = nz.reshape(-1, 3)[:, 2] < .2
    edge = separate(top, side)
    while top.data.uv_layers:
        top.data.uv_layers.remove(top.data.uv_layers[0])
    uvl = top.data.uv_layers.new(name='UVMap')
    vi = np.empty(len(top.data.loops), int)
    top.data.loops.foreach_get('vertex_index', vi)
    co = np.empty(len(top.data.vertices) * 3, np.float32)
    top.data.vertices.foreach_get('co', co)
    uv = (co.reshape(-1, 3)[vi][:, :2] / 2.004 + .5) * TOP + [0, 1 - TOP]
    uvl.uv.foreach_set('vector', uv.astype(np.float32).ravel())
    small = joined(detail + [edge], 'Table detail')
    # Left in place it would coincide with the real sides and shade them black.
    bpy.data.objects.remove(edge)
    unwrap(small, (0, 0, 1, 1), 50)
    shelf_pack(small, (.001, .001, .999, 1 - TOP - .002))
    under = joined(frame, 'Table frame')
    unwrap(under, (0, 0, 1, 1), 50)
    shelf_pack(under, (TOP + .002, 1 - TOP + .002, .999, .999))
    select([top, small, under], top)
    bpy.ops.object.join()
    j = top
    for l in low:
        l.hide_render = True
    select(high, high[0])
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    h = bpy.context.view_layer.objects.active
    img = bake_target(j, size, size, 'table')
    far_garden(True)
    select([h, j], j)
    print('TABLE prep', round(time.time() - T0))
    bpy.ops.object.bake(type='COMBINED', use_selected_to_active=True, cage_extrusion=.007, max_ray_distance=.02)
    np.save(cache('table.npy'), grade(pixels(img)[..., :3]).astype(np.float32))
    np.savez(cache('table_mesh.npz'), **arrays(j))
    np.save(cache('table_tiles.npy'), bake_tile_map(j, img))
    print('TABLE', len(j.data.loop_triangles))


# ================================================================ export
def weld(*fields):
    """Merges corners that agree in every field. Fields are (values, steps per unit)."""
    key = np.concatenate([np.round(np.asarray(v, np.float64) * k) for v, k in fields], 1).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    order = np.argsort(first)
    rank = np.empty_like(order)
    rank[order] = np.arange(len(order))
    return [v[first[order]] for v, _ in fields] + [rank[inv.ravel()]]


def write_glb(path, name, parts, images, scale=1.0, origin=(0, 0, 0)):
    """Parts are dicts with name, material, pos and any of uv (texture or lightmap), uv1 (repeating texture) and col (sRGB
    bytes). Images map a material to its PNG; 'lightmap' is the one that every part with a uv1 shares."""
    blob, views, acc, meshes, nodes = bytearray(), [], [], [], []

    def view(data, target=None):
        while len(blob) % 4:
            blob.append(0)
        v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)}
        if target:
            v['target'] = target
        views.append(v)
        blob.extend(data)
        return len(views) - 1

    def accessor(a, kind, target=34962, **more):
        acc.append({'bufferView': view(a.tobytes(), target), 'componentType': {'f': 5126, 'B': 5121, 'I': 5125}[a.dtype.char if a.dtype.char in 'fB' else 'I'], 'count': len(a), 'type': kind, **more})
        return len(acc) - 1

    names = list(images)
    materials, total = [], 0
    for part in parts:
        channels = [k for k in ('uv', 'uv1', 'col') if k in part]
        *values, idx = weld((part['pos'], 1e4), *((part[k], 1 if k == 'col' else 16384) for k in channels))
        p = values[0]
        p = (p - np.array(origin)) / scale
        p = np.stack([p[:, 0], p[:, 2], -p[:, 1]], -1).astype(np.float32)
        attributes = {'POSITION': accessor(p, 'VEC3', min=p.min(0).tolist(), max=p.max(0).tolist()), 'NORMAL': accessor(np.tile(np.array([0, 1, 0], np.float32), (len(p), 1)), 'VEC3')}
        for k, v in zip(channels, values[1:]):
            if k == 'col':
                attributes['COLOR_0'] = accessor(np.column_stack([v, np.full(len(v), 255)]).astype(np.uint8), 'VEC4', normalized=True)
            else:
                attributes['TEXCOORD_1' if k == 'uv1' else 'TEXCOORD_0'] = accessor(np.stack([v[:, 0], 1 - v[:, 1]], -1).astype(np.float32), 'VEC2')
        m = {'name': part['material'], 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 1}}
        image = 'lightmap' if 'uv1' in part else part['material']
        if image in images:
            m['pbrMetallicRoughness']['baseColorTexture'] = {'index': names.index(image)}
        m['extensions'] = {'KHR_materials_unlit': {}}
        if m not in materials:
            materials.append(m)
        meshes.append({'name': part['name'], 'primitives': [{'attributes': attributes, 'indices': accessor(idx.astype(np.uint32), 'SCALAR', 34963), 'material': materials.index(m)}]})
        nodes.append({'name': part['name'], 'mesh': len(meshes) - 1})
        total += len(idx) // 3
        print('PART', part['name'], len(idx) // 3, 'tris', len(p), 'verts')
    pngs = [{'name': name if k == name else name + ' ' + k, 'mimeType': 'image/png', 'bufferView': view(open(images[k], 'rb').read())} for k in names]
    if len(nodes) == 1:
        nodes[0]['name'], root = name, 0
    else:
        root = len(nodes)
        nodes.append({'name': name, 'children': list(range(root))})
    g = {'asset': {'version': '2.0', 'generator': 'element-weaver bake_garden.py'}, 'scene': 0, 'scenes': [{'nodes': [root]}], 'nodes': nodes, 'meshes': meshes,
         'extensionsUsed': ['KHR_materials_unlit'], 'materials': materials,
         'textures': [{'source': i, 'sampler': 0} for i in range(len(names))], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 33071}],
         'images': pngs, 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': 0}]}
    while len(blob) % 4:
        blob.append(0)
    g['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(g, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob)
    print('GLB', os.path.basename(path), total, 'tris', os.path.getsize(path) // 1024, 'KiB')


def painterly(img, r=2):
    """Kuwahara filter: flattens speckle into dabs while keeping silhouettes."""
    def box(a, dy, dx):
        k = r + 1
        c = np.pad(a, ((k + r, k + r), (k + r, k + r), (0, 0)), mode='edge').cumsum(0, dtype=np.float64).cumsum(1)
        y, x = np.arange(a.shape[0])[:, None] + k + r + dy, np.arange(a.shape[1])[None] + k + r + dx
        return ((c[y + r, x + r] - c[y - 1, x + r] - c[y + r, x - 1] + c[y - 1, x - 1]) / (r + 1) ** 2).astype(np.float32)
    best, out = None, None
    sq = (img ** 2).sum(-1, keepdims=True)
    for dy in (-r, 0):
        for dx in (-r, 0):
            m = box(img, dy, dx)
            v = box(sq, dy, dx) - (m ** 2).sum(-1, keepdims=True)
            if best is None:
                best, out = v, m
            else:
                k = v < best
                best, out = np.where(k, v, best), np.where(k, m, out)
    return out


def sunbeams(img):
    """Soft shafts leaning down from the sun on the left; painted in, so they cost the headset nothing."""
    h, w = img.shape[:2]
    az = (np.arange(w) + .5) / w * 2 * math.pi - math.pi
    el = np.linspace(PANO_HIGH, PANO_LOW, h)[:, None]
    lane = az[None] + el * .62
    beam = sum(a * np.sin(lane * f + p) for a, f, p in ((.5, 23, .4), (.3, 41, 2.1), (.35, 11, 1.2)))
    beam = np.clip(beam * 1.25 - .1, 0, 1)
    side = np.exp(-((az + .42) / .5) ** 2)[None]
    fall = np.clip((el - math.radians(-5)) / math.radians(28), 0, 1) ** .7
    k = (beam * side * fall * .34)[..., None].astype(np.float32)
    return img * (1 - k) + np.array([1.0, .96, .76], np.float32) * k


def sample(img, x, y):
    h, w = img.shape[:2]
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    y0, y1 = np.clip(y0, 0, h - 1), np.clip(y0 + 1, 0, h - 1)
    x0, x1 = x0 % w, (x0 + 1) % w
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


def fill_holes(img, baked):
    """Spreads baked colour into the unbaked texels, so filtering and mip levels never pull black into a seam."""
    baked = baked.astype(np.float32)[..., None]
    levels = [(img * baked, baked)]
    while levels[-1][0].shape[0] > 1:
        levels.append(tuple(a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2] for a in levels[-1]))
    fill = levels[-1][0] / np.maximum(levels[-1][1], 1e-6)
    for c, w in reversed(levels[:-1]):
        fill = np.where(w > 0, c / np.maximum(w, 1e-6), fill.repeat(2, 0).repeat(2, 1))
    return fill.astype(np.float32)


def tile_colours():
    """Average sRGB colour of each repeating texture as it is on disk, with white first for surfaces without one."""
    out = [np.ones(3)]
    for name in tiles.NAMES:
        img = bpy.data.images.load(tiles.path(name))
        img.colorspace_settings.name = 'Non-Color'
        out.append(pixels(img)[..., :3].mean((0, 1)))
    return np.array(out, np.float32)


def save_lightmap(path, lit, tile_map):
    """Divides the finished look by the average texture colour: the shader multiplies the two back together."""
    baked = tile_map > 0
    light = lit / tile_colours()[np.maximum(tile_map, 1) - 1] / LIGHTMAP_FACTOR
    print('LIGHTMAP', os.path.basename(path), light.shape[0], 'clipped %.2f%%' % ((light.max(-1) > 1)[baked].mean() * 100))
    imaging.save_png(path, np.clip(fill_holes(light, baked), 0, 1)[::-1])


def tiled_parts(mesh, prefix):
    """One part per repeating texture, plus one for everything that only has a lightmap."""
    for i in np.unique(mesh['tile']):
        k = np.repeat(mesh['tile'] == i, 3)
        label = 'Plain' if i < 0 else tiles.NAMES[i].capitalize()
        part = {'name': f'{prefix} {label.lower()}', 'material': prefix + label, 'pos': mesh['pos'][k], 'uv': mesh['uv'][k], 'uv1': mesh['tile_uv'][k]}
        yield part


def stage_export():
    out = os.path.join(ROOT, 'models')
    # ---- backdrop: a dome around the seat, textured with the painted forest
    pano = painterly(np.load(cache('pano.npy')), 2)
    lo, hi = np.load(cache('pano_range.npy'))
    pano = sunbeams(pano)
    W, H = 4096, 1024
    h, w = pano.shape[:2]
    az = warp((np.arange(W) + .5) / W)
    el = np.linspace(PANO_HIGH, PANO_LOW, H)
    X, Y = np.meshgrid((az + math.pi) / (2 * math.pi) * w - .5, (hi - (.5 + el / math.pi)) / (hi - lo) * h - .5)
    tex = sample(pano, X, Y)
    # Fade to one sky colour at the top edge: above it the dome closes over the pole.
    crown = tex[:8].mean((0, 1))
    k = np.clip(1 - np.arange(H) / 90, 0, 1)[:, None, None]
    tex = tex * (1 - k) + crown * k
    imaging.save_png(cache('pano.png'), tex)
    seg, rows, R = 72, 14, 45.0
    us, els = np.linspace(0, 1, seg + 1), np.concatenate([np.linspace(PANO_LOW, PANO_HIGH, rows), [math.radians(90)]])
    P, U = [], []
    for e in els:
        for u in us:
            a = float(warp(u))
            P.append(EYE + R * np.array([math.cos(e) * math.sin(a), math.cos(e) * math.cos(a), math.sin(e)]))
            U.append((u, min(1 - .5 / H, max(.5 / H, (e - PANO_LOW) / (PANO_HIGH - PANO_LOW)))))
    P, U = np.array(P), np.array(U)
    q = [(r * (seg + 1) + i, (r + 1) * (seg + 1) + i, (r + 1) * (seg + 1) + i + 1, r * (seg + 1) + i + 1) for r in range(rows) for i in range(seg)]
    t = np.array([[a, c, b, a, d, c] for a, b, c, d in q]).ravel()
    write_glb(os.path.join(out, 'garden-backdrop.glb'), 'GardenBackdrop', [{'name': 'Backdrop', 'material': 'GardenBackdrop', 'pos': P[t], 'uv': U[t]}], {'GardenBackdrop': cache('pano.png')})
    # ---- shelter and ground share one lightmap; the planting only has vertex colours
    m = np.load(cache('solids_mesh.npz'))
    save_lightmap(cache('solids.png'), np.clip(np.load(cache('solids.npy')), 0, 1) ** .94, np.load(cache('solids_tiles.npy')))
    parts = list(tiled_parts(m, 'Garden'))
    f = np.load(cache('foliage.npz'))
    c = f['pos'].reshape(-1, 3, 3).mean(1)
    group = np.where(c[:, 1] < 1.2, 2, np.where(c[:, 0] < .4, 0, 1))
    for i, label in enumerate(('Planting left', 'Planting right', 'Planting behind')):
        k = np.repeat(group == i, 3)
        parts.append({'name': label, 'material': 'GardenPlanting', 'pos': f['pos'][k], 'col': np.clip(f['col'][k] * 255 + .5, 0, 255).astype(int)})
    write_glb(os.path.join(out, 'garden-shelter.glb'), 'GardenShelter', parts, {'lightmap': cache('solids.png')})
    # ---- worktable, in board units with the felt at the origin
    m = np.load(cache('table_mesh.npz'))
    save_lightmap(cache('table.png'), np.clip(np.load(cache('table.npy')), 0, 1) ** .86 * [1.02, 1.0, .95], np.load(cache('table_tiles.npy')))
    write_glb(os.path.join(out, 'garden-worktable.glb'), 'GardenWorktable', list(tiled_parts(m, 'Table')), {'lightmap': cache('table.png')}, BOARD_SCALE, (0, 0, .5))


globals()['stage_' + STAGE]()
