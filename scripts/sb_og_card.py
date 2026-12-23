#!/usr/bin/env python3
"""sb_og_card.py — build a 1200x630 Open Graph card per post from its existing cover.

No image is generated. Each card is composed from the post's own cover art (darkened,
with a left scrim) plus its title set in the house serif. Output goes to static/og/,
the manifest gets an entry so the declared og:image dimensions match the file, and the
post frontmatter gains `cover.og_image`.

Usage:
  python3 sb_og_card.py --all            # every post that lacks og_image
  python3 sb_og_card.py <post.md> ...    # specific posts
  python3 sb_og_card.py --all --dry-run  # report only
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/data/workspace/sparklebox")
_CLAIMED: set[str] = set()

# Emoji/symbol ranges the house serif cannot draw (they render as tofu boxes).
# Typographic punctuation (— – ’ “ ” · …) is NOT in these ranges and is kept.
_NONRENDER = [(0x2190, 0x21FF), (0x2600, 0x27BF), (0x2900, 0x297F),
              (0x2B00, 0x2BFF), (0x1F000, 0x1FAFF),
              (0xFE00, 0xFE0F), (0x200D, 0x200D), (0x20E3, 0x20E3)]


def clean_card_title(t: str) -> str:
    out = []
    for ch in t:
        o = ord(ch)
        out.append(" " if any(a <= o <= b for a, b in _NONRENDER) else ch)
    return re.sub(r"\s+", " ", "".join(out)).strip()

POSTS = ROOT / "content" / "posts"
STATIC = ROOT / "static"
OGDIR = STATIC / "og"
MANIFEST = ROOT / "data" / "image_manifest.json"
F_ALICE = "/data/workspace/fonts/Alice-Regular.ttf"
F_MONT = "/data/workspace/fonts/Montserrat-ExtraBold.ttf"

W, H = 1200, 630
MAXW = 640          # title column width
DARKEN = 0.62


def slugify(title: str) -> str:
    s = title.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:70] or "post"


def first_title(text: str) -> str:
    m = re.search(r'^title:\s*"(?P<t>.*?)"\s*$', text, re.M)
    if not m:
        m = re.search(r"^title:\s*(?P<t>.+?)\s*$", text, re.M)
    return (m.group("t") if m else "").strip()


def cover_image(text: str) -> str:
    m = re.search(r"^\s*cover:\s*$(?:[ \t]+.*\n)*?[ \t]+image:\s*\"?([^\"\n]+)\"?", text, re.M)
    if not m:
        m = re.search(r'^\s*image:\s*"?([^"\n]+)"?', text, re.M)
    return (m.group(1) if m else "").strip()


def wrap(draw, text, font, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=font) <= width:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def fit_title(draw, title):
    for size in (46, 42, 38, 34, 30):
        font = ImageFont.truetype(F_ALICE, size)
        lines = wrap(draw, title, font, MAXW)
        if len(lines) <= 3:
            return font, lines, size
    return ImageFont.truetype(F_ALICE, 28), wrap(draw, title, ImageFont.truetype(F_ALICE, 28), MAXW), 28


def build(title: str, cover_src: str, out: Path) -> bool:
    art_path = STATIC / cover_src.lstrip("/")
    if not art_path.exists():
        print(f"    cover missing: {cover_src}")
        return False
    art = Image.open(art_path).convert("RGB")
    scale = max(W / art.width, H / art.height)
    bg = art.resize((int(art.width * scale + 0.5), int(art.height * scale + 0.5)), Image.LANCZOS)
    left, top = (bg.width - W) // 2, (bg.height - H) // 2
    bg = bg.crop((left, top, left + W, top + H)).point(lambda p: int(p * DARKEN))

    scrim = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(scrim)
    for x in range(W):
        d.line([(x, 0), (x, H)], fill=int(235 * max(0.0, 1 - x / 760)))
    img = Image.composite(Image.new("RGB", (W, H), (12, 8, 28)), bg, scrim)
    draw = ImageDraw.Draw(img, "RGBA")
    mont = ImageFont.truetype(F_MONT, 17)
    montsm = ImageFont.truetype(F_MONT, 15)

    draw.text((74, 150), "S P A R K L E B O X", font=mont, fill=(226, 208, 168, 235))
    font, lines, size = fit_title(draw, title)
    y = 205 if len(lines) <= 2 else 185
    for ln in lines:
        draw.text((74, y), ln, font=font, fill=(247, 240, 226, 255))
        y += int(size * 1.3)
    draw.text((74, 556), "perception is creation", font=montsm, fill=(200, 185, 160, 190))
    draw.text((W - 260, 556), "sparklebox.blog", font=montsm, fill=(200, 185, 160, 190))

    OGDIR.mkdir(parents=True, exist_ok=True)
    img.save(out, "JPEG", quality=84, optimize=True)
    return True


def add_manifest(rel: str):
    m = json.loads(MANIFEST.read_text())
    m[rel] = {"width": W, "height": H}
    MANIFEST.write_text(json.dumps(m, indent=1, sort_keys=True))


def insert_og(text: str, rel: str) -> str | None:
    if "og_image:" in text:
        return None
    m = re.search(r"(^[ \t]*cover:\s*$\n(?:[ \t]+.*\n)*?[ \t]+image:[^\n]*\n)", text, re.M)
    if not m:
        return None
    return text[:m.end()] + f'  og_image: "{rel}"\n' + text[m.end():]


def process(path: Path, dry: bool, force: bool = False) -> bool:
    t = path.read_text(encoding="utf-8")
    if "og_image:" in t and not force:
        print(f"    skip {path.name}: already has og_image")
        return False
    if force and "og_image:" in t:
        t = re.sub(r"^[ \t]*og_image:[^\n]*\n", "", t, flags=re.M)
    raw_title = first_title(t)
    title = clean_card_title(raw_title)
    cover = cover_image(t)
    if not title or not cover:
        print(f"    skip {path.name}: title={bool(title)} cover={bool(cover)}")
        return False
    rel = f"/og/{slugify(title)}-og.jpg"
    # collision guard: a different post already claimed this slug this run
    if rel in _CLAIMED:
        rel = f"/og/{slugify(title)}-{abs(hash(path.name)) % 9973}-og.jpg"
    _CLAIMED.add(rel)
    if dry:
        print(f"    would build {rel}  <- {cover}")
        return True
    if not build(title, cover, STATIC / rel.lstrip("/")):
        return False
    add_manifest(rel)
    new = insert_og(t, rel)
    if new:
        path.write_text(new, encoding="utf-8")
    print(f"    {rel}")
    return True


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="*")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="rebuild posts that already have og_image")
    a = ap.parse_args()
    targets = ([p for p in sorted(POSTS.glob("*.md")) if p.name != "_index.md"]
               if a.all else [Path(f) for f in a.files])
    ok = 0
    for p in targets:
        if process(p, a.dry_run, a.force):
            ok += 1
    print(f"  {'would build' if a.dry_run else 'built'}: {ok}/{len(targets)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
