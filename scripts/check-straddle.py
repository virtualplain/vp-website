"""Check the rendered Straddle guides. Optionally compare a local CLI build."""
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urljoin, urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "a" and "href" in attrs:
            self.links.append(attrs["href"])


root = Path("dist")
pages = {
    "/" + str(path.parent.relative_to(root)) + "/": Page(path)
    for path in (root / "straddle").rglob("index.html")
}
errors = []
for url, page in pages.items():
    for link in page.links:
        target = urlsplit(urljoin(url, link))
        # The source repository is private, so readers cannot open it.
        if re.match(r"/virtualplain/straddle(/|$)", target.path) and target.netloc == "github.com":
            errors.append(f"{url} links to the private repository")
        # The Worker redirects downloads, so they are not pages in the build.
        if target.path.startswith("/straddle/download/"):
            continue
        if target.netloc or not target.path.startswith("/straddle/"):
            continue
        if target.path not in pages or (
            target.fragment and target.fragment not in pages[target.path].ids
        ):
            errors.append(f"{url} links to missing {link}")

guide = Path("src/pages/straddle/docs/index.astro").read_text()
pin = re.search(r"(v[0-9.]+) beta</a>", guide).group(1)
for file in ["README.md", "src/pages/straddle/docs/build.astro", "src/components/straddle/Docs.astro", "src/pages/straddle/docs/releases.astro", "src/data/straddle-open-source.json"]:
    if pin not in Path(file).read_text():
        errors.append(f"{file} does not name Straddle {pin}")
# The install script reads these files to find the version to download.
for track, pattern in {"stable": r"v\d+\.\d+\.\d+\n", "pre-release": r"v\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?\n"}.items():
    file = root / f"straddle/releases/{track}.txt"
    version = file.read_text() if file.is_file() else ""
    if not re.fullmatch(pattern, version):
        errors.append(f"{file} does not hold one version")
    elif track == "stable" and version.strip() != pin:
        errors.append(f"{file} does not name Straddle {pin}")
if "/straddle/docs/" not in pages:
    errors.append("Build the website before checking Straddle")

docs = "/straddle/docs/"
for slug, examples in {
    "build": ["shasum -a 256"],
    "boundary": ["--allow example.com:443", "https://example.org", "straddle audit --kind egress"],
    "ports": ["straddle forward 5173", "straddle forward 15173:5173", "straddle forward stop 5173"],
    "cli": ["straddle forward --vm ID", "straddle forward list", "straddle forward stop"],
    "architecture": ["proxy.sock", "control.sock", "forward.sock", "saved/uncommitted", "secrets-proxy.sock"],
    "git": ["straddle git setup --transport ssh --account-key", "straddle policy unuse default github-token", "--repo OWNER/REPO"],
    "recover": ["git show straddle/ID/saved/uncommitted", "git cherry-pick --no-commit straddle/ID/saved/uncommitted", 'data-cast="recover"'],
    "signing": ["straddle secret pubkey github-signing", "verify-commit straddle/ID/saved/work", "commit.gpgsign false", "--no-sign"],
    "audit": ["port_forward.create", "port_forward.refused", "port_forward.remove", "reason=stalled"],
}.items():
    route = docs + slug + "/"
    if route not in pages:
        errors.append(f"Missing {route}")
        continue
    html = (root / route.lstrip("/") / "index.html").read_text()
    for example in examples:
        if example not in html:
            errors.append(f"{route} lacks {example}")
if "/straddle/" in pages and docs + "ports/" not in pages["/straddle/"].links:
    errors.append("Missing landing page link to port forwarding")

if len(sys.argv) > 1:
    repo = Path(sys.argv[1])
    cli = repo / ".build/straddle"
    refs = [repo / "docs/reference/cli.md", Path("src/pages/straddle/docs/cli.astro")]
    for action in ["setup", "status"]:
        help_text = subprocess.check_output([cli, "help", "git", action], text=True)
        for flag in ["--account-key", "--transport", "--repo", "--policy", "--sign", "--no-sign"]:
            if flag not in help_text:
                errors.append(f"Check the Git guides: straddle git {action} lacks {flag}")
    for group in ["", "forward", "image", "daemon", "agent", "repo", "policy", "policy secret", "git", "secret", "config"]:
        help_text = subprocess.check_output([cli, "help", *group.split()], text=True)
        if group:
            help_text = help_text.split("Usage:\n", 1)[-1]
        for name in re.findall(r"^  ([a-z][-a-z]+)  +", help_text, re.M):
            command = " ".join(["straddle", *group.split(), name])
            for ref in refs:
                if command not in ref.read_text():
                    errors.append(f"{ref} lacks {command}")

if errors:
    sys.exit("\n".join(errors))
print(f"Checked {len(pages)} Straddle pages for {pin}")
