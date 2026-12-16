# Maintaining Smoothie Design

This directory is the source of truth. Codex discovers it as a personal agent skill. Claude Code can use a relative link from its personal skills directory. Keep one independently versioned copy with its own name and package lock. No upstream installer, updater or runtime lookup is needed. Copy the directory without `node_modules` to move it, keep the licenses, then run `npm ci --ignore-scripts` and `npm test` here with Node 20+, Chrome or Playwright Chromium, FFmpeg and FFprobe. The written references work even without those helpers.

## Reuse boundary

The installed Huashu Design was reviewed as a reference. Only five adapted React files in `assets/` carry upstream implementation code. The four browser, desktop and phone frames are optional mockups. The animation stage retains time, interpolation, sprites and scrubbing. Adaptations include module exports, reduced motion and a recording mode without a control strip. [The upstream MIT notice](../licenses/huashu-MIT.txt) is also embedded in each file. Retain it with redistributed source. Keep dependency licenses with dependencies.

Browser checks, interaction plans, native-object export, deterministic encoding, examples and written guidance have independent implementations. The examples exercise specific techniques. No upstream showcase layouts, banners, promotional material, private asset indexes, voice service clients, music or effects are bundled. For recording or other external services, verify authorization before sending material or incurring costs. Never place private project details in this shared skill.

## Updating judgment

For a recurring issue, add a short anonymized entry to [project lessons](lessons.md). Capture the context, what failed, a change, the evidence and where the lesson stops applying. Link it from a topic guide if it helps someone make that decision. Keep one-off style preferences in the project. Turn a repeatable defect into a regression test when feasible. Never auto-import client files or logs.

Following [OpenAI's prompting guidance](https://developers.openai.com/api/docs/guides/latest-model), test broad instruction changes one at a time against the same brief, inputs and reasoning settings. Preserve actual output contracts and technical limits. Check finished artifacts for specificity, accessibility, interaction correctness, unwanted branding and unnecessary interruptions. Compare a dense operational task with a public-facing creative one before treating a preference as general. Record failures as well as successes. Rerun structural checks and relevant renders after changes.

## Regression checks

Run `npm test` after changing the verifier or creative guidance. The tests exercise the local examples, exports, negative controls, design search, comparison viewer, text visibility, contrast and isolated history. Keep tests independent of the user's real history. When changing the shape of `audit.json`, keep a reader for older reports or bump the schema and rerun both sides. Store any new history feature as a bounded category, test its privacy and document its limitations. See [research](research.md) for sources and how they informed the implementation.

For a practical comparison, give two fresh sessions identical briefs, deliverables, assets and permissions, each with one version of the skill. Compare the actual results with the [same action plan](verification.md). Inspect them before reading either explanation. Preserve evidence of tradeoffs and avoid drawing a general style rule from a single run.
