# Surfaces, geometry and detail

Pick the viewing distance first. Read a ceramic spout in silhouette before adding scratches. Rotate a long rectangular light to test the glaze. Then step back to the size someone actually sees. A five-pixel icon needs a decisive contour more than a BRDF.

## Material response

| Choice | Build | Stress test | Starting point |
| --- | --- | --- | --- |
| PBR (Physically Based Rendering), GGX / Microfacet BRDF | Separate the incoming light from material response. A microfacet distribution shapes the reflected lobe. Use a plausible reference under neutral light. | Try a broad highlight and a small source. PBR parameters cannot rescue inaccurate scale or flat lighting. | Prototype |
| Metallic / Roughness Workflow, Albedo / Base Color | Separate bare conductor from dielectric. Base color tints metal reflection or describes dielectric diffuse color. Use metal masks for chipped paint on metal. | Inspect base color without a baked-in shine or hard shadow. Decode color textures as color and scalar maps as data. | Prototype |
| Roughness Maps, Multi-Scatter Energy Compensation | Vary highlight spread at handling points. A supporting BRDF can account for energy lost between microfacets on very rough conductors. | Compare against a uniform material in the same environment. Don't brighten base color to compensate twice. | Prototype |
| Normal Maps, Detail Normal Maps | Perturb the shading direction for dents or fine weave, using an appropriate normal blend. | Check tangent basis, green-channel convention and grazing light. Normals cannot change a silhouette. | Prototype |
| Height Maps, Parallax Occlusion Mapping (POM) | Sample relief along the view ray for recessed joints on a planar patch. | At grazing angles inspect swimming, grazing cost, UV edges and missing silhouette. Switch to simpler shading at distance. | Check the platform |
| Displacement, Tessellation, Micro-Displacement | Move real vertices when relief must change the contour. Subdivide according to screen footprint, including at seams. | Check cracks, displaced bounds, shadow agreement and triangle count. A distant wall can fall back to normals. | Check the platform |
| Clear Coat, Anisotropy, Sheen | Use a second smooth lobe over lacquer, tangent-aligned highlights on brushed metal, or grazing fabric reflection on velvet. | Rotate a light. The brush direction should follow the object. Stacking all three can turn cloth into plastic. | Prototype |
| Thin-Film Iridescence | Let thickness and angle shift the reflected color of a soap bubble or coated lens. | Test head-on and grazing views. A screen-fixed rainbow lacks the relationship to the surface. | Prototype |
| Subsurface Scattering (SSS), Screen-Space Subsurface Scattering | Let short-range light spread inside wax or skin. Keep sharp surface reflection separate and respect object masks. | Look for light bleeding across silhouettes or smoothing facial detail. Calibrate scattering to object scale. | Check the platform |
| Translucency, Two-Sided Foliage Shading, Transmission | Separate thin diffuse backlight through a leaf from directional refraction through clear glass. Define front and back behavior and thickness. | Test a backlit edge, sorting through multiple panes, and objects behind them. Lowering opacity cannot reproduce refraction. | Prototype |

[Filament's material guide](https://google.github.io/filament/notes/material_properties.html) and [rendering equations](https://google.github.io/filament/Filament.html) are useful when moving beyond the visual brief.

## Surface history

| Choice | Build | Stress test | Starting point |
| --- | --- | --- | --- |
| Triplanar Mapping, Tileable Textures | Weight three world or object projections by the normal for irregular rock. Use a repeating patch without visible seams. | Check moving pieces for sliding, diagonal blur and excess samples. A clean UV layout often wins on designed products. | Prototype |
| Layered Materials, Material Blending, Vertex Color Blending, Height-Based Blending | Paint broad material regions per vertex and use relative height for crevices where sand meets stone. | Inspect sparse mesh regions, hard borders and intermediate normals. Avoid a muddy linear transition between incompatible scales. | Prototype |
| Detail Textures, Texture Atlases, Trim Sheets | Layer small grain at near range. Pack related elements together or run repeated edge profiles along a shared strip. | Inspect padding and mips for color bleed. Unique labels need enough texel density to read. | Prototype |
| Texture Bombing / Anti-Tiling, Stochastic Texturing | Break large repetitions with transformed patches or randomized sampling. Preserve structure such as timber direction. | Check seams, contrast loss, directional details and cost at grazing angles. Never mirror writing or signage. | Check the platform |
| Decals, Deferred Decals, Mesh Decals | Place a localized repair, road marking or stain. Project into supported material buffers or fit geometry to a curved receiver. | Watch projection onto nearby objects, z-fighting, sorting, overdraw and unsupported channels. | Prototype |
| Wear & Tear / Edge Wear, Curvature Maps | Let repeated contact polish protrusions. Use curvature only to locate candidates for the mask. | Check where hands and tools really touch. Uniform bright edges make an unused object look implausibly distressed. | Art direction |
| Weathering, Grime / Dirt Masks, Moss / Age Layers | Follow drainage, sheltered recesses, shade and age. Use broad history first and fine variation second. | Rotate the asset in the scene. Growth should still make sense relative to gravity, moisture and sun. | Art direction |
| Wetness / Rain Puddles, Snow Accumulation | Pool water in depressions and vary roughness at drying edges. Accumulate snow on supported surfaces, broken by shelter and traffic. | Inspect slopes and undersides. A uniform glossy or white overlay loses the cause. | Art direction |
| Procedural Materials | Derive strata, grain or fibers from object coordinates and real scale. Use a seed for repeatable export. | Look for swimming under motion and aliasing at distance. Bake a texture when procedural evaluation exceeds budget. | Prototype |

## Shape, simplification and delivery

| Choice | Build | Stress test | Starting point |
| --- | --- | --- | --- |
| Silhouette Detail, Bevel / Chamfer Edges | Change the outside contour where recognition depends on it. Catch a narrow physical highlight on manufactured edges. | Inspect against contrasting backgrounds. At reduced size, keep the distinct cutout and remove invisible subdivisions. | Art direction |
| Weighted Normals, Smoothing Groups | Keep broad panels visually flat across small chamfers. Split shading at deliberate hard transitions. | Rotate a strip light and watch for waves, seams and mismatches with a baked normal map. | Prototype |
| Kitbashing, Modular Assets | Assemble authorized parts using consistent units, origins and connections. Reserve unique shapes for landmarks. | Walk the joints, compare scale and test collision. Repeated identical damage exposes the kit. | Art direction |
| Level of Detail (LOD), Mesh Simplification, HLOD (Hierarchical LOD) | Reduce detail by projected size. Replace distant groups with combined proxies when object count dominates. | Compare outlines, materials and lighting across a switch in both directions. Choose hysteresis if thresholds chatter. | Prototype |
| Virtual Geometry (Nanite-style), Meshlets / Cluster Culling | In a supporting engine select visible clusters at useful precision. Small mesh groups also permit finer culling independently of virtual geometry. | Profile tiny triangles, masked surfaces, deformation support and streaming. This is not a generic WebGL switch. | Check the platform |
| GPU-Driven Rendering, Indirect Draw | Produce visible draw arguments on the GPU to reduce host submission for many objects. | Check counters, synchronization and fallback API support. Avoid a readback per object. | Check the platform |
| Instancing, Hierarchical Instanced Meshes | Reuse a mesh across transforms and vary tint or growth by instance. Group spatially for efficient rejection. | A huge batch with one loose bound may still submit invisible trees. Inspect per-view work. | Prototype |
| Billboards, Impostors, Octahedral Impostors | Substitute a camera-facing image or sample pre-rendered views over directions for distant shapes. | Circle the asset to expose flatness, blending and lighting errors. Keep real geometry up close. | Prototype |
| Frustum Culling, Distance Culling, Occlusion Culling, Hi-Z Occlusion | Reject objects outside the view, too small to matter or fully behind nearer geometry. Hierarchical depth permits conservative region tests. | Fly around corners. Inflate bounds for animation and avoid stale visibility after a cut. Never cull important distant guidance by accident. | Check the platform |
| Streaming, Texture Streaming, Mipmapping | Load content around upcoming views. Lower-resolution mip levels stabilize fine detail at distance. Keep critical silhouettes and signage available. | Teleport into a cold area. Check blurry arrivals, memory peaks, mip bias and stalls. | Prototype |
| Virtual Texturing, Runtime Virtual Texturing | Page small texture regions on demand. A runtime cache can combine terrain layers and projected marks. | Check page misses and invalidation as a moving object changes a layer. Small assets rarely justify the management cost. | Check the platform |

See [hierarchical proxies](https://dev.epicgames.com/documentation/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine) and [WebGL resource guidance](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices).
