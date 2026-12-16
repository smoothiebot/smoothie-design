# Slides, editable objects and print

Start from the audience's decision. A spoken argument can breathe between reveals while a leave-behind may need evidence, definitions and sources on the page. Test the most crowded page and a representative image early. Use the requested aspect ratio and delivery medium. Adapt the recipient’s master and typefaces where available.

Choose native authoring for complex editable work. With PptxGenJS, choose the slide size, create a slide with `addSlide`, set semantic object names, and use `addText`, `addShape`, `addChart`, `addTable` and `addImage` for their respective objects. Keep source values with charts. Use project metadata and check for default author fields. For a browser presentation, make slides addressable and fit by the smaller horizontal or vertical scale factor. Preserve focus, keyboard navigation and a print view. Keep presenter notes private.

## Optional local exporter

From the skill directory with [browser dependencies](verification.md) installed,

```sh
node scripts/slides.mjs examples/folding.html "$OUT/lesson.pptx"
node scripts/slides.mjs examples/folding.html "$OUT/lesson.pdf"
```

[The two-page example](../examples/folding.html) demonstrates the bridge. Replace every part of its creative direction. For PDF, any printable local HTML can use print CSS and `@page`. For a static deck, put equal-sized `data-slide` sections in document flow, with no outer gutters. The helper sets one page per section and checks the count. Print backgrounds are enabled and browser headers are off.

For **editable HTML conversion only**, use one flat section per slide with a solid sRGB background. Every direct child becomes a separate PowerPoint object in DOM order. Coordinates come from the browser in CSS pixels, converted at 96 px per inch. Supply explicit boxes and leave room for font differences.

- `data-pptx="text"` on plain, unpadded text with a transparent background. Use the target font, basic weights and simple alignment. Split complex styled runs or use native authoring.
- `data-pptx="rect"` and `data-pptx="ellipse"` on empty boxes with opaque flat fills.
- `data-pptx="image"` on a complete, correctly proportioned PNG or JPEG data URI with alt text. Use authorized clean media.

The bridge converts these objects only. It cannot faithfully translate arbitrary CSS, pseudo-elements, scripts, masks, transforms, gradients or web fonts. It rejects several lossy cases, checks bounds and reopens the package to compare slide counts and editable text. For rich or dynamic slides choose a native path or build specific objects. Never pass off a full-slide bitmap as editable content.

## Proof

Open the final file. Compare each page to the intent. Check title wrapping, glyphs, object order, legends, footers, hidden masters, clipping, graphic fidelity and unexpected credits. Try editing a representative title or chart in a compatible editor if available. Count pages, confirm dimensions and inspect accessibility and reading order. If only a preview renderer or package inspection was available, state that limit. Re-export and recheck after changes.
