"""Check public routes, writing visibility and RSS in Astro's production output."""
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import xml.etree.ElementTree as ET


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = set()
        self.noindex = False
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])
        if tag == "meta" and attrs.get("name") == "robots":
            self.noindex = "noindex" in attrs.get("content", "")


root = Path("dist")
pages = {"/" + str(f.relative_to(root)).removesuffix("index.html"): Page(f)
         for f in root.rglob("index.html")}
errors = []
for url, page in pages.items():
    if page.noindex:
        errors.append(f"Unexpected indexing directive at {url}")
    for link in page.links:
        target = urlsplit(urljoin(url, link))
        if target.scheme or target.netloc:
            continue
        # The Worker redirects downloads, so they are not files in the build.
        if target.path.startswith("/straddle/download/"):
            continue
        if target.path in pages:
            if target.fragment and target.fragment not in pages[target.path].ids:
                errors.append(f"{url} links to missing anchor {link}")
        elif not (root / target.path.lstrip("/")).is_file():
            errors.append(f"{url} links to missing {link}")

for url in ("/", "/projects/"):
    if "/straddle/" not in pages[url].links:
        errors.append(f"{url} does not link to Straddle")

feed = ET.parse(root / "feed.xml")
items = {urlsplit(link.text).path for link in feed.findall("./channel/item/link")}
stories = {url for url in pages if url.startswith("/writing/") and url != "/writing/"}
if items != stories or not stories or not stories <= pages["/writing/"].links:
    errors.append("Published article routes, archive and RSS disagree")
sitemap = ET.parse(root / "sitemap-0.xml")
mapped = {urlsplit(loc.text).path for loc in sitemap.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
if mapped != set(pages):
    errors.append(f"Sitemap and public pages disagree: {sorted(mapped ^ set(pages))}")
for file in Path("src/essays").glob("*.md"):
    metadata = file.read_text().split("---", 2)[1]
    published = next((line[10:].strip().strip("\"'") for line in metadata.splitlines()
                      if line.startswith("published:")), "")
    due = bool(published) and datetime.fromisoformat(
        published.replace("Z", "+00:00")) <= datetime.now(timezone.utc)
    public = f"/writing/{file.stem}/" in stories
    if public and not due:
        errors.append(f"Draft or scheduled article {file.name} is public")
    if due and not public:
        errors.append(f"Article {file.name} is due but missing")
if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(pages)} pages and {len(stories)} published articles")
