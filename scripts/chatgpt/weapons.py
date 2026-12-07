"""Turn the cut-out ChatGPT weapon pictures into the game's weapon textures.

Usage: python3 scripts/chatgpt/weapons.py <cut_dir> <out_dir>

<cut_dir> holds <id>.png (the plain look) and, where painted, <id>-royal.png (the gold look).
For every weapon and tier 1..7 it writes <out_dir>/<id>-<tier>.webp: 240 x 240 px (the 120 x 120
world box of src/art/weapons at texture scale 2), the object centred and fitted to the same size
the built-in art has at that tier (BASE_SCALE 0.78, +3.5 % per tier), so weapons still grow.
Tiers 1-3 use the plain look, tiers 4-7 the royal look when there is one.
"""
import sys
from pathlib import Path

from PIL import Image

BOX = 240                 # px, = WEAPON_ART_SIZE (120) x TEX_SCALE (2)
BASE_SCALE, GROWTH = 0.78, 0.035
ROYAL_FROM = 4
QUALITY = 88


def place(src: Image.Image, tier: int) -> Image.Image:
    side = BOX * BASE_SCALE * (1 + GROWTH * (tier - 1))
    k = side / max(src.width, src.height)
    obj = src.resize((max(1, round(src.width * k)), max(1, round(src.height * k))), Image.Resampling.LANCZOS)
    out = Image.new('RGBA', (BOX, BOX), (0, 0, 0, 0))
    out.alpha_composite(obj, ((BOX - obj.width) // 2, (BOX - obj.height) // 2))
    return out


def main() -> None:
    cut, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    for plain in sorted(cut.glob('*.png')):
        if plain.stem.endswith('-royal'):
            continue
        wid = plain.stem
        royal = cut / f'{wid}-royal.png'
        looks = {False: Image.open(plain).convert('RGBA')}
        if royal.exists():
            looks[True] = Image.open(royal).convert('RGBA')
        for tier in range(1, 8):
            src = looks.get(tier >= ROYAL_FROM, looks[False])
            place(src, tier).save(out / f'{wid}-{tier}.webp', 'WEBP', quality=QUALITY, method=6)
        print(wid, 'royal' if royal.exists() else 'plain only')


if __name__ == '__main__':
    main()
