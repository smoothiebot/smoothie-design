# Rendering and visual fidelity

Start with the delivery size, viewing distance, display density and frame rate. Pick a detail the audience needs to see. Keep a native render or the best original as a control. Try one change on a difficult crop or short sequence before processing a whole project. Preserve intentional pixel edges, grain and stepped animation.

| What went wrong? | First experiment |
| --- | --- |
| A curved outline breaks into steps, a chart looks soft on a phone or a road sparkles in the distance | Identify [which layer is undersampled](anti-aliasing.md). |
| A photo must fill a larger area or a logo looks blurry | Choose between [rerendering, resampling and super-resolution](upscaling.md). |
| An enlarged moving scene shows trails around hair or glass | Check [reconstruction inputs](image-reconstruction.md) and [history rejection](temporal-stability.md). |
| A pan stutters or a ball doubles between frames | Inspect [timing, motion blur and interpolation](motion-quality.md). |
| A gradient bands or transparent artwork gets a dark rim | Check [color precision and alpha](color-precision.md). |
| A live scene slows down on a phone | Profile [adaptive performance](adaptive-performance.md) before reducing resolution. |
| The preview is clean but the download is soft | Compare the [decoded export](export-quality.md) with the master. |

Review at actual size first. Use [local measurements](artifact-detection.md) to locate differences, then judge the result in context. Keep the simpler render when the change adds cost without a visible benefit. Describe which option was actually used and any device, source or playback condition that remains untested.

## Worked example

For a rotating wheel with fine spokes at 1920 × 1080, lock the camera, exposure and timestamps. Render the scene at native size and again at 3840 × 2160 with the same framing. Reduce the second render by two. Compare the rim and the far spokes during a slow turn, then after a stop. If the rim improves but the spokes still pulse, try sampling across the shutter interval. Put the speed readout on a separate layer at delivery resolution. Check the encoded clip once more. For an interactive wheel, [measure frame time](../scene/performance.md) before keeping the more expensive path.
