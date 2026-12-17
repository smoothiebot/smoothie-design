# Delivery checks

## UI, brand and print exports

Keep a vector master for marks, text and charts. Verify the exported PDF or slides for substituted fonts, rasterized effects, transparency and image resolution at the final crop. Inspect the smallest counter in a wordmark and the narrowest gap between chart lines. For web images check the resource actually selected at each display density. Avoid a second resize by the host when exact pixel alignment matters.

## Compression, video and GIF

Keep a high-quality master and make each derivative directly from it. Compare a [decoded frame](../motion.md) with the corresponding source frame at the same size. Check a gradient, a moving edge, a dark passage and saturated small type. If only the encode fails, test chroma sampling, bitrate, range and color tags before changing scene lighting. Fine red lines can bleed in 4:2:0. Test thicker lines or a stronger luminance difference on the target player.

For GIF, reduce to delivery size before quantization. Try a shared palette for stable colors across frames, then inspect any color loss and moving dither. Check the real frame delays, the first and last frames together and the disposal of transparent areas. Use video when it preserves needed detail and the destination supports it.
