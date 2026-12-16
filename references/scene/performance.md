# Performance decisions

## Find the bottleneck before choosing a feature

Choose the display, the low-end device and the worst plausible scene. Record a reproducible camera or input path. Separate a cold launch, a warm repeat and sustained use. Use the slow frames as evidence. At 60 Hz a refresh interval is about 16.67 ms and at 120 Hz it is about 8.33 ms. Input, simulation, rendering and presentation contend for that time. Pipelined CPU and GPU measurements may overlap.

| Choice | Diagnostic and action | Check the trade | Starting point |
| --- | --- | --- | --- |
| Frame Budget, GPU Profiling | Compare CPU submission, simulation, GPU pass times and actual presentation intervals. Reduce internal resolution briefly to isolate pixel cost. | Record frame-time percentiles and spikes. A browser RAF interval measures scheduling, not a GPU pass. Label the device class without disclosing private hardware details. | Prototype |
| Draw Call Batching | Combine compatible state or instance repeated geometry when submission is the limit. | Compare CPU time and visible triangles. Very large groups reduce culling precision. Preserve transparent draw order. | Prototype |
| Overdraw Reduction, Variable Rate Shading | Inspect overlapping layers, masked cards and fill. Tighten geometry, cull invisible layers or reduce shading rate in low-detail supported regions. | Check foliage, thin lines, faces, HUD, text and moving focus. A cheap full-screen pass still touches many pixels. | Check the platform |
| Async Compute, Render Graph | Express resource reads, writes and lifetimes. Try overlapping independent work or reusing transient memory. | Inspect queue waits and barriers. Competing for the same bandwidth can make parallel work slower. | Check the platform |
| Shader Caching, PSO Precaching | Separate shader compilation from pipeline state creation. Warm representative combinations of shaders, render formats and fixed state before high-pressure interactions. | Replay from a cold cache to catch first-use hitches. Bound variant counts and startup cost. | Check the platform |
| Memory Streaming, Bindless Rendering | Prioritize resources for near-future use. Where supported, index resident resources through descriptors to reduce repeated bindings. | Track peak residency, stale handles and eviction. Bindless access does not remove resource lifetime or synchronization rules. | Check the platform |

## Quality ladder

Preserve the subject's silhouette, input response and legible text. For a fill bottleneck, first isolate expensive full-screen effects, reflection quality, transparent coverage and fog resolution. For CPU pressure isolate simulation, layout and submissions. For memory pressure inspect large surfaces, resident textures, streaming budgets and temporary buffers. Change one thing per measurement and retain a visual comparison. Keep a stable fallback for missing features, motion preferences and context loss.

For interactive web work, start with [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices). For engine work use the target's profiler, for example [the Unity GPU profiler](https://docs.unity3d.com/Manual/ProfilerGPU.html). A screenshot or nominal frame count from an offline encoder cannot substantiate a live performance claim.
