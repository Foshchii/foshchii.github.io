#!/usr/bin/env python3
"""Pre-deploy checks for the site. Standard library only; needs Node for the
JavaScript syntax check.

    python3 .github/scripts/check_site.py

Covers every .html page, in subfolders (psychology/) as well as at the top
level. Catches the mistakes that are easy to make when adding or editing a page
and invisible until someone hits them on the live site:
  - links, images, scripts and stylesheets that point at a missing file, and
    #anchors that point at a missing id
  - structured data (JSON-LD) that is not valid JSON, which search engines
    silently ignore
  - a canonical or og:url that does not match the page, as happens when a new
    page is copied from an old one
  - a <title> without the full name, which is what people search for
  - pages missing from sitemap.xml, or sitemap and llms.txt entries that point
    at nothing
  - feed.xml out of date with the articles
  - the booking backend's VERSION out of date with its code
  - a security.txt that is missing, malformed or expired
  - JavaScript syntax errors, in every script the site serves
  - mistakes in the Guitar Academy's course data, which only show up once the
    browser draws a screen (see check_guitar.mjs)
  - the Guitar Academy's offline worker (guitar/sw.js) out of date with its
    files, which would keep installed apps on the old version
  - Lillevig's stories and lesson games in Danskdag: content that does not match the
    course, or a recording that is missing
"""

import json
import os
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_feed  # noqa: E402
import stamp_backend_version  # noqa: E402

ROOT = build_feed.ROOT
SITE = build_feed.SITE
# The practice lab and Lillevig's old address, which forwards to Danskdag, have a robots noindex directive and are
# intentionally omitted from the sitemap.
NOT_INDEXED = {"404.html", "ad0-e606/index.html", "dansk/lillevig/index.html"}
NAME = "Sviatoslav Foshchii"
EXTERNAL = re.compile(r"^([a-z][a-z0-9+.-]*:|//)", re.I)

errors = []


def fail(file, line, msg):
    errors.append((file, line, msg))


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name = name
        self.ids = set()
        self.refs = []       # (line, url)
        self.jsonld = []     # (line, text)
        self.canonical = []
        self.og_url = []
        self.title = []
        self.hash_router = False  # <html data-router="hash">: its #links are screens, not anchors
        self._script = None  # (line, type, [chunks]) while inside <script>
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        line = self.getpos()[0]
        a = dict(attrs)
        if tag == "html" and a.get("data-router") == "hash":
            self.hash_router = True
        if a.get("id"):
            self.ids.add(a["id"])
        for attr in ("href", "src"):
            if a.get(attr):
                self.refs.append((line, a[attr]))
        if a.get("srcset"):
            for candidate in a["srcset"].split(","):
                if candidate.strip():
                    self.refs.append((line, candidate.split()[0]))
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "meta" and a.get("property") == "og:url":
            self.og_url.append(a.get("content"))
        if tag == "script":
            self._script = (line, a.get("type", ""), [])
        if tag == "title":
            self._in_title = True

    def handle_data(self, data):
        if self._script:
            self._script[2].append(data)
        if self._in_title:
            self.title.append(data)

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag != "script" or not self._script:
            return
        line, kind, chunks = self._script
        text = "".join(chunks)
        if kind == "application/ld+json":
            self.jsonld.append((line, text))
        else:
            for m in re.finditer(r"""import\(\s*['"]([^'"]+)['"]\s*\)""", text):
                self.refs.append((line + text[: m.start()].count("\n"), m.group(1)))
        self._script = None


def parse(name):
    p = Page(name)
    p.feed((ROOT / name).read_text(encoding="utf-8"))
    p.close()
    return p


def url_for(page):
    """The public URL of a page: a folder's index.html is served as the folder."""
    if page == "index.html" or page.endswith("/index.html"):
        return SITE + page[: -len("index.html")]
    return SITE + page


def html_pages():
    """Every .html file in the site, top level and subfolders (psychology/),
    keyed by its path relative to ROOT. Hidden folders such as .git, and a local
    node_modules, are skipped."""
    found = []
    for p in ROOT.rglob("*.html"):
        rel = p.relative_to(ROOT)
        if not any(part.startswith(".") or part == "node_modules" for part in rel.parts):
            found.append(rel.as_posix())
    return sorted(found)


def page_for(url):
    """Map an absolute site URL to a file path relative to ROOT."""
    rel = unquote(urlsplit(url).path).lstrip("/")
    return rel + "index.html" if rel == "" or rel.endswith("/") else rel


def check_references(pages):
    count = 0
    for name, page in pages.items():
        for line, url in page.refs:
            if EXTERNAL.match(url):
                continue
            count += 1
            parts = urlsplit(url)
            path = unquote(parts.path)
            if not path and page.hash_router:
                # The Guitar Academy shows a screen per #link (#course, #lesson/L01).
                # check_guitar.mjs follows those; they are not anchors in the page.
                continue
            if not path:
                target = name
            elif path.startswith("/"):
                target = page_for(path)
            else:
                target = os.path.normpath(os.path.join(os.path.dirname(name), path))
                if path.endswith("/"):
                    target += "/index.html"
            if not (ROOT / target).is_file():
                fail(name, line, f"'{url}' points at {target}, which does not exist")
                continue
            if parts.fragment and target.endswith(".html"):
                ids = pages[target].ids if target in pages else parse(target).ids
                if parts.fragment not in ids:
                    fail(name, line, f"'{url}': {target} has no element with id=\"{parts.fragment}\"")
    return count


def check_jsonld(pages):
    count = 0
    for name, page in pages.items():
        for line, text in page.jsonld:
            count += 1
            try:
                json.loads(text)
            except json.JSONDecodeError as e:
                fail(name, line + e.lineno - 1, f"JSON-LD is not valid JSON: {e.msg}")
    return count


def check_canonical(pages):
    for name, page in pages.items():
        if name in NOT_INDEXED:
            continue
        want = url_for(name)
        for label, got in (("canonical", page.canonical), ("og:url", page.og_url)):
            if got != [want]:
                found = ", ".join(map(str, got)) or "none"
                fail(name, 1, f"{label} should be {want} (found: {found})")


def check_titles(pages):
    for name, page in pages.items():
        if name not in NOT_INDEXED and NAME not in "".join(page.title):
            fail(name, 1, f"<title> should include '{NAME}' (found: {''.join(page.title) or 'none'})")


def check_sitemap(pages):
    try:
        root = ET.parse(ROOT / "sitemap.xml").getroot()
    except ET.ParseError as e:
        fail("sitemap.xml", e.position[0], f"not well-formed XML: {e}")
        return
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    listed = []
    for loc in root.findall("s:url/s:loc", ns):
        url = (loc.text or "").strip()
        rel = page_for(url)
        if not url.startswith(SITE):
            fail("sitemap.xml", 1, f"{url} is not on {SITE}")
        elif rel not in pages:
            fail("sitemap.xml", 1, f"{url} points at {rel}, which does not exist")
        elif rel in listed:
            fail("sitemap.xml", 1, f"{url} is listed more than once")
        listed.append(rel)
    for name in sorted(set(pages) - NOT_INDEXED - set(listed)):
        fail("sitemap.xml", 1, f"{name} is not listed; add {url_for(name)}")


def check_llms():
    text = (ROOT / "llms.txt").read_text(encoding="utf-8")
    for n, line in enumerate(text.splitlines(), 1):
        for url in re.findall(re.escape(SITE) + r"[^\s)>\]]*", line):
            if not (ROOT / page_for(url)).is_file():
                fail("llms.txt", n, f"{url} points at {page_for(url)}, which does not exist")


SECURITY_TXT = ".well-known/security.txt"


def check_security_txt(now=None):
    """RFC 9116: at least one Contact, exactly one Expires that is in the
    future (and, as the RFC recommends, under a year away), and a Canonical
    URL that points back at the file itself."""
    path = ROOT / SECURITY_TXT
    if not path.is_file():
        fail(SECURITY_TXT, 1, "missing; it tells people how to report a security issue")
        return
    fields = {}
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        name, sep, value = line.partition(":")
        if not sep or not name.strip() or " " in name.strip():
            fail(SECURITY_TXT, n, f"not a 'Field: value' line: {line.strip()}")
            continue
        fields.setdefault(name.strip().lower(), []).append((n, value.strip()))
    if not fields.get("contact"):
        fail(SECURITY_TXT, 1, "needs at least one Contact: line")
    expires = fields.get("expires", [])
    if len(expires) != 1:
        fail(SECURITY_TXT, expires[1][0] if len(expires) > 1 else 1, "needs exactly one Expires: line")
    else:
        n, value = expires[0]
        try:
            when = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            when = None
        now = now or datetime.now(timezone.utc)
        if when is None or when.tzinfo is None:
            fail(SECURITY_TXT, n, f"Expires must be a date and time with a zone, like 2027-10-01T00:00:00Z, not {value}")
        elif when <= now:
            fail(SECURITY_TXT, n, f"expired on {value}; set Expires to a date less than a year from today")
        elif when > now + timedelta(days=366):
            fail(SECURITY_TXT, n, f"Expires {value} is more than a year away; RFC 9116 recommends less than a year")
    want = SITE + SECURITY_TXT
    for n, value in fields.get("canonical", []):
        if value != want:
            fail(SECURITY_TXT, n, f"Canonical should be {want}, not {value}")


def check_feed():
    try:
        want = build_feed.render()
    except (ValueError, KeyError, json.JSONDecodeError) as e:
        fail("feed.xml", 1, f"cannot build the feed: {e}")
        return
    path = ROOT / build_feed.FEED
    if not path.is_file() or path.read_text(encoding="utf-8") != want:
        fail("feed.xml", 1, "out of date with the articles; run: python3 .github/scripts/build_feed.py")


def check_backend_version():
    script = stamp_backend_version.SCRIPT
    try:
        text = stamp_backend_version.read()
        m = stamp_backend_version.find(text)
    except (OSError, ValueError) as e:
        fail(script, 1, str(e))
        return
    if m.group(1) != stamp_backend_version.version(text):
        fail(script, text[: m.start()].count("\n") + 1,
             "VERSION is out of date with the code; run: python3 .github/scripts/stamp_backend_version.py")


def site_scripts():
    """Every .js file the site serves: the top level and each section's folder
    (assets/js, guitar, …). Hidden folders and node_modules are skipped."""
    found = []
    for p in ROOT.rglob("*.js"):
        rel = p.relative_to(ROOT)
        if not any(part.startswith(".") or part == "node_modules" for part in rel.parts):
            found.append(p)
    return sorted(found)


def check_js():
    node = shutil.which("node")
    if not node:
        print("note: node not found, skipping the JavaScript syntax check", file=sys.stderr)
        return 0
    files = site_scripts()
    for f in files:
        r = subprocess.run([node, "--check", str(f)], capture_output=True, text=True)
        if r.returncode:
            rel = f.relative_to(ROOT).as_posix()
            m = re.search(re.escape(str(f)) + r":(\d+)", r.stderr)
            detail = next((l for l in r.stderr.splitlines() if "Error" in l), r.stderr.strip())
            fail(rel, int(m.group(1)) if m else 1, f"JavaScript syntax error: {detail}")
    return len(files)


notes = []


def check_guitar():
    """The Guitar Academy draws its screens in the browser, so its mistakes are
    not in the HTML. check_guitar.mjs draws every screen in Node and reports
    them; prerender_guitar.mjs says whether the copy of the home page inside
    guitar/index.html is still what the academy would draw."""
    node = shutil.which("node")
    if not node or not (ROOT / "guitar" / "views.js").is_file():
        return
    scripts = Path(__file__).resolve().parent
    r = subprocess.run([node, str(scripts / "check_guitar.mjs")], capture_output=True, text=True)
    for line in r.stdout.splitlines():
        kind, _, rest = line.partition("\t")
        file, _, msg = rest.partition("\t")
        if kind == "ERROR":
            fail(file, 1, msg)
        elif kind == "NOTE":
            notes.append((file, msg))
    if r.returncode:
        detail = next((l for l in r.stderr.splitlines() if "Error" in l), r.stderr.strip() or "no output")
        fail("guitar/views.js", 1, f"check_guitar.mjs stopped: {detail}")
        return
    r = subprocess.run([node, str(scripts / "stamp_guitar_sw.mjs"), "--check"], capture_output=True, text=True)
    if r.returncode == 1:
        fail("guitar/sw.js", 1, "the offline file list or version is out of date, so installed apps would not update; "
             "run: node .github/scripts/stamp_guitar_sw.mjs")
    elif r.returncode:
        fail("guitar/sw.js", 1, (r.stderr.strip() or "stamp_guitar_sw.mjs failed").splitlines()[-1])
    r = subprocess.run([node, str(scripts / "prerender_guitar.mjs"), "--check"], capture_output=True, text=True)
    if r.returncode == 1:
        # Not an error: academy.js redraws the screen when the copy is stale.
        notes.append(("guitar/index.html", "its first-visit copy of the home page is out of date; "
                      "refresh it with: node .github/scripts/prerender_guitar.mjs"))
    elif r.returncode:
        fail("guitar/index.html", 1, (r.stderr.strip() or "prerender_guitar.mjs failed").splitlines()[-1])


def check_lillevig():
    """Danskdag pairs lesson 21 of its course with game l21, and chapter 7 with finale t07."""
    name = "dansk/lillevig/content.json"
    path = ROOT / name
    if not path.is_file():
        return
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        fail(name, e.lineno, f"not valid JSON: {e.msg}")
        return
    for part, letter, count in (("signals", "l", 72), ("bottles", "t", 24)):
        ids = [x["id"] for x in data[part]]
        if ids != [f"{letter}{n:02}" for n in range(1, count + 1)]:
            fail(name, 1, f"{part} should be {letter}01 to {letter}{count}, one for each part of the course, in order")
    for clip, recording in data["voice"].items():
        if not (path.parent / recording).is_file():
            fail(name, 1, f"the recording for {clip} is missing: {recording}")


def check_translation():
    """Danskdag in another language shows English wherever its language file lacks a text. Not an error, but worth a note."""
    node, script = shutil.which("node"), ROOT / ".github/scripts/check_translation.mjs"
    if not node or not (ROOT / "dansk/lang").is_dir():
        return
    r = subprocess.run([node, str(script)], capture_output=True, text=True)
    if r.returncode:
        fail("dansk/lang", 1, (r.stderr.strip() or "check_translation.mjs failed").splitlines()[-1])
    for line in r.stdout.splitlines():
        notes.append(("dansk/lang", line))


def main():
    pages = {name: parse(name) for name in html_pages()}
    refs = check_references(pages)
    blocks = check_jsonld(pages)
    check_canonical(pages)
    check_titles(pages)
    check_sitemap(pages)
    check_llms()
    check_security_txt()
    check_feed()
    check_backend_version()
    scripts = check_js()
    check_guitar()
    check_lillevig()
    check_translation()

    annotate = os.environ.get("GITHUB_ACTIONS") == "true"
    for file, msg in notes:
        print(f"note: {file}: {msg}")
        if annotate:
            print(f"::warning file={file}::{msg}")
    for file, line, msg in errors:
        print(f"{file}:{line}: {msg}")
        if annotate:
            print(f"::error file={file},line={line}::{msg}")
    if errors:
        print(f"\n{len(errors)} problem(s) found.")
        return 1
    print(f"ok: {len(pages)} pages, {refs} internal links, {blocks} JSON-LD blocks, "
          f"{scripts} scripts, sitemap, llms.txt, security.txt, feed, backend version and the Guitar Academy (with its offline worker) all check out.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
