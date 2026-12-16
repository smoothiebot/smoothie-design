# Slides, editable objects and print

Start from the audience's decision. A spoken argument can breathe between reveals while a leave-behind may need evidence, definitions and sources on the page. Test the most crowded page and a representative image early. Use the requested aspect ratio and delivery medium. Adapt the recipient’s master and typefaces where available.

Choose native authoring for complex editable work. With PptxGenJS, choose the slide size, create a slide with `addSlide`, set semantic object names, and use `addText`, `addShape`, `addChart`, `addTable` and `addImage` for their respective objects. Keep source values with charts. Use project metadata and check for default author fields. For a browser presentation, make slides addressable and fit by the smaller horizontal or vertical scale factor. Preserve focus, keyboard navigation and a print view. Keep presenter notes private.

## Make the argument visible

Imagine the audience leaving with one comparison and a choice. Start where the evidence is hardest to see. Set the values at the size someone in the back row can still read. Can you make the decisive gap, threshold, duration or change the most recognizable graphic in the room? If the facts changed, its shape should change with them.

Try carrying that graphic into the opening as a promise and returning to it as the decision. A closing request benefits from room for the price, condition and next move. Cover a decorative picture. If the case becomes clearer, put the craft into the evidence and typography. Save room for a human story when it makes the stakes real.

Try hiding the labels on a thumbnail. Can you tell which cases stand apart? Now hide the pictures. Can you recover exactly what was measured and what is being asked? If the answer depends on counting tiny objects or deciphering a key, try a common origin, direct labeling, an explicit difference or a deliberate close view. Keep pictographs where each unit matters. Use the action of an illustration to do explanatory work. A beautiful object on the same subject can still compete with the argument.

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

## Browser player

A deck for a decision benefits from a clear comparison on a common scale. Try reading only the headlines and the evidence at the far side of the room. When a motif takes space from the figures, let it do useful work on one page and give the decision room on the next. Shrink the final vote or request to a phone width and inspect the smallest consequential label. Provide a readable companion if the talk is also a mobile document.

For a fixed-size browser deck use [the small player](../assets/deck.js). Load it with `defer`. Place equal, explicit-size `data-slide` sections directly inside a `data-deck` container. Supply headings or `aria-label`, with optional `data-thumb` pointing to a local PNG. For a small portrait screen, add a short plain-language reading of the diagram in a slide’s optional `data-reading`. The player displays it in the free space beside the controls. Keep private presenter notes out of HTML. Adjust the reference to the script if moving the deck. Keep all paths relative to the document. The unenhanced page should already print in order.

```sh
node scripts/thumbs.mjs examples/folding.html "$OUT/prints" 480
```

Frames are numbered `01.png`, `02.png` and so on. Point the slides at those files when distributing them. Regenerate after edits. Use Left/Right, Page Up/Down, Home/End or Space. O or Escape opens the overview, arrows move focus, Enter selects and Escape returns. Link to `#slide-2` for direct review. Check the first and last slides, an orientation change and any embedded inputs. A presenter toolbar belongs in the interactive player only. Print CSS removes the player and the exporters set `window.__paper` before load to capture the original slides.
