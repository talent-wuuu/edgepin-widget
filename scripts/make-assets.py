"""Generate EdgePin's local, offline visual assets.

The app mark is the supplied 512-unit SVG concept, redrawn from primitives at a
high resolution and downsampled for PNG/ICO so Windows gets real multi-size
icons instead of a single huge image.
"""

from __future__ import annotations

import random
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

MARK = {
    "rail": (348, 64, 424, 448, 38, "#66BFB0"),
    "top": (88, 96, 312, 176, 40, "#16181A"),
    "mid": (148, 216, 312, 296, 40, "#3B4246"),
    "low": (208, 336, 312, 416, 40, "#6E767B"),
    "dot": (132, 136, 18, "#EEEEE9"),
}


def app_icon(size: int = 2048) -> Image.Image:
    scale = size / 512
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    for key in ("rail", "top", "mid", "low"):
        x0, y0, x1, y1, radius, color = MARK[key]
        draw.rounded_rectangle(
            (x0 * scale, y0 * scale, x1 * scale, y1 * scale),
            radius=radius * scale,
            fill=color,
        )

    cx, cy, radius, color = MARK["dot"]
    draw.ellipse(
        ((cx - radius) * scale, (cy - radius) * scale, (cx + radius) * scale, (cy + radius) * scale),
        fill=color,
    )
    return img


def tray_icon(size: int = 64) -> Image.Image:
    """A single-colour, high-contrast silhouette for the Windows tray."""
    scale = size / 512
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    white = (245, 247, 252, 255)
    faint = (245, 247, 252, 188)

    for key, color in (("top", white), ("mid", faint), ("low", faint)):
        x0, y0, x1, y1, radius, _ = MARK[key]
        draw.rounded_rectangle(
            (x0 * scale, y0 * scale, x1 * scale, y1 * scale),
            radius=radius * scale,
            fill=color,
        )

    x0, y0, x1, y1, radius, _ = MARK["rail"]
    draw.rounded_rectangle(
        (x0 * scale, y0 * scale, x1 * scale, y1 * scale),
        radius=radius * scale,
        fill=(245, 247, 252, 255),
    )
    return img


def noise_texture(size: int = 144) -> Image.Image:
    rng = random.Random(20261205)
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    px = img.load()
    for y in range(size):
        for x in range(size):
            # Fine film grain with a faint blue-violet bias.
            v = rng.random()
            alpha = 0 if v < 0.42 else int((v - 0.42) * 44)
            warm = rng.randint(0, 12)
            px[x, y] = (220 + warm, 224 + warm, 238, alpha)
    return img


def main() -> None:
    icon = app_icon(2048)
    icon.resize((512, 512), Image.Resampling.LANCZOS).save(ASSETS / "icon.png")
    icon.save(
        ASSETS / "icon.ico",
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
        bitmap_format="bmp",
    )
    tray_icon(64).resize((32, 32), Image.Resampling.LANCZOS).save(ASSETS / "tray.png")
    tray_icon(64).resize((32, 32), Image.Resampling.LANCZOS).save(ASSETS / "tray@1x.png")
    tray_icon(64).save(ASSETS / "tray@2x.png")
    noise_texture().save(ASSETS / "noise.png", optimize=True)
    print("assets written to", ASSETS)


if __name__ == "__main__":
    main()
