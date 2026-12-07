"""Put the style strip (the painted keeps, coin, cheese and icons) above a contact sheet of old art,
so ChatGPT sees the target style and the objects to redraw in one picture.

Usage: python3 scripts/chatgpt/compose.py <sheet.png> <out.jpg>
The style strip is the top of docs/grafik/vorlagen/waffen-damage.jpg (made the same way).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
STRIP = ROOT / 'docs/grafik/vorlagen/waffen-damage.jpg'
W = 1280


def main() -> None:
    sheet, out = Image.open(sys.argv[1]).convert('RGB'), Path(sys.argv[2])
    strip = Image.open(STRIP).convert('RGB').crop((0, 0, W, 334))
    k = min(1.0, W / sheet.width, 560 / sheet.height)
    sheet = sheet.resize((round(sheet.width * k), round(sheet.height * k)), Image.Resampling.LANCZOS)
    img = Image.new('RGB', (W, 340 + 40 + sheet.height + 10), (232, 226, 212))
    img.paste(strip, (0, 0))
    d = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype('DejaVuSans-Bold.ttf', 24)
    except OSError:
        font = ImageFont.load_default()
    d.text((10, 345), 'OBJECTS TO REDRAW (old drawings, left to right, top to bottom)', fill=(40, 30, 20), font=font)
    img.paste(sheet, ((W - sheet.width) // 2, 380))
    img.save(out, quality=88)
    print(out, img.size)


if __name__ == '__main__':
    main()
