#!/usr/bin/env python3
"""build_reset_reads.py — The Reset: turn the six public posts into gated reads.

Manal, 2026-12-22: "I want the entire knowledge that I have around my architecture to be kept just by
email." Option (a): move the six Adaptation Protocol transmissions into gated read pages, the same
mechanism the Layered Tree uses, so the text is served by the API to an authorised session only — a
gated *post* would still ship its body in the page HTML, which is not a gate.

Reads:  content/posts/*.md  where categories include "The Adaptation Protocol"
Writes: lib/reset-pages.js            (key -> HTML map, same shape as lib/architecture-pages.js)
        content/pages/the-reset-read-*.md  (gated page stubs carrying params.read_key)

Usage: python3 build_reset_reads.py [--check]
"""
from __future__ import annotations

import argparse
import html
import json
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent
POSTS = BASE / "content" / "posts"
PAGES = BASE / "content" / "pages"
MAP_OUT = BASE / "lib" / "reset-pages.js"

CATEGORY = "The Adaptation Protocol"
SIGN = '<p class="sb-arch-read__sign">— Elle Vida · <a href="/adaptation-protocol/">The Reset</a></p>'


def front_matter(text: str) -> tuple[dict, str]:
    if not text.startswith("---"):
        return {}, text
    parts = text.split("---", 2)
    fm_raw, body = parts[1], parts[2]
    fm: dict = {}
    for line in fm_raw.splitlines():
        m = re.match(r"^(\w[\w-]*):\s*(.*)$", line)
        if m:
            fm[m.group(1)] = m.group(2).strip().strip('"')
    # cover.image sits indented under cover:
    ci = re.search(r"^\s+image:\s*(.+)$", fm_raw, re.M)
    if ci:
        fm["cover_image"] = ci.group(1).strip().strip('"')
    return fm, body


def inline(t: str) -> str:
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', t)
    return t


def to_read_html(fm: dict, body: str, n: int, total: int) -> str:
    title = fm.get("title", "").strip()
    # a short subtitle for the meta line: the part after an em dash, else the title
    subtitle = title.split("—", 1)[1].strip() if "—" in title else title
    hero = fm.get("cover_image", "")
    out = ['<div class="sb-arch-read">']
    if hero:
        out.append(f'<img class="sb-arch-read__hero" src="{hero}" alt="{html.escape(title)}" '
                   'style="width:100%;height:auto;border-radius:14px;display:block;margin:0 0 24px;" />')
    out.append(f'<p class="sb-arch-read__meta">Transmission {n} of {total} · {html.escape(subtitle)}</p>')
    out.append(f'<h2 class="sb-arch-read__h2">{html.escape(title)}</h2>')

    para: list[str] = []

    def flush() -> None:
        if para:
            out.append(f'<p class="sb-arch-read__p">{inline(" ".join(para).strip())}</p>')
            para.clear()

    for raw in body.splitlines():
        s = raw.strip()
        if not s:
            flush(); continue
        if s.startswith("## "):
            flush()
            out.append(f'<h2 class="sb-arch-read__h2">{html.escape(s[3:].strip())}</h2>')
            continue
        if s.startswith(">"):
            flush()
            out.append(f'<blockquote class="sb-arch-read__quote">{inline(s.lstrip("> ").strip())}</blockquote>')
            continue
        if s.startswith(("- ", "* ")) and len(s) > 3:
            flush()
            out.append(f'<p class="sb-arch-read__p">{inline("• " + s[2:].strip())}</p>')
            continue
        if s == "---":
            continue
        para.append(s)
    flush()
    out.append(SIGN)
    out.append("</div>")
    return "".join(out)


# Short, stable slugs and keys — the generated-from-title versions were long and truncated
# mid-word. Order matches the transmissions' publication order.
SHORT = ["tolerance-to-reality", "repeated-stress", "dopamine-desensitisation",
         "nervous-system", "stuck-baseline", "recalibrate"]


def slug_key(n: int, title: str) -> str:
    return f"reset-{n:02d}-{SHORT[n - 1]}" if 1 <= n <= len(SHORT) else f"reset-{n:02d}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()

    found = []
    for p in sorted(POSTS.glob("*.md")):
        text = p.read_text(encoding="utf-8", errors="ignore")
        fm, body = front_matter(text)
        if CATEGORY not in text:
            continue
        if fm.get("draft", "false").lower() == "true":
            continue
        found.append((fm.get("date", "")[:10], p, fm, body))
    found.sort()
    print(f"  transmissions found: {len(found)}")
    for d, p, fm, body in found:
        print(f"    {d}  {len(body.split()):4} words  {fm.get('title','')[:56]}")

    if a.check:
        return 0

    entries = {}
    pages_written = []
    total = len(found)
    for i, (d, p, fm, body) in enumerate(found, 1):
        key = slug_key(i, fm.get("title", ""))
        entries[key] = to_read_html(fm, body, i, total)
        slug = f"the-reset-read-{i:02d}"
        page = PAGES / f"{slug}.md"
        url = f"/the-reset/read/{i:02d}-{SHORT[i - 1]}/"
        page.write_text(
            "---\n"
            f'title: "{fm.get("title","").replace(chr(34), "")}"\n'
            f'slug: "{slug}"\n'
            'author: "Elle Vida"\n'
            'layout: architecture-read\n'
            f'url: "{url}"\n'
            f'description: "Transmission {i} of {total} · The Reset by Sparklebox"\n'
            'robots: "noindex, nofollow"\n'
            "params:\n"
            f'  read_key: "{key}"\n'
            f'  source_post: "{p.name}"\n'
            "---\n",
            encoding="utf-8")
        pages_written.append((key, page.name, url))

    MAP_OUT.write_text(
        "/** Generated by build_reset_reads.py — do not edit by hand. */\n"
        "export const RESET_PAGES = " + json.dumps(entries, indent=2) + ";\n",
        encoding="utf-8")
    print(f"\n  wrote {MAP_OUT.name}: {len(entries)} entries")
    for key, name, url in pages_written:
        print(f"    {key:34} {name:26} {url}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
