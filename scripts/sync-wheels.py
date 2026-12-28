"""Merge public stable release wheels into the offline Pages build input."""
import json
import os
import re
from pathlib import Path
from urllib.request import Request, urlopen

manifest = Path(__file__).resolve().parents[1] / "wheels.json"
api = "https://api.github.com/repos/lowertier/lowerTier/releases"


def fetch_page(page):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "lowertier-site-sync",
    }
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = Request(f"{api}?per_page=100&page={page}", headers=headers)
    with urlopen(req, timeout=30) as response:
        return json.load(response)


def merge(index, release):
    tag = release["tag_name"]
    if release["draft"] or release["prerelease"] or not re.fullmatch(r"v\d+\.\d+\.\d+", tag):
        return
    for asset in release["assets"]:
        name = asset["name"]
        if not name.endswith(".whl"):
            continue
        digest = asset.get("digest") or ""
        if not name.startswith(f"lowertier-{tag[1:]}-py3-none-") or not re.fullmatch(r"sha256:[0-9a-f]{64}", digest):
            raise ValueError(f"Unexpected wheel or missing GitHub digest for {tag}/{name}")
        sha = digest.split(":")[1]
        if index.setdefault(name, sha) != sha:
            raise ValueError(f"Published digest changed for {name}")


if __name__ == "__main__":
    index = json.loads(manifest.read_text())
    page = 1
    while True:
        releases = fetch_page(page)
        for release in releases:
            merge(index, release)
        if len(releases) < 100:
            break
        page += 1
    manifest.write_text(json.dumps(index, sort_keys=True, indent=2) + "\n")
    print(f"Indexed {len(index)} wheels")
