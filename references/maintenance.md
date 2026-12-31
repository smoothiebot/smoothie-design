# Maintaining Smoothie Design

This directory is the source of truth. Codex discovers it as a personal agent skill. Claude Code can use a relative link from its personal skills directory. Keep one independently versioned copy with its own name and package lock. Design work runs offline by default. See [skill updates](updates.md) for optional release checks and recovery. Copy the directory without `node_modules` to move it, keep the licenses, then run `npm ci --ignore-scripts` and `npm test` here with Node 20+, Chrome or Playwright Chromium, FFmpeg and FFprobe. The written references work even without those helpers.

## Reuse boundary

The four device and window frames and the animation stage have their own implementations. The frame components share a local drawing kit. Keep that module with them. Treat the visible API, measurements, input options, time and export behavior as compatibility contracts. Test gestures, narrow sizes, long strings, reduced motion and deterministic seeks. Keep dependency licenses with the dependencies. Check the rights to new artwork, code, fonts and recordings independently.

For recording or other external services, verify authorization before sending material or incurring costs. Never place private project details in this shared skill. The [gallery](studies.md) has an explicit list of public examples in [its builder](../scripts/gallery.mjs). Review the source of each addition and its assets for private content and unintended marks. Run `node scripts/gallery.mjs` after an edit to regenerate offline sources, previews and the graphics index. A scene table has four fields. Keep the choice, experiment, check and suggested starting point together. Rebuild after a change to the scene guide. For a changed slide sample run `node scripts/thumbs.mjs examples/folding.html gallery/prints` first. Review the images and diffs before sharing.

## Updating judgment

For a recurring issue, add a short anonymized entry to [project lessons](lessons.md). Capture the context, what failed, a change, the evidence and where the lesson stops applying. Link it from a topic guide if it helps someone make that decision. Keep one-off style preferences in the project. Turn a repeatable defect into a regression test when feasible. Never auto-import client files or logs.

Following [OpenAI's prompting guidance](https://developers.openai.com/api/docs/guides/latest-model), test broad instruction changes one at a time against the same brief, inputs and reasoning settings. Preserve actual output contracts and technical limits. Check finished artifacts for specificity, accessibility, interaction correctness, unwanted branding and unnecessary interruptions. Compare a dense operational task with a public-facing creative one before treating a preference as general. Record failures as well as successes. Rerun structural checks and relevant renders after changes.

## Regression checks

Run `python3 -I -B tests/update_test.py` for offline update and recovery tests. Package tracked files under one `smoothie-design/` root, including the updater. Keep `agents` and `node_modules` local. Match the package version, stable tag `vX.Y.Z` and release asset `smoothie-design-X.Y.Z.zip`. Keep published ZIPs available and unchanged. The updater uses both versions and their GitHub digests to distinguish installed files from local edits.

Before release, install from the packaged lockfile with `npm ci --ignore-scripts`, then run `npm audit` and `npm test`. The scoped override keeps PptxGenJS 4.0.1 on a patched image-size version compatible with Node 20. When upgrading the exporter, check the resolved dependency with `npm ls image-size` and verify the PNG and JPEG export test before retiring the override.

Run `npm test` after changing the verifier or creative guidance. The tests exercise the local examples, exports, negative controls, design search, comparison viewer, text visibility, contrast and isolated history. Keep tests independent of the user's real history. When changing the shape of `audit.json`, keep a reader for older reports or bump the schema and rerun both sides. Store any new history feature as a bounded category, test its privacy and document its limitations. See [research](research.md) for sources and how they informed the implementation.

For a practical comparison, give two fresh sessions identical briefs, deliverables, assets and permissions, each with one version of the skill. Compare the actual results with the [same action plan](verification.md). Inspect them before reading either explanation. Preserve evidence of tradeoffs and avoid drawing a general style rule from a single run.

For a planned stable target, compare a moving neighbor with a fixed one, a brief shift that settles and an element replaced under the same selector. Exercise the first change separately from recovery. For cut review, keep the single-frame flash test. Work from trusted local files in a fresh output directory. Keep creative comparisons, recordings and project-specific checks outside the distribution.
