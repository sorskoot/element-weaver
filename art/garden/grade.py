"""Shared colour grade. Every baked texture is display-referred, so the game can draw it unlit."""
import numpy as np

EXPOSURE = 0.85


def grade(rgb, exposure=EXPOSURE):
    """Linear scene light to sRGB display values: soft shoulder, slightly lifted warm shadows, richer mid saturation."""
    x = np.maximum(np.asarray(rgb, np.float32), 0) * exposure
    luma = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    curve = luma * (1 + luma / 6.5) / (1 + luma * .86)
    y = x * (curve / np.maximum(luma, 1e-6))
    # Bright values drift towards their channel-wise shoulder so sunlight blooms to cream instead of clipping.
    z = x * (1 + x / 6.5) / (1 + x * .86)
    y = y * .45 + z * .55
    g = (y @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    y = np.maximum(g + (y - g) * 1.14, 0)
    y = y + np.array([.006, .0045, .003], np.float32) * np.exp(-y * 14)
    y = np.clip(y, 0, 1)
    return np.where(y <= .0031308, y * 12.92, 1.055 * np.power(y, 1 / 2.4) - .055)


def haze(rgb, depth, azimuth, start=7.0, scale=36.0, limit=.78):
    """Aerial perspective: honey towards the sun on the left, blue-green towards the right."""
    k = np.clip(1 - np.exp(-np.maximum(depth - start, 0) / scale), 0, limit)[..., None]
    t = np.clip(.5 + azimuth / 1.1, 0, 1)[..., None]
    t = t * t * (3 - 2 * t)
    col = np.array([2.1, 1.74, .9], np.float32) * (1 - t) + np.array([.74, 1.18, 1.26], np.float32) * t
    return rgb * (1 - k) + col * k
