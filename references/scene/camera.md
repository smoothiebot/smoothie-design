# Camera, color and time

Frame a single proof of the intended experience, then move the camera through the shot. A stable horizon, recognizable silhouette and readable action tend to survive more hardware than a stack of lens effects.

## Capture and display

| Choice | Build | Stress test | Starting point |
| --- | --- | --- | --- |
| Focal Length / Sensor Size, Cine Camera | Choose distance for perspective and the lens and gate for framing. Compare a close wide portrait with a distant tighter one at equal face size. | Changing focal length alone from the same position changes field of view. Check the crop at the delivery aspect. | Art direction |
| Physical Camera (Aperture, Shutter, ISO), EV100 Exposure | Aperture affects light and focus depth. Shutter duration changes light and motion integration. Sensitivity changes the mapping. Use a fixed exposure value referenced to ISO 100 for controlled comparisons. | Many engines decouple these controls. Inspect exposure and motion blur independently before promising a physical result. | Art direction |
| White Balance, Color Grading, LUTs | Neutralize unwanted casts first. Shape mood and separation afterward. Apply a lookup table in its intended color space and transfer function. | Inspect neutrals and saturated colors. A transform in the wrong space may crush or clip values. Keep brand-critical UI independent. | Art direction |
| HDR Rendering, Tone Mapping, Filmic Tone Curve | Keep scene calculations in high-range linear light. Compress highlights and shape shadow rolloff when transforming for a display. | Check gradients and highlight texture on the target. A floating-point buffer alone does not deliver an HDR file or display. | Prototype |
| ACES, AgX | ACES is a color management system with output transforms. AgX is a view transform option in supporting tools. Compare render views with matched inputs and exposure. | Record the actual transform. A fitted shader curve is not a complete ACES workflow. Avoid applying a second display conversion. | Check the platform |
| Auto-Exposure / Eye Adaptation, Local Exposure | Adapt luminance across a doorway, or preserve local contrast across large lighting differences. Bound the rate and range. | Move a white panel past the lens. Check pumping and halos. Lock exposure for matched cuts and comparisons. | Prototype |
| Depth of Field (DoF), Bokeh | Hold focus on the part that changes. The aperture and lens influence out-of-focus highlight shapes. | Check foreground edges, hair and transparent layers. An interface someone must read needs a sharp plane. | Art direction |
| Bloom, Lens Flare, Anamorphic Flare | Scatter intense local highlights gently. Add directional lens artifacts only when the depicted optical system supports them. | Disable the effect and verify the source still feels bright. Look for washed-out contours, false light and obscured copy. | Art direction |
| Motion Blur, Per-Object Motion Blur | Integrate a shutter interval to express speed. Independent object velocities keep stationary surroundings crisp. | Inspect thin moving parts, reversals and camera cuts. Keep HUD and focus indicators sharp. Offer a low-motion mode. | Art direction |
| Chromatic Aberration, Lens Distortion, Vignette | Model an identifiable lens or period process. Apply distortion with adequate overscan. | Inspect corners, thin rules and text. Remove any effect responsible for color fringing or loss of functional content. | Art direction |
| Film Grain, Sharpening | Add grain at viewing scale for material character, or recover contrast lost after resizing. Review compression afterward. | Compare a moving gradient and small text. Grain can consume the bitrate. Excess sharpening adds halos and flicker. | Art direction |
| Camera Shake | Stage the impulse, damping and recovery around a specific event. | Keep cursor and HUD independent. Make the cause understandable without camera movement. | Art direction |

[Blender display transforms](https://docs.blender.org/manual/en/5.0/render/color_management/displays_views.html) provide a reference for comparing view transforms. Inspect the final encoded file outside the authoring viewport.

## Anti-aliasing and upscaling

| Choice | Build | Stress test | Starting point |
| --- | --- | --- | --- |
| MSAA, FXAA, SMAA | Multisample geometry edges when coverage is the problem. Post-process contrast or edge patterns on a resolved image when buffers are limited. | Inspect foliage, small text and shader sparkle. Post filters may soften labels. Multisampling alone misses specular shimmer. | Check the platform |
| TAA (Temporal Anti-Aliasing), Temporal Reprojection, Jitter, Motion Vectors | Offset samples between frames. Map history back with consistent velocities and depth, and reject stale content. | Pan across a fence and reveal a moving subject. Inspect trails, disocclusion and jittered UI. Reset history after a cut. | Check the platform |
| TSR (Temporal Super Resolution), DLSS, FSR, XeSS | Choose a supported reconstruction path for the target device and version. Temporal variants need correct input scale, motion and jitter. Spatial variants have different inputs. | Compare native resolution with the same camera path. Check reactive surfaces, thin lines and transparency. Do not claim a vendor feature on an unsupported device. | Check the platform |
| Dynamic Resolution | Adapt internal shading resolution to observed GPU time within tested bounds. Keep controls at display resolution. | Test rapid cost changes. Use hysteresis and a lower bound to avoid oscillation or unreadable distant objects. | Check the platform |
| Frame Generation | Synthesize display frames between rendered ones only with a supported integration. | Measure native simulation rate and input latency separately. Check cursor, text, abrupt changes and generated artifacts. Higher displayed FPS alone cannot establish responsive controls. | Check the platform |

See [temporal upscaler inputs](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-temporal/) and [frame interpolation](https://gpuopen.com/manuals/fsr_sdk/techniques/frame-interpolation-api/). Compare identical motion at normal speed and step through intermediate frames.
