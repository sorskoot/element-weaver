"""Cycles to numpy helpers shared by the preview and bake scripts."""
import math
import os
import sys
import tempfile

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grade import grade, haze  # noqa: E402


def gpu():
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'OPTIX'
    bpy.context.scene.cycles.device = 'GPU'


def render(w, h, samples):
    """Renders linear colour, distance and alpha as arrays with the first row at the top."""
    gpu()
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.cycles.samples = samples
    s.view_layers[0].use_pass_z = True
    s.view_settings.view_transform = 'Raw'
    im = s.render.image_settings
    if hasattr(im, 'media_type'):
        im.media_type = 'MULTI_LAYER_IMAGE'
    im.file_format = 'OPEN_EXR_MULTILAYER'
    im.color_depth = '32'
    im.use_exr_interleave = True
    path = os.path.join(tempfile.gettempdir(), 'ew_render.exr')
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
    import OpenImageIO as oiio
    f = oiio.ImageInput.open(path)
    spec = f.spec()
    px = f.read_image(format='float').reshape(spec.height, spec.width, spec.nchannels)
    names = list(spec.channelnames)
    f.close()

    def ch(suffix):
        return px[..., next(i for i, n in enumerate(names) if n.endswith(suffix))]
    rgb = np.stack([ch('Combined.R'), ch('Combined.G'), ch('Combined.B')], -1)
    z = px[..., next(i for i, n in enumerate(names) if 'Depth' in n or n.endswith('.Z') or n == 'Z')]
    return rgb, z, ch('Combined.A')


def azimuths(w, h, cam):
    if cam.data.type == 'PANO':
        return np.broadcast_to((np.arange(w) + .5) / w * 2 * math.pi - math.pi, (h, w))
    t = math.tan(cam.data.angle / 2)
    return np.broadcast_to(np.arctan(((np.arange(w) + .5) / w * 2 - 1) * t), (h, w))


def finish(rgb, depth, cam, gain=1.0):
    h, w = depth.shape
    az = azimuths(w, h, cam)
    # Behind the player both haze colours meet, so fold the angle to keep the panorama seamless.
    az = np.where(np.abs(az) > math.pi / 2, np.sign(az) * math.pi - az, az)
    return grade(haze(rgb * gain, np.minimum(depth, 140), az))


def save_png(path, srgb8, alpha=None):
    import OpenImageIO as oiio
    a = np.clip(srgb8 * 255 + .5, 0, 255).astype(np.uint8)
    if alpha is not None:
        a = np.dstack([a, np.clip(alpha * 255 + .5, 0, 255).astype(np.uint8)])
    a = np.ascontiguousarray(a)
    o = oiio.ImageOutput.create(path)
    o.open(path, oiio.ImageSpec(a.shape[1], a.shape[0], a.shape[2], 'uint8'))
    o.write_image(a)
    o.close()
