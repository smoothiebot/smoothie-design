# Smoothie Design

A design skill for **Codex** and **Claude Code**. Use it to build websites and apps, make editable slide decks, or create animations.

[Download ZIP](https://github.com/smoothiebot/smoothie-design/releases/download/v3.0.1/smoothie-design-3.0.1.zip) · [Install](#install) · [Examples](#examples)

![Earshot booking page with an illustrated heron at sunset and three walks to choose from](gallery/images/estuary.png)

## Install

Unzip the file and copy the `smoothie-design` folder into one of these directories. Create it if needed.

- **Codex**<br>`~/.agents/skills/`
- **Claude Code**<br>`~/.claude/skills/`

Start a new session and ask for Smoothie Design by name.

> Use Smoothie Design to build a film festival schedule. Let me pick screenings across three theaters and warn me if two overlap. Check it at phone and desktop widths.

You can also point it at an existing project.

> Use Smoothie Design to fix this checkout page. On a small phone I have to scroll back up to see the total before I tap Pay. Keep the two together.

## Examples

Open `gallery/index.html` in a browser to try all nine examples and read the source. No setup required.

- [Booking page](gallery/images/estuary.png) and [timetable](gallery/images/departures.png) — two layouts for the same three walks.
- [Hare Mail](gallery/images/skip.png) — a rooftop game that gives you a split second to jump after you run off the edge.
- [The pocket fold](gallery/images/folding.png) — a two-slide presentation you can export to PDF or editable PowerPoint.

In `gallery/studio.html`, compare two layouts side by side and adjust the spacing or image crop. Save your pick as a standalone HTML file.

## Optional tools

For browser tests and exports, install Node.js 20 or later and Chrome or Playwright Chromium. Motion exports and the full test suite also need FFmpeg and FFprobe.

Run these commands from the `smoothie-design` folder.

```sh
npm ci --ignore-scripts
npm test
```

Use trusted local files. Screenshots and reports can contain private information. Keep them out of the repository. [Design history](references/history.md) stays on your machine and updates only when you run the record command.

## Reference

Search the graphics glossary offline in `gallery/techniques.html`.

- [Skill instructions](SKILL.md) · [Design principles](references/principles/index.md) · [Design directions](references/directions/index.md)
- [Typography](references/typography.md) · [Art direction](references/art-direction.md) · [Charts](references/data.md) · [Critique](references/critique.md)
- [Browser tests](references/verification.md) · [Slides and print](references/presentations.md) · [Motion and audio](references/motion.md) · [3D and games](references/scene/index.md)
- [Example walkthroughs](references/studies.md) · [Sources](references/research.md) · [Maintenance](references/maintenance.md)
