# Adaptive performance

## Dynamic resolution and frame budget

Choose a real action and replay it on the intended device. At 60 Hz the entire frame has about 16.7 ms. Measure [CPU, GPU and presentation](../scene/performance.md) separately where available. Lower only the scene resolution for a trial. If frame time barely changes, look into simulation, uploads or draw submissions before trading away detail.

For a pixel-bound scene, try discrete resolution steps bounded by a tested minimum and the display size. A scale of 0.75 on each axis shades about 56% as many pixels in that pass. Keep text, hit testing and cursors in their own stable coordinate space. Resize dependent buffers and supply the current extent to reconstruction.

## Hysteresis and quality fallback

Reduce quality after sustained misses, restore it only after a longer period with headroom and leave time between changes. Test entering and leaving a particle burst repeatedly. Watch for pulsing detail, allocation spikes and a drop below the smallest readable target. Consider reducing reflection or shadow cost first if resolution changes hurt the task. On unsupported devices keep a predictable fixed-quality path. For offline capture lock quality so output does not depend on machine load.
