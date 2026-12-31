# Updating Smoothie Design

Use the installed skill’s own folder for these commands. Run `python3 -I -B scripts/update.py` followed by the action below. Python 3.9 or later is sufficient. On Windows use `py -3` in place of `python3`.

| Request | Action | Result |
| --- | --- | --- |
| Check for Smoothie Design updates | `check` | Show installed and latest stable versions without changing files. |
| Update Smoothie Design | `install` | Install a newer stable release on explicit request. Report the backup ID, any dependency instructions and the need for a new session. |
| Turn on update notices | `notify-on` | Save this account’s preference locally. |
| Turn off update notices | `notify-off` | Remove the preference and last check time. |
| Restore Smoothie Design from a specified backup | `restore BACKUP_ID` | Put that backup back and save the current installation as a new backup. |

A question about an update only calls for `check`. If the user asks to undo the last update, use the backup ID reported for that update. If the intended backup is unclear, identify the available versions and ask which to restore. Never run code from a downloaded ZIP to verify it.

## What changes

The [release API](https://docs.github.com/en/rest/releases/releases) supplies the public version and asset metadata. The updater downloads the installed and proposed ZIPs from `smoothiebot/smoothie-design`, verifies each against GitHub’s digest and checks the installed files against the original. This trusts the repository and GitHub. A digest cannot protect against a compromised publisher. No project data, access tokens or design history are sent. No package manager or downloaded code runs during installation.

ZIP installations under `skills/smoothie-design` are supported. A link shared by two apps resolves to the same installation. Git checkouts remain under Git control. For an older ZIP, follow the [one-time upgrade steps](../README.md). Stop on unexpected edits and explain which files need review. Preserve user work. Do not reset or bypass a failed check.

Local `agents` settings carry over. Installed optional tools carry over if the dependency lock matches apart from version numbers. When dependencies change, the old ones stay with the backup. Review changes before installing optional tools.

## Recovery

Backups live beside the `skills` directory under `smoothie-design-backups/BACKUP_ID/smoothie-design`. Keep the ID printed by the command. Restoring swaps the selected copy into place, including its previous settings. Start a new session. To recover from an interruption that left no installed folder, move the intact backup folder into the original location. Check that no update is active before removing a stale empty `.updating` directory in the backup area.

## Optional notices

Off by default. On opt-in, the skill can call `notice` when used. It checks at most weekly and reports each new release once. The preference, last attempt time and last version shown live in `~/.local/state/smoothie-design/notifications.json`. There is no scheduled job or automatic installation. An offline check can miss a release until the next interval. The explicit `check` action works independently.
