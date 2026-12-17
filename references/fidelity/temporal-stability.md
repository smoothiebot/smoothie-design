# Keeping detail stable over time

## TAA, subpixel jitter and shimmer

Test a slow pan across a picket fence, a stop, a foreground crossing and a hard cut. Lock unrelated noise and exposure. If edges crawl during the pan, check the subpixel sample sequence and that projection jitter is applied once, at the correct render size. Keep stationary labels outside jittered geometry. If the stopped image stays soft, inspect the reprojection and filter width before increasing sharpening.

## Ghosting and temporal denoising

Where a moving object uncovers a surface, old samples may belong to the foreground. Reject out-of-view and incompatible history using depth, surface or motion information. Limit the influence of stale colors with neighborhood bounds. More history can reduce noise and prolong trails. Less history may reveal sparkle. Inspect both sides of the moving edge against a higher-sample reference.

Invalidate history on cuts, teleports and incompatible buffer changes. Follow the renderer’s resize contract during dynamic resolution changes. For a seamless loop, inspect last-to-first playback and warm up a deterministic cycle if the accumulation starts empty. For video enhancement, track hair and lettering through consecutive frames. Independent per-frame upscaling can invent different details each time.
