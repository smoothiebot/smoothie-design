# Timing and motion

## Frame pacing and judder

Follow a moving landmark through several frames. Compare its displacement with the actual presentation intervals. A repeated position followed by a jump suggests a missed frame or uneven cadence. Check the simulation clock, playback refresh and encoded timestamps. For an offline render, sample the scene at exact frame times and verify duration, frame count and [audio cues](../motion.md). Preserve deliberate holds.

## Subframe sampling and shutter blur

For fast motion in a rerenderable scene, evaluate the actual object, lights and camera at several times across each virtual exposure. Average in linear light with alpha handled correctly. At 24 fps a 180° shutter spans 1/48 second. Try a shorter interval if a ball, hand or landing becomes unreadable. Preserve the contact frame. Composite essential text separately.

## Optical flow, interpolation and frame generation

Prefer sampling an available source animation at the desired rate. For existing footage, compare a short [motion-compensated interpolation](https://ffmpeg.org/ffmpeg-filters.html#minterpolate) with simple cadence conversion. Split at cuts. Check crossings, reflections, mouths, captions and newly revealed areas for warping or doubled contours. Keep the original frames where correspondence fails. Synthetic frames cannot establish the timing of an observed event.

In real time, use [frame generation](https://gpuopen.com/manuals/fsr_sdk/techniques/frame-interpolation-api/) only with a supported path. Compare simulation rate, rendered rate, displayed rate and input latency separately. Inspect cursor and HUD composition. Check the same action with generation disabled.
