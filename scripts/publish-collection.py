"""Publish only matching Afterlight archives, never to the public npm registry."""
import base64
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tarfile
import tempfile
import time

REGISTRY = "https://npm.pkg.github.com"
REPO = "brajesh31-dev/afterlight-book-flip"
SOURCE = "git+https://github.com/" + REPO + ".git"
if os.environ.get("GITHUB_REPOSITORY") != REPO or os.environ.get("GITHUB_REF") != "refs/heads/main":
    raise RuntimeError("The Afterlight repository and main branch are required.")
root = Path(sys.argv[1]).resolve()
records = json.loads((root / "PACKAGES.json").read_text())
expected = {"@brajesh31-dev/" + name for name in (
    "book-flip", "hover-hero", "peelable-card", "radar-ping", "world-clock",
    "counter", "drawing-canvas", "folder-stack", "scroll-stack", "afterlight",
)}
if len(records) != 10 or {r["name"] for r in records} != expected:
    raise RuntimeError("Unexpected package inventory.")

def npm(args, cwd=None, required=True):
    result = subprocess.run(["npm", *args, "--registry=" + REGISTRY, "--fetch-retries=1", "--fetch-timeout=20000"],
                            cwd=cwd, text=True, capture_output=True)
    if required and result.returncode:
        raise RuntimeError(result.stderr[-1300:])
    return result

def read_json(args):
    result = npm(args + ["--json"], required=False)
    if result.returncode:
        if "E404" in result.stderr or "E404" in result.stdout:
            return None
        raise RuntimeError(result.stderr[-1250:])
    return json.loads(result.stdout or "null")

# Validate every archive and every existing package before any publish.
for entry in records:
    archive = root / Path(entry["archive"]).name
    bytes_ = archive.read_bytes()
    if hashlib.sha256(bytes_).hexdigest() != entry["sha256"]:
        raise RuntimeError("Archive checksum mismatch: " + entry["archive"])
    integrity = "sha512-" + base64.b64encode(hashlib.sha512(bytes_).digest()).decode()
    if integrity != entry["integrity"]:
        raise RuntimeError("Archive integrity mismatch: " + entry["archive"])
    with tarfile.open(archive, "r:gz") as package:
        manifest = json.load(package.extractfile("package/package.json"))
    if (manifest["name"], manifest["version"], manifest["repository"]["url"], manifest["publishConfig"]["registry"]) != (
            entry["name"], entry["version"], SOURCE, REGISTRY):
        raise RuntimeError("Unexpected package metadata: " + entry["name"])
    existing_name = read_json(["view", entry["name"], "repository.url"])
    if existing_name not in (None, SOURCE):
        raise RuntimeError("Package name already belongs to another repository: " + entry["name"])
    ref = entry["name"] + "@" + entry["version"]
    entry["already_matches"] = read_json(["view", ref, "dist.integrity"])
    if entry["already_matches"] not in (None, integrity):
        raise RuntimeError("An existing version would be overwritten: " + ref)

def publish(entry):
    ref = entry["name"] + "@" + entry["version"]
    archive = root / Path(entry["archive"]).name
    if not entry["already_matches"]:
        npm(["publish", str(archive), "--ignore-scripts", "--access", "public"])
    for _ in range(7):
        if read_json(["view", ref, "dist.integrity"]) == entry["integrity"]:
            break
        time.sleep(2)
    else:
        raise RuntimeError("Registry integrity did not match: " + ref)
    with tempfile.TemporaryDirectory(prefix="afterlight-github-install-") as path:
        cwd = Path(path)
        (cwd / "package.json").write_text('{"name":"afterlight-install-check","private":true,"version":"1.0.0","type":"module"}')
        npm(["install", ref, "--save-exact", "--ignore-scripts", "--no-audit", "--no-fund"], cwd=cwd)
        lock = json.loads((cwd / "package-lock.json").read_text())["packages"]
        module = "node_modules/" + entry["name"]
        if set(lock) - {""} != {module} or lock[module]["integrity"] != entry["integrity"]:
            raise RuntimeError("Named install did not match the release archive: " + ref)
        subprocess.run(["node", "--input-type=module", "-e", "await import(" + json.dumps(entry["name"]) + ")"],
                       cwd=cwd, check=True)
    print("VERIFIED", ref, flush=True)

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(publish, records))
