/* Baked lightmap (UV 0) multiplied by a repeating texture (UV 1).
 *
 * Why not Phong with the LIGHTMAP feature:
 *  - Phong adds every real-time light on top, but the light on these surfaces
 *    is baked already.
 *  - Phong reads the lightmap from UV 1. Texture streaming only looks at UV 0
 *    to decide what to load, so the lightmap would stay blurry.
 *
 * For the same reason the repeating texture must not be streamed: set its
 * compression to none. */
#include "lib/Compatibility.glsl"

#define FEATURE_TEXTURED

#ifdef TEXTURED
#define USE_TEXTURE_COORDS
#define USE_TEXTURE_COORDS_1
#endif
#define USE_MATERIAL_ID

#include "lib/Uniforms.glsl"
#include "lib/Inputs.glsl"

#ifdef TEXTURED
#include "lib/Textures.glsl"
#endif
#include "lib/Packing.glsl"
#include "lib/Materials.glsl"

struct Material {
    lowp vec4 color;
#ifdef TEXTURED
    mediump uint lightmapTexture;
    mediump uint repeatingTexture;
#endif
    mediump float lightmapFactor;
};

Material decodeMaterial(uint matIndex) {
    {{decoder}}
    return mat;
}

#ifdef TEXTURED
/* Like textureAtlas(), but without a visible line at every repeat: the mip
 * level comes from the unwrapped coordinates and filtering stays inside the
 * texture's part of the atlas. */
lowp vec4 repeatingAtlas(mediump uint t, highp vec2 uv) {
    mediump uvec4 bounds;
    lowp uint layer = unpackBounds(t, bounds);
    if(bool(layer & COMPRESSED)) return textureAtlasLayer(uv, bounds, layer);

    highp vec2 size = vec2(bounds.zw);
    lowp int lod = mipMapLevel(uv*size, maxLod(bounds.zw));
    highp float halfTexel = 0.5*float(1 << lod);
    highp vec2 pixel = vec2(bounds.xy) + clamp(fract(uv)*size, vec2(halfTexel), size - vec2(halfTexel));
    highp vec2 atlasSize = vec2(textureSize(textureAtlasUncompressed, 0).xy);
    return textureLod(textureAtlasUncompressed, vec3(pixel/atlasSize, float(layer)), float(lod));
}
#endif

void main() {
    Material mat = decodeMaterial(fragMaterialId);
    outColor = mat.color;
#ifdef TEXTURED
    outColor.rgb *= textureAtlas(mat.lightmapTexture, fragTextureCoords).rgb*mat.lightmapFactor;
    if(mat.repeatingTexture > 0u) {
        outColor.rgb *= repeatingAtlas(mat.repeatingTexture, fragTextureCoords1).rgb;
    }
#endif
}
