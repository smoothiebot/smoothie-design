# Motion and sound

Decide what changes, what stays recognizable and what the viewer should understand at the end. Use the tool suited to the material. An interactive affordance may only need a native transition. A physical demonstration may need a 3D scene, lighting and a camera. Compose for the intended frame and viewing distance. Test cuts, holds, easing, occlusion and the negative space around moving type. Give reduced-motion users an intelligible alternative.

## Deterministic browser output

For a trusted local animation, [set up the browser tools](verification.md). Install FFmpeg with FFprobe and the encoders needed for the target. From this skill directory,

```sh
node scripts/motion.mjs examples/orbit.html "$OUT/study.mp4" 4 640 360 24
node scripts/motion.mjs examples/orbit.html "$OUT/study.gif" 4 480 270 15
```

These arguments set duration in seconds, width, height and frames per second. Pick a whole number of frames. Use even dimensions for this H.264 encoder. GIF has coarse timing and a limited palette. Keep an editable source. For long sequences plan temporary space for the numbered PNG frames.

[The orbit example](../examples/orbit.html) exposes `window.__seek(seconds)` and renders a frame from absolute time. A seek may return a promise. Wait for any asynchronous drawing before resolving it. For custom canvas, video, physics or 3D, implement deterministic seeking or use the native renderer. CSS and Web Animations can be sampled via `document.getAnimations()` when they remain active. The helper sets `window.__recording` and `window.__seekRender` before loading. Hide playback controls and stop autonomous clocks during capture. Match the viewport to the scene. The last frame is one interval before the end. Hold important content long enough to be seen.

For React, [animations.jsx](../assets/animations.jsx) exports `Stage` with width, height and duration, `Sprite` with start and end seconds, `useTime()` for seconds, `useSprite()` for local progress, `Easing` and `interpolate`. Import through the project's JSX build. A stage owns the viewport. Its preview supports pause and scrubbing. Its seek mode excludes controls. Place persistent objects outside timed sprites. Test transitions both ways before encoding.

## Sound and proofing

Exports from this helper are silent. When sound belongs in the brief, use authorized recordings and music. For narration measure actual phrase durations and line up visual changes with those beats. Leave room for comprehension. Check captions, pauses, ducking, peaks and sync at the beginning and end. A prepared soundtrack that already matches the cut can be muxed locally,

```sh
ffmpeg -i "$VIDEO" -i "$MIX" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -map_metadata -1 -movflags +faststart "$OUT/final.mp4"
ffprobe -v error -show_streams -show_format "$OUT/final.mp4"
```

The helper verifies codec, dimensions, decoded frame count and duration. Watch the actual file at speed. Inspect the opening, intermediate states, each transition, last frame and loop boundary. For a quick sample use `ffmpeg -i "$VIDEO" -vf "fps=3,scale=360:-2,tile=3x3" "$OUT/sheet-%03d.png"` and target exact frames around cuts separately. Look for fallback fonts, unintended slivers, missing layers, overlay controls, tool marks and unwanted end cards. Check audio again after any conversion.
