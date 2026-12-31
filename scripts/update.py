"""Update a personal Smoothie Design ZIP installation. Python 3.9+, standard library only."""

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import stat
import sys
import tempfile
import time
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import zipfile

NAME = "smoothie-design"
REPO = "smoothiebot/" + NAME
RELEASES = "https://api.github.com/repos/" + REPO + "/releases/"
PREF = Path.home() / ".local/state" / NAME / "notifications.json"
LIMIT = 32 * 1024 * 1024
LOCAL = {"agents", "node_modules", ".ds_store"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def version(value):
    require(isinstance(value, str) and re.fullmatch(r"(?:0|[1-9][0-9]{0,7})(?:\.(?:0|[1-9][0-9]{0,7})){2}", value),
            "Expected a stable major.minor.patch version.")
    return tuple(map(int, value.split(".")))


class ReleaseRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        dest = urlsplit(newurl)
        require(dest.scheme == "https" and dest.netloc == "release-assets.githubusercontent.com",
                "Unexpected release redirect.")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url, limit, timeout=20):
    request = Request(url, headers={"User-Agent": "smoothie-design-updater"})
    with build_opener(ReleaseRedirect).open(request, timeout=timeout) as response:
        data = response.read(limit + 1)
    require(len(data) <= limit, "Release response too large.")
    return data


def release(current=None, timeout=10):
    endpoint = "latest" if current is None else "tags/v" + current
    info = json.loads(fetch(RELEASES + endpoint, 1024 * 1024, timeout))
    require(info["draft"] is False and info["prerelease"] is False, "Expected a stable release.")
    tag = info["tag_name"]
    number = tag.removeprefix("v")
    version(number)
    require(tag == "v" + number and (current is None or number == current), "Unexpected release tag.")
    filename = f"{NAME}-{number}.zip"
    asset, = [item for item in info["assets"] if item["name"] == filename]
    url = f"https://github.com/{REPO}/releases/download/{tag}/{filename}"
    require(asset["browser_download_url"] == url and 0 < asset["size"] <= LIMIT,
            "Unexpected release asset.")
    require(re.fullmatch("sha256:[0-9a-f]{64}", asset.get("digest") or ""),
            "GitHub did not provide a SHA-256 digest.")
    return number, asset


def package(root):
    for name in ("SKILL.md", "package.json", "package-lock.json"):
        file = root / name
        require(file.is_file() and not file.is_symlink(), f"Missing or linked {name}.")
    info = json.loads((root / "package.json").read_bytes())
    require(info["name"] == NAME and "name: smoothie-design" in
            (root / "SKILL.md").read_text(encoding="utf-8").splitlines()[:5], "Unexpected skill.")
    version(info["version"])
    return info["version"]


def unpack(asset, number, root):
    data = fetch(asset["browser_download_url"], asset["size"])
    require(len(data) == asset["size"] and "sha256:" + hashlib.sha256(data).hexdigest() == asset["digest"],
            "Release size or SHA-256 mismatch.")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        files = archive.infolist()
        require(len(files) <= 2048 and sum(i.file_size for i in files) <= 4 * LIMIT,
                "Release expands beyond the limit.")
        for item in files:
            parts = item.filename.rstrip("/").split("/")
            kind = stat.S_IFMT(item.external_attr >> 16)
            require(parts[0] == NAME and item.orig_filename == item.filename and
                    all(re.fullmatch("[a-zA-Z0-9_.-]+", p) and not p.endswith(".")
                        and p.lower() != ".git" and not re.fullmatch(
                            r"(?i)(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\..*)?", p) for p in parts) and
                    (len(parts) == 1 or parts[1].lower() not in LOCAL) and
                    kind in (0, stat.S_IFDIR if item.is_dir() else stat.S_IFREG),
                    "Unsafe path or file type in release.")
            if item.is_dir():
                continue
            target = root.joinpath(*parts[1:])
            target.parent.mkdir(parents=True, exist_ok=True)
            with archive.open(item) as source, target.open("xb") as output:
                shutil.copyfileobj(source, output)
    require(package(root) == number, "Package does not match its release tag.")


def check_local(root, original):
    # Fail closed on changes, including additions, removals and links inside managed folders.
    def scan(folder):
        result = {}

        def visit(directory):
            for path in directory.iterdir():
                if path.name == ".DS_Store" or (directory == folder and path.name in LOCAL):
                    continue
                key = path.relative_to(folder)
                require(not path.is_symlink() and (path.is_dir() or path.is_file()), f"Unexpected file {key}.")
                if path.is_dir():
                    result[key] = None
                    visit(path)
                else:
                    with path.open("rb") as file:
                        digest = hashlib.sha256()
                        for chunk in iter(lambda: file.read(65536), b""):
                            digest.update(chunk)
                        result[key] = digest.digest()
        visit(folder)
        return result
    here, there = scan(root), scan(original)
    changes = sorted((here.keys() ^ there.keys()) | {k for k in here.keys() & there.keys() if here[k] != there[k]})
    require(not changes, f"Local changes detected. Review {', '.join(map(str, changes[:5]))} before updating.")


def dependencies(root):
    lock = json.loads((root / "package-lock.json").read_bytes())
    lock.pop("version", None)
    lock["packages"][""].pop("version", None)
    return lock


def replace(root, candidate, store, old):
    backup = Path(tempfile.mkdtemp(prefix=f"backup-{old}-", dir=store))
    saved = backup / NAME
    print(f"Backup location: {saved}", flush=True)
    try:
        root.rename(saved)
        candidate.rename(root)
    except BaseException:
        if saved.exists() and not os.path.lexists(root):
            saved.rename(root)
        raise
    print(f"Installed {package(root)}. Start a new session. To undo, use restore {backup.name}.")


def change(root, latest=None, restore=None):
    require(root.name == NAME and root.parent.name == "skills",
            "Expected a ZIP installation under skills/smoothie-design.")
    require(not os.path.lexists(root / ".git"), "Git checkout detected. Use Git to update it.")
    store = root.parent.parent / "smoothie-design-backups"
    require(not store.is_symlink(), "Backup directory cannot be a link.")
    store.mkdir(mode=0o700, exist_ok=True)
    lock = store / ".updating"
    lock.mkdir(mode=0o700)
    try:
        old = package(root)
        if restore:
            require(re.fullmatch(r"backup-[0-9.]+-[a-z0-9_]+", restore), "Invalid backup ID.")
            source = store / restore / NAME
            require(source.resolve() == source and not os.path.lexists(source / ".git"), "Invalid backup.")
            package(source)
            replace(root, source, store, old)
            return
        new, asset = latest
        require(version(new) > version(old), "No newer release available.")
        with tempfile.TemporaryDirectory(dir=store) as temp:
            original, staged = Path(temp) / "original", Path(temp) / "new"
            unpack(release(old)[1], old, original)
            unpack(asset, new, staged)
            require((staged / "scripts/update.py").is_file(), "Missing updater in new release.")
            # Pre-3.4 ZIPs left out the repository's .gitignore. Preserve a local copy.
            ignore = root / ".gitignore"
            if ignore.is_file() and not ignore.is_symlink() and not (original / ".gitignore").exists():
                shutil.copy2(ignore, original / ".gitignore")
                if (staged / ".gitignore").exists():
                    require(ignore.read_bytes() == (staged / ".gitignore").read_bytes(), "Local .gitignore differs.")
                else:
                    shutil.copy2(ignore, staged / ".gitignore")
            refresh = False
            for name in ("agents", "node_modules"):
                folder = root / name
                if os.path.lexists(folder):
                    require(folder.is_dir() and not folder.is_symlink(), f"Review local {name} before updating.")
                    if name == "node_modules" and dependencies(root) != dependencies(staged):
                        refresh = True
                        continue
                    shutil.copytree(folder, staged / name, symlinks=True)
            check_local(root, original)
            replace(root, staged, store, old)
            if refresh:
                print("Optional dependencies changed. Review the lockfile and run npm ci --ignore-scripts for tools.")
    finally:
        lock.rmdir()


def save_pref(state):
    PREF.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    with tempfile.NamedTemporaryFile(mode="w", dir=PREF.parent, delete=False) as out:
        json.dump(state, out)
    os.replace(out.name, PREF)


def notice(root):
    if not PREF.is_file():
        return
    state = json.loads(PREF.read_bytes())
    now = int(time.time())
    if state.get("enabled") is not True or now < state.get("checked", 0) + 7 * 86400:
        return
    old = package(root)
    state["checked"] = now
    save_pref(state)
    new, _ = release(timeout=3)
    if version(new) > version(old) and state.get("shown") != new:
        if not PREF.is_file() or json.loads(PREF.read_bytes()) != state:
            return  # The user changed the preference during the network request.
        state["shown"] = new
        save_pref(state)
        print(f"Smoothie Design {new} is available. Say “Update Smoothie Design” to install it.")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("action", choices=["check", "install", "restore", "notify-on", "notify-off", "notice"])
    cli.add_argument("backup", nargs="?")
    cli.add_argument("--target", type=Path, default=Path(__file__).resolve().parents[1])
    args = cli.parse_args()
    if (args.action == "restore") != bool(args.backup):
        cli.error("Only restore takes a required backup ID.")
    root = args.target.expanduser().resolve()
    if args.action in {"install", "restore"} and Path.cwd().is_relative_to(root):
        os.chdir(root.parent)
    if args.action == "notify-on":
        if not PREF.is_file() or json.loads(PREF.read_bytes()).get("enabled") is not True:
            save_pref({"enabled": True})
        print("Weekly update notices enabled when using the skill.")
    elif args.action == "notify-off":
        PREF.unlink(missing_ok=True)
        print("Update notices disabled.")
    elif args.action == "notice":
        try:
            notice(root)
        except Exception:
            pass  # A failed optional check should never interrupt design work.
    elif args.action == "restore":
        change(root, restore=args.backup)
    else:
        old = package(root)
        latest = release()
        new = latest[0]
        print(f"Installed {old}. Latest stable release {new}.")
        if version(new) <= version(old):
            print("No newer version available.")
        elif args.action == "install":
            change(root, latest)
        else:
            print("Update available.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        sys.exit(f"Smoothie Design update failed ({type(error).__name__}): {error}")
