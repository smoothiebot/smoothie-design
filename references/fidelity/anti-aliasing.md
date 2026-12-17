# Edge and texture sampling

## Supersampling and downsampling (SSAA)

Render fresh detail at twice the width and height, then filter down once. This costs four times the shaded pixels per frame before other effects. Hold framing, stroke widths in output units, random seed and time fixed. Compare a diagonal, a thin light stroke and a gap between strokes. Upsizing an existing bitmap first cannot produce those additional samples. Try the [local box filter](artifact-detection.md) for integer reductions. Check that fine lines retain enough contrast.

## High-DPI canvas and pixel snapping

For a soft canvas, compare its CSS rectangle with its drawing buffer. Size the buffer from the displayed dimensions and [devicePixelRatio](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio), rounding to whole pixels. After a resize reset the transform using the actual buffer-to-CSS ratios and redraw. Check browser zoom and a move between displays. Budget large buffers separately.

Snap stationary orthogonal boundaries in device pixels. A centered one-device-pixel stroke lands on a half-pixel center, a two-pixel stroke on an integer. Snapping moving geometry can make a slow pan judder. For pixel art, try integer scaling and nearest-neighbor sampling.

## MSAA, FXAA and SMAA

When polygon silhouettes stair-step, compare multisample coverage with the native pass. For a resolved scene with a limited budget, test FXAA on contrast edges or SMAA on recognized edge patterns. Keep labels out of the scene filter. Compare thin wires, foliage and type. Check the actual offscreen render target for sample support. A multisampled window does little for a scene first drawn into a single-sample texture.

## Shader anti-aliasing, signed distance fields and anisotropic filtering

If a procedural stripe still crawls, estimate its screen footprint with derivatives such as fwidth in a supported fragment shader. Smooth a signed distance boundary over roughly that width. Average repeating patterns once several periods fit a pixel. For an oblique textured floor try mipmaps and anisotropic filtering. For sparkling highlights inspect normal-map filtering and [specular roughness](../scene/visibility.md). Compare near and far views while moving.
