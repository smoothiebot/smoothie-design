# Inspect the delivered pixels

## PNG comparison and flicker checks

Use trusted local renders with the same crop and color encoding. From the skill directory with [optional tools](../../README.md) installed, try these commands. Choose a new output file for the first one.

```sh
node scripts/fidelity.mjs reduce 2 scene-2x.png reduced.png
node scripts/fidelity.mjs compare native.png reduced.png
node scripts/fidelity.mjs motion frame-10.png frame-11.png frame-12.png
```

- **reduce** averages each 2×2, 3×3 or 4×4 block in linear light with premultiplied alpha. Use a freshly supersampled source with dimensions divisible by the factor. This integer box filter assumes sRGB and strips metadata. It creates a new PNG and refuses to replace a file.
- **compare** measures the largest absolute channel change per pixel on black and white backgrounds. This catches alpha changes and ignores hidden RGB in transparent pixels.
- **motion** measures how far the middle value falls outside the interval between its neighbors in each channel, again taking the largest excursion across both backgrounds. A static crop that flashes once will stand out. A passing object can produce the same signal. Align or isolate a stationary region and exclude cuts before interpreting it as flicker.

Both reports give a count of affected pixels, mean and peak signal in 8-bit code values and the 32-pixel grid tile with the largest sum, in top-left pixel coordinates. Zero signal gives a null tile. Values describe differences, never a quality score. Inspect the reported region at delivery size and watch the full sequence. Smooth blurring or persistent trails can escape the motion check.

Use matching dimensions for comparisons. The tool accepts single-frame, non-interlaced 8-bit RGB or RGBA PNGs up to 64 MiB, 16,384 pixels per side and 33,554,432 pixels each. Convert other formats and profiles to sRGB first. It works locally and reports measurements to standard output.

## Diagnose by where a defect appears

| Observation | Check next |
| --- | --- |
| Steps or moiré appear in the master | [Geometry coverage, repeating textures and shader sampling](anti-aliasing.md) |
| Lettering or faces change after enlargement | [Source fidelity and reconstruction](upscaling.md) |
| A dark outline appears only over a light matte | [Alpha filtering](color-precision.md) |
| Grain freezes, trails follow a silhouette or lines sparkle on a pan | [History and disocclusion](temporal-stability.md) |
| Motion skips at regular intervals | [Cadence and timestamps](motion-quality.md) |
| Blocks or bands appear only in playback | [Quantization and encoding](export-quality.md) |

For browser states and interactive comparisons use the [existing comparison viewer](../verification.md).

## Cuts, captions and the last readable frame

Inspect the decoded frame before a cut, the first incoming frame, its neighbor and the end of any overlap. Compare the last frame with a slightly earlier hold. Is a caption still covered after movement stops? Separate clipping at an edge, overlap in geometry and actual loss of ink. A single uncovered frame can flash through translucent layers. Use an opaque backing for an opaque delivery. For alpha, inspect against both light and dark.

For a repeatable trial, insert one bad frame at a known cut in a disposable copy and check that the sampling plan includes it. No sparse set proves the rest clean. Review at speed too.
