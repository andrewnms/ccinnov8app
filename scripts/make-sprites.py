"""Turn each hand-drawn piece in art/ into a 4-frame sprite sheet in public/art/.

Every frame gets its own small, smooth warp, so played with CSS steps(4) the lines
"boil" like stop-motion. Run: python3 scripts/make-sprites.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "art", ROOT / "public" / "art"
YELLOW, CREAM = (255, 217, 0), (255, 246, 229)


def key_dark(im):  # light paint on black -> alpha from brightness
    a = np.asarray(im.convert("L"), dtype=np.float32)
    return solid(im.size, CREAM, np.clip((a - 18) / 200, 0, 1))


def key_white(im, color):  # colored marker on white -> alpha from the blue channel's drop
    b = np.asarray(im.convert("RGB"), dtype=np.float32)[..., 2]
    return solid(im.size, color, np.clip((240 - b) / 200, 0, 1))


def solid(size, color, alpha):
    w, h = size
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[..., :3] = color
    arr[..., 3] = (alpha * 255).astype(np.uint8)
    return Image.fromarray(arr)


def warp(im, amp, seed):
    rng = np.random.default_rng(seed)
    w, h = im.size
    field = lambda: np.asarray(Image.fromarray(rng.uniform(-1, 1, (6, 6)).astype(np.float32)).resize((w, h), Image.BICUBIC))
    dx, dy = field() * amp, field() * amp
    yy, xx = np.mgrid[0:h, 0:w]
    sx = np.clip(xx + dx, 0, w - 1).astype(np.int32)
    sy = np.clip(yy + dy, 0, h - 1).astype(np.int32)
    return Image.fromarray(np.asarray(im)[sy, sx])


def sheet(im, frame, amp, name, fill=0.92):
    im = im.crop(im.getbbox())
    im.thumbnail((int(frame[0] * fill), int(frame[1] * fill)), Image.LANCZOS)
    pad = Image.new("RGBA", frame)
    pad.paste(im, ((frame[0] - im.width) // 2, (frame[1] - im.height) // 2))
    out = Image.new("RGBA", (frame[0] * 4, frame[1]))
    for i in range(4):
        out.paste(warp(pad, amp, seed=i + 1) if i else pad, (frame[0] * i, 0))
    out.save(OUT / f"{name}.webp", quality=88, method=6)
    print(name, out.size)


OUT.mkdir(parents=True, exist_ok=True)
sheet(key_dark(Image.open(SRC / "stroke.png")), (1202, 585), 5, "sprite-stroke")
sheet(key_white(Image.open(SRC / "quote.png"), YELLOW), (145, 145), 2, "sprite-quote")
sheet(key_white(Image.open(SRC / "burst.png"), YELLOW), (360, 400), 3, "sprite-burst")
sheet(key_white(Image.open(SRC / "tag.png"), YELLOW), (1200, 675), 3, "sprite-tag")
face = Image.open(SRC / "face.png").convert("RGBA")
sheet(face, (276, 276), 2, "sprite-face")
face.crop(face.getbbox()).resize((96, 96), Image.LANCZOS).save(OUT / "face-96.webp", quality=90)
face.crop(face.getbbox()).resize((64, 64), Image.LANCZOS).save(ROOT / "public" / "favicon.png")
