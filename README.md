# Smoothie Design

A design skill for Codex and Claude Code. It helps an agent find an idea in the material, build it, and check the result in the medium people will use.

The same set of listening walks can invite someone to explore a marsh or help them find a departure in a hurry. Open `gallery/index.html` locally to try both, inspect the source and compare the decisions behind nine original examples. Open `gallery/techniques.html` to filter 344 graphics terms by purpose, from lighting and game feel to engine-specific performance decisions. Use `gallery/studio.html` to change a crop, line length or spacing and save a clean copy. Choose **Study light and water** to compare two WebGL scenes at the same instant.

[![An illustrated listening walk](gallery/images/estuary.png)](examples/estuary.html)

## Install

[Download the skill ZIP](https://github.com/smoothiebot/smoothie-design/releases/download/v3.0.0/smoothie-design-3.0.0.zip). Extract it and place the entire `smoothie-design` folder in the location for your agent. Keep the folder structure intact.

| Agent | Main file after installation |
| --- | --- |
| Codex | `~/.agents/skills/smoothie-design/SKILL.md` |
| Claude Code | `~/.claude/skills/smoothie-design/SKILL.md` |

Start a new session and ask the agent to use Smoothie Design. The instructions and references work without installing any packages.

> Use Smoothie Design to make a one-page program for a neighborhood film festival. People need to see which screenings overlap, save a route between venues and print it. Check the phone view and try changing a selection.

## What’s inside

- [The main skill](SKILL.md) describes how to work from a brief, respect a brand and verify the result.
- [52 design principles](references/principles/index.md) and [24 design directions](references/directions/index.md) offer techniques to try, with examples and tradeoffs.
- [Critique](references/critique.md), [typography](references/typography.md), [data graphics](references/data.md) and [art direction](references/art-direction.md) help with specific design decisions.
- [Worked examples](references/studies.md) and [scene and game design](references/scene/index.md) connect visual decisions to implementation and testing.
- [Browser checks](references/verification.md), [slides and print](references/presentations.md) and [motion](references/motion.md) cover output and testing.

## Optional local tools

Use Node.js 20 or later. Browser checks need Chrome or Playwright Chromium. Motion exports and the full test suite also need FFmpeg and FFprobe. From the skill folder, run

```sh
npm ci --ignore-scripts
npm test
node scripts/ideas.mjs "print festival poster"
```

Use trusted local inputs. Screenshots and reports can contain private project information. Keep them outside the repository. Read the [verification guide](references/verification.md) before running a browser check. [Design history](references/history.md) is stored locally and is written only by the record command.

## Sources and maintenance

[Research notes](references/research.md) explain the sources behind the guidance. The [principle index](references/principles/index.md) links to the original collection. See [maintenance](references/maintenance.md) for the independent components, release checks and guidance on adding a lesson.
