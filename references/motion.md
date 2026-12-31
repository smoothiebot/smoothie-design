# Motion and sound

Decide what changes, what stays recognizable and what the viewer should understand at the end. Use the tool suited to the material. An interactive affordance may only need a native transition. A physical demonstration may need a 3D scene, lighting and a camera. Compose for the intended frame and viewing distance. Test cuts, holds, easing, occlusion and the negative space around moving type. Give reduced-motion users an intelligible alternative.

For interactive feedback, check [a few frames after the action](verification.md). Follow the whole path of a burst or trail. Reserve space around the number, name or control people are watching. A shape behind a word can still interrupt reading. Shorten or redirect the path before shrinking the message.

For a change of plan, test a glance at the first frame, a random point and the end. The current instruction should be the easiest one to act on, even mid-transition. Mark a superseded value unambiguously from the moment it appears. Look for a passing frame that suggests another number, destination or state. Hold the most useful frame long enough to read.

## Deterministic browser output

For a trusted local animation, [set up the browser tools](verification.md). Install FFmpeg with FFprobe and the encoders needed for the target. From this skill directory,

```sh
node scripts/motion.mjs examples/orbit.html "$OUT/study.mp4" 4 640 360 24
node scripts/motion.mjs examples/orbit.html "$OUT/study.gif" 4 480 270 15
```

These arguments set duration in seconds, width, height and frames per second. Pick a whole number of frames. Use even dimensions for this H.264 encoder. GIF has coarse timing and a limited palette. Keep an editable source. For long sequences plan temporary space for the numbered PNG frames.

[The orbit example](../examples/orbit.html) exposes `window.__seek(seconds)` and renders a frame from absolute time. A seek may return a promise. Wait for any asynchronous drawing before resolving it. For custom canvas, video, physics or 3D, implement deterministic seeking or use the native renderer. CSS and Web Animations can be sampled via `document.getAnimations()` when they remain active. The helper sets `window.__recording` and `window.__seekRender` before loading. Hide playback controls and stop autonomous clocks during capture. Match the viewport to the scene. The last frame is one interval before the end. Hold important content long enough to be seen.

For React, [animations.jsx](../assets/animations.jsx) exports `Stage` with width, height and duration, `Sprite` with start and end seconds, `useTime()` for seconds, `useSprite()` for local progress, `Easing` and `interpolate`. Import through the project's JSX build. A stage owns the viewport. Its preview supports pause and scrubbing. Its seek mode excludes controls. Place persistent objects outside timed sprites. Test transitions both ways before encoding.

## Time a cut to an existing track

Start with a recording or mix you have permission to use. Work locally. Listen for the clause, pause or impact that transfers attention. Note its actual start in seconds and decide whether the viewer needs a lead-in, a simultaneous event or a reaction. A cue belongs to an idea. Leave space to understand a change. Keep all client media and review files outside this skill.

[Two inks](../examples/register.html) stages the problem for 0.75 s. Guides arrive while both plates stay still. At 1.5 s one plate moves against a fixed reference. By 2.75 s there is a single edge, held through 4 s for inspection. This works for a small error viewers might miss in motion. A position scrubber should instead track the pointer immediately.

For a four-second local test prepare a WAV with matching beats. Use the [sample cue list](../examples/register.json) or change its times to match the mix. The study reads the four IDs in order. Other scenes can use their own lowercase IDs. Set `window.__usesCues=true`, read `window.__cues` and draw the state appropriate to the absolute time in `window.__seek(t)`. Use increasing nonnegative times strictly inside the cut. Test a seek backwards.

```sh
node scripts/track.mjs examples/register.html "$MIX" examples/register.json "$OUT/review.html"
node scripts/motion.mjs examples/register.html "$OUT/register.mp4" 4 960 540 24 --audio "$MIX" --cues examples/register.json
```

Open the private review in a browser. It embeds the entire supplied track and self-contained scene and seeks with the [media clock](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime). Use a synchronous drawing function for live scrubbing. Preview captions mark beats. Supply actual captions in the requested format separately. No audio or captions are synthesized. Browser format support varies. If the browser cannot decode the file, a silent timeline still supports inspecting cues. Verify playback in a compatible browser or the decoded export before claiming audio sync. For long cuts check storage and in-memory size before embedding.

The MP4 exporter can take a local WAV, MP3, M4A, AAC, FLAC or Ogg independently of a cue list. It pads a shorter mix with silence and rejects a longer one instead of cutting off a word. Adjust the cut or edit the mix deliberately. GIF has no audio. Exports without a supplied track are silent.

## Review the decoded result

[The last crossing](../examples/beacon.html) keeps the tower in silhouette and lets its beam move attention across the water. The reflection changes direction with it. Compare the light, horizon and silhouette before and after the eight-second wrap. [Scene decisions](scene/index.md) covers when to use geometry, shadows, atmosphere or a cheaper cue. A loop needs a clean return. A narrated sequence may need a closing hold instead.

The helper verifies codec, dimensions, decoded frame count and duration. Watch the actual file at speed. Inspect the opening, intermediate states, each transition, last frame and loop boundary. For a quick sample use `ffmpeg -i "$VIDEO" -vf "fps=3,scale=360:-2,tile=3x3" "$OUT/sheet-%03d.png"` and target exact frames around cuts separately. Look for fallback fonts, unintended slivers, missing layers, overlay controls, tool marks and unwanted end cards. Check audio again after any conversion.

Compare decoded sound transients to the intended frames near the beginning and end. Check on headphones and speakers where possible. Visual review or a matching duration alone cannot establish sync.

## Interrupt a gesture

Separate three moments. When does the outgoing control stop accepting input? Where does focus go? When do the last pixels disappear? Try moving outside before release, pointer cancellation, touch after hover and a keyboard reversal halfway through close. Keep one current panel. Resume from the visible pose when useful. Supersede old callbacks and stop idle work on hide or teardown. Return twice after changing orientation and loading fonts. Watch for stale pinned gaps or doubled listeners.

For an award, let the surface acknowledge contact, identify the recipient on confirmation and settle on the new score. Give each effect a purpose, a region it can occupy and a stopping point. Can keyboard focus or a persistent touch callout reveal the same detail? Keep a readable still. Compare the moment of contact with the first frame a spectator could reasonably trust.

## Plan around the material

For a multi-source sequence, sketch a row per shot with its claim, asset and permission, safe crop, entry and exit, frame range and fallback. Inspect actual assets before fixing duration or composing the transition. Remove an unsupported claim when the needed evidence is missing. Try portrait, late fonts and loss of the most important image. Use named beats relative to one clock. Preserve the final hold after editing the opening.

Count shared frames once. Two 60-frame shots with a 12-frame overlap run for 108 frames. A 12-frame overlay at a hard cut leaves 120. At 24 fps the final frames are 107 and 119. Keep captions tied to the source through trims and speed changes. Seek directly, backward and by playback to the same frame. Check the last complete word. See [cut checks](fidelity/artifact-detection.md).

### Inspect a local cut

For a trusted local MP4 or GIF, save a plan like the following. Shots are positive lengths in frames. Overlaps apply to successive joins. Omitted trailing joins are hard cuts. Keep at least one unshared frame in each shot. Overlay positions use the output timeline and do not change its length.

```json
{"shots":[60,60],"overlaps":[12],"overlays":[{"start":78,"frames":12}]}
```

Run `node scripts/cuts.mjs film.mp4 plan.json new-review-directory`. The destination must be new. FFprobe verifies the decoded frame count. FFmpeg extracts the first frame, neighborhoods of each boundary and the last two frames. Open index.html and check the actual pictures. frames.json lists zero-based indices and half-open shot ranges. Allow disk space for full-size PNGs. For variable frame rate sources the indices count presented frames. Use the source timestamps for timecode. Inspect captions and listen separately.
