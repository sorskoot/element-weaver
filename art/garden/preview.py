"""Look-development render: blender -b art/garden-environment.blend -P preview.py -- out.png [camera] [width] [samples]"""
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import imaging  # noqa: E402

a = sys.argv[sys.argv.index('--') + 1:]
s = bpy.context.scene
s.camera = bpy.data.objects[a[1] if len(a) > 1 else 'Desktop']
W = int(a[2]) if len(a) > 2 else 1200
H = W * 2 // 3 if s.camera.name != 'Panorama' else W // 2
rgb, depth, _ = imaging.render(W, H, int(a[3]) if len(a) > 3 else 64)
imaging.save_png(a[0], imaging.finish(rgb, depth, s.camera))
