# Choose a technique by the missing cue

Name the observation first. “The boat looks pasted on” invites a contact line, a reflection broken up by waves or a change in relative movement. “Add ray tracing” skips that diagnosis. Try the least expensive change that could make the cue convincing at delivery size.

| Question | Open this part | First experiment |
| --- | --- | --- |
| What deserves the eye first? | [Light](light.md) | Hide fill lights. Check shape and direction in grayscale. |
| Does it touch the ground or belong in the mirror? | [Shadows, occlusion, reflections and ray tracing](visibility.md) | Move the caster and then the camera. See which cue slips. |
| What is it made of? Does its edge hold up? | [Materials, geometry and texture](surface.md) | Turn a long light across it and compare near and far silhouettes. |
| Where am I and what moves here? | [World, atmosphere, water and nature](world.md) | Find the route with clutter hidden. Restore evidence of weather, use and scale. |
| Where is the camera? Why does the image crawl? | [Camera, grading, anti-aliasing and upscaling](camera.md) | Hold exposure, pan past fine detail, stop, inspect edges and histories. |
| Does a press feel immediate? Is weight, contact or direction clear? | [Game feel, animation, physics, effects and sound](movement.md) | Isolate the input, outcome and recovery. Replay with feedback layers disabled. |
| Does it keep up? | [Performance](performance.md) | Measure a repeatable path on target hardware, including a cold run. |

## How far to take an idea

- **Visual language** travels across media. Value hierarchy, composition, material cues, motivated light, staging and timing can help a sketch, illustration or interface. A hard-edged selected state can be clearer than simulated lighting.
- **Build with the available medium.** Try an input state machine, layered audio, instancing, a normal map, fog or a camera move when it solves something visible. Check fallback, motion preferences, scale and cost. Start with [worked studies](../studies.md).
- **Engine vocabulary** helps specify and diagnose work. DDGI, ReSTIR, virtual geometry, temporal reconstruction, frame generation and vendor systems have different prerequisites. Confirm platform support, integration requirements and licensing before choosing them. No engine, GPU SDK, commercial plug-in or implementation of those named systems comes with this library.

Use `node scripts/ideas.mjs "contact shadows"` or `node scripts/ideas.mjs "input buffering"` from the skill folder. Each result points to a small group of related choices, how to apply them and a way they can fail. Terms are options. Skip the entire section when nothing in the work calls for it.

The [searchable offline guide](../../gallery/techniques.html) filters by subject and starting point. The seven chapters group 344 distinct terms into 156 decisions. Cloud shadows appear under both light visibility and weather. The search returns a few matches with a file and line number. Read the matching row or section as needed.

## Worked comparison

In [The last crossing](../../examples/beacon.html) water, a rotating beam and a striped silhouette give an eight-second loop its place and direction. Inspect the lamp at its brightest, the reflection as the beam turns away and the cut back to frame zero. Compare the static fallback. The WebGL study uses a distance field and procedural shading. Its reflections and shafts approximate the scene. It demonstrates a visual decision and deterministic capture, without asserting hardware ray tracing, real fluid simulation or a live frame rate on a target device.
