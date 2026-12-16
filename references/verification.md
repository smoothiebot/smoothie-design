# Check the outcome

For a visual audit, inspect and report. Leave the target untouched. For a redesign, capture the current states and important actions first. Verify the candidate with the same viewport sizes, test data and action plan. Use native or project tests for backends, authentication, devices and other browser engines.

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
