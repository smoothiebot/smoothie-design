# Design memory

Keep project identity consistent while noticing when unrelated work starts to look interchangeable. The shared record is local and deliberately small.

Before a new direction, `node scripts/history.mjs recent` shows coarse traits of recent projects. Consider the obvious idea for the brief before browsing references. If the recent list describes that idea repeatedly, try changing the way the work communicates. For instance, replace another promotional headline with the object a visitor came to inspect. Leave familiar navigation alone if it works.

For a verified web project, run from the skill directory,

```sh
node scripts/history.mjs check "$CHECKS" project-key
node scripts/history.mjs record "$CHECKS" project-key
```

Use a stable local alias for the same project or design family. A plan’s optional `project` field runs the comparison during verification. After a finished design passes inspection, record the chosen direction once when permitted. Skip private work that cannot be retained, audits, rejected explorations and test fixtures. Verification alone never writes history.

The tool compares composition, text alignment, scale, type category, broad color families, media position, structure and a few repeated treatments. Similarity is a prompt for judgment. A shop grid and a launch campaign can share a palette and still serve different purposes. CSS can obscure font families and image treatments. Confirm assumptions in the render.

The local file stores a hashed project key and allowlisted categories only. No URLs, copy, screenshots, fonts, paths or exact palette values. It keeps the most recent entry per project, up to 24 projects, and checks up to 12 other projects. It uses `$XDG_STATE_HOME/smoothie-design` or `~/.local/state/smoothie-design`. Set `SMOOTHIE_STATE_DIR` for an isolated store or `SMOOTHIE_HISTORY=off` to disable the feature. Remove one record with `node scripts/history.mjs forget project-key`. Project QA reports are separate and can contain sensitive details.
