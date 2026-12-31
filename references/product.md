# Product work

Trace one real job through the current code and interface. Find the route, data source, affordance, state change and way back. Match the host product’s navigation, terminology and component behavior. For a new product, choose where people spend time. A scheduling tool might open on the contested hour. For a choice with consequences, try the swap and the failed retry below before polishing the resting state.

## Browsing and choosing

What would someone tell a friend about this particular item? Give that specific observation space beside the material that proves it. Try the page with the introduction collapsed. If a small collection benefits from comparison, see whether people can scan all its members without losing what differentiates them. When detail matters, a featured item can do the work of the cover, with a way to see the rest. Inspect every crop for the thing the copy names. Keep useful one-off details. Watch for accidental emphasis from a leftover grid row.

Check the first screen at a desk and on a short phone. When the task is to choose, how far must a reader go to see a complete reason and an understandable action? Preserve a deliberate opening pause when it adds meaning. After saving, inspect a partially filled collection. Try revisiting one reason, removing an item and recovering a mistake. Keep the result near the changed item, including after the layout shortens.

## Layout under pressure

Let content determine breakpoints. Try a long localized label, zoom, an empty collection and the densest credible state. On a narrow screen a comparison might keep its first column fixed and scroll horizontally inside a labeled region. A form might fold supporting instructions below each input. Check the document itself stays within the viewport. Account for safe areas, soft keyboards and sticky footers covering focused controls. Test the pointer, keyboard and touch paths the audience actually uses.

Keep the action and the object it changes visually connected. Show what is loading, what changed, where validation failed and how to recover. Distinguish unsaved changes from a completed write. A prototype can simulate a service locally and state that limitation. Never embed credentials in the client. Preserve authorization checks and existing tests.

## Components

Prefer native elements with accessible names, predictable focus order and visible focus. Use redundant cues for important color and motion changes. For a dialog, support keyboard dismissal where safe, contain focus and restore it to the initiating control. Test high zoom, text resizing and reduced motion. Check touch reach on an actual device when possible.

Use the project's tokens. If a value repeats because it has a shared meaning, give it a semantic role. Separate brand values, role assignments and component states so a theme or status change has one owner. For example, in a host that supplies the variables below,

```css
.dispatch {
  --cue-accent: var(--action-foreground);
  --cue-gap: var(--space-inline);
}
.dispatch [aria-current="step"] {
  border-inline-start: .25em solid var(--cue-accent);
  padding-inline-start: var(--cue-gap);
  font-weight: var(--weight-emphasis);
}
.dispatch :focus-visible {
  outline: .15em solid var(--focus-ring);
  outline-offset: .2em;
}
```

Check both themes and state combinations. Model a reusable control around its behavior, accessible name and state contract. Resist extracting an abstraction from a single visual coincidence.

For hardware context only, optional React preview wrappers live in `assets/`. Import `IosFrame`, `AndroidFrame`, `MacosWindow` or `BrowserWindow` from their corresponding snake_case JSX files. Supply the actual URL, title and appearance. Check the bare screen too. A wrapper does not simulate a browser engine, safe area or device input accurately.

For competing actions see [choice and effort](principles/effort.md). For unclear status see [feedback and recovery](principles/recovery.md).

## Icons, button padding and focus

Compare the drawn icon to the letters at the intended size. A 20px SVG with 2px of space on each side draws a 16px mark. Start near 16–18px for a 14px label or 18–20px for 16px type and inspect the stroke against the font weight. A solid triangle can look heavier and sit left of center even when its box is centered. Nudge the artwork, keep the hit area still and use the same correction wherever that glyph recurs.

Place a text button beside its leading and trailing icon versions. If the text button has 16px side padding and the icon contributes 2px of clear space per edge, try 14px on the icon side and 16px on the text side. Try a 6px CSS gap for an 8px visible gap. Account for strokes, letter side bearings and the actual viewBox first. Use logical padding, check both writing directions and preserve the whole target. For nested rounded surfaces try subtracting the inset from the outer radius. Check the corners at normal size.

Compare default, hover, keyboard focus, press, selection, loading, disabled and error states where applicable. Reserve room for changing borders and spinners. Essential actions and hover explanations need a keyboard and touch path. Keep focus distinct from selection, including on a selected item under the pointer. Prefer a visible native outline or a tested :focus-visible outline with enough offset to separate it from the edge. Use a second contrasting edge over variable imagery. Check forced colors with a real outline, zoom, sticky regions and clipped containers. Tab forward and back, activate the control and verify where focus returns after dismissal.

See [browser checks](verification.md) for the difference between reaching a control and seeing focus.

## A worked interaction

In the [Blue Stair stage desk](../examples/blue-stair.html), the next action stays reachable in a dark wing, the active cue is clear without color and undo can recover the last cue. Its stepped illustration ties advancement to the fictional venue. Progress is local to the tab. The [test plan](../examples/blue-stair.json) checks the visible result after advance and undo at three sizes. Reuse the habit of testing a reversal, then choose a composition from the actual work.

## Under time pressure

Give a brief glance the same care as a long read. Compare two consequential outcomes side by side with the caption region covered. Can the person tell which one happened? Let the main object carry that feedback through shape, position, action labels or the name of whoever was affected. Keep text and a live status for nonvisual use. Preserve target position when speed matters. Test a held key, a repeat tap during a transition, recovery and the final state after the last item. Keep decoration behind information and out of hit testing. If input and confirmation happen at different times, acknowledge both truthfully.

On a short screen try the first decision without scrolling, then look again after the controls expand. Check what is lost to cropping and which evidence needs to stay together. Some stories benefit from a slow reveal. A time-critical action rarely does.

For a [working dashboard](data.md), look one move ahead. Keep the alternative that is about to become unavailable legible at the point of commitment. Show a credible consequence in context when it could change the choice. Reserve confirmation for genuine risk or required permission. Check the selected item, dependent state and focus after undo.

## Before a swap

Point to what leaves as well as what arrives. A small conflict can displace a whole item. Show both quantities before the choice, including any unaffected work that stays. For instance, a two-minute overlap might remove an entire appointment. Make the unit and the scope unmistakable. After the swap, put a useful reversal near the change. Specify what ends the undo window. Restore the facts, the filter and a useful focus target, even if a row disappears. Try two touching intervals, one minute of overlap, multiple conflicts, a later edit and a reload.

## One field, one explanation

Take one familiar field from the host. Style its group from the same error that sets aria-invalid on the input. Connect the visible reason with aria-describedby, coalesce duplicates and retain the draft. On submit take the reader to the first unresolved problem. A unit suffix can focus its field. A button inside that suffix should still perform its own action. Fix one of two errors. Does the other explanation survive? Check names and announcements separately from pixels.

During a save, block duplicate commits at once. If a spinner would flash, delay the spinner alone. Give all known button labels a shared space, e.g. overlapping grid cells with inactive labels hidden via visibility. Let long translations wrap. Reserve a separate place for unbounded errors. Measure the nearest alternative before and after the status changes. If it shifts, check both axes. Does enabling a button change its width? Can the longest consequence wrap above the controls? Reserve space for the explanation or anchor the actions beside it. Preserve the same focused node. See the [dispatch trial](lessons.md). Try a failed save, retry and two quick copies. An earlier timer or late response must never overwrite the newer result. See [watching a neighbor](verification.md).

## From index to detail and back

Let a detail grow from a stable identifier. Keep the date, title or thumbnail in register and preserve the next likely target. If that would move an urgent action, show the detail alongside. Test a long title, touch without hover, interruption and Escape. A tap on a clearly labeled action should do its job immediately. Give preview a distinct affordance when a tap could also commit.

For a strip, remember the item by identity through filtering and resize. Provide keys, touch and direct selection. A drag across a link must not also open it. Tab from the last visible item, resize from three to one and return. Keep focus visible. Stop automatic movement on interaction and avoid advancing a comparison. Where alignment matters more than sequence, try a shared scale or divider instead.

## Symbols in context

At 16 and 24 px compare a thin arrow, a solid triangle and a status mark with text and alone. Compare ordinary and constant strokes. Name the control once. Hide redundant decoration from assistive technology. Describe meaningful standalone images. Try forced colors and a mixed-script title with an isolated Latin identifier. Mirror directional navigation where appropriate. Check the meaning of playback symbols, digits and diagrams individually.
