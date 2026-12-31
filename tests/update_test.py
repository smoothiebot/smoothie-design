"""Offline updater tests. All installs, preferences and backup data live in temporary homes."""

import contextlib
import hashlib
import io
import json
from pathlib import Path
import stat
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import update as app


def bundle(number, dependency="1", extra=None):
    pkg = {"name": app.NAME, "version": number}
    lock = dict(pkg, packages={"": pkg, "node_modules/helper": {"version": dependency}})
    files = {"SKILL.md": "---\nname: smoothie-design\n---\n", "package.json": json.dumps(pkg),
             "package-lock.json": json.dumps(lock), "scripts/tool.mjs": number}
    if number != "3.3.0":
        files["scripts/update.py"] = "raise AssertionError('Downloaded code ran')"
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        for path, content in files.items():
            z.writestr("smoothie-design/" + path, content)
        if extra:
            z.writestr(extra, "bad")
    return buf.getvalue()


class Updater(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        self.root = self.home / ".agents/skills/smoothie-design"
        self.store = self.home / ".agents/smoothie-design-backups"
        self.pref = self.home / "state/notifications.json"
        pref = patch.object(app, "PREF", self.pref)
        pref.start()
        self.addCleanup(pref.stop)
        self.responses = {}
        old = self.publish("3.3.0")
        self.new = self.publish("3.4.0")
        fake = patch.object(app, "fetch", side_effect=lambda url, *_a, **_kw: self.responses[url])
        self.fetch = fake.start()
        self.addCleanup(fake.stop)
        app.unpack(old["assets"][0], "3.3.0", self.root)
        self.fetch.reset_mock()

    def publish(self, number, **kwargs):
        data = bundle(number, **kwargs)
        name = f"smoothie-design-{number}.zip"
        url = f"https://github.com/smoothiebot/smoothie-design/releases/download/v{number}/{name}"
        asset = {"name": name, "size": len(data), "browser_download_url": url,
                 "digest": "sha256:" + hashlib.sha256(data).hexdigest()}
        self.responses[url] = data
        meta = {"tag_name": "v" + number, "draft": False, "prerelease": False, "assets": [asset]}
        self.responses[app.RELEASES + "tags/v" + number] = json.dumps(meta).encode()
        return meta

    def command(self, *args):
        self.responses[app.RELEASES + "latest"] = json.dumps(self.new).encode()
        with patch.object(sys, "argv", ["update.py", *args, "--target", str(self.root)]), \
                contextlib.redirect_stdout(io.StringIO()) as out:
            app.main()
            return out.getvalue()

    def test_check_is_read_only_and_versions_are_numeric(self):
        self.new = self.publish("3.10.0")
        self.assertIn("Update available", self.command("check"))
        self.assertEqual(self.fetch.call_count, 1)
        self.assertFalse(self.pref.exists() or self.store.exists())
        for version in ("3.2.0", "3.3.0"):
            self.new = self.publish(version)
            self.assertIn("No newer", self.command("install"))
            self.assertFalse(self.store.exists())

    def test_upgrade_shared_install_and_restore_offline(self):
        actual = self.root
        self.root = self.home / ".claude/skills/smoothie-design"
        self.root.parent.mkdir(parents=True)
        self.root.symlink_to(actual, target_is_directory=True)
        for path in ["agents/openai.yaml", "node_modules/helper/index.js", ".gitignore"]:
            (actual / path).parent.mkdir(parents=True, exist_ok=True)
            (actual / path).write_text("personal")
        self.command("install")
        self.assertTrue(self.root.is_symlink())
        self.assertEqual(app.package(actual), "3.4.0")
        backup, = self.store.glob("backup-*")
        for folder in (actual, backup / app.NAME):
            for path in ["agents/openai.yaml", "node_modules/helper/index.js", ".gitignore"]:
                self.assertEqual((folder / path).read_text(), "personal")
        self.fetch.reset_mock()
        self.command("restore", backup.name)
        self.fetch.assert_not_called()
        self.assertEqual(app.package(actual), "3.3.0")
        self.assertFalse((actual / "scripts/update.py").exists())
        self.assertEqual(app.package(next(self.store.glob("backup-3.4.0-*")) / app.NAME), "3.4.0")

    def test_new_dependency_lock_keeps_old_tools_in_backup_only(self):
        (self.root / "node_modules").mkdir()
        self.new = self.publish("3.4.0", dependency="2")
        self.assertIn("npm ci --ignore-scripts", self.command("install"))
        self.assertFalse((self.root / "node_modules").exists())
        self.assertTrue((next(self.store.glob("backup-*")) / app.NAME / "node_modules").exists())

    def test_local_changes_stop_upgrade(self):
        for path in ("notes.txt", "scripts/tool.mjs", ".git"):
            file = self.root / path
            file.write_text("keep")
            with self.assertRaises(ValueError):
                self.command("install")
            self.assertEqual(file.read_text(), "keep")
            file.unlink()
        with self.assertRaisesRegex(ValueError, "Local changes"):
            self.command("install")
        self.assertFalse(list(self.store.glob("backup-*")))

    def test_reject_invalid_metadata_before_download(self):
        for key, value in (("digest", None), ("browser_download_url", "https://example.com"),
                           ("size", 10 ** 12), ("prerelease", True), ("draft", True), ("tag_name", "v3.4.0-rc")):
            self.new = self.publish("3.4.0")
            target = self.new if key in self.new else self.new["assets"][0]
            target[key] = value
            with self.assertRaises(ValueError):
                self.command("install")
        self.assertFalse(self.store.exists())

    def test_corruption_and_offline_failure(self):
        url = self.new["assets"][0]["browser_download_url"]
        data = self.responses[url]
        self.responses[url] = b"x" + data[1:]
        with self.assertRaisesRegex(ValueError, "SHA-256"):
            self.command("install")
        self.fetch.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.command("install")
        self.assertEqual(app.package(self.root), "3.3.0")
        self.assertFalse(list(self.store.glob("backup-*")))

    def test_reject_unsafe_archives(self):
        link = zipfile.ZipInfo("smoothie-design/link")
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        for name in ("smoothie-design/../outside", "/absolute", "other/path", "smoothie-design/.git/config",
                     "smoothie-design/node_modules/file", "smoothie-design/agents/openai.yaml", link):
            self.new = self.publish("3.4.0", extra=name)
            with self.assertRaisesRegex(ValueError, "Unsafe"):
                self.command("install")
            self.assertEqual(app.package(self.root), "3.3.0")

    def test_release_package_identity(self):
        self.new = self.publish("3.4.0")
        asset = self.new["assets"][0]
        data = bundle("3.5.0")
        self.responses[asset["browser_download_url"]] = data
        asset.update(size=len(data), digest="sha256:" + hashlib.sha256(data).hexdigest())
        with self.assertRaisesRegex(ValueError, "tag"):
            self.command("install")
        self.assertEqual(app.package(self.root), "3.3.0")

    def test_failed_move_rolls_back(self):
        rename = Path.rename
        def fail_staged(path, target):
            if path.name == "new":
                raise OSError("simulated failure")
            return rename(path, target)
        with patch.object(Path, "rename", fail_staged), self.assertRaisesRegex(OSError, "simulated"):
            self.command("install")
        self.assertEqual(app.package(self.root), "3.3.0")
        self.assertFalse((self.store / ".updating").exists())
        self.command("install")
        self.assertEqual(app.package(self.root), "3.4.0")

    def test_busy_and_invalid_restore(self):
        with self.assertRaises(ValueError):
            self.command("restore", "../../escape")
        (self.store / ".updating").mkdir()
        with self.assertRaises(FileExistsError):
            self.command("install")
        self.assertTrue((self.store / ".updating").exists())
        self.assertEqual(app.package(self.root), "3.3.0")

    def test_notices_opt_in_and_throttle(self):
        self.assertFalse(self.command("notice"))
        self.command("notify-on")
        self.fetch.assert_not_called()
        self.assertIn("3.4.0", self.command("notice"))
        self.command("notify-on")
        self.assertFalse(self.command("notice"))
        self.assertEqual(self.fetch.call_count, 1)
        with patch.object(app.time, "time", return_value=2_100_000_000):
            self.assertFalse(self.command("notice"))
        self.assertEqual(self.fetch.call_count, 2)
        self.assertFalse(self.store.exists())
        self.command("notify-off")
        self.assertFalse(self.command("notice") or self.pref.exists())
        self.assertEqual(self.fetch.call_count, 2)

    def test_opt_out_while_checking_stays_off(self):
        self.command("notify-on")
        def opt_out(*args, **kwargs):
            self.pref.unlink()
            return "3.4.0", {}
        with patch.object(app, "release", opt_out):
            self.assertFalse(self.command("notice"))
        self.assertFalse(self.pref.exists())

    def test_notice_offline_does_not_interrupt_or_retry_immediately(self):
        self.command("notify-on")
        self.fetch.side_effect = TimeoutError
        self.assertFalse(self.command("notice") or self.command("notice"))
        self.assertEqual(self.fetch.call_count, 1)
        self.assertFalse(self.store.exists())


if __name__ == "__main__":
    unittest.main()
