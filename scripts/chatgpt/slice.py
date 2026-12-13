"""Cut a ChatGPT sprite sheet (objects on a transparent background) into single objects.

Usage: python3 scripts/chatgpt/slice.py <sheet.png> <out_dir> <name1> <name2> ...

Objects are found as blobs of non-transparent pixels (nearby specks such as sparks or snowflakes
join the closest blob), ordered in reading order (rows top to bottom, then left to right) and
saved trimmed as <out_dir>/<name>.png. The number of names must match the number of objects.
"""
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

STEP = 4          # work on a 1/4 grid: fast and joins tiny gaps
ALPHA_MIN = 24    # pixels below this alpha count as background
GAP = 3           # grid cells (x STEP px) of growth: parts closer than 2 x GAP x STEP px join
MIN_SHARE = 0.01  # blobs smaller than this share of all pixels are specks, joined to the nearest object


def blobs(data: bytes, w: int, h: int) -> list[list[tuple[int, int]]]:
    mask = [b >= ALPHA_MIN for b in data]
    seen = bytearray(w * h)
    out = []
    for y in range(h):
        row_off = y * w
        for x in range(w):
            idx = row_off + x
            if not mask[idx] or seen[idx]:
                continue
            q, cells = deque([(y, x)]), []
            seen[idx] = 1
            while q:
                cy, cx = q.popleft()
                cells.append((cy, cx))
                for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                    if 0 <= ny < h and 0 <= nx < w:
                        nidx = ny * w + nx
                        if mask[nidx] and not seen[nidx]:
                            seen[nidx] = 1
                            q.append((ny, nx))
            out.append(cells)
    return out


def main() -> None:
    sheet, out_dir, names = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
    im = Image.open(sheet).convert('RGBA')
    alpha = im.getchannel('A')
    small = alpha.resize((im.width // STEP, im.height // STEP), Image.Resampling.BOX)
    grown = small.filter(ImageFilter.MaxFilter(GAP * 2 + 1))
    sw, sh = grown.size
    found = blobs(grown.tobytes(), sw, sh)
    total = sum(len(b) for b in found)
    big = [b for b in found if len(b) >= total * MIN_SHARE]
    boxes = []
    for b in big:
        ys = [c[0] for c in b]
        xs = [c[1] for c in b]
        boxes.append([min(xs), min(ys), max(xs), max(ys), list(b)])
    for b in found:
        if len(b) >= total * MIN_SHARE:
            continue
        cy = sum(c[0] for c in b) / len(b)
        cx = sum(c[1] for c in b) / len(b)
        near = min(boxes, key=lambda r: max(r[0] - cx, 0, cx - r[2]) + max(r[1] - cy, 0, cy - r[3]))
        near[0], near[1] = min(near[0], min(c[1] for c in b)), min(near[1], min(c[0] for c in b))
        near[2], near[3] = max(near[2], max(c[1] for c in b)), max(near[3], max(c[0] for c in b))
        near[4].extend(b)
    if len(boxes) != len(names):
        sys.exit(f'{sheet.name}: found {len(boxes)} objects, expected {len(names)}: {[r[:4] for r in boxes]}')
    # reading order: objects whose vertical centres are close share a row
    boxes.sort(key=lambda r: (r[1] + r[3]) / 2)
    rows, row = [], [boxes[0]]
    for r in boxes[1:]:
        if (r[1] + r[3]) / 2 - (row[-1][1] + row[-1][3]) / 2 > (row[-1][3] - row[-1][1]) / 2:
            rows.append(row)
            row = [r]
        else:
            row.append(r)
    rows.append(row)
    ordered = [r for rw in rows for r in sorted(rw, key=lambda r: r[0])]
    out_dir.mkdir(parents=True, exist_ok=True)
    pad = GAP * STEP
    for name, (x0, y0, x1, y1, cells) in zip(names, ordered):
        # only this object's pixels: its grown blob cells, scaled back up, mask the sheet's alpha
        own = bytearray(sw * sh)
        for cy, cx in cells:
            own[cy * sw + cx] = 255
        own_full = Image.frombytes('L', (sw, sh), bytes(own)).resize(im.size, Image.Resampling.NEAREST)
        alone = im.copy()
        alone.putalpha(ImageChops.darker(alpha, own_full))
        box = (max(0, x0 * STEP - pad), max(0, y0 * STEP - pad), min(im.width, (x1 + 1) * STEP + pad), min(im.height, (y1 + 1) * STEP + pad))
        part = alone.crop(box)
        part = part.crop(part.getbbox())
        part.save(out_dir / f'{name}.png')
        print(f'{name}: {part.width}x{part.height} from {box}')


if __name__ == '__main__':
    main()
