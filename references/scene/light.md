# Light and visibility

Start with a concrete cue. A diner should recognize the pass where food is collected. Try a pool of light that spills across its counter, then check the silhouette with the practical lamp off. A similar pool in a menu UI could fight the prices. Use actual text contrast there.

## Build a light rig

| Choice | What to change | Cost or falsification test | Starting point |
| --- | --- | --- | --- |
| Motivated Lighting, Practical Lights | Let a source in the scene explain the light. A working lamp is a practical. A larger invisible softbox can extend its effect. | Hide the practical. If the shadows point toward an unrelated source, re-block it. | Art direction |
| Three-Point Lighting, Rim Light, Bounce Card / Fill Light | Define one key. Lift its dark side with reflectance or a weaker fill. Add a narrow back edge only where silhouettes merge. | Inspect in grayscale. Equal fills flatten relief. A white rim along every edge reads as a sticker. | Art direction |
| Directional Light, Physical Sun & Sky, Time-of-Day Lighting | Use near-parallel sunlight. Tie sun angle, sky response and shadow length to one clock. | Compare morning, noon and the horizon. A static baked shadow should not stay beside a moving one. | Art direction |
| Sky Light, Skylight Occlusion | Use broad environmental fill. Reduce it where walls or a canopy block the sky. | Walk from outdoors through a door. Uniform blue in a closed room implies a leak. | Art direction |
| Point / Spot / Rect / Area Lights | A point spreads from a compact emitter. A spot restricts the cone. A rectangle or other area source gives width to highlights and penumbrae. | Check a glossy object and the shadow at two distances. Widen the emitter before adding broad blur. | Art direction |
| LTC Area Lights | Linearly transformed cosines approximate integration over polygon lights. Try one long softbox on a brushed object in a supporting renderer. | A highlight approximation does not solve occlusion. Check grazing angles and shadow support. | Check the platform |
| IES Light Profiles, Light Functions / Gobos / Cookies | Use measured angular intensity for a fixture. Use a mask to project a patterned beam through slats. | Verify orientation and falloff. A projected pattern is not physical window geometry. | Check the platform |
| Emissive Lighting | Make a sign bright in the material. Let a supported light transport path illuminate nearby surfaces, or add a matching proxy light. | Disable bloom. Does the counter still catch light? Avoid paying for or doubling both sources. | Art direction |
| Image-Based Lighting (IBL), HDRI Environment Lighting | Use a licensed high-range environment for diffuse fill and reflected surroundings. Rotate it until a long highlight explains the product's shape. | Test both polished and matte samples. Check the horizon, seams, sun alignment and use rights. | Prototype |
| Physically Based Light Units (Lux, Lumens, Candela) | Distinguish light arriving on a surface (lux), total luminous flux (lumens) and intensity in a direction (candela). Pick the unit the engine expects. | Hold exposure fixed. Never paste the same number between different unit types. Verify scale and falloff. | Prototype |
| Kelvin Color Temperature | Choose warmer or cooler source whites relative to the camera balance. Contrast interior tungsten and evening sky when relevant. | Check a neutral surface and skin. Temperature alone cannot describe a colored fluorescent spectrum. | Art direction |
| Light Portals | In a supporting path tracer, guide environment sampling through hard-to-find openings. | Compare interior noise at equal render time. A portal does not replace the sun or emit extra light. | Check the platform |

[Filament's lighting model](https://google.github.io/filament/Filament.html), [LTC research implementation](https://github.com/selfshadow/ltc_code) and [physical light units](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-physical-lighting-units-in-unreal-engine) help distinguish the artistic decision from the renderer's parameterization.

## Indirect light

| Choice | What to change | Cost or falsification test | Starting point |
| --- | --- | --- | --- |
| Global Illumination (GI), Multi-Bounce Indirect Light, Color Bleeding | A red wall can tint a white prop without a second colored lamp. Compare direct light alone with one bounce and then more. | Look for energy loss or exaggerated tint. A contact shadow cannot produce reflected color. | Art direction |
| Baked GI, Lightmaps | Precompute the stable contribution into textures on non-overlapping lightmap UVs. Reserve resolution for high-contrast boundaries. | Check seams and padding at lower mips. Moved furniture and changing sky invalidate old shadows. | Prototype |
| Light Probes, Irradiance Volumes, Spherical Harmonics (SH) Lighting | Samples distributed through space can store low-frequency directional light compactly. Blend neighboring samples for a moving object. | A probe on either side of a wall may mix incompatible rooms. Inspect a moving matte sphere. SH at low order loses sharp reflections. | Check the platform |
| Bent Normals | Store a direction toward unoccluded sky to steer ambient sampling in a crevice. | Compare a bright window against a uniformly lit sky. Keep the shading normal for surface detail. | Check the platform |
| Real-time GI, DDGI (Dynamic Diffuse Global Illumination) | For lights that move, try updating a field of irradiance probes with visibility-aware interpolation over time. | Switch a light rapidly and measure settling, lag, thin-wall leakage and ray cost. The update budget limits responsiveness. | Check the platform |
| Radiance Cache, Surfel GI | Reuse incoming light across samples. Surface elements can carry indirect light where geometry actually exists. | Inspect newly exposed surfaces and moving lights. Stale entries can stay bright after a door shuts. | Check the platform |
| Voxel GI (VXGI) | A volumetric representation can approximate transport through occupied cells. Match cell size to the smallest important separator. | Thin walls disappear in coarse grids. Memory and updates rise with spatial resolution. | Check the platform |
| Screen-Space GI (SSGI) | Use visible depth and color for nearby bounce under a modest budget. | Rotate the source offscreen. Supply a stable ambient or probe contribution for the missing energy. | Check the platform |
| Lumen-style Hybrid GI | Combine screen hits with a persistent scene representation for missing information. Inspect the actual engine's surface coverage and fallback. | Compare screen traces on and off. Avoid promising engine parity for a shader approximation. | Check the platform |
| Light Leaking Prevention | Inspect wall thickness, closed geometry, normal orientation, bake dilation, probe position and visibility weighting. | Recheck from both sides of a closed dark room. Darkening the whole scene hides the cause. | Check the platform |

See [dynamic diffuse probe fields](https://jcgt.org/published/0008/02/01/) and [Lumen technical details](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-technical-details-in-unreal-engine).

## Many lights

| Choice | What to change | Cost or falsification test | Starting point |
| --- | --- | --- | --- |
| Tiled Lighting, Clustered Forward / Deferred Lighting | Cull lights per screen tile, or split further by depth into clusters. Forward shades during geometry drawing. Deferred stores surface data for later lighting. | Profile a close surface in front of distant lights. Inspect list overflow, bandwidth, transparent objects and MSAA constraints. | Check the platform |
| Many-Light Sampling, ReSTIR | Estimate a small set of consequential samples per pixel. Reservoir resampling reuses candidates across neighboring pixels and time. | Test disocclusion and moving emitters. Measure visibility work and stability under motion, including history resets. | Check the platform |
| MegaLights-style Stochastic Lighting | Where available, evaluate a limited sample budget for many overlapping shadowed emitters. Concentrate meaningful sources around the task. | Check tiny moving lights against glossy surfaces. Noise, ghost trails and missing contributors can defeat the effect. | Check the platform |

[Reservoir resampling](https://research.nvidia.com/publication/2020-07_spatiotemporal-reservoir-resampling-real-time-ray-tracing-dynamic-direct) and [MegaLights](https://dev.epicgames.com/documentation/en-us/unreal-engine/megalights-in-unreal-engine) describe different implementation contexts.
