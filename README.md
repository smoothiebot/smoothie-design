# Smoothie Design

Smoothie Design is a skill for Codex and Claude Code. Use it to build and test websites and apps, make editable PowerPoint slides, or animate a scene.

[Download Smoothie Design 3.4.0 (ZIP)](https://github.com/smoothiebot/smoothie-design/releases/download/v3.4.0/smoothie-design-3.4.0.zip) · [Install](#install) · [Updates](#updates) · [Examples](#examples)

The ZIP includes 12 examples you can run offline. Unzip it and open `gallery/index.html` in your browser. Each example includes its source code.

![Rattle drum machine with four rows of 16 pads and a waveform above them](gallery/images/rattle.png)

**Rattle** plays a drum loop. Open `examples/rattle.html`, press **Play**, then tap pads 5 and 13 in the snare row. You’ll hear the backbeat drop out. **Save WAV** exports one bar with your edits. [View source](examples/rattle.html)

## Install

Copy the entire `smoothie-design` folder from the ZIP into the directory for your app. Create the directory if needed.

| App | Where to put the folder |
| --- | --- |
| Codex | `~/.agents/skills/` |
| Claude Code | `~/.claude/skills/` |

Start a new session and try this prompt.

> Use Smoothie Design to make a copy of Rattle in my project. Add a mute button to each drum so I can silence the snare for a bar without erasing the pattern. Check that the WAV sounds like what I hear during playback.

## Updates

From 3.4.0 onward, say **“Update Smoothie Design”** in Codex or Claude Code. For a read-only check, say **“Check for Smoothie Design updates.”** The updater uses Python 3.9+ and the [official GitHub releases](https://github.com/smoothiebot/smoothie-design/releases/latest). It checks the ZIP against GitHub’s SHA-256 digest, looks for local edits and saves a backup before replacing files. Start a new session after an upgrade.

**Already on 3.3.0?** Download the [latest release ZIP](https://github.com/smoothiebot/smoothie-design/releases/latest) and extract it outside your skills directory. From the extracted `smoothie-design` folder, run the command for your installation once.

```sh
# Codex
python3 -I -B scripts/update.py install --target ~/.agents/skills/smoothie-design
# Claude Code
python3 -I -B scripts/update.py install --target ~/.claude/skills/smoothie-design
```

If the apps share a linked folder, run it only once. Git users can update their clean main branch with `git pull --ff-only`. Without Python, move the old folder somewhere outside the skills directory and copy in the new one.

**Notices are off by default.** Say “Turn on Smoothie Design update notices” for weekly checks when using the skill. Say “Turn off Smoothie Design update notices” to stop them. See [update commands and recovery](references/updates.md).

## Examples

### Caterwaul

![Caterwaul festival schedule with two saved sets and their overlaps marked on the other stages](gallery/images/caterwaul.png)

Pick Patio Static and Polaroid Kid, then select Hot Wire Club. You’d miss the last 30 minutes of Patio Static and the first 10 minutes of Polaroid Kid. Stripes mark the overlaps. The switch replaces 100 minutes of saved music with 60. Undo switch restores both picks until the next edit or reload. [View source](examples/caterwaul.html)

### Impressions

![Two prints of Hokusai’s Great Wave aligned at Mount Fuji, with a pink sky on one side and a dark band on the other](gallery/images/impressions.png)

Choose **Detail index** to scan paired crops. Select **Mount Fuji** and drag the divider across the summit. A dark band of ink appears behind the mountain in one print. Choose **Crew** for a closer look at the people in the boats. [View source](examples/impressions.html)

Both prints come from the [Art Institute of Chicago’s public domain collection](references/studies.md).

## Optional tools

The gallery and written guides work without installing anything. To run the [PNG tools](references/fidelity/artifact-detection.md), install Node.js 20 or later. Browser tests and slide exports also need Chrome or Playwright Chromium. For motion exports and the full test suite, add FFmpeg and FFprobe.

From the `smoothie-design` folder, install the dependencies and run the tests.

```sh
npm ci --ignore-scripts
npm test
```

For [keyboard and button checks](references/verification.md), include Tab and Shift+Tab in your test plan. The verifier compares screenshots so you can spot a control that gets focus without showing it. It also flags icons that may sit too high or low beside a label, uneven button padding and small tap targets.

If a thin line flickers in an animation, search the [rendering guide](references/fidelity/index.md) with `node scripts/ideas.mjs "shimmer"`. To find where the change happens, compare three consecutive PNG frames.

```sh
node scripts/fidelity.mjs motion frame-10.png frame-11.png frame-12.png
```

The report points to the area that changed most in the middle frame and then changed back. Watch that part of the clip to distinguish flicker from a passing object.

To check whether an adjacent control moves during a save, add a [stable selector](references/verification.md) to a timed sample. To inspect the decoded pictures on either side of a video cut, try the [frame review tool](references/motion.md).

Use trusted local files. Screenshots and reports can contain private information. Keep them out of the repository. [Design history](references/history.md) stays on your machine and updates only when you run the record command.

## Reference

Open `gallery/studio.html` to compare two layouts side by side. Use `gallery/techniques.html` to look up graphics terms.

- [Skill instructions](SKILL.md) · [Design principles](references/principles/index.md) · [Design directions](references/directions/index.md)
- [Typography](references/typography.md) · [Art direction](references/art-direction.md) · [Charts](references/data.md) · [Critique](references/critique.md)
- [Browser tests](references/verification.md) · [Slides and print](references/presentations.md) · [Motion and audio](references/motion.md) · [3D and games](references/scene/index.md)
- [Example walkthroughs](references/studies.md) · [Sources](references/research.md) · [Maintenance](references/maintenance.md)
