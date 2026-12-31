# Check the outcome

For a visual audit, inspect and report. Leave the target untouched. For a redesign, capture the current states and important actions first. Verify the candidate with the same viewport sizes, test data and action plan. Use native or project tests for backends, authentication, devices and other browser engines.

For image quality, [compare PNGs or check three frames for flicker](fidelity/artifact-detection.md). For resizing or sampling decisions, start with [rendering and fidelity](fidelity/index.md).

## Local browser

Run from this skill directory with Node 20+ and Chrome or Playwright Chromium. On a fresh installation use `npm ci --ignore-scripts`. Provide absolute paths for project inputs and a new private output directory per run. Use trusted local files or a loopback test server with safe test data. External HTTP requests and sockets are blocked by default. Set `ALLOW_REMOTE_ASSETS=1` only for authorized requests. This is no sandbox. Never share private screenshots, logs, reports or code with a hosted service without authorization.

```sh
node scripts/verify.mjs "$INPUT" "$CHECKS"
node scripts/verify.mjs examples/blue-stair.html "$CHECKS/flow" examples/blue-stair.json
```

An unconfigured run checks initial views at widths 320, 375, 414, 768, 1024, 1280, 1440 and 1920. For a targeted run, pass a JSON plan as the third argument. Choose sizes that fit the job. Each starts in a fresh context. For a dynamic app use a selector that appears only when real content is ready.

```json
{
  "sizes":[[390,844],[1280,800]], "ready":"#list li", "project":"music-player",
  "steps":[["click","#save"],["exact","#count","1"],["attribute","#save",["aria-pressed","true"]],
           ["reload"],["exact","#count","1"],["click","#saved"],["visible","dialog"],
           ["text","dialog","First track"],["key","Escape"],["hidden","dialog"],["focus","#saved"]]
}
```

Adapt selectors and outcomes. Use `fill` and `value` for input. `text` checks a substring, `exact` checks trimmed rendered text. `key` uses keyboard input. `reload` preserves the tab’s storage. Set `reduced` to true to test reduced motion. Check a user-visible effect after an action. A click alone proves very little. A verifier never grants permission to submit live changes. Check destructive flows in isolated fixtures only.

## Inspect feedback in motion

When animation and important information compete, try a few frames immediately after the action. The following optional plan watches for decoration crossing an announcement. Choose the selectors from the actual page.

```json
{
  "sizes":[[390,844],[844,390]],
  "steps":[["activate","#collect"],["exact","#points","20"]],
  "moments":[{"step":1,"at":[0,120,300,520],"moving":".spark","protect":"#points,#notice"}]
}
```

Each step number starts at one. Supply up to 16 increasing millisecond offsets from 0 to 10000 per sampled step. Omit both selectors for pictures alone. Open the viewport samples named `*-at-*.png` or compare two runs with the same plan. A box crossing is a reason to look. The detector uses visible top-level DOM bounds without testing paint order, masks or nested frames. It cannot see inside a canvas. A missed selector, clipped graphic or short transient can mislead. Look at the pictures even when the count is zero.

Timing starts when the action returns to the runner. Capturing takes time. Check the observed capture interval (`from`, `to` in `report.json`). The comparison pairs requested offsets. The action runs once and time continues, so the final check can happen later than usual. Use a deterministic seek and inspect decoded frames when timing must be exact.

## Read the evidence

- **Failures** produce a nonzero exit. Check failed assertions, accessibility violations, page errors, broken resources, overflow, suspected tool credits and low measured contrast against the actual output. Repair real problems, address false positives with a narrower test and rerun.
- **Review** includes possible clipping and inconclusive contrast in `report.json`. Inspect the named state and region. Test keyboard focus, localization, zoom and long content. Inspect master pages, pseudo-elements, last frames, assets, browser previews and exports for promotional marks. Pixels and embeds can evade text checks.
- **Creative warnings** in `audit.json` give an observed pattern, location and experiment. Consider the actual job. A repeated row in a list may be ideal. A headline treatment may be a brand invariant. Keep choices that earn their place. **Polish** ideas come last.
- **Style evidence** appears under each initial view's `tokens`. This includes selected root CSS variables and frequent rendered colors, typography, spacing and radii. Look at the project files for meaning, themes and original aliases. See [history](history.md) for comparing recent work.

For contrast that axe cannot resolve, the browser temporarily masks text without moving the layout. For fixed and sticky layers it captures an extra viewport pair. The helper compares pixels at changing letter strokes against the actual background using the computed foreground, preserving unrounded ratios. It uses 4.5 for ordinary text and 3 for large text. Review uncertain layers, movement, transparencies, images, video, canvas, SVG, nested frames and complex effects manually. Measurements are samples, never a certificate. Set `pixels` to false for an environment without reliable capture and review unresolved items manually.

## Before, after and alternatives

```sh
node scripts/verify.mjs "$ORIGINAL" "$BEFORE" "$PLAN"
node scripts/verify.mjs "$CANDIDATE" "$AFTER" "$PLAN"
node scripts/compare.mjs "$BEFORE" "$AFTER" "$PAIR"
```

Open `compare.html` locally. Select the same step and width and inspect side by side or alternate the full-size views. `changes.json` separates failures and review. The redesign check flags missing semantic roles, enabled controls, fields, destinations, form contracts and test IDs. Name changes and removed inline event attributes need interpretation. Delegated handlers and event listeners need action tests. The inventories use hashes and omit entered values. Keep inputs deterministic, including dates and routes where they matter. Confirm intentional removals against scope. A matching inventory cannot detect a button that no longer works. Use outcome assertions and project tests.

For creative alternatives, append `--visual` to the comparison command. This skips structural matching and shows the common views. Keep content, audience and conditions comparable. Prefer the version that best meets the user’s goal. A comparison is optional.

For export checks see [slides and print](presentations.md) and [timed media](motion.md). [Research notes](research.md) explain the evidence behind these methods.

## Pressure and recovery

Use `["reach","#send"]` when a control needs to be fully in the current viewport with its center unobstructed before a scroll. `["enabled","#send"]` and `["disabled","#send"]` check availability. `["activate","#send"]` taps on touch contexts and otherwise focuses and presses Enter. Follow with a visible outcome and check focus after returning. Use separate Tab steps to test natural focus order. This helper does not validate a real thumb's reach or native hardware.

When useful, include a short landscape view. For a collection, try a partially filled state, change it, return and reload. For irreversible state changes, test repeated input on safe data. Compare materially different outcomes at a glance. Check the finished state with embellishments active and again at reduced motion.

The initial review estimates the apparent CSS size of scaled slide and SVG text. A `scaled-text` suggestion means the display is shrinking type considerably. Rotation, nested transforms and clipping affect the estimate. Treat it as a pointer to inspect the delivered slide or diagram, with any available alternative reading view. It is neither a required type size nor a conformance rule.

## Icon alignment and keyboard focus

Use real Tab steps followed by the expected selector. Add Shift+Tab to catch a broken return path. Hover is a separate pointer test. Move the pointer away before judging keyboard focus alone.

```json
{"sizes":[[1280,800]],"steps":[["key","Tab"],["focus","#dates"],["key","Tab"],["focus","#reserve"],["key","Shift+Tab"],["focus","#dates"],["hover","#reserve"]]}
```

An unexpected focus assertion fails the plan. The following observations prompt a visual review. Inspect the step in `report.json` and the first example of each finding in `audit.json`.

- **focus-appearance** compares the screenshots immediately before and after Tab or Shift+Tab. It looks for a patch of changed pixels with at least 3:1 contrast between states in the control and an 8px margin. This heuristic can miss subtle or delayed indicators and count unrelated motion. It does not establish compliance. Pixel checks require `pixels` enabled and matching full-page screenshots up to 16 megapixels.
- **focus-obscured**, **focus-path** and **focus-review** flag possible overlap, clipping, missing or unmeasurable focus. Check nested frames, shadow DOM, custom focus proxies and complex outlines manually.
- **icon-alignment** and **optical-padding** estimate single inline SVG bounds against a single text run. Glyph side bearings, strokes, masks and intentional offsets need visual judgment. **small-control** prompts a check of spacing, associated labels and effective target size. **control-shift** flags changed bounds around hover, activation and keyboard moves. Reordered lists and intentional expansion can trigger it.

The checks sample the first 500 visible controls in the main document. Compare relevant states at phone and desktop sizes, including keyboard focus on an already selected item. Use a real device for touch reach.

## Watch a neighbor

Use the optional stable list on a moment to watch a specific control even when it never receives focus or hover. For example, a status between Save and Cancel may move Cancel before the pointer gets there.

```json
{"sizes":[[390,844],[1280,800]],"steps":[["click","#save"],["exact","#status","Saving…"]],"moments":[{"step":1,"at":[0,150],"stable":["#cancel"]}]}
```

Use 1–16 distinct CSS selectors in the top document. Give each one a single match. Compare the same element before the action, at each observed offset and after the normal settle step. The detailed report records geometry and elapsed times. Movement or resizing over one CSS pixel is advisory. Missing, duplicated, replaced or hidden targets and changed scroll or viewport make the comparison inconclusive. The stability entry in report.json uses [x, y, width, height] in CSS pixels. If a framework rebuilds the row, compare the logical control in the screenshots and check where focus went. Choose controls that should stay still. Leave intentional expansion out. Two animation frames and loaded fonts do not guarantee a completed transition. Include a late sample when needed.
