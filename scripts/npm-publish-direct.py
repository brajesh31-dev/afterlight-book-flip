"""Publish verified public archives directly to npm. Never stage a version."""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = "https://registry.npmjs.org"
OWNER = "brajesh31"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--execute", action="store_true", help="Directly publish verified releases with npm 2FA.")
    parser.add_argument("--only", help="Limit to one exact scoped package name.")
    args = parser.parse_args()
    manifest = json.loads((ROOT / ".github/npm-direct-manifest.json").read_text())
    if args.only:
        manifest = [entry for entry in manifest if entry["name"] == args.only]
        if not manifest:
            parser.error("No exact scoped package matched.")
    if args.execute:
        user = subprocess.run(["npm", "whoami", "--registry=" + REGISTRY],
                              text=True, capture_output=True)
        if user.returncode or user.stdout.strip() != OWNER:
            sys.exit("Sign in to the npm CLI as brajesh31 with your usual 2FA before direct publishing.")
    with tempfile.TemporaryDirectory(prefix="verified-npm-") as directory:
        path = Path(directory)
        selection = path / "manifest.json"
        selection.write_text(json.dumps(manifest))
        subprocess.run([sys.executable, str(ROOT / "scripts/npm-stage-migration.py"),
                        "prepare", str(selection), str(path)], check=True)
        prepared = json.loads((path / "prepared.json").read_text())
        for entry in prepared:
            ident = entry["name"] + "@" + entry["version"]
            if entry["state"] != "ready":
                print(ident, entry["state"], entry.get("reason", ""), flush=True)
                continue
            command = ["npm", "publish", str(path / entry["file"]), "--registry=" + REGISTRY,
                      "--access=public", "--ignore-scripts", "--tag=latest"]
            if not args.execute:
                command.append("--dry-run")
            completed = subprocess.run(command)
            if completed.returncode:
                sys.exit(f"Stopped at {ident}. No automatic retry or authentication bypass.")
            if args.execute:
                published = f"{REGISTRY}/{quote(entry['name'], safe='@')}/{entry['version']}"
                with urlopen(published, timeout=15) as response:
                    found = json.load(response)
                if found.get("name") != entry["name"] or found.get("version") != entry["version"]:
                    sys.exit(f"Public version could not be verified for {ident}.")
                print("Verified public:", ident, flush=True)

if __name__ == "__main__":
    main()
