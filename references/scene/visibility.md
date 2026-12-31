# Shadows, reflection and transport

Anchor the object first. Move it a small distance off the floor and look for the cue that proves the gap. Rotate a glossy object until its contour faces the sky. Pan the reflector out of view. These tests expose three different problems.

## Shadows and occlusion

| Choice | Where it earns its cost | Test or fallback | Starting point |
| --- | --- | --- | --- |
| Shadow Maps, Shadow Bias / Slope Bias | Compare the light's stored depth with the shaded surface. Tune constant bias and angle-dependent offset for self-shadowing on slopes. | Too little produces stripes. Too much detaches feet. Check both silhouettes and grazing surfaces at final resolution. | Prototype |
| Cascaded Shadow Maps (CSM), Cascade Blending | Divide a large sunlight frustum into ranges and spend more texels near the viewer. Overlap samples across the split. | Walk backward. Look for popping, crawling texels or an obvious resolution boundary. Stabilize the fit before increasing resolution. | Check the platform |
| Virtual Shadow Maps | Allocate fine shadow pages where visible pixels demand them. | Track cache invalidation under moving foliage, lights and deforming objects. Bound dynamic casters when memory spikes. | Check the platform |
| PCF Soft Shadows, PCSS (Percentage-Closer Soft Shadows) | PCF averages comparison results. PCSS estimates blocker distance to vary filter width, useful for a penumbra that opens away from contact. | Compare a post at the ground and at its tip. Large kernels cost samples and can bleed under thin blockers. | Check the platform |
| Contact Shadows, Screen-Space Shadows | Add short depth traces under a rim, foot or tread missed by a coarse map. | Orbit the view. Screen information vanishes beyond the edge. Keep a stable larger shadow. | Art direction |
| Distance Field Shadows, Capsule Shadows | Trace approximate distances against shape fields for soft occlusion. A few limb-aligned capsules can ground a moving figure under diffuse light. | Check a thin railing or a kneeling pose. A coarse proxy can hover or intersect. | Check the platform |
| Ray-Traced Shadows, RT Shadows | Sample visibility toward an emitter with a ray-capable renderer. Increase source size for softer edges. | Check animated noise and transparent blockers. Use shadow maps for the main emitter when ray cost dominates. | Check the platform |
| Cloud Shadows | Project slow, broad attenuation consistent with wind and solar direction. | Watch a hillside and the cloud layer together. Keep critical route markings readable at the darkest moment. | Art direction |
| Ambient Occlusion (AO), Baked AO, Micro-Shadowing | Darken indirect exposure in confined regions. Bake stable cavities. Use small-scale visibility for detail normals when supported. | Inspect flat color and direct light separately. Repeatedly multiplying darkness into albedo, GI and contact shadows stains edges. | Art direction |
| SSAO, HBAO+, GTAO, Horizon-Based Occlusion | Estimate openness from nearby screen depths. Horizon methods search angular slices. HBAO+ and GTAO use different estimators. | Tune radius to actual scene scale. Thin halos, dark outlines and edge loss show up when panning. Reduce radius before raising sample count. | Check the platform |
| Ray-Traced AO (RTAO), Distance Field AO | Use wider scene visibility when important occluders sit off camera. A mesh-distance representation can trade fine detail for coverage. | Compare narrow joints and moving silhouettes. Don't add blanket AO to an already resolved indirect solution. | Check the platform |
| Specular Occlusion | Reduce environment reflections where nearby geometry blocks the reflected lobe. | Watch a polished panel underneath a shelf. Diffuse occlusion alone can incorrectly erase a visible highlight. | Check the platform |

For a concrete implementation see [distance field occlusion](https://dev.epicgames.com/documentation/en-us/unreal-engine/distance-field-ambient-occlusion-in-unreal-engine) and [virtual shadow maps](https://dev.epicgames.com/documentation/en-us/unreal-engine/virtual-shadow-maps-in-unreal-engine).

## Reflections

| Choice | Where it earns its cost | Test or fallback | Starting point |
| --- | --- | --- | --- |
| Fresnel, Specular Highlights, Glossy Reflections | View angle changes reflectance. For water, make grazing views reflect more sky. Use roughness to broaden reflected light on satin. | Rotate the view, holding the light still. A painted white stripe stuck to the object breaks the illusion. | Art direction |
| Reflection Probes, Reflection Captures | Store the environment from representative points for inexpensive indirect specular light. | Refresh when surroundings change. Place captures on both sides of a major room boundary. | Prototype |
| Box-Projected / Parallax-Corrected Cubemaps | Intersect the reflection direction with a local room proxy before sampling the map. | Walk along a wall. A box stabilizes flat walls more than irregular objects. Watch seams when crossing volumes. | Check the platform |
| Planar Reflections | Use a reflected camera for an important flat mirror or calm water surface. | Check clipping close to the plane. Budget another scene view and cap recursion. | Prototype |
| Screen-Space Reflections (SSR), Hi-Z SSR | March reflected rays through the visible depth buffer. A depth hierarchy skips empty spans. | Pan past the edge and reveal a previously hidden object. Fade to a capture when thickness or hit confidence fails. | Check the platform |
| Stochastic SSR | Sample a rough lobe with varying directions. Filter the estimates spatially and over time. | Test slow movement and sharp text in reflection. History can blur or drag a newly revealed sign. | Check the platform |
| Ray-Traced Reflections, RT Reflections, Hybrid Reflections (SSR + RT Fallback) | Trace missing or important offscreen hits in scene geometry. Use a screen hit first only if it is reliable. | Compare the boundary between methods. Match material response, exposure and fallback color. | Check the platform |
| Specular Anti-Aliasing | Increase effective roughness as the pixel footprint covers more normal variation. | Check a rotating bead of metal or distant wet ground for sparkling. Avoid making close detail uniformly matte. | Check the platform |

## Ray tracing and path tracing

| Choice | Where it earns its cost | Test or fallback | Starting point |
| --- | --- | --- | --- |
| Hardware Ray Tracing, Ray Queries / Inline Ray Tracing | Trace a visibility or reflection query inside an existing shader when the device, scene acceleration data and API support it. | Check actual feature support, acceleration build time and fallback rendering on the slowest target. | Check the platform |
| BVH (Bounding Volume Hierarchy), TLAS / BLAS | Skip entire bounds when a ray misses them. Typical two-level structures place instances above local mesh hierarchies. | A moved instance and a deformed mesh have different update costs. Profile refits and rebuilds separately. | Check the platform |
| RT Global Illumination (RTGI), Path Tracing | Use sampled indirect paths for moving light. Render a converged still or a crop as a reference for faster approximations. | Compare shadowed color and small bright sources at fixed exposure. Rendering more samples is often impractical for an interactive preview. | Check the platform |
| RT Translucency, RT Caustics | Refract through a convincing thickness. Focused light patterns from reflection or refraction may need dedicated sampling. | Check the exit interface, index of refraction and energy. A projected caustic pattern is a visual approximation. | Check the platform |
| Importance Sampling, Blue Noise Sampling | Spend directions where light or reflectance contributes most. Distribute residual error to avoid obvious clumps and bands. | Compare equal sample budgets. Noise shaping alone cannot correct biased weights or missed paths. | Check the platform |
| Denoising, SVGF / Temporal Denoiser, NRD-style Denoising | Reproject compatible history and use local variance and scene guidance to preserve boundaries. Check the library's required motion, normal, depth and hit-distance conventions. | Test a camera cut, hair, particles and moving reflections. Reject invalid history and compare against a higher-sample reference. | Check the platform |

See [acceleration structure guidance](https://developer.nvidia.com/blog/best-practices-for-using-nvidia-rtx-ray-tracing-updated/) and [NRD integration](https://github.com/NVIDIA-RTX/NRD). Sampling rays in a hand-written shader does not establish hardware acceleration.

## An annotation that belongs to an object

In Beacon, imagine naming the lamp. An object label should vanish when the tower blocks the lamp. A navigation instruction still belongs on screen. Choose among a screen overlay, a surface in perspective and geometry with depth. For a small number of labels, test a camera ray up to each anchor against simplified occluders on camera or object changes. Measure before adding more rays. Keep a named list for keyboard selection and a fallback without WebGL. Orbit behind the target, select from the list, resize, restore the scene and check the first reveal for stalls or a label attached to the wrong surface. Release obsolete scene resources.
