# Reconstructing a moving scene

## Spatial and temporal upscaling

A spatial pass can operate on a single resolved frame. A temporal pass can collect different observations of the same surface across frames. Use the renderer’s documented integration for the exact platform, version and mode. Check support for TSR, DLSS Super Resolution, XeSS or FSR on the target. The FSR family includes spatial and temporal approaches. A standalone photo lacks a renderer’s history and geometry.

Compare native rendering, a simple spatial resize and the available reconstruction mode at equal display size, exposure and camera path. Measure both GPU cost and the ability to read small moving details. Disable duplicate sharpening and check whether the reconstruction pass already supplies anti-aliasing.

## Temporal reprojection and motion vectors

Check the [integration’s input conventions](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-temporal/) for depth direction, velocity sign, units, jitter, exposure, render extent and display extent. Visualize a stationary background during a pan, then a moving object with the camera still. Reproject a recognizable point to its previous location. A uniform offset suggests a coordinate or jitter mismatch. Missing motion on a waving flag suggests that vertex deformation needs previous positions too.

Inspect alpha-blended particles, water, glass and reflections separately. When supported, supply reactive or transparency masks for effects that lack reliable correspondence. Follow the [history checks](temporal-stability.md). Draw crisp interface layers at display resolution using the integration’s required composition order.
