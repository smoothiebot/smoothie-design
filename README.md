# Smoothie Design

A design skill for Codex and Claude Code. It helps an agent find an idea in the material, build it, and check the result in the medium people will use.

For a running order in a dark theater, the central question is which cue comes next. For a seed exchange, it’s which variety needs restocking. The [stage desk](examples/blue-stair.html) and [printable inventory](examples/seed-exchange.html) show how those questions lead to different layouts and controls.

## Install

[Download the skill ZIP](https://github.com/smoothiebot/smoothie-design/releases/download/v2.0.0/smoothie-design-2.0.0.zip). Extract it and place the entire `smoothie-design` folder in the location for your agent. Keep the folder structure intact.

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

[Research notes](references/research.md) explain the sources behind the guidance. The [principle index](references/principles/index.md) links to the original collection. Five adapted JSX components retain the [upstream MIT notice](licenses/huashu-MIT.txt). See [maintenance](references/maintenance.md) for the scope of those adaptations and how to test changes.
