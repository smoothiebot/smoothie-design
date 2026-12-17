# Smoothie Design

A design skill for **Codex** and **Claude Code**. Use it to build websites and apps, make editable slide decks, or create animations.

[Download current source](https://github.com/smoothiebot/smoothie-design/archive/refs/heads/main.zip) · [Release ZIP 3.1.0](https://github.com/smoothiebot/smoothie-design/releases/download/v3.1.0/smoothie-design-3.1.0.zip) · [Install](#install) · [Examples](#examples)

![Rattle drum machine showing four rows of pads and the waveform of a beat](gallery/images/rattle.png)

**Rattle** is a drum machine. Open `examples/rattle.html` from the ZIP, hit Play, and take out the snare. Save the loop as a WAV file. [View source](examples/rattle.html)

## Install

Unzip the download. If you downloaded the current source, rename `smoothie-design-main` to `smoothie-design`. Copy the `smoothie-design` folder into the directory for your app. Create the directory if needed.

- **Codex**<br>`~/.agents/skills/`
- **Claude Code**<br>`~/.claude/skills/`

Start a new session and try this prompt.

> Use Smoothie Design to add a mute button to each drum in Rattle. Let me drop the kick for a bar, then bring it back without losing the pattern.

## Examples

Open `gallery/index.html` from the ZIP to try all 12 examples offline. You can skip installation if you just want to play with them.

### Caterwaul

![Caterwaul festival timetable with two sets picked and overlapping minutes marked on the other stages](gallery/images/caterwaul.png)

Build a schedule across three stages. Save Patio Static and Polaroid Kid, then try Hot Wire Club. The middle set overlaps the other two by 30 and 10 minutes. You can see what you’d miss before switching. [View source](examples/caterwaul.html)

### Impressions

![A movable divider reveals a pink sky in one impression of Hokusai’s Great Wave and a darker horizon in the other](gallery/images/impressions.png)

Compare two prints of Hokusai’s *Great Wave*. Drag across Mount Fuji to see the dark band behind the summit disappear. Zoom in to find the crew tucked into the boats. [View source](examples/impressions.html)

Both prints come from the [Art Institute of Chicago’s public domain collection](references/studies.md).

## Optional tools

For browser tests and exports, install Node.js 20 or later and Chrome or Playwright Chromium. Motion exports and the full test suite also need FFmpeg and FFprobe.

Run these commands from the `smoothie-design` folder.

```sh
npm ci --ignore-scripts
npm test
```

For [rendering and fidelity](references/fidelity/index.md), try `node scripts/ideas.mjs "shimmer"`. The [PNG tools](references/fidelity/artifact-detection.md) reduce supersampled renders, compare two images and locate changes that reverse between frames.

Use trusted local files. Screenshots and reports can contain private information. Keep them out of the repository. [Design history](references/history.md) stays on your machine and updates only when you run the record command.

## Reference

Compare layouts in `gallery/studio.html` or search the graphics glossary in `gallery/techniques.html`.

- [Skill instructions](SKILL.md) · [Design principles](references/principles/index.md) · [Design directions](references/directions/index.md)
- [Typography](references/typography.md) · [Art direction](references/art-direction.md) · [Charts](references/data.md) · [Critique](references/critique.md)
- [Browser tests](references/verification.md) · [Slides and print](references/presentations.md) · [Motion and audio](references/motion.md) · [3D and games](references/scene/index.md)
- [Example walkthroughs](references/studies.md) · [Sources](references/research.md) · [Maintenance](references/maintenance.md)
