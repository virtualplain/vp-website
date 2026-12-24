"""Check public routes, writing visibility and RSS in Astro's production output."""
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
    private = url.startswith("/straddle/")
    if page.noindex != private:
        errors.append(f"Unexpected indexing directive at {url}")
    if private:
        continue
    for link in page.links:
        target = urlsplit(urljoin(url, link))
        if target.scheme or target.netloc:
            continue
        if target.path.startswith("/straddle/"):
            errors.append(f"{url} links to unlisted {link}")
        elif target.path in pages:
            if target.fragment and target.fragment not in pages[target.path].ids:
                errors.append(f"{url} links to missing anchor {link}")
        elif not (root / target.path.lstrip("/")).is_file():
            errors.append(f"{url} links to missing {link}")

feed = ET.parse(root / "feed.xml")
items = {urlsplit(link.text).path for link in feed.findall("./channel/item/link")}
stories = {url for url in pages if url.startswith("/writing/") and url != "/writing/"}
if items != stories or not stories or not stories <= pages["/writing/"].links:
    errors.append("Published article routes, archive and RSS disagree")
for file in Path("src/essays").glob("*.md"):
    metadata = file.read_text().split("---", 2)[1]
    if not any(line.startswith("published:") and line[10:].strip() for line in metadata.splitlines()):
        if f"/writing/{file.stem}/" in stories:
            errors.append(f"Draft {file.name} is public")
if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(pages)} pages and {len(stories)} published articles")
