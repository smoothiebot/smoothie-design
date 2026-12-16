# Product work

Trace one real job through the current code and interface. Find the route, data source, affordance, state change and way back. Match the host product’s navigation, terminology and component behavior. For a new product, choose where people spend time. A scheduling tool might open on the contested hour rather than a generic overview.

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
