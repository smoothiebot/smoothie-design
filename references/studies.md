# Read the work

Open the [offline gallery](../gallery/index.html) in a browser. Search by audience, medium, technique or problem. Inspect a running example before its source. Notice what gets space, which choice has consequences and where that choice would get in the way. Borrow a test or technique. Set the new direction from the brief.

## Three working examples

- [Rattle](../examples/rattle.html) builds a bar of music from four synthesized sounds. Remove the snare while the loop is playing. The display and the WAV use the same samples. On a narrow phone, splitting the pads into two banks keeps them playable, but hides half the rhythm. Keep the whole bar visible when comparing steps matters more than tapping them.
- [Caterwaul](../examples/caterwaul.html) uses a fictional lineup. Save Patio Static and Polaroid Kid. Hot Wire Club overlaps both sets, by 30 and 10 minutes. The stripes show the 40 overlapping minutes. Switching removes both complete picks (100 minutes) and adds a 60-minute set. Try cancel, switch, filter and Undo switch. A new edit or reload ends that undo window. Clearing has its own reversal. Time runs down the page on a wide screen. A phone lists the acts by start time and puts the stage name on each button. The planner counts playing time only. A real festival may need walking time between venues.
- [Impressions](../examples/impressions.html) aligns two impressions of a woodblock print. Open Detail index to scan matching crops, choose the crew and move the divider across the coats. Reopen the index and press Escape. The chosen detail and split should survive. Use the direct zoom controls for a known destination. The range input supports arrow keys. The crops make differences in the ink easier to spot. For sheet edges, dimensions or provenance, open the original records.

### Print sources

Katsushika Hokusai, *Under the Wave off Kanagawa*, from *Thirty-Six Views of Mount Fuji*, 1830–33. Art Institute of Chicago, Clarence Buckingham Collection. The museum marks both scans as public domain under its [open access program](https://www.artic.edu/open-access/open-access-images). The original JPEGs are bundled for offline comparison. The viewer applies alignment and cropping in CSS.

- Print A, [1925.3245](https://api.artic.edu/api/v1/artworks/24645), stored in [24645.jpg](../examples/prints/24645.jpg).
- Print B, [1952.343](https://api.artic.edu/api/v1/artworks/77333), stored in [77333.jpg](../examples/prints/77333.jpg).

## Same content, different jobs

[Estuary](../examples/estuary.html) uses a heron, waterline and wide intervals to locate a listener before they pick a field recording walk. Check how the eye travels from the bill toward the departure. The image takes valuable room from someone catching the next walk. [Departures](../examples/departures.html) lets that person compare times down one edge, scan the sound profile and save from the same row. That efficiency leaves less room for anticipation. Both use the same walks. Try saving one on a small screen in each.

For an unfamiliar job, use a comparison like this only when it could change a decision. Ask what people would lose if the image disappeared, the order changed or the primary action moved into a detail view.

## Adjust a live decision

Open [the local studio](../gallery/studio.html). It starts with the two walk studies. Switch viewport, try the same action on either side, adjust a value and check whether the new hierarchy helps. Solo one side for close reading. Reset reloads that source. Save HTML retains the chosen CSS without the adjustment UI or messaging code. Reopen the result and test it in its real context.

Choose **Study light and water** in the studio. The two panels hold the same camera and time. Bring the two wave heights together, lower reflected light on one side and scrub the beam past the lens. Does the light still belong to the structure? Does the reflection separate the rocks from the water or pull attention from the lamp? Wave amplitude, reflected light and beam strength are relative multipliers. Saving a panel preserves the settings through the full loop. The preview clock is local to the studio. WebGL 2 is needed for this experiment. A static drawing represents the subject on other devices.

For a custom preview supply a trusted, self-contained HTML file up to 5 MB per side. Inline only the variables that matter to the decision. For example, a paragraph using `max-width:var(--measure)` can use `:root{--measure:38ch}` in a style block. Supported numeric values are `--measure` (19–60ch), `--space` (10–44px), `--horizon` (20–75%), `--trace` (34–110px), `--tempo` (100–2500ms) `--density` (0.65–1.5), `--swell` (0–1.4), `--reflection` (0–1) and `--beam` (0–1.5). These ranges define the sliders only. No design needs those variables. The studio appends CSS overrides. It never records interaction state in the saved file.

Frames execute scripts in an isolated origin with external resources restricted. Use only trusted code. Relative dependencies, navigation, forms, persistent storage and networked applications need a separate real-environment test. For full projects use [captured comparisons](verification.md) and an action plan. Keep private previews out of version control.

## Other decisions

- [Hare Mail](../examples/skip.html) keeps one control still while a skyline moves behind a running courier. Try pressing a little early, holding a key and switching to the untimed route. See [game feel](scene/movement.md) for the input windows.
- [Blue Stair](../examples/blue-stair.html) keeps advancement and reversal together for a dark stage. [Seed exchange](../examples/seed-exchange.html) gives inventory a stable reading order on paper. In Seed exchange, blank one count, then try 999, 1,000 and zero. Check the editable value, marks, table and print agree before saving. In Blue Stair, the plan watches the position of Undo during advancement.
- [The pocket fold](../examples/folding.html) moves the circle from an abstract cover into a physical instruction. Inspect the [browser player and exports](presentations.md). The simple shapes stay independently editable.
- [Two inks](../examples/register.html) fixes one plate while a second travels. [Orbit](../examples/orbit.html) preserves the path already swept. [The last crossing](../examples/beacon.html) uses light to direct attention. See [motion and sound](motion.md) for timing and limits.
