"""Draw the footer wordmark (words.json footer.wordmark) as SVG outlines for each font set.

Like the reference, each line is a drawn shape stretched to a fixed box, not live text: line 1 is
1375x412 and line 2 is 1376x541, so together they stand almost a full screen tall at any width.
Writes src/wordmark.json (free) and public/ref/wordmark-study.json (local only). Run: python3 scripts/make-wordmark.py
"""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parent.parent
BOXES = [(1375, 412), (1376, 541)]  # the reference's two wordmark lines
FONTS = {
    "free": (ROOT / "public/fonts/anybody.woff2", {"wdth": 50, "wght": 900}),
    "study": (ROOT / "public/ref/6892c3-obviously-condensedblack.woff2", None),  # local only
}


def outline(font, word):
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    bounds, x, parts = BoundsPen(glyphs), 0, []
    for ch in word.upper():
        g = glyphs[cmap[ord(ch)]]
        g.draw(TransformPen(bounds, (1, 0, 0, 1, x, 0)))
        parts.append((g, x))
        x += g.width
    x0, y0, x1, y1 = bounds.bounds
    svg = SVGPathPen(glyphs)
    for g, dx in parts:  # flip y and move the ink box to the origin
        g.draw(TransformPen(svg, (1, 0, 0, -1, dx - x0, y1)))
    return {"viewBox": f"0 0 {round(x1 - x0)} {round(y1 - y0)}", "d": svg.getCommands()}


words = json.loads((ROOT / "src/words.json").read_text())["footer"]["wordmark"]
out = {"boxes": [{"w": w, "h": h} for w, h in BOXES]}
for name, (path, axes) in FONTS.items():
    if not path.exists():
        print("skip", name, "(missing", path.name + ")")
        continue
    font = TTFont(path)
    if axes:
        font = instantiateVariableFont(font, axes)
    out[name] = [outline(font, w) for w in words]
    print(name, [o["viewBox"] for o in out[name]])
study = out.pop("study", None)
(ROOT / "src/wordmark.json").write_text(json.dumps(out))
if study:  # derived from the reference's licensed font: stays in the git-ignored public/ref
    (ROOT / "public/ref/wordmark-study.json").write_text(json.dumps(study))
