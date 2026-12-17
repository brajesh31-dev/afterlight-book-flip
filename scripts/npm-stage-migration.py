import concurrent.futures as futures
import hashlib, json, os, re, subprocess, sys, tarfile, time
from pathlib import Path, PurePosixPath
from urllib.error import HTTPError
from urllib.parse import quote, urlparse
from urllib.request import Request, urlopen

MODE, MANIFEST, ROOT_DIR = sys.argv[1:]
ROOT = Path(ROOT_DIR)
ROOT.mkdir(parents=True, exist_ok=True)
REGISTRY = "https://registry.npmjs.org"
SCOPE = "@brajesh31-dev/"
STABLE = re.compile(r"^[0-9]+\.[0-9]+\.[0-9]+$")
LIFECYCLE = {"preinstall", "install", "postinstall", "prepare", "prepack",
             "postpack", "prepublish", "prepublishOnly", "publish", "postpublish"}
EXCLUDED = {"opening-cue-register"}
SENSITIVE = re.compile(rb"(?:-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----|npm_[A-Za-z0-9]{30,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{25,}|AKIA[A-Z0-9]{16})")

def fail(reason):
    raise ValueError(reason)

def report(entry, state, **info):
    return {"name":entry["name"], "version":entry["version"], "state":state, **info}

def validate(entry):
    name=entry["name"]; version=entry["version"]; repo=entry["repo"]
    if not name.startswith(SCOPE) or not re.fullmatch(r"[a-z0-9][a-z0-9._-]*",name[len(SCOPE):]) or name[len(SCOPE):] in EXCLUDED:
        fail("invalid or retired package name")
    if not STABLE.fullmatch(version) or not re.fullmatch(r"[a-f0-9]{64}",entry["sha256"]):
        fail("invalid stable version or checksum")
    if not re.fullmatch(r"[A-Za-z0-9._-]+",repo) or not re.fullmatch(r"[A-Za-z0-9._-]+",entry["tag"]):
        fail("invalid source repository or tag")
    file=f"brajesh31-dev-{name[len(SCOPE):]}-{version}.tgz"
    source_file=entry.get("asset",file)
    if source_file not in {file,f"{name[len(SCOPE):]}-{version}.tgz"}:
        fail("unrecognized release asset name")
    if entry["url"] != f"https://github.com/brajesh31-dev/{repo}/releases/download/{entry['tag']}/{source_file}":
        fail("source outside the verified owner release")
    return file

def request(url):
    return Request(url, headers={"User-Agent":"brajesh31-dev-npm-release-verification",
                                 "Accept":"application/vnd.npm.install-v1+json"})

def prepare(entry):
    file=None
    try:
        file=validate(entry)
        try:
            with urlopen(request(f"{REGISTRY}/{quote(entry['name'],safe='@')}/{entry['version']}"),timeout=12) as response:
                if json.load(response).get("version")==entry["version"]:
                    return report(entry,"already_public")
                fail("npm returned unexpected version metadata")
        except HTTPError as ex:
            if ex.code!=404:
                fail(f"public npm check failed with HTTP {ex.code}")
        out=ROOT/file
        with urlopen(request(entry["url"]),timeout=45) as response:
            target=urlparse(response.geturl())
            if target.scheme!="https" or not (target.hostname=="github.com" or target.hostname.endswith(".githubusercontent.com") or target.hostname=="release-assets.githubusercontent.com"):
                fail("release redirected outside GitHub's asset hosts")
            data=response.read(16*1024*1024+1)
        if len(data)>16*1024*1024 or hashlib.sha256(data).hexdigest()!=entry["sha256"]:
            fail("download exceeds size cap or checksum differs")
        out.write_bytes(data)
        with tarfile.open(out,"r:gz") as archive:
            paths=set(); meta=None; count=0; total=0; has_license=False
            for item in archive:
                path=PurePosixPath(item.name); count+=1; total+=item.size
                if count>4000 or total>48*1024*1024:
                    fail("package exceeds unpacked inspection cap")
                if path.is_absolute() or not path.parts or path.parts[0]!="package" or ".." in path.parts or str(path) in paths:
                    fail("unsafe or duplicate archive path")
                paths.add(str(path))
                if not (item.isfile() or item.isdir()):
                    fail("archive contains a link or special file")
                if any(x==".npmrc" or x==".git" or x.startswith(".env") or x.endswith((".pem",".key")) for x in path.parts):
                    fail("archive contains a private configuration or key path")
                if not item.isfile():
                    continue
                if len(path.parts)==2 and path.name.lower().startswith(("license","copying")):
                    has_license=True
                payload=archive.extractfile(item).read()
                if SENSITIVE.search(payload):
                    fail("archive contains a string shaped like a private credential")
                if str(path)=="package/package.json":
                    meta=json.loads(payload)
            if not meta or meta.get("name")!=entry["name"] or meta.get("version")!=entry["version"] or meta.get("private"):
                fail("manifest identity mismatch or private flag")
            if not has_license or not meta.get("license") or meta.get("license").upper()=="UNLICENSED":
                fail("missing package license")
            if LIFECYCLE.intersection(meta.get("scripts",{})):
                fail("requires manual review of lifecycle scripts")
            for key in ("dependencies","optionalDependencies","peerDependencies"):
                if any(not isinstance(v,str) or re.search(r"(^file:|^link:|^workspace:|npm\.pkg\.github\.com|https?://|^git)",v) for v in meta.get(key,{}).values()):
                    fail("dependency is tied to local, non-npm, or private sources")
        return report(entry,"ready",file=file)
    except Exception as ex:
        if file:
            (ROOT/file).unlink(missing_ok=True)
        return report(entry,"review",reason=str(ex) if isinstance(ex,ValueError) else type(ex).__name__)

def run_stage(prepared):
    stage_count=0; result=[]
    for record in prepared:
        if record["state"]!="ready":
            result.append(record); continue
        file=ROOT/record["file"]
        r=subprocess.run(["npm","stage","publish",str(file.resolve()),
                          "--registry="+REGISTRY,"--access=public","--ignore-scripts","--tag=latest"],
                          capture_output=True,text=True,timeout=75)
        msg=r.stdout+"\n"+r.stderr
        match=re.search(r"\(staged with id ([0-9a-f-]{36})\)",msg)
        if r.returncode==0 and match:
            stage_count+=1; result.append(dict(record,state="staged",stage_id=match.group(1)))
            print(f"Staged {record['name']}@{record['version']}",flush=True)
        else:
            code=re.search(r"\bnpm error code ([A-Z0-9]+)",msg)
            kind=code.group(1) if code else "unverified"
            result.append(dict(record,state="not_staged",reason=kind))
            if kind in {"E401","E403","E429","EOTP","ENEEDAUTH"}:
                print(f"Stopping on npm access or rate response: {kind}",flush=True)
                for line in msg.splitlines():
                    if re.match(r"^npm error (?:401|403|429) ", line):
                        print(re.sub(r"npm_[A-Za-z0-9_-]+", "[redacted]", line)[:420],flush=True)
                tail=prepared[len(result):]
                result.extend(dict(x,state="deferred") if x["state"]=="ready" else x for x in tail)
                break
        (ROOT/"stage-results.json").write_text(json.dumps(result,indent=2))
        time.sleep(1.2)
    (ROOT/"stage-results.json").write_text(json.dumps(result,indent=2))
    print(f"Verified staged versions: {stage_count}",flush=True)

if MODE=="prepare":
    entries=json.loads(Path(MANIFEST).read_text())
    assert len({x["name"] for x in entries})==len(entries)
    with futures.ThreadPoolExecutor(max_workers=6) as pool:
        checked=list(pool.map(prepare,entries))
    (ROOT/"prepared.json").write_text(json.dumps(checked,indent=2))
    print({s:sum(x["state"]==s for x in checked) for s in ("ready","review","already_public")},flush=True)
elif MODE=="stage":
    run_stage(json.loads((ROOT/"prepared.json").read_text()))
else:
    fail("unknown mode")
