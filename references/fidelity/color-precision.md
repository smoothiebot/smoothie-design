# Color and transparency

## Linear light and alpha-aware resizing

Identify the source profile, transfer function and alpha convention before filtering. For light averaging, decode RGB to linear light, premultiply by alpha, filter RGB and alpha with the same weights, then unpremultiply where alpha is positive and encode to the output space. Keep fully transparent output clean. Avoid multiplying already premultiplied data twice. See [alpha interpolation](https://www.w3.org/TR/css-color-4/#interpolation-alpha).

A half-black, half-white opaque patch averages to about 188 in 8-bit sRGB under linear light. A red shape beside transparent black should keep its saturated red at partial coverage. Check on white, dark and intended backgrounds. A fringe can come from a baked matte or from straight RGB leaking through transparent pixels.

## Banding, dithering and HDR tone mapping

Keep gradients, grading and compositing in a high-precision working format when available. Check the [view transform](https://docs.blender.org/manual/en/latest/render/color_management.html) and target color space. For HDR delivery verify peak highlights and shadow separation on the intended display. Review a separately tone-mapped SDR version for ordinary playback. Avoid applying the display transform twice.

If a smooth sky bands after quantization, try subtle dithering immediately before the final precision reduction. Compare smooth ramps, still shadows and decoded motion. Strong animated noise can consume bitrate and cause crawling. For wide gamut, compare color-managed views and confirm profile handling before attributing a hue shift to the artwork.
