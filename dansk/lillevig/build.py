#!/usr/bin/env python3
"""Rebuild Lanterns of Lillevig's index.html from src/. Standard library only.

    python3 dansk/lillevig/build.py           write index.html
    python3 dansk/lillevig/build.py --check   fail if index.html is out of date

Edit src/content.json (lessons, stories, answers), never index.html. When a spoken line changes, replace its
recording in audio/ too: l01.mp3 is a lesson's clue and l01a.mp3 its sample reply.
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def read(name):
    return (HERE / "src" / name).read_text(encoding="utf-8")


def build():
    data = json.loads(read("content.json"))
    missing = [f for f in data["voice"].values() if not (HERE / f).is_file()]
    if missing:
        sys.exit("Missing recordings: " + ", ".join(missing))
    pack = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    code = read("play.js").replace("/*MODULES*/", read("drafts.js"))
    return (read("page.txt").replace("/*STYLE*/", read("play.css"))
            .replace("<!--ART-->", read("artwork.svg")).replace("<!--SCENE-->", read("harbour.svg"))
            .replace("/*PROGRAM*/", code).replace("__PACK__", pack))


if __name__ == "__main__":
    page, out = build(), HERE / "index.html"
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text(encoding="utf-8") != page:
            sys.exit("dansk/lillevig/index.html is out of date: run python3 dansk/lillevig/build.py")
    else:
        out.write_text(page, encoding="utf-8")
