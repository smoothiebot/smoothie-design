# Place, weather and living systems

Block a route from a landmark to a destination. Test it without decoration at the player's eye level. Then add only environmental changes that explain distance, movement or use. In an overhead planner, a crisp obstruction can say more than mist.

## Atmosphere and sky

| Choice | Build | What can break | Starting point |
| --- | --- | --- | --- |
| Physical Sky Atmosphere, Rayleigh Scattering, Mie Scattering | Use a consistent sun direction. Molecular scattering contributes the blue daylight sky. Larger particles contribute directional haze and glare near the sun. | Match sky, ground shadows and reflections at sunrise and noon. A baked sky with a second sun breaks orientation. | Prototype |
| Sky Dome, Star Field / Night Sky, Moonlight | For a fixed composition use a painted or procedural distant dome. Let the moon explain a cool edge and reserve high values for useful lights. | Turn the camera. Check seams, horizon height, exposure and whether stars slide with nearby geometry. | Art direction |
| Aerial Perspective, Height Fog, Exponential Height Fog | Compress distant contrast toward the atmosphere. Vary density by altitude to separate low ground from ridges. | Move down into a valley and back up. Avoid fog erasing an urgent marker or filling an interior unintentionally. | Art direction |
| Volumetric Fog, Froxel Fog | Accumulate scattering through space. A camera-aligned grid of volume cells can amortize lighting. | Check low-resolution stepping, jitter and temporal trails behind moving lights. A depth ramp is enough if only separation matters. | Check the platform |
| God Rays / Light Shafts, Crepuscular Rays | Let an opening interrupt a beam in scattering air. Use the resulting direction to identify the opening. | A radial screen effect can collapse when the source leaves the frame. Test that moment and keep the solid silhouette readable. | Art direction |
| Volumetric Clouds, Cloud Shadows | Tie cloud motion and the moving shadow field to the same wind, shape and sun angle. | Compare planes at two elevations. Limit expensive marching on a small target. | Check the platform |
| Weather System, Wind System, Rain / Snow Particles | Use a shared state for wind direction, gusts, precipitation and slower accumulation. Give near and far particles plausible parallax. | Look from shelter and cross a roof line. Snow through ceilings and dry puddles break continuity. | Prototype |
| Dust / Haze, Heat Shimmer | Catch dust in backlight. Refract small regions near heated surfaces, with a stable reference behind the distortion. | High contrast patterns reveal aliasing. Keep UI outside the distortion pass and provide a calmer motion option. | Art direction |

[Volumetric fog guidance](https://dev.epicgames.com/documentation/en-us/unreal-engine/volumetric-fog-in-unreal-engine) is specific to one renderer. Compare depth and temporal cost on the actual target.

## Water

| Choice | Build | What can break | Starting point |
| --- | --- | --- | --- |
| FFT Ocean, Gerstner Waves | Choose a spectral field for broad, varied ocean scales, or a few directional waves with horizontal and vertical displacement for art-directed swells. | Check repeating tiles at the horizon and folded crests when steepness is too high. Simple height waves can suffice at a distance. | Check the platform |
| Flow Maps, Ripples | Advect local details around obstacles using a vector field. Emit expanding rings where an object disturbs a surface. | Inspect texture stretching at resets, and match ring timing to the impact. A random pulse gives the wrong cause. | Prototype |
| Water Reflections, Refraction, Depth-Based Water Color | Mix reflected sky and transmitted light by view angle. Use path length in water to attenuate color. | Distinguish optical path from camera depth. Guard foreground pixels and missing screen-space data at the shore. | Prototype |
| Foam, Shoreline Waves | Place foam at breaking crests, wakes and shallow interactions. Let it decay after a crest recedes. | Inspect tiling, a moving shoreline and the scale of bubbles. Uniform perimeter glow flattens the bank. | Art direction |
| Water Caustics, Underwater Fog | Focus transmitted patterns on illuminated submerged surfaces. Attenuate distant underwater contrast and long paths. | Test objects entering shadow. Avoid projecting highlights onto dry rock or through blocked light. | Check the platform |
| Wet Surfaces | Let shallow films broaden or sharpen reflections according to surface texture. Keep drainage and sheltered patches distinct. For wet pavement try a long lamp reflection broken by drier aggregate. | A post-process sheen on every surface can make timber look metallic. Compare against a dry patch under the same sky. | Art direction |

[Water simulation notes](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) distinguish geometric waves from smaller shading changes.

## Foliage and nature

| Choice | Build | What can break | Starting point |
| --- | --- | --- | --- |
| Foliage Wind Animation, Vertex Wind, Pivot Painter | Pin roots with a vertex mask. Animate broad trunk motion before branches and leaf flutter. Encoded pivot and hierarchy data can rotate articulated parts in a shader. | Check contact at the base, shared gust direction and bounds when displaced. Avoid synchronized copies. | Check the platform |
| Grass Instancing, Grass Interaction | Vary height and phase per clump. Bend nearby stems with a passing object and let them recover. | Measure fill cost at eye height. Use coarser ground cover in the distance. | Check the platform |
| Tree Impostors, Dithered LOD Transition | Replace distant trees with view-dependent cards. Cross-fade geometry coverage if the reconstruction path resolves the pattern. | Orbit and approach. Dither can shimmer without temporal accumulation. Check shadows during the transition. | Check the platform |
| Foliage Translucency, Leaf Backlighting, Alpha-to-Coverage | Use a thin transmission response toward the light. Under multisampling convert edge opacity to sample coverage for cutouts. | Check front and back faces. Coverage depends on MSAA and does not solve transparent sorting. | Check the platform |
| Procedural Scattering, Biome Rules, Ground Cover, Rocks & Debris Scattering | Use slope, water, altitude and exposure as placement inputs. Group large forms first and leave travel lanes open. | Fix the seed for review. Vary the view to catch floating stones, repeated spacing and obscured entrances. | Prototype |
| Terrain Blending, Landscape Layers | Carry soil color and roughness into embedded objects. Blend by height or slope where surfaces meet. | Step close and pull back. Check for stretched vertical walls, abrupt mip changes and excessive layer cost. | Check the platform |

## World building

| Choice | Build | What can break | Starting point |
| --- | --- | --- | --- |
| Composition, Leading Lines, Value Hierarchy | Let material seams, light or paths converge on a decision. Reserve contrast for what matters first. | Turn the camera away from the intended approach. A strong route remains legible without the perfect hero angle. | Art direction |
| Color Scripting, Silhouette Readability, Scale Reference | Plan tonal changes across locations. Give a landmark a recognizable cutout and a known object nearby for scale. | Test under alternate lighting, in grayscale and at thumbnail size. Color alone should never identify a mandatory route. | Art direction |
| Set Dressing, Environmental Storytelling, Clutter / Props | Arrange traces of a specific recent action. Wet tracks ending at an ajar greenhouse are stronger evidence than scattered tools. | Remove props until the story changes. Keep collision, interaction affordances and reading order clear. | Art direction |
| Spline Tools, Road Generation, Landscape Sculpting | Shape the terrain around traversable curves. Set grades, cambers, transitions and drainage by vehicle or pedestrian needs. | Travel both ways at intended speed. Check seams, camera clearance and abrupt grade changes. | Prototype |
| Procedural Content Generation (PCG), Level Instances | Combine repeatable authored units with deterministic rules and hand-edited landmarks. | Rebuild from seed. Confirm connectivity, exclusion zones and that special locations remain distinct. | Check the platform |
| World Partition / Streaming, Open World Streaming, Data Layers | Load space in cells and separate scenario variants or event states. Keep required dependencies available for upcoming movement. | Sprint, teleport, save and reopen across a boundary. Watch collisions, audio state and visible pop-in as cells load. | Check the platform |

For streaming design see [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine). A small fixed environment rarely needs world partitioning.
