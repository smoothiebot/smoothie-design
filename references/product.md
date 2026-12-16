# Product work

Trace one real job through the current code and interface. Find the route, data source, affordance, state change and way back. Match the host product’s navigation, terminology and component behavior. For a new product, choose where people spend time. A scheduling tool might open on the contested hour rather than a generic overview.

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

## A worked interaction

In the [Blue Stair stage desk](../examples/blue-stair.html), the next action stays reachable in a dark wing, the active cue is clear without color and undo can recover the last cue. Its stepped illustration ties advancement to the fictional venue. Progress is local to the tab. The [test plan](../examples/blue-stair.json) checks the visible result after advance and undo at three sizes. Reuse the habit of testing a reversal, then choose a composition from the actual work.

## Under time pressure

Give a brief glance the same care as a long read. Compare two consequential outcomes side by side with the caption region covered. Can the person tell which one happened? Let the main object carry that feedback through shape, position, action labels or the name of whoever was affected. Keep text and a live status for nonvisual use. Preserve target position when speed matters. Test a held key, a repeat tap during a transition, recovery and the final state after the last item. Keep decoration behind information and out of hit testing. If input and confirmation happen at different times, acknowledge both truthfully.

On a short screen try the first decision without scrolling, then look again after the controls expand. Check what is lost to cropping and which evidence needs to stay together. Some stories benefit from a slow reveal. A time-critical action rarely does.

For a [working dashboard](data.md), look one move ahead. Keep the alternative that is about to become unavailable legible at the point of commitment. Show a credible consequence in context when it could change the choice. Reserve confirmation for genuine risk or required permission. Check the selected item, dependent state and focus after undo.
